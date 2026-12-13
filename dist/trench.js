let backdrop,cacheKey='',phase=0,alertUntil=0,dying=0,quake=0
function terrain(level=lv,elapsed=time){
 const lv=level,time=elapsed
 const route=tideAt(lv),zone=zones[lv-1]
 const top=route?.sea||zone[2],base=zone[3],tint=route?.ink||zone[4]
 const key=[lv,W,H,c.width,!!route].join('-')
 if(cacheKey!==key){
 cacheKey=key;backdrop=document.createElement('canvas');backdrop.width=c.width;backdrop.height=c.height
 const b=backdrop.getContext('2d');b.scale(c.width/W,c.height/H)
 let seed=lv*731;const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 function poly(pts,col,line=0){b.beginPath();for(let a of pts)b.lineTo(...a);if(line){b.strokeStyle=col;b.lineWidth=line;b.stroke()}else{b.fillStyle=col;b.fill()}}
 let grad=b.createLinearGradient(0,0,0,H);grad.addColorStop(0,top);grad.addColorStop(1,base);b.fillStyle=grad;b.fillRect(0,0,W,H)
 if(route)inlay(b,route)
 if(lv<4)for(let i=0;i<46;i++){let x=rand()*W*1.5;poly([[x,0],[x+rand()*S*.12,0],[x-H*.59,H*.95]],'#9aefff07')}
 if(lv===5||lv===6)for(let i=0;i<620;i++){let x=rand()*W,y=rand()*H;b.fillStyle=tint+'66';b.fillRect(x,y,1.2,1.2);if(i%21===0)poly([[x,y-6],[x+1,y],[x,y+6],[x-1,y]],'#e6caff66')}
 if(lv===3){
 for(let j=0;j<3;j++){b.save();b.translate(W*(.18+.38*j),H*(.67+j*.085));b.rotate([-.25,.3,-.11][j]);b.scale(S*.003,S*.003)
 poly([[-100,0],[112,-17],[85,26],[-70,29]],'#040d19')
 for(let k=-65;k<70;k+=47){poly([[k,0],[k-9,-108]],'#050d19',2);poly([[k-9,-108],[k+50,0],[k-54,0],[k-9,-85]],'#060e1b',.8);poly([[k-34,-71],[k+22,-76]],'#040d19',3);poly([[k-29,-70],[k+22,-74],[k+15,-44],[k+9,-58],[k-12,-40],[k-15,-52],[k-24,-45]],'#0a1725')}
 for(let k=-75;k<80;k+=12){b.fillStyle=k%5?'#946345':'#1e3846';b.fillRect(k,5,4,3)}b.restore()}
 }
 for(let j=0;j<3;j++)for(let side of [0,1]){
 b.save();if(side){b.translate(W,0);b.scale(-1,1)}
 let pts=[[0,0]],extent=lv===2||lv===6?.28:.13
 for(let k=0;k<=90;k++)pts.push([max(0,W*extent*(.7-j*.23+.23*sin(k*.12+j+side)+rand()*.13)),H*k/90])
 pts.push([0,H]);poly(pts,tint+'24',2);poly(pts,['#050c1f66','#030b19aa','#020812'][j]);b.restore()}
 for(let i=0;i<10000;i++){b.fillStyle=rand()<.5?'#ffffff0c':'#00000019';b.fillRect(rand()*W,rand()*H,1.5,1.5)}
 for(let i=0;i<46;i++){
 let x=rand()*W,h=H*(.06+.33*rand()*(.3+abs(x/W-.5))),w=S*(.008+rand()*.036)
 if(lv===1){let pts=[];for(let k=0;k<=20;k++){let y=H-h*k/20,u=x+sin(i+k*.39)*14;pts.push([u,y]);if(k%2)poly([[u,y],[u+cos(k*3)*19,y-22],[u+7,y-7]],'#063c3b')}poly(pts,'#073336',3)}
 if(lv===2||lv===5){let y=lv===5?0:H,t=lv===5?h:H-h;poly([[x-w,y],[x,t],[x+w,y]],tint+'26');poly([[x-w,y],[x,t],[x+w*.2,y]],'#060e27ac');poly([[x-w,y],[x,t]],tint+'55',1)}
 if(lv===4&&i%4===0){poly([[x-2*w,H],[x-w*.6,H-h],[x+w*.6,H-h],[x+w*2,H]],'#100916');poly([[x-w*.6,H-h],[x+w*.6,H-h]],'#ff693f',3)
 for(let j=0;j<45;j++){b.beginPath();b.arc(x+sin(j*.18)*w,H-h-j*H*.006,w*(.45+j/29),0,tau);b.fillStyle='#07071126';b.fill()}}
 }
 }
 g.drawImage(backdrop,0,0,W,H)
 const down=min(1,time/1.7),rise=(1-(1-down)**3)*H*.72
 for(let i=0;i<100;i++){
 let x=(i*.61803%1)*W+sin(time+i)*9,y=H-((i*.337*H+time*(5+i%17)+rise)%H)
 circle(x,y,.6+i%4*.32,i%3?'#ceeefe44':tint+'88')
 if(i%8===0)glow(x,y,9,tint+'55')
 if(down<1){g.beginPath();g.moveTo(x,y);g.lineTo(x,y+38*(1-down));path(tint+'55')}
 }
 if(lv===6)for(let i=0;i<9;i++)circle(W*.5,H*.3,S*(.16+((time*.036+i/9)%1)*.84),'#ff48691c',1.5)
}
function depthInfo(){
 let [name,limit,top,base,tint,hint]=zones[lv-1],start=lv>1?zones[lv-2][1]:0
 const route=tideAt(lv)
 if(route){name=route.name;tint=route.ink;hint=route.hint}
 let m=Math.round(start+(limit-start)*min(1,time/2))
 if(lv!==6)label(name+'   −'+m+' m',W/2,W<600?(broadcast?H*.04+78:95):44,tint,13)
 if(time<3.2||time<alertUntil){
 g.save();g.globalAlpha=min(1,(max(3.2,alertUntil)-time)*2)
 let y=p.y>H*.68?H*.56:H*.8
 let msg=broadcast?rules[broadcast.rule][0]:lv===6?['深淵の聖歌隊','第二楽章　双螺旋','終楽章　天蓋崩落'][phase]:name
 if(route){
  msg=lv===6?[route.species,'第二楽章　深紅の貝','終楽章　鈴の雨'][phase]:route.species
  if(lv===6&&phase)hint=phase===1?'渦の外側で弾が割れる':'線の切れ目へ。足元の輪に注意'
 }
 g.shadowColor='black';g.shadowBlur=8
 label(msg,W/2,y,tint,22)
 label(route?hint:broadcast?rules[broadcast.rule][1]:lv===6&&phase?['','渦の中心から離れろ','縦横の予告線を避けろ'][phase]:hint,W/2,y+24,'#fff4dd',13)
 g.restore()}
}
function shape(d,col,line=0){
 let a=new Path2D(d)
 if(line){g.lineWidth=line;g.strokeStyle=col;g.stroke(a)}
 else{g.fillStyle=col;g.fill(a)}
}
function eye(x,y,k,hue){
 glow(x,y,k*2.2,hue+'a0');circle(x,y,k,'#ffefb2');circle(x,y,k*.76,hue);circle(x,y,k*.43,'#140a20');circle(x-k*.28,y-k*.29,k*.17,'white')
}
function fauna(e){
 if(e.kind>=6)return deepFauna(e)
 let {x,y,rad:k,kind:t}=e
 if(!t){jelly(x,y+k*.4,k/108,T+e.a,.14*sin(T));return}
 g.save();g.translate(x,y);g.scale(k/30,k/30)
 const hue=['','#fc6296','#ff9d34','#ff4a1d','#c879ff'][t]
 glow(0,0,55,hue+'66')
 if(t===1){
 g.rotate(Math.atan2(p.y-y,p.x-x)-Math.PI*.5)
 for(let i=-3;i<=3;i++){g.beginPath();g.moveTo(i*3,6);g.bezierCurveTo(i*4,35,sin(T*6+i)*20,36,9*i,46+cos(i+T*6)*6);path(hue,2)}
 shape('M0 -37 Q-42 -6 -26 8L0 0 26 8 Q42 -6 0 -37',hue)
 shape('M0 -37 Q-26 -5 -10 17L10 17 Q26 -5 0 -37','#73193e')
 shape('M0 -33 L-5 -2 0 7 5 -2Z','#ffc8cd')
 eye(-10,7,6,hue);eye(10,7,6,hue)
 }else if(t===2){
 if(p.x<x)g.scale(-1,1)
 shape('M-16 -6L-45 -23Q-37 0 -45 20L-16 6M-22 -15L-17 -32L6 -20',hue)
 circle(0,0,28,'#431a29');circle(0,0,28,hue,2)
 shape('M-5 7L31 -7L25 22L8 24Z','#080916')
 for(let i=0;i<5;i++)shape('M'+(i*6)+' '+(5-i*2.4)+'l5 -2 -1 10Z','#fff4cd')
 shape('M-4 -23Q4 -54 31 -31',hue,2);glow(31,-31,21,hue);circle(31,-31,5,'#fff09b');eye(6,-10,8,hue)
 }else{
 g.rotate(time*(t===3?.8:-.53)+e.a)
 let n=t===3?16:5
 for(let j=0;j<n;j++){g.rotate(tau/n)
 shape(t===3?'M-5 -17L0 -41L5 -17Z':'M-14 -9Q-10 -35 5 -41L11 -8Z',hue)
 shape('M-4 -10L0 -32L4 -10Z','#43122d')
 circle(0,-24,2,'#ffebba')}
 circle(0,0,20,'#39112c');circle(0,0,17,hue,1.7);eye(0,0,11,hue)
 }
 g.restore()
}
function leviathan(e){
 const k=e.rad/88,t=time,f=phase,col=['#ff9c3c','#f84a78','#ff331a'][f]
 if(e.kind===10)drawWhale(e)
 else {
 g.save();g.translate(e.x,e.y);g.scale(k,k)
 glow(0,0,260,col+'68')
 for(let side of [-1,1]){
 g.save();g.scale(side,1)
 for(let i=0;i<9;i++){
 let z=sin(t*2+i*.75),len=260+i*16+z*37,tip=135-i*45+sin(t*1.7+i)*48
 let d='M44 24 Q140 '+(-140+i*21)+' '+len+' '+tip+' Q180 '+(i*29-126)+' 55 64Z'
 shape(d,'#210e20');shape(d,col+'aa',2)
 }
 for(let i=0;i<6;i++){
 let x=80+i*32+sin(t*2+i)*42,y=158+i*21+cos(t+i)*55
 let d='M45 9 C'+(180+i*34)+' -40 '+(x-92)+' '+(y-24)+' '+x+' '+y
 shape(d,'#20071a',17-i*2);shape(d,col,2)
 }
 for(let j=0;j<4;j++){
 let x=93+j*40,y=sin(t*3+j)*10-15-j*10
 shape('M'+(x-27)+' '+y+'q26 -28 56 0q-30 30 -56 0','#430d28')
 eye(x,y,(j<=f?13:5),col)
 }
 g.restore()}
 for(let j=0;j<3;j++){
 g.save();g.rotate((j%2?-1:1)*t*(.15+f*.08))
 let n=20+j*8
 for(let i=0;i<n;i++){
 g.rotate(tau/n)
 let a=-112+j*20
 shape('M-12 '+a+'l12 '+(-18-(i%3)*7)+' 12 '+(18+(i%3)*7)+' -12 27Z',j===1?col:'#691636')
 shape('M-8 '+a+'l8 -19 8 19',j===1?'#ffefa0':col,1.6)
 }
 g.restore()}
 circle(0,0,76,'#13081b');circle(0,0,76,col,4)
 for(let i=0;i<36;i++){g.rotate(tau/36);shape('M-5 -74L0 '+(-53+sin(t*4+i)*5)+'L5 -74Z','#ffd6a1')}
 let opening=min(1,time*.8)*(dying?dying/1.4:1)
 g.scale(1,max(.04,opening));eye(0,0,47+sin(t*4)*3,col)
 g.rotate(-.12);g.scale(.46,1);circle(0,0,39,'#070414');circle(-10,-17,7,'#fff4cb');g.restore()
 }
 if(e.hit>0)glow(e.x,e.y,e.rad*1.7,'#fff9d0aa')
 let w=min(W*.76,530),y=H<500?65:94
 label((e.kind===10?'鐘喰い鯨':'深淵の聖歌隊')+'   /   '+['Ⅰ','Ⅱ','Ⅲ'][f]+'   ·   6,000 m',W/2,y-10,'#ffe4c8',13)
 g.fillStyle='#321329';g.fillRect((W-w)/2,y,w,6);g.fillStyle=col;g.fillRect((W-w)/2,y,w*max(0,e.h/e.m),6)
 for(let i=1;i<=2;i++){g.fillStyle='#090918';g.fillRect((W-w)/2+i*w/3,y,3,6)}
}
function enterZone(){
 phase=alertUntil=dying=quake=0
 let types=[[0],[1,0],[2,1],[3,0,3],[4,2,1],[5]][lv-1]
 const route=tideAt(lv)
 const mixed=!!broadcast&&!broadcast.practice&&lv!==6
 if(mixed)types=[types[0],(types[0]+2)%5,(types[0]+3)%5]
 if(route){
  types=route.types.slice()
  if(mixed&&types.length===2)types.push(lv===2?1:6)
 }
 const arrivals=mixed?(broadcast.contract?[0,5,12]:[0,9,22]):route?[0,3,7]:[0,0,0]
 types.forEach((kind,i)=>{
 const m=lv===6?(hard?24:18)+(route?3:0):kind>5?3:kind>1?2:1
 const rad=lv===6?min(W*.175,H*.15,130):min(S*(kind>5?.063:.052),kind>5?42:34)
 en.push({kind,slowSpiral:kind===3&&i===2,h:m,m,rad,x:W/2,y:H*.3,
  a:i*tau/types.length+(broadcast?.random||r)()*.5,cd:(lv===6?1.25:1.8)+i*.75,hit:0,turn:0,aim:null,arrival:arrivals[i]})
 })
 if(lv===6)roar()
}
function roar(){
 quake=.45;alertUntil=time+2.9
 voice(82,2,.2,26,'triangle');voice(170,1.3,.22,0,'noise');tone(350,1.6,.08,52)
}
function shoot(e,a,s=1,split=false,curve=0){
 let v=s*(broadcast?rules[broadcast.rule][3]:1)*(hard?1.25:1)*min(205,max(80,S*.19))
 notes.push({x:e.x,y:e.y,vx:v*cos(a),vy:v*sin(a),life:9,red:true,curve,split:split?.84:0})
}
function diveLine(e){
 const d=min(.68*S,hypot(p.x-e.x,p.y-e.y)+S*.18)
 return {x:e.x,y:e.y,toX:max(28,min(W-28,e.x+d*cos(e.aim))),toY:max(85,min(limits().bottom,e.y+d*sin(e.aim))),age:0}
}
function drift(e,t,dt){
 if(t>=6)return deepDrift(e,t,dt)
 const a=e.motion??0
 const angle=e.a+a
 e.motion=a+dt*[.51,.87,.55,.37,.63,.48][t]*(hard?1.14:1)
 if(t===5){
  e.x=W*(.5+[.15,.24,.20][phase]*sin(angle))
  e.y=max(H*.29,96+e.rad*.68)+cos(angle*2)*H*(phase===1?.105:.035)
  return
 }
 let x=.5+.34*sin(angle),y=.42+.19*cos(angle*1.5+stage+t)
 if(t===0)y=.42+.19*cos(angle*1.5+stage)+.037*sin(angle*6)
 if(t===1){x=.5+.39*Math.tanh(1.8*sin(angle));y=.38+.16*sin(angle*2)}
 if(t===2){x=.5+.39*sin(angle);y=.33+.14*cos(angle*2)}
 if(t===3){x=.5+.33*cos(angle);y=.46+.22*sin(angle)}
 if(t===4){x=.5+.35*sin(2*angle);y=.44+.24*sin(angle)}
 const blend=e.returning?min(1,dt*3):1
 e.x+=(x*W-e.x)*blend;e.y+=(y*H-e.y)*blend
}
function salvo(e){
 if(e.kind>=6)return singScore(e)
 const t=e.kind,a=e.aim,n=e.turn++
 const ring=(count,offset,s,split=false)=>{for(let i=0;i<count;i++)shoot(e,offset+tau*i/count,s,split)}
 if(t===0){
  if(lv===1&&n%3===0)bloom(e,5,a,.14)
  else ring(hard?9:7,a+(n%2?.34:0),.98)
  if(n%2)for(let j=-1;j<=1;j++)shoot(e,a+j*.17,1.46)
 }
 if(t===1)for(let i=-2;i<=2;i++){
  shoot(e,a+i*.235,1.43)
  shoot(e,a+i*.235,.96,false,n%2?-i*.15:i*.12)
 }
 if(t===2){
  if(e.line){e.dash=e.line;e.line=null;shoot(e,a-.55,1.2);shoot(e,a+.55,1.2)}
  else for(let j=0;j<5;j++)shoot(e,a,2.55-j*.33)
 }
 if(t===3){
  const dir=n%8<4?1:-1
  ring(hard?5:4,dir*(n%4)*.39+e.a,1.06)
  if(n%4===3)shoot(e,a,1.65)
 }
 if(t===4){
  if(n%2)for(let j=-3;j<=3;j++)shoot(e,a+j*.32,1.3,false,-j*.21)
  else if(n%4===2)bloom(e,5,a,-.24)
  else ring(hard?7:6,a,1,true)
 }
 if(t===5){
 if(!phase){if(n%2===0)bloom(e,6,n*.21,.21);else ring(15,n*.21,1.16);for(let j=-1;j<=1;j++)shoot(e,a+j*.16,1.6)}
 if(phase===1){ring(5,n*.36,1.2);ring(5,-n*.36,.85);if(n%2)for(let j of [-.23,0,.23])shoot(e,a+j,1.78)}
 if(phase===2){for(let o of e.rain)shoot(o,o.a,1.6);if(n%3===2)bloom(e,7,n*.24,-.22);else ring(12,n*.24,1.15);shoot(e,a,1.85)}
 }
 e.cd=[2.16,2.23,1.94,e.slowSpiral?.84:.68,2.02,[1.26,.55,1.1][phase]][t]*(hard?.76:1);e.aim=null;e.rain=null
 tone(t===5?75:115+t*22,.24,.045,42)
}
function encounter(dt){
 let boss=lv===6
 for(let e of en){
 let t=e.kind
 if(e.arrival>time)continue
 if(e.h<=0){e.wait-=dt;if(e.wait>0)continue;e.h=e.m;e.cd=1.3;e.a+=2;e.score=e.aim=e.dash=e.line=null;e.returning=false}
 if(boss){
 let f=e.h<=e.m/3?2:e.h<=2*e.m/3?1:0
 if(f>phase){phase=f;roar();notes=notes.filter(o=>!o.red);e.score=e.aim=null;e.cd=1.05;e.turn=0;burst(e.x,e.y,'#ffc28a',42)}
 e.rad=min(W*.175,H*.15,130)
 }
 e.cd-=dt*((curtain&&e.aim===null&&!e.dash) ? .48 : 1);e.hit-=dt
 if(e.dash){
  const d=e.dash,u=min(1,(d.age+=dt)/.54)
  e.x=d.x+(d.toX-d.x)*u;e.y=d.y+(d.toY-d.y)*u
  g.beginPath();g.moveTo(d.x,d.y);g.lineTo(e.x,e.y);path('#ff91396b',7)
  if(u===1){e.dash=null;e.returning=true}
 }else if(e.aim===null||t===3||t===5&&phase===1)drift(e,t,dt)
 if(e.cd<(t>=6?1:t===2?.84:t===3?.2:boss?.7:.51)&&e.aim===null){
 e.aim=Math.atan2(p.y-e.y,p.x-e.x)
 if(t===2&&e.turn%2===1)e.line=diveLine(e)
 if(t>=6)writeScore(e)
 if(t===5&&phase===2){
  e.rain=[]
  const side=e.turn%2===1,fromRight=e.turn%4===3,size=side?H:W
  for(let z=(broadcast?.random||r)()*55;z<size;z+=max(56,size/17))
   e.rain.push(side?{x:fromRight?W:0,y:z,a:fromRight?Math.PI:0}:{x:z,y:0,a:Math.PI/2})
 }
 }
 if(e.aim!==null){
 g.save();g.setLineDash([6,7])
 if(t>=6)showScore(e)
 else if(e.line){
  const d=e.line
  g.beginPath();g.moveTo(e.x,e.y);g.lineTo(d.toX,d.toY);path('#ffb059',3)
  circle(d.toX,d.toY,e.rad,'#ff9c56',2)
 }else if(t===2||t===1||boss&&phase!==1){
 for(let j of t===1?[-.47,0,.47]:[0]){
 g.beginPath();g.moveTo(e.x,e.y);g.lineTo(e.x+cos(e.aim+j)*(W+H),e.y+sin(e.aim+j)*(W+H));path('#ff987c90',1.6)}
 }
 if(e.rain)for(let o of e.rain){g.beginPath();g.moveTo(o.x,o.y);g.lineTo(o.x+cos(o.a)*(W+H),o.y+sin(o.a)*(W+H));path('#ff5e6466',2)}
 g.restore()
 }
 if(e.cd<=0)salvo(e)
 if(hypot(p.x-e.x,p.y-e.y)<e.rad+7&&!insideOpening())hurt()
 if(state!=='play')return
 if(boss)leviathan(e);else fauna(e)
 if(!boss&&e.m>1){
  for(let j=0;j<e.m;j++){
   const x=e.x+(j-(e.m-1)/2)*9,y=e.y-e.rad-10
   circle(x,y,4,'#061324');circle(x,y,2.6,j<e.h?'#ffe29c':'#6b484f')
  }
 }
 circle(e.x,e.y,e.rad+3,e.hit>0?'white':e.aim!==null?'#ffb061':'#ff594977',1.5)
 }
}
