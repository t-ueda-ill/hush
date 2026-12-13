"""Master the six narration clips to MP3 and produce measurable checks."""
import argparse, array, json, math, pathlib, subprocess, sys, wave
KEYS=("prologue","book0","book1","book2","book3","epilogue")
TARGET="loudnorm=I=-18.5:LRA=8:TP=-2.4:print_format=json"
SOURCE="highpass=f=60"
CREDIT=("Original fictional voice synthesized offline using nyosegawa/speech.cpp "
        "0.18.0 and Aratako/Irodori-TTS-v5-Small (GGUF conversion by sakasegawa).")
def ff(*args,data=None):
    p=subprocess.run(["ffmpeg","-hide_banner",*args],input=data,stdout=subprocess.PIPE,stderr=subprocess.PIPE)
    if p.returncode: raise RuntimeError(p.stderr.decode())
    return p
def meter(p):
    s=p.stderr.decode()
    return json.loads(s[s.rfind("{"):s.rfind("}")+1])
def master(wav,out):
    with wave.open(str(wav),"rb") as f:
        assert f.getnchannels()==1 and f.getsampwidth()==2 and f.getframerate()==48000
        raw=array.array("h",f.readframes(f.getnframes()))
    if sys.byteorder!="little":raw.byteswap()
    n=480
    activity=[i for i in range(0,len(raw)-n,n) if sum(a*a for a in raw[i:i+n])/n>110**2]
    assert activity, wav
    start=max(0,activity[0]-int(.055*48000))
    stop=min(len(raw),activity[-1]+n+int(.12*48000))
    x=raw[start:stop]
    fade=min(len(x)//2,400)
    for i in range(fade):
        g=.5-.5*math.cos(math.pi*i/fade)
        x[i]=int(g*x[i]);x[-1-i]=int(g*x[-1-i])
    data=array.array("h",[0])*int(.055*48000)+x+array.array("h",[0])*int(.22*48000)
    if sys.byteorder!="little":data.byteswap()
    raw_cmd=["-y","-f","s16le","-ar","48000","-ac","1","-i","pipe:0"]
    basis=meter(ff(*raw_cmd,"-af",SOURCE+","+TARGET,"-f","null","-",data=data.tobytes()))
    params=":".join(a+"="+basis[b] for a,b in [
      ("measured_I","input_i"),("measured_LRA","input_lra"),("measured_TP","input_tp"),
      ("measured_thresh","input_thresh"),("offset","target_offset")])
    ff(*raw_cmd,"-af",SOURCE+","+TARGET+":linear=true:"+params,"-c:a","libmp3lame",
       "-b:a","96k","-ar","44100","-metadata","comment="+CREDIT,str(out),data=data.tobytes())
    m=meter(ff("-i",str(out),"-af",TARGET,"-f","null","-"))
    p=ff("-v","error","-i",str(out),"-f","s16le","-ac","1","-ar","44100","pipe:1")
    duration=round(len(p.stdout)/88200,3)
    assert -20<float(m["input_i"])<-17 and float(m["input_tp"])<-1 and 2.0<=duration<=10.0,(out,duration,m)
    return {"seconds":duration,"LUFS":float(m["input_i"]),"dBTP":float(m["input_tp"])}
if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("recordings",type=pathlib.Path);p.add_argument("out",type=pathlib.Path)
    p.add_argument("--suffix",default="sister")
    p.add_argument("--scenes",nargs="+",choices=KEYS,default=KEYS)
    a=p.parse_args();a.out.mkdir(parents=True,exist_ok=True)
    print(json.dumps({k:master(a.recordings/(k+"-irodori.wav"),a.out/(k+"-"+a.suffix+".mp3")) for k in a.scenes},indent=2))
