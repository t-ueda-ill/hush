let gear=[],slot=0,casts=[],marketNote='',bookFrom=''
function resetBuild(){gear=[];slot=0;marketNote=''}
function clearCasts(){casts=[]}
function targets(x,y){return en.filter(e=>e.h>0&&e.arrival<=time).sort((a,b)=>hypot(a.x-x,a.y-y)-hypot(b.x-x,b.y-y))}
function damage(e,power){
 if(dying||e.h<=0)return
 // A single high-damage chord must not skip an entire boss movement.
 const floor=lv===6?e.m*(2-phase)/3:0
 e.h=max(floor,e.h-power);e.hit=.28;points+=60;burst(e.x,e.y,'#ffbc68',9)
 if(e.h<=0){
 if(broadcast)broadcast.kills++;fxSound('sink');e.wait=3;points+=200;burst(e.x,e.y,'#ff7433',32)
 if(lv===6){dying=1.4;roar();notes=[];clearCasts()}
 }
}
function erase(test){
 notes=notes.filter(o=>{if(!o.red||!test(o,5))return true
 burst(o.x,o.y,'#ff9452',3);if(broadcast)broadcast.cleared++;points+=12;return false})
}
function zoneHit(test,power,hit=new Set()){
 erase(test)
 for(let e of en)if(e.h>0&&e.arrival<=time&&!hit.has(e)&&test(e,e.rad)){hit.add(e);damage(e,power)}
}
function disk(x,y,R,power,col){
 fx.push({x,y,R,col,life:.55})
 zoneHit((o,k)=>hypot(o.x-x,o.y-y)<R+k,power)
}
function queue(kind,num,power,col,R,delay=0){
 casts.push({kind,num,power,col,R,x:p.x,y:p.y,age:-delay,hit:new Set(),fired:false})
}
function pulse(quick=false){
 if(dying||state!=='play'||p.recover>0)return
 const shot=planShot(p,quick)
 if(!shot)return
 const R=S*shot.range,col=forms[chosen][2]
 p.recover=quick?.28:.48;p.n=shot.remaining;p.inv=max(p.inv,(quick?.26:.48)+(chosen===1?.35:0))
 if(quick)tone(480,.23,.11,100)
 else fxSound('release')
 burst(p.x,p.y,col,quick?10:22)
 const before=notes.length
 erase((o,k)=>hypot(o.x-p.x,o.y-p.y)<R+k)
 fx.push({x:p.x,y:p.y,R,col,life:.55})
 queue(['wave','beam','spiral','arc'][chosen],[1,3,3,3][chosen],shot.damage,col,R)
 if(p.seal===2&&!quick&&shot.cost>=6){
  queue(['wave','beam','spiral','arc'][chosen],[1,3,3,3][chosen],shot.damage,col,R,.55)
  casts.at(-1).title='鏡印'
 }
 if(p.seal===3&&quick)queue('anchor',1,0,undertows[3].ink,min(94,R*.4))
 if(p.seal===4&&!quick&&before-notes.length>=5){
  queue('mine',1,2,undertows[4].ink,R,.18)
  casts.at(-1).title='炉印'
 }
 if(!broadcast)requestShot(quick,shot,before-notes.length,R)
 shot.combos.forEach((key,i)=>{
  const [name,desc,kind,num]=recipes[key]
  queue(kind,num,1,['#ffd880','#dc95ff','#85ffd8'][i],R,.17+i*.23)
  casts.at(-1).title=name
 })
}
function lineCast(a){
 let {x,y,kind,num,power}=a,first=targets(x,y)[0]
 let dir=first?Math.atan2(first.y-y,first.x-x):-Math.PI/2,L=hypot(W,H)*1.2
 a.paths=[];a.life=.38
 for(let i=0;i<num;i++){
 let angle=dir+(kind==='beam'?(i-(num-1)/2)*.25:i*tau/num),u=cos(angle),v=sin(angle)
 let width=num===1?17:num===3?13:6
 a.paths.push([[x,y],[x+u*L,y+v*L]])
 zoneHit((o,k)=>(o.x-x)*u+(o.y-y)*v>=-k&&abs((o.x-x)*v-(o.y-y)*u)<width+k,power,a.hit)
 }
}
function lightning(a){
 let {x,y,num,power}=a
 a.paths=[];a.life=.42
 for(let i=0;i<num;i++){
 let e=targets(x,y).find(e=>!a.hit.has(e));if(!e)break
 a.hit.add(e)
 let pts=[[x,y]]
 for(let j=1;j<14;j++)pts.push([x+(e.x-x)*j/14+r()*25-12,y+(e.y-y)*j/14+r()*25-12])
 pts.push([e.x,e.y]);a.paths.push(pts);x=e.x;y=e.y;damage(e,power)
 }
}
function launch(a){
 const {x,y,num,kind,power,col,R}=a
 a.fired=true;a.life=.01
 if(a.title)fx.push({title:a.title,x:p.x,y:p.y-30,life:.86,col})
 if(kind!=='wave')tone(kind==='arc'?760:440,.26,.045,kind==='beam'?1250:135)
 if(['beam','star','cross'].includes(kind))lineCast(a)
 else if(kind==='arc')lightning(a)
 else if(['orbit','guard','spiral'].includes(kind))a.life=kind==='spiral'?1.1:2
 else if(kind==='anchor')a.life=a.duration||1
 else if(kind==='wave')zoneHit((o,k)=>hypot(o.x-x,o.y-y)<R+k,power)
 else if(kind==='nova')disk(x,y,R*.62,3,col)
 else if(kind==='pull'){
 for(let o of notes)if(!o.red&&hypot(o.x-x,o.y-y)<R){o.x=x+(o.x-x)*.09;o.y=y+(o.y-y)*.09}
 disk(x,y,R*.8,1,col)
 }else if(kind==='mine'){
 let e=targets(x,y)[0];disk(e?.x??x,e?.y??y,R*.55,power,col)
 }else if(['echo','trail','strike'].includes(kind)){
 a.life=num*.32;a.tick=0
 }
}
function updateCasts(dt){
 for(let a of casts){
 if(dying)break
 a.age+=dt;if(a.age<0)continue
 if(!a.fired)launch(a)
 if(dying)break
 let {kind,x,y,age,num,col,R,power}=a
 if(a.tick!==undefined&&a.tick<num&&age>=a.tick*.32){
 a.tick++;tone(320+a.tick*115,.28,.04)
 if(kind==='strike'){a.hit.clear();a.x=p.x;a.y=p.y;a.num=1;lightning(a);a.num=num;a.life=num*.32}
 else if(kind==='trail')disk(p.x,p.y,R*.36,1,col)
 else disk(x,y,R*(.45+.19*a.tick),1,col)
 }
 g.save()
 if(a.paths){
 g.globalAlpha=max(0,1-age/a.life)
 g.shadowColor=col;g.shadowBlur=15
 for(let pts of a.paths){g.beginPath();for(let pt of pts)g.lineTo(...pt);path(col,kind==='beam'&&num===1?30:num===3?18:8);path('#fffce8',2.5)}
 }
 if(kind==='anchor'){
  circle(x,y,R,col+'18');circle(x,y,R,col,1.4)
  g.beginPath();g.arc(x,y,R-3,-tau*.25,tau*(.75-age/a.life));path('#fff9df',2.5)
  erase((o,k)=>hypot(o.x-x,o.y-y)<R+k)
 }
 if(kind==='guard'){
 let d=min(110,R*.48)
 circle(p.x,p.y,d,'#ffd87222');circle(p.x,p.y,d,col,2)
 zoneHit((o,k)=>hypot(o.x-p.x,o.y-p.y)<d+k,1,a.hit)
 }
 if(kind==='orbit'||kind==='spiral'){
 let orbit=kind==='orbit',rad=orbit?min(R*.44,95):R*min(1,age/a.life)
 for(let j=0;j<num;j++){
 let angle=age*10+j*tau/num,X=(orbit?p.x:x)+rad*cos(angle),Y=(orbit?p.y:y)+rad*sin(angle)
 g.beginPath();g.arc(orbit?p.x:x,orbit?p.y:y,rad,angle-1.35,angle);path(col+'99',3)
 glow(X,Y,23,col);circle(X,Y,7,col);circle(X,Y,3,'white')
 zoneHit((o,k)=>hypot(o.x-X,o.y-Y)<k+14,power,a.hit)
 }
 }
 g.restore()
 }
 casts=casts.filter(a=>!a.fired||a.age<a.life)
}
