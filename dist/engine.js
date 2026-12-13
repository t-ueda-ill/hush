let p,lv,points,time,en,notes,fx,spawn,flash,stage,earned
function start(){
 resetBuild()
 passes=hits=buys=lv=points=earned=0
 clean=false
 if(broadcast){gear=broadcast.items.slice();lv=broadcast.zone-1}
 const base=loadout(chosen,gear)
 if(broadcast?.rule===2)base.mag=52+2*base.mag
 if(broadcast?.rule===3)base.airRefund=1
 p={...base,hp:base.max,cap:CAPACITY,n:broadcast?6:initialNotes(rep)}
 if(broadcast?.contract)prepareContract()
 if(typeof masterStart==='function')masterStart()
 next()
}
function next(){
 clearCasts()
 lv++;time=spawn=flash=0
 notes=[];en=[];fx=[]
 p.x=W/2;p.y=H*(lv===6?.78:.61);p.inv=1.6
 p.recover=0
 stage=Math.floor((broadcast?.random||r)()*3)
 resetCurtain();enterZone();screen('play');tone(150,.8,.08,60)
}
function burst(x,y,col,n=15){for(let i=0;i<n;i++){let a=r()*tau,v=r()*220;fx.push({x,y,col,vx:v*cos(a),vy:v*sin(a),life:r()*.5+.22})}}
function hurt(){if(p.inv>0)return;p.inv=1.55;flash=.36;p.hp--;hits++;burst(p.x,p.y,'#ff603b',25);fxSound('damage');if(p.hp<=0)finish(false)}
function finish(win){if(broadcast?.rush)return endRush(win);if(broadcast)return endBroadcast(win);if(win)points+=3000;let awards=tally(win)+(typeof masterEnd==='function'?masterEnd(win):''),ending=win?recordEnding():'';rep+=earned;record=max(record,points);save('Rep',rep);save('Best',record)
screen('end','<article><small>'+(win?'SIGNAL LOST　/　CLEAR':'DIVE ENDED')+'</small><h3>'+(win?'海が黙った。':'深海に呑まれた')+'</h3>'+(win?passage(6):'')+ending+inventory()+awards+'<p>'+forms[chosen][0]+(hard?'　深度＋':'')+'<br>第 '+lv+' 層　｜　'+points+' 点　｜　最高 '+record+' 点<br>弾幕通過　◇ × '+passes+'</p><p>盗んだ音　＋'+earned+'　（累計 '+rep+'）<br>累計６音ごとに初期所持音が１増加します。<br><b>次の潜航　'+initialNotes(rep)+' 音で開始（最大６）</b></p>'+resultActions(win?['次の航路：鈴の航路','campaign']:['タイトルへ戻る','home'],[['通常潜航をもう一度','picker'],...(win?[['タイトルへ戻る','home']]:[])])+'</article>');win?fxSound('win'):tone(180,1,.1,34)}
function label(s,x,y,col='#fef2d9',size=14){g.textAlign='center';g.font='bold '+size+'px sans-serif';g.fillStyle=col;g.fillText(s,x,y)}
function play(dt){
quake=max(0,quake-dt)
if(dying>0){
 dying=max(0,dying-dt)
 let e=en[0]
 leviathan(e);glow(e.x,e.y,e.rad*(2.2-dying),'#ffdfb5')
 for(let i=0;i<7;i++)circle(e.x,e.y,S*(1.41-dying)*(i+1)*.25,'#ffb65c88',2)
 if(!dying)finish(true)
 return
}
time+=dt;p.recover-=dt;p.inv-=dt;flash-=dt;spawn-=dt;
if(typeof masterStep==='function')masterStep(dt)
if(state!=='play')return
movePlayer(dt)
if(spawn<=0){const roll=broadcast?.random||r;spawn=broadcast?rules[broadcast.rule][2]:.64;let x=24+roll()*(W-48),y=88+roll()*(limits().bottom-88);if(time<2){x=p.x+cos(time*4)*S*.12;y=p.y+sin(time*4)*S*.12}notes.push({x:max(22,min(W-22,x)),y:max(85,min(limits().bottom,y)),vx:0,vy:0,life:8})}
updateCasts(dt)
 if(dying)return
 encounter(dt)
 if(state!=='play')return
 updateNotes(dt)
 if(state!=='play')return
 renderEffects(dt)
 drawAim()
 barrage()
 if(state!=="play")return
 if(broadcast?.rush)bossRushUpdate(dt)
 if(!broadcast&&typeof updateRequest==='function')updateRequest(dt)
 if(state!=="play")return
 drawPlayer()
 updateHUD()
 depthInfo()
 if(broadcast){
  if(broadcast.rush)return
  if(broadcast.practice){
   if(time>=broadcast.duration)endBroadcast(lv!==6)
  }else if(broadcast.contract)progressContract()
  else if(time>=36)endBroadcast(true)
 }else if(lv<6&&time>=ROUND_SECONDS)shop()
}
function updateNotes(dt){
for(let i=notes.length-1;i>=0;i--){let o=notes[i];o.life-=dt
if(o.curve&&o.life>7.35){
 const a=o.curve*dt,v=o.vx
 o.vx=v*cos(a)-o.vy*sin(a);o.vy=v*sin(a)+o.vy*cos(a)
}
o.x+=o.vx*dt;o.y+=o.vy*dt;let x=o.x,y=o.y,d=hypot(p.x-x,p.y-y)
if(o.life<0||x<-20||x>W+20||y<-20||y>H+20){notes.splice(i,1);continue}
if(o.split>0&&(o.split-=dt)<=0){let a=Math.atan2(o.vy,o.vx);shoot(o,a-.46,1.18);shoot(o,a+.46,1.18);burst(x,y,'#ff865c',5);notes.splice(i,1);continue}
if(o.red){if(o.petal)petal(o);else{circle(x,y,7,'#1a030a');if(o.split>0)circle(x,y,10,'#ffa372',1.5);glow(x,y,18,'#ff3514');circle(x,y,5.5,'#ff3e28');circle(x,y,2.6,'#ffd692')}if(d<(o.petal?11.5:14)){notes.splice(i,1);if(!insideOpening())hurt();if(state!=='play')return}}
else{if(d<52+p.mag&&p.n<p.cap){o.x+=(p.x-x)*dt*9;o.y+=(p.y-y)*dt*9}
glow(x,y,23,'#00e5dfae');circle(x,y,9+sin(T*5+i)*2,'#49ffed',1);circle(x,y,4,'#adfff5')
if(d<23&&p.n<p.cap){p.n++;earned++;points+=25;notes.splice(i,1);burst(x,y,'#68ffef',7);fxSound('pick',p.n)}}
}
}
function renderEffects(dt){
for(let f of fx){f.life-=dt;if(f.life<=0)continue;g.globalAlpha=min(1,f.life*2);if(f.title){f.y-=dt*78;g.save();g.shadowBlur=5;g.shadowColor='black';label(f.title,max(54,min(W-54,f.x)),f.y,f.col,13);g.restore()}else if(f.R){let h=f.R*(1-(f.life/.55)**3);circle(f.x,f.y,h,'#67fff629');circle(f.x,f.y,h,f.col||'#b5fff5',4);circle(f.x,f.y,h*.9,'#ffdc98',1)}else{f.x+=f.vx*dt;f.y+=f.vy*dt;circle(f.x,f.y,f.life*4,f.col)}g.globalAlpha=1}fx=fx.filter(f=>f.life>0)
}
function drawPlayer(){
g.save();g.translate(p.x,p.y);avatar()
if(curtain){if(insideOpening())circle(0,0,19,'#adfff7',2);circle(0,0,6,"#031324");circle(0,0,4,p.inv>0?"#56fddb":"white")}
for(let i=0;i<p.n;i++)circle(26*cos(T*2+i*tau/p.n),26*sin(T*2+i*tau/p.n),2.7,'#72ffef')
g.restore()
if(flash>0&&!reducedEffects()){g.fillStyle='rgba(255,45,0,'+flash*.6+')';g.fillRect(0,0,W,H)}
}
function loop(now){
 const dt=min(.04,(now-last)/1000)
 last=now
 T+=dt
 if(state==='play'){
  g.save()
  if(quake>0&&!reducedEffects())g.translate(sin(T*89)*quake*11,cos(T*72)*quake*9)
  terrain()
  play(dt)
  g.restore()
 }else if(state==='chapter'){
  if(!document.hidden)chapterTime+=dt
  terrain(chapterLevel,chapterTime)
  if(chapterTime>=5.5)descend()
 }else ocean()
 requestAnimationFrame(loop)
}
let last=performance.now()
