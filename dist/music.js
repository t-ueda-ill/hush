// Each score defines tempo, tonic, bass movement and a two-bar motif.
const scores=[
[76,50,[0,-5,-3,-7],[12,null,19,22,null,17,14,null,12,19,null,26,24,null,19,null]],
[90,45,[0,3,-2,-5],[19,15,12,null,22,19,null,15,24,null,22,19,17,14,12,null]],
[104,48,[0,-4,-2,-5],[12,24,null,19,15,null,22,19,12,null,15,19,26,24,null,19]],
[116,43,[0,5,3,-2],[24,null,19,22,15,12,15,null,17,19,22,null,26,22,19,14]],
[128,47,[0,-2,-4,-5],[12,19,24,27,26,22,19,15,17,12,19,24,22,19,17,14]],
[146,42,[0,1,-2,-5],[12,13,19,24,25,19,15,12,24,22,19,18,15,13,12,7]],
[68,53,[0,-2,-5,0],[19,null,null,17,15,null,12,null,24,null,22,null,19,null,null,null]]
]
let master,musicBus,effectBus,music,echo,noise,clock=0,step=0,track=-1
function wake(){
 try{
 if(!audio){
 audio=new (window.AudioContext||window.webkitAudioContext)()
 master=audio.createGain();master.connect(audio.createDynamicsCompressor()).connect(audio.destination)
 musicBus=audio.createGain();musicBus.connect(master)
 effectBus=audio.createGain();effectBus.connect(master)
 updateAudioLevels()
 master.gain.value=muted?0:.78
 noise=audio.createBuffer(1,audio.sampleRate,audio.sampleRate)
 let data=noise.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 switchTrack()
 }
 if(audio.state!=='running')audio.resume().catch(()=>{})
 }catch{}
}
for(let event of ['pointerdown','keydown'])document.addEventListener(event,wake,true)
const audioLevel=k=>typeof preferenceVolume==='function'?preferenceVolume(k):100
function updateAudioLevels(){
 if(!musicBus||!effectBus)return
 musicBus.gain.setTargetAtTime(audioLevel('music')/100,audio.currentTime,.025)
 effectBus.gain.setTargetAtTime(audioLevel('fx')/100,audio.currentTime,.025)
}
function switchTrack(){
 let id=state==='album'&&playing>=0?7+playing:state==='play'?lv-1:state==='shop'?6:-1
 if(!master||id===track)return
 if(music){let old=music;old.gain.setTargetAtTime(0,audio.currentTime,.045);setTimeout(()=>old.disconnect(),350)}
 track=id;step=0;clock=audio.currentTime+.04
 if(id<0)return
 music=audio.createGain();music.connect(musicBus)
 echo=audio.createDelay();echo.delayTime.value=45/scores[id][0];let feedback=audio.createGain();feedback.gain.value=.28
 echo.connect(feedback);feedback.connect(echo);feedback.connect(music)
}
function voice(f,d,v,end=f,type='sine',at=audio?.currentTime,bus=effectBus,wet=false){
 if(!bus||muted||(bus===effectBus&&!audioLevel('fx')))return
 let o,q=audio.createGain()
 if(type==='noise'){
 o=audio.createBufferSource();o.buffer=noise;let filter=audio.createBiquadFilter();filter.type='bandpass';filter.frequency.value=f;filter.Q.value=1.3;o.connect(filter).connect(q)
 }else{
 o=audio.createOscillator();o.type=type;o.frequency.setValueAtTime(f,at);o.frequency.exponentialRampToValueAtTime(end,at+d);o.connect(q)
 }
 q.gain.setValueAtTime(.0001,at);q.gain.linearRampToValueAtTime(v,at+Math.min(d*.15,.08));q.gain.exponentialRampToValueAtTime(.0001,at+d)
 q.connect(bus);if(wet)q.connect(echo);o.start(at);o.stop(at+d+.01)
}
function tone(f,d=.24,v=.05,end=f){voice(f,d,v,end)}
function fxSound(kind,n=0){
 if(!master||muted)return
 const hit=(f,d,v,end=f,type='sine',delay=0)=>voice(f,d,v,end,type,audio.currentTime+delay)
 if(kind==='pick'){
 let a=hz(scores[lv-1][1]+24+[0,3,7,10,12,15][(n-1)%6])
 hit(a,.38,.105,a*1.003);hit(a*2,.16,.033,a*2.01,'sine',.025)
 if(n===3||n===12)hit(a*1.5,.65,.07,a*1.5,'sine',.096)
 }else if(kind==='release'){
 hit(145,.72,.28,30);hit(2000,.53,.14,0,'noise');hit(1050,.5,.09,92,'triangle')
 for(let i=0;i<4;i++)hit(240+i*90,.32,.05,580+i*210,'sine',i*.065)
 }else if(kind==='damage'){hit(440,.35,.25,0,'noise');hit(180,.48,.17,36,'triangle')}
 else if(kind==='sink'){hit(560,.52,.12,0,'noise');hit(84,.48,.19,28)}
 else if(kind==='deal'||kind==='win'){[0,7,12,15,19,24].slice(0,kind==='win'?6:3).forEach((x,i)=>hit(hz(57+x),.65,.085,hz(57+x),'sine',i*.095))}
 else if(kind==='select')hit(330,.2,.08,660)
}
function hz(m){return 440*2**((m-69)/12)}
function schedule(){
 if(track<0||muted||!audioLevel('music')||audio.state!=='running')return
 const [tempo,key,roots,melody]=scores[track],len=30/tempo
 clock=Math.max(clock,audio.currentTime)
 while(clock<audio.currentTime+.16){
 const i=step%16,bar=Math.floor(step/8)%4,root=key+roots[bar],boss=track===5,shop=track>=6
 const playNote=(f,d,v,type='sine',end=f,wet=false)=>voice(f,d,v,end,type,clock,music,wet)
 if(i%8===0)for(let interval of [0,7,12,15])playNote(hz(root+interval),len*11,.034,'sine',hz(root+interval+.08),true)
 if(i%4===0||(!shop&&track>=2&&i%4===3))playNote(hz(root-12+(i%4?7:0)),len*2.6,.115,'triangle')
 if(!shop){
 if(i%4===0||boss&&i%4===2)playNote(154,.29,.19,'sine',36)
 if(i%8===4)playNote(1050,.21,.08,'noise')
 if(i%2||track>=3)playNote(5900,.07,i%2?.045:.02,'noise')
 }
 let m=melody[step%melody.length];if(m!==null){let f=hz(key+m+(bar>=2?7:0));playNote(f,len*2.4,.065,track>=3&&!shop?'triangle':'sine',f,true);playNote(f*2,len*.47,.017)}
 clock+=len;step++
 }
}
setInterval(schedule,45)
