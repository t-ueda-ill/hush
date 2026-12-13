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

DIRECTION = {
 "prologue": ("[quiet, near, conversational]兄さん。[short pause]私が死んだ夜のこと、まだ自分のせいだと思ってる？", "静かな場所で親しい相手のそばに立ち、責めるのではなく、本当に答えを知りたくて小さく問いかける。控えめな声、短い間、言葉を繰り返さない。", 64013),
 "book0": ("[soft, matter-of-fact]浜で拾った手紙は、兄から私に宛てたものだった。", "拾った封書を見て、一人で納得しているような短い独白。感情は見せすぎず、近く自然な話し声。言葉を繰り返さない。", 64029),
 "book1": ("[reflective]片道、二人分。[short pause][subdued]行き先は、私が死んだ町。", "切符の行き先を確かめる。前半は素朴な驚き、後半は過去をようやく認めるように、少し低く簡潔に言い切る。", 64037),
 "book2": ("[low, resolved]私の名前をあげる。[short pause][quiet plea]兄の声を返して。", "取引の代価を自分で引き受ける。前半は決意でぶれない声、後半は抑えていた切実さだけがにじむ。叫ばない。", 64043),
 "book3": ("[steady, determined]兄さんが私を呼べないなら、私のほうから迎えに行く。", "涙をこらえた落ち着き。相手のせいにせず、自分が迎えに行くと、短い一息で静かに言い切る。朗読調にしない。", 64057),
 "epilogue": ("[warm, relieved]ただいま、兄さん。ずいぶん待たせちゃったね。", "兄と再会した安堵を、日常の会話に近い優しい声で。原文の語句を全て一度ずつ読む。句点でだけ自然に間を置く。", 64117),
}

def plain(text):
    return re.sub(r"[、。？！\s]", "", re.sub(r"\[[^\]]*\]|<[^>]*>", "", text))

def tts(a,k,ref):
    line, direction, seed=DIRECTION[k]
    wav=a.out/(k+"-irodori.wav")
    cmds=[a.speech,"tts",a.model,"--device",a.device,"--threads",str(a.threads),
          "--add-voice","sister="+str(ref),"--voice","sister","--seed",str(seed),
          "--steps",str(a.steps),"--instructions",direction,"-o",str(wav),line]
    start=time.monotonic()
    subprocess.run(cmds,check=True)
    print(json.dumps({"scene":k,"seed":seed,"wall_seconds":round(time.monotonic()-start,1)},ensure_ascii=False),flush=True)
    return wav

def main():
    p=argparse.ArgumentParser(description=__doc__)
    for k in ("speech","model","reference","story-data","out"):
        p.add_argument("--"+k,required=True,type=pathlib.Path)
    p.add_argument("--threads",type=int,default=4)
    p.add_argument("--jobs",type=int,default=2)
    p.add_argument("--steps",type=int,default=26)
    p.add_argument("--device",default="cpu")
    p.add_argument("--scenes",nargs="+",choices=DIRECTION,default=list(DIRECTION))
    a=p.parse_args()
    for k in ("speech","model","reference","story_data","out"):
        setattr(a,k,getattr(a,k).resolve())
    orig=dict(zip(DIRECTION,re.findall(r"voice:'([^']+)'",a.story_data.read_text()),strict=True))
    assert all(plain(orig[k])==plain(v[0]) for k,v in DIRECTION.items()),"Caption mismatch"
    a.out.mkdir(parents=True,exist_ok=True)
    with concurrent.futures.ThreadPoolExecutor(max_workers=a.jobs) as workers:
        for _ in workers.map(lambda k:tts(a,k,a.reference),a.scenes):pass

if __name__=="__main__": main()
