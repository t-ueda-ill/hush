"""Render HUSH v15 dialogue dry and offline, with hand-directed breath units.

Requires Python 3.12, FFmpeg/libmp3lame, NumPy, pyopenjtalk-plus==0.4.1.post10,
and praat-parselmouth==0.4.6. Does not fetch or upload text at runtime.
Usage: python release/render_story_voice.py OUTPUT_DIRECTORY
"""
import json
import pathlib
import re
import subprocess
import sys
import warnings

import numpy as np
import parselmouth
from parselmouth.praat import call
import pyopenjtalk

# Text for the reader, pace, register (semitones), end pause, dynamic level,
# and pitch of five anchor points from onset to release (semitones).
DIRECTION = {
    "prologue": [
        ("兄さん。", .96, -.32, .29, -.75, [.38, .43, .10, -.23, -.49]),
        ("私が死んだ夜のこと、まだ自分のせいだと思ってる？", 1.045, -.38, .28, 0, [-.12, -.05, .20, -.30, .65]),
    ],
    "book0": [
        ("浜で拾った手紙は、兄から私に宛てたものだった。", 1.03, -.36, .31, 0, [.12, .20, .28, -.28, -.61]),
    ],
    "book1": [
        ("片道、二人分。", 1.005, -.44, .36, -.5, [-.28, .00, .18, -.07, -.39]),
        ("行き先は、私が死んだ町。", .975, -.66, .30, -.2, [.06, .13, -.18, -.39, -.78]),
    ],
    "book2": [
        ("私の名前をあげる。", .995, -.46, .23, -.4, [-.16, .16, .08, -.26, -.42]),
        ("兄の声を返して。", .975, -.19, .35, .15, [.01, .19, .36, -.24, -.70]),
    ],
    "book3": [
        ("兄さんが私を呼べないなら、私のほうから迎えに行く。", 1.025, -.24, .31, 0, [-.12, .03, -.17, .41, -.40]),
    ],
    "epilogue": [
        ("ただいま、兄さん。", .955, .10, .46, -.65, [.23, .57, .30, -.14, -.48]),
        ("ずいぶん、待たせちゃったね。", .98, -.28, .40, -.7, [.05, .26, .19, -.15, -.58]),
    ],
}

CHECK_READINGS = {
    "兄さん": ("ニーサン", 1), "兄": ("アニ", None), "私": ("ワタシ", None),
    "浜": ("ハマ", None), "宛て": ("アテ", None), "二人": ("フタリ", None),
    "行き先": ("イキサキ", None), "声": ("コエ", None), "返し": ("カエシ", None),
    "迎え": ("ムカエ", None), "ただいま": ("タダイマ", None),
}
ATTR = ("HTS Voice Mei, MMDAgent Project Team, (c) 2009-2013 Nagoya Institute "
        "of Technology, Department of Computer Science. CC BY 3.0 "
        "https://creativecommons.org/licenses/by/3.0/. Open JTalk synthesis; "
        "breath-unit pacing, PSOLA intonation and dry mastering.")
ROOT = pathlib.Path(__file__).resolve().parents[1]
TARGET = "loudnorm=I=-18.5:LRA=8:TP=-2.4:print_format=json"
FILTER = "highpass=f=73,equalizer=f=2850:width_type=q:width=1.4:g=-1.4,lowpass=f=12500"

def ff(*args, data=None):
    return subprocess.run(["ffmpeg", "-hide_banner", *args], input=data,
                          stdout=subprocess.PIPE, stderr=subprocess.PIPE, check=True)

def loudness(r):
    s = r.stderr.decode()
    return json.loads(s[s.rfind("{"):s.rfind("}")+1])

def directed_wave(text, rate, semitones, levels):
    features = pyopenjtalk.run_frontend(text, use_vanilla=True)
    for f in features:
        if f["string"] in CHECK_READINGS:
            pron, acc = CHECK_READINGS[f["string"]]
            assert f["pron"].replace("’", "") == pron, f
            if acc is not None and f["chain_flag"] != 1:
                f["acc"] = acc
    wave, hz = pyopenjtalk.synthesize(pyopenjtalk.make_label(features), speed=rate, half_tone=semitones)
    assert hz == 48000 and wave.ndim == 1
    wave = wave.astype(np.float64) / 32768
    peak = np.max(np.abs(wave))
    starts = np.flatnonzero(np.abs(wave) > peak * .0028)
    # Trim only exterior silence. Keep phrase-internal articulation and soft consonants.
    wave = wave[max(0, starts[0]-int(.037*hz)):min(len(wave), starts[-1]+int(.047*hz))]
    src = parselmouth.Sound(wave, hz)
    with warnings.catch_warnings():
        warnings.simplefilter("ignore", parselmouth.PraatWarning)
        manipulation = call(src, "To Manipulation", .010, 112, 430)
    base = call(manipulation, "Extract pitch tier")
    tier = call("Create PitchTier", "director", 0, src.duration)
    n = call(base, "Get number of points")
    assert n > 6
    for i in range(1, n+1):
        time = call(base, "Get time from index", i)
        pitch = call(base, "Get value at index", i)
        shift = np.interp(time/src.duration, np.linspace(0, 1, 5), levels)
        call(tier, "Add point", time, pitch * 2 ** (shift / 12))
    call([tier, manipulation], "Replace pitch tier")
    wave = call(manipulation, "Get resynthesis (overlap-add)").values[0].copy()
    fade = int(.013*hz)
    hann = .5 - .5*np.cos(np.linspace(0, np.pi, fade))
    wave[:fade] *= hann
    wave[-fade:] *= hann[::-1]
    return wave, hz

def render(path, segments):
    hz = 48000
    output = [np.zeros(int(.045 * hz))]
    for text, speed, register, rest, gain, f0 in segments:
        wave, hz = directed_wave(text, speed, register, f0)
        output += [wave * 10 ** (gain / 20), np.zeros(int(hz * rest))]
    data = np.concatenate(output).astype("<f4").tobytes()
    src = ["-y", "-f", "f32le", "-ar", str(hz), "-ac", "1", "-i", "pipe:0"]
    basis = loudness(ff(*src, "-af", FILTER+","+TARGET, "-f", "null", "-", data=data))
    lvl = ":".join(a+"="+basis[b] for a, b in (
        ("measured_I", "input_i"), ("measured_LRA", "input_lra"),
        ("measured_TP", "input_tp"), ("measured_thresh", "input_thresh"), ("offset", "target_offset")))
    ff(*src, "-af", FILTER+","+TARGET+":linear=true:"+lvl, "-codec:a", "libmp3lame",
       "-b:a", "96k", "-ar", "44100", "-metadata", "title=HUSH "+path.stem,
       "-metadata", "comment="+ATTR, str(path), data=data)
    m = loudness(ff("-i", str(path), "-af", TARGET, "-f", "null", "-"))
    decoded = ff("-v", "error", "-i", str(path), "-f", "f32le", "-ac", "1", "-ar", "44100", "pipe:1")
    pcm = np.frombuffer(decoded.stdout, dtype="<f4")
    seconds = len(pcm)/44100
    assert not decoded.stderr and np.isfinite(pcm).all() and 2.1 < seconds < 8.5
    assert -20 < float(m["input_i"]) < -17 and float(m["input_tp"]) < -1
    return {"seconds": round(seconds,3), "LUFS": float(m["input_i"]), "dBTP": float(m["input_tp"]),
            "size_bytes": path.stat().st_size}

def main():
    out = pathlib.Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
    text = (ROOT/"dist"/"story-data.js").read_text()
    captions = dict(zip(DIRECTION, re.findall(r"voice:'([^']+)'", text), strict=True))
    results = {}
    strip = lambda x: re.sub(r"[、。？\s]", "", x)
    for k, segments in DIRECTION.items():
        assert strip(captions[k]) == strip("".join(s[0] for s in segments)), k
        results[k] = render(out / f"{k}-v2.mp3", segments)
    print(json.dumps(results, ensure_ascii=False, indent=2))

if __name__ == "__main__":
    main()
