const $=s=>document.getElementById(s),c=$('sea'),g=c.getContext('2d'),ui=$('ui'),hud=$('hud'),tau=Math.PI*2,{sin,cos,random:r,hypot,min,max,abs}=Math
let W,H,S,T=0,state='home',bg,audio
function vol(){$('sound').innerHTML='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M2 9h4l6-5v16l-6-5H2z '+(muted?'M16 9l6 6m0-6l-6 6':'M15 8q4 4 0 8m3-11q7 7 0 14')+'"/></svg>'}vol();$('sound').onclick=()=>{muted=!muted;save('Mute',Number(muted));if(master)master.gain.setTargetAtTime(muted?0:.78,audio.currentTime,.015);vol();tone(550)}
