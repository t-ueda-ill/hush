// A moving row of pearls has a regular set of openings. Positions are
// recomputed from game time so the guide and collision always agree.
const patterns=[
 ['真珠の波','白い菱形に中心を合わせる',[.5],false],
 ['鏡の潮','左右にずれる隙間を追う',[.36,.64],false],
 ['沈船の鎖','横から来る鎖をくぐる',[.65,.35],true],
 ['火の綾','波を抜けて元の列に戻る',[.35,.65,.35],false],
 ['星の織機','横波の隙間を順にたどる',[.3,.5,.7],true],
 ['葬送の三重奏','白い印を追って三重の波を抜ける',[.66,.34,.52],false]
]
let curtain=null,nextCurtain=0,passes=0,cycle=0
function resetCurtain(){
 curtain=null;cycle=0;nextCurtain=lv===6?3.6:5.8
}
function beginCurtain(){
 const route=tideAt(lv)
 const [title,hint,order,side]=route?.gate||patterns[lv-1]
 const horizontal=lv===6?(cycle%2===1)!==side:side
 const flip=(stage+cycle)%2===1
 const delay=hard?.98:1.18
 curtain={title,hint,horizontal,delay,start:time,reverse:lv>1&&flip,
  duration:hard?2.85:3.35,
  rows:order.map((value,i)=>({offset:flip?1-value:value,index:i,resolved:false}))}
 cycle++
 nextCurtain=time+10
 tone(659,.65,.07);tone(988,.8,.03)
}
function gateGeometry(w,row){
 const side=w.horizontal,bounds=limits()
 const low=side?bounds.top:12,span=side?bounds.bottom-low:W-24
 const count=max(1,Math.round(span/350))
 const pitch=span/count
 const gap=min(pitch*.23,max(hard?35:42,S*(hard?.075:.099)))
 const age=time-w.start-1.4-row.index*w.delay
 const progress=age/w.duration
 const along=side?W:H
 const front=(w.reverse?1-progress:progress)*(along+100)-50
 return {low,pitch,gap,age,progress,front,span,count}
}
function drawGate(x,y,side,size,alpha){
 g.save();g.translate(x,y);if(side)g.rotate(Math.PI/2)
 g.globalAlpha=alpha
 g.beginPath()
 for(let dir of [-1,1]){
  const edge=dir*(size-7)
  g.moveTo(edge-dir*7,-7);g.lineTo(edge,0);g.lineTo(edge-dir*7,7)
 }
 path('#c1fff2',2)
 g.rotate(Math.PI/4);g.strokeStyle='#f4fff8';g.lineWidth=2
 g.strokeRect(-5,-5,10,10)
 g.restore()
}
function drawCurtain(w,row){
 const {low,pitch,gap,age,progress,front,span,count}=gateGeometry(w,row)
 if(age< -1.4||progress>1)return
 const side=w.horizontal,sign=w.reverse?-1:1
 const axis=side?p.y:p.x,forward=side?p.x:p.y
 const guide=side?(w.reverse?W-32:32):(w.reverse?limits().bottom-24:limits().top+26)
 const u=(axis-low)/pitch-row.offset
 const miss=abs(u-Math.round(u))*pitch
 const preview=age<0
 const axisEnd=side?H:W
 const paint=row.index%2?'#e174ff':'#ffae44'
 const position=preview?guide:front
 // Sweep relative motion between frames. On a wide screen even at 60 fps
 // a horizontal row can otherwise step over a stationary player.
 const prev=row.previous
 const sweep=prev&&prev.width===W&&prev.height===H&&!preview
 const da=sweep?axis-prev.axis:0,df=sweep?forward-prev.forward-(front-prev.front):0
 const speed2=da*da+df*df
 if(!preview)row.previous={axis,forward,front,width:W,height:H}
 const amp=min(31,S*.064)
 // Scallops meet at the marked openings; the centers are always on the front.
 const wave=v=>position+sign*amp*(1-cos(tau*((v-low)/pitch-row.offset)))*.5
 g.save()
 const step=axisEnd/Math.ceil(axisEnd/14)
 for(let v=0;v<=axisEnd+.1;v+=step){
  const k=(v-low)/pitch-row.offset
  if(abs(k-Math.round(k))*pitch<gap)continue
  const d=wave(v),x=side?d:v,y=side?v:d
  if(preview){
   g.globalAlpha=.25+.18*sin(age*10);circle(x,y,3,paint);continue
  }
  g.beginPath();g.moveTo(x,y);g.lineTo(side?x-sign*24:x,side?y:y-sign*24)
  path(paint+'55',3)
  circle(x,y,11,paint+'30');circle(x,y,8,'#10091a');circle(x,y,6.5,paint);circle(x,y,3,'#fff4de')
  const du=axis-v,dv=forward-d
  const t=speed2?min(1,max(0,(du*da+dv*df)/speed2)):0
  if(hypot(du-t*da,dv-t*df)<11.5){
   row.resolved=true
   if(!w.hit&&p.inv<=0){hurt();w.hit=true}
   if(state!=='play'){g.restore();return}
  }
 }
 g.globalAlpha=1
 for(let j=0;j<count;j++){
  const v=low+(j+row.offset)*pitch
  if(preview){
   g.beginPath()
   g.moveTo(side?0:v,side?v:0);g.lineTo(side?W:v,side?v:H)
   path('#aeffea26',max(10,gap*2-22))
  }
  drawGate(side?position:v,side?v:position,side,gap,preview?.78:1)
 }
 g.restore()
 if(!preview&&!row.resolved&&sign*(front-forward)>=0){
  row.resolved=true
  if(miss<gap-10){
   passes++;points+=120
   if(p.seal===5)p.n=min(p.cap,p.n+1)
   fx.push({x:p.x,y:p.y-22,title:'◇ +120',col:'#baffe9',life:.72})
   tone(660*2**(row.index/4),.42,.067)
  }
 }
}
function barrage(){
 if(!curtain&&time>=nextCurtain&&(lv===6||(broadcast?time<(broadcast.duration||36)-7:time<10)))beginCurtain()
 const w=curtain
 if(!w)return
 if(time>w.start+1.4+w.duration+(w.rows.length-1)*w.delay){curtain=null;return}
 if(time-w.start<1.4){
  const y=p.y>H*.5?H*.34:H*.66
  g.save();g.fillStyle='#030d1acf';g.fillRect(W/2-135,y-24,270,55)
  label(w.title,W/2,y,'#ffcf84',17)
  label(w.hint,W/2,y+19,'#d7fff6',12);g.restore()
 }
 for(let row of w.rows){
  drawCurtain(w,row)
  if(state!=='play')return
 }
}

// Varying radial speed traces a scalloped flower as the volley expands.
function bloom(e,petals,angle,twist){
 const count=petals*(hard?7:6)
 for(let i=0;i<count;i++){
  const a=tau*i/count,lobe=(1+cos(petals*a))*.5
  shoot(e,a+angle,.67+.75*lobe,false,twist)
  notes.at(-1).petal=lobe>.6?1:2
 }
}
function petal(o){
 const x=o.x,y=o.y,col=o.petal===1?'#ff597e':'#ff915e'
 g.save();g.translate(x,y);g.rotate(Math.atan2(o.vy,o.vx))
 g.beginPath();g.moveTo(-o.life*2.6,0);g.lineTo(0,0);path(col+'6e',3)
 g.scale(1.35,.84)
 circle(0,0,8,'#29091c');circle(0,0,6.5,col);circle(1,0,3.2,'#ffead9')
 g.restore()
}

// Only ordinary hits are suppressed at the opening. The pearls keep their
// own collision check even when a second wave is close.
function insideOpening(){
 const w=curtain
 if(!w)return false
 const side=w.horizontal
 for(const row of w.rows){
  const {age,front,low,pitch,gap}=gateGeometry(w,row)
  if(age<0||abs(front-(side?p.x:p.y))>38)continue
  const k=((side?p.y:p.x)-low)/pitch-row.offset
  if(abs(k-Math.round(k))*pitch<gap-10)return true
 }
 return false
}
