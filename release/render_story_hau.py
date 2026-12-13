"""Build HUSH's story MP3s locally using an authorized VOICEVOX library."""
import argparse
import io
from pathlib import Path
import re
import subprocess
import wave

from voicevox_core.blocking import Onnxruntime, OpenJtalk, Synthesizer, VoiceModelFile

# Each take gives words, tempo, pitch offset, inflection, gain, and space after.
# Pitch shifts are deliberately tiny: the voice is a different library, not
# the old take processed into a new pitch range.
TAKES = {
    "prologue": [
        ("兄さん。", .89, -.004, .82, .92, .50),
        ("私が死んだ夜のこと、まだ自分のせいだと思ってる？", .94, -.021, .86, .89, .21),
    ],
    "book0": [("浜で拾った手紙は、兄から私に宛てたものだった。", .92, -.018, .76, .84, .24)],
    "book1": [
        ("片道、二人分。", .92, -.017, .80, .80, .32),
        ("行き先は、私が死んだ町。", .91, -.023, .76, .86, .21),
    ],
    "book2": [
        ("私の名前をあげる。", .94, -.02, .82, .88, .37),
        ("兄の声を返して。", .91, -.014, .88, .83, .26),
    ],
    "book3": [
        ("兄さんが私を呼べないなら、私のほうから迎えに行く。", .97, -.015, .93, .93, .22),
    ],
    "epilogue": [
        ("ただいま、兄さん。", .93, -.012, .85, .78, .44),
        ("ずいぶん、待たせちゃったね。", .97, -.01, .98, .93, .25),
    ],
}
RATE = 24000
CREDIT = "VOICEVOX:雨晴はう"


def render(synth, chunks):
    pcm = bytearray(b"\x00\x00" * round(.1 * RATE))
    for text, speed, pitch, inflect, gain, space in chunks:
        query = synth.create_audio_query(text, 10)
        query.speed_scale = speed
        query.pitch_scale = pitch
        query.intonation_scale = inflect
        query.volume_scale = gain
        query.pre_phoneme_length = .045
        query.post_phoneme_length = .045
        query.output_sampling_rate = RATE
        with wave.open(io.BytesIO(synth.synthesis(query, 10)), "rb") as w:
            assert (w.getframerate(), w.getnchannels(), w.getsampwidth()) == (RATE, 1, 2)
            pcm.extend(w.readframes(w.getnframes()))
        pcm.extend(b"\x00\x00" * round(space * RATE))
    out = io.BytesIO()
    with wave.open(out, "wb") as w:
        w.setparams((1, 2, RATE, 0, "NONE", "not compressed"))
        w.writeframes(pcm)
    return out.getvalue()


def main():
    p = argparse.ArgumentParser(description=__doc__)
    for name in ("onnxruntime", "dict", "vvm", "story-data", "out"):
        p.add_argument("--" + name, type=Path, required=True)
    p.add_argument("--scenes", choices=TAKES, nargs="+", default=list(TAKES))
    a = p.parse_args()
    captions = dict(zip(TAKES, re.findall(r"voice:'([^']+)'", a.story_data.read_text()), strict=True))
    for key, chunks in TAKES.items():
        assert "".join(chunk[0] for chunk in chunks) == captions[key], f"Caption mismatch: {key}"
    engine = Synthesizer(Onnxruntime.load_once(filename=str(a.onnxruntime.resolve())),
                         OpenJtalk(str(a.dict.resolve())), cpu_num_threads=3)
    with VoiceModelFile.open(a.vvm) as model:
        assert any(s.id == 10 and m.name == "雨晴はう" for m in model.metas for s in m.styles)
        engine.load_voice_model(model)
    a.out.mkdir(parents=True, exist_ok=True)
    for name in a.scenes:
        audio = render(engine, TAKES[name])
        subprocess.run([
            "ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-f", "wav", "-i", "pipe:0",
            "-af", "highpass=f=65,volume=1.5dB,alimiter=limit=0.8:level=0",
            "-metadata", "artist=" + CREDIT, "-metadata", "title=HUSH / " + name,
            "-codec:a", "libmp3lame", "-b:a", "72k", str(a.out / (name + "-sister-hau.mp3")),
        ], input=audio, check=True)


if __name__ == "__main__":
    main()
