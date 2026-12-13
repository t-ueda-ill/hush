"""Render HUSH's six original Japanese lines with speech.cpp and Irodori v5.

Only locally verified inputs are used. The output directory is not the live game.
A synthetic voice reference from the same model keeps the fictional speaker
consistent; do not use a real person's voice without permission.
"""
import argparse
import concurrent.futures
import json
import pathlib
import re
import subprocess
import time

VOICE_CAPTION = "架空の日本人の少女。幼さの残る澄んだ、やや高めの細い声。柔らかい息づかいと小さな震え。芯は残す。落ち着いた標準日本語。"
ANCHOR_TAKES = {
 "a": (68131, "暗い港で、ようやく勇気を出して兄に声をかける。はじめは声がこわばり、短く息を止めて返事を待つ。後半は責めるのではなく、傷つけないように遠慮がちに尋ねる。小さく近い話し声で、囁き一辺倒にはせず言葉を明瞭に。一語ずつ区切らず自然な会話。原稿は省略・反復しない。"),
 "b": (68147, "答えを聞くのが少し怖い。声を掛けるまでに一瞬のためらいがあり、相手を待つように短く間を置く。安心させたい気持ちもあるので語尾は尖らせない。演技は抑えた会話調で、幼さを誇張しない。言いよどみで台詞を増やさず、原文を一度だけ。"),
}
DIRECTION = {
 "prologue": ("[hesitant, soft, close]兄さん。[short pause]私が死んだ夜のこと、まだ自分のせいだと思ってる？", ANCHOR_TAKES["b"][1], 68147, 3),
 "book0": ("[soft, tentative]浜で拾った手紙は、兄から私に宛てたものだった。", "まだ信じられず、封書を手にしてぽつりと話す。幼さの残る小声。呼吸は浅く、助詞をぶつ切りにしない。最後は確かめるようにおずおずと落とす。", 68161, 3.4),
 "book1": ("[hesitant, quiet]片道、二人分。[short pause][soft, apprehensive]行き先は、私が死んだ町。", "言葉にするのをためらいつつ、切符の行き先を相手に伝える。前半はためらい、後半は急に声が影る。泣き声や開き直った口調にはしない。", 68173, 3.6),
 "book2": ("[faltering, soft]私の名前をあげる。[short pause][quiet plea]兄の声を返して。", "怖さを抱えたまま、兄のために言い切ろうとする。最後は声を張らず、断られるのが怖いように、震えを小さく残して願う。", 68183, 3.6),
 "book3": ("[hesitant, growing resolve]兄さんが私を呼べないなら、私のほうから迎えに行く。", "最初は幼く頼りない声。言い進むにつれて少し勇気が出るが、張り上げず、相手に近いところで穏やかに言い切る。", 68197, 3.6),
 "epilogue": ("[tentative, warm]ただいま、兄さん。<emphasis>ずいぶん</emphasis>、待たせちゃったね。", "相手に届くか不安なまま、やっと声をかける。返事が来たような短い間のあと、ほっとして少しだけ声がほどける。笑い声を足さず、原文は省かない。", 68201, 4),
}

def anchor(a):
    seed, direction = ANCHOR_TAKES[a.anchor]
    wav = a.out/"prologue-irodori.wav"
    subprocess.run([a.speech, "tts", a.model, "--device", a.device, "--threads", str(a.threads),
        "--voice", "none", "--seed", str(seed), "--steps", str(a.steps), "--voice-caption", VOICE_CAPTION,
        "--instructions", direction, "-o", str(wav), DIRECTION["prologue"][0]], check=True)
    return wav


def plain(text):
    return re.sub(r"[、。？！\s]", "", re.sub(r"\[[^\]]*\]|<[^>]*>", "", text))

def tts(a,k,ref):
    line, direction, seed, text_cfg=DIRECTION[k]
    wav=a.out/(k+"-irodori.wav")
    cmds=[a.speech,"tts",a.model,"--device",a.device,"--threads",str(a.threads),
          "--add-voice","sister="+str(ref),"--voice","sister","--seed",str(seed),
          "--steps",str(a.steps),"--cfg-scale-text",str(text_cfg),"--instructions",direction,"-o",str(wav),line]
    start=time.monotonic()
    subprocess.run(cmds,check=True)
    print(json.dumps({"scene":k,"seed":seed,"wall_seconds":round(time.monotonic()-start,1)},ensure_ascii=False),flush=True)
    return wav

def main():
    p=argparse.ArgumentParser(description=__doc__)
    for k in ("speech","model","story-data","out"):
        p.add_argument("--"+k,required=True,type=pathlib.Path)
    mode = p.add_mutually_exclusive_group(required=True)
    mode.add_argument("--reference",type=pathlib.Path,help="Voice GGUF from this model's generated anchor")
    mode.add_argument("--anchor",choices=ANCHOR_TAKES,help="Generate only the prologue and synthetic reference")
    p.add_argument("--threads",type=int,default=4)
    p.add_argument("--jobs",type=int,default=2)
    p.add_argument("--steps",type=int,default=26)
    p.add_argument("--device",default="cpu")
    p.add_argument("--scenes",nargs="+",choices=DIRECTION,default=list(DIRECTION))
    a=p.parse_args()
    for k in ("speech","model","story_data","out"):
        setattr(a,k,getattr(a,k).resolve())
    orig=dict(zip(DIRECTION,re.findall(r"voice:'([^']+)'",a.story_data.read_text()),strict=True))
    assert all(plain(orig[k])==plain(v[0]) for k,v in DIRECTION.items()),"Caption mismatch"
    a.out.mkdir(parents=True,exist_ok=True)
    if a.anchor:
        wav = anchor(a)
        subprocess.run([a.speech,"voice",a.model,"--threads",str(a.threads),str(wav),str(a.out/"sister.voice.gguf")],check=True)
        return
    a.reference = a.reference.resolve()
    # The prologue must be the original voice-design take, not a second copy.
    a.scenes = [k for k in a.scenes if k != "prologue"]
    with concurrent.futures.ThreadPoolExecutor(max_workers=a.jobs) as workers:
        for _ in workers.map(lambda k:tts(a,k,a.reference),a.scenes):pass

if __name__=="__main__": main()
