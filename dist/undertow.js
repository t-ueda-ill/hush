// A route belongs to this dive, not the save. Broadcasts own their own route.
// Each fork introduces one voice. The whale reprises them in combinations.
const undertows={
 2:{name:'月鏡回廊',ink:'#85f6fc',sea:'#1c5269',species:'鏡エイ',types:[6,0],hint:'左右の光が交わる前に、線の外へ',
    gate:['折り鏡','菱形を追って横波を２回抜ける',[.4,.6],true],
    story:['水晶に、私の知らない私が映る。','妹の手を引いて歩く、白髪の老人だ。'],
    seal:'鏡印',gift:'６音以上の全音反撃で、基本攻撃をもう一度放つ'},
 3:{name:'合葬港',ink:'#ffca90',sea:'#55403a',species:'墓守ヤドカリ',types:[7,1],hint:'足元に輪が出たら離れ、花弁の間へ',
    gate:['弔いの浮標','中央を通り、反対側の菱形へ',[.28,.5,.72],false],
    story:['港の墓には、どれも二人分の名がある。','妹の名の隣に、私の名も彫られていた。'],
    seal:'錨印',gift:'３音反撃の跡に、赤い弾を消す結界を１秒残す'},
 4:{name:'鳴釜の淵',ink:'#ff916d',sea:'#6b2427',species:'溶岩オウムガイ',types:[8,3,0],hint:'外側の弾が二つに割れる。内側へ',
    gate:['炎の踏み石','中央から一歩外へ、次は２列戻る',[.5,.69,.31],true],
    story:['窯の口から子守歌が漏れてくる。','売れ残った声は、ここで燃やすのだ。'],
    seal:'炉印',gift:'全音反撃の瞬間に赤い弾を５発消すと、敵の足元が爆発'},
 5:{name:'夜渡りの環',ink:'#dfbaff',sea:'#39295b',species:'星渡り',types:[9,2,6],hint:'流星の予告線がない列を探せ',
    gate:['星の渡し','小さく左右に切り返して４列を抜ける',[.37,.59,.41,.63],false],
    story:['星の間を白い鯨が泳いでゆく。','鯨が口を開くたび、妹の鈴が鳴った。'],
    seal:'星印',gift:'白い菱形を通るたびに１音補充。所持上限まで'},
 6:{name:'白鯨聖堂',ink:'#f8dfa5',sea:'#253856',species:'鐘喰い鯨',types:[10],hint:'両翼の光に注意。輪が出たら離れろ',
    gate:['白夜の鐘','４つの鐘を順にくぐる',[.33,.57,.68,.44],true],
    story:['鯨の舌に、鈴がひとつ縫い付けてある。','「兄さん。糸を切って。私が私の声で話せるように」']},
 7:{story:['最後の糸が切れた。「おやすみ、兄さん」','海底に、あの日の続きを聞きに来たのだ。']}
}
function tideAt(level){
 if(level===7&&p?.tides?.length===5)return {story:['鈴を握って水面に顔を出した。','岸で妹が手を振っている。私と同じ白髪だ。']}
 return (broadcast?broadcast.alt:p?.tides?.includes(min(level,6)))?undertows[level]:undefined
}
function goUndertow(){
 if(state!=='shop'||broadcast||lv<1||lv>=6)return
 ;(p.tides??=[]).push(lv+1)
 chapter(lv+1)
}
function routeButton(){
 const u=undertows[lv+1]
 const reward=lv===5?'別の結末へ。全５海域を異潮で渡ると、さらに結末が変わる。':
  '突破で'+u.seal+'を刻む'+(p.seal?'（'+undertows[p.seal].seal+'と交代）':'')+'。'+u.gift+'。'
 return '<button class="card offer" style="border-color:'+u.ink+';background:#24233c" data-action="goUndertow">'+
  '<b style="color:'+u.ink+'">異潮へ　'+u.name+'　›</b><span>強敵：'+u.species+'　／　'+u.hint+'</span><span class="fusion">'+reward+'</span></button>'
}
function sealText(){
 return !p?.seal?'':'<div style="color:'+undertows[p.seal].ink+'">'+undertows[p.seal].seal+'　'+undertows[p.seal].gift+'</div>'
}

// Fixed, downsampled architecture on the layer's cached canvas.
function inlay(b,u){
 b.save()
 b.translate(W*.5,H*.39)
 const k=S/400
 b.scale(k,k)
 b.strokeStyle=u.ink+'38';b.lineWidth=1.25
 for(const side of [-1,1]){
  b.save();b.scale(side,1)
  for(let i=0;i<6;i++){
   const x=90+32*i
   b.beginPath();b.moveTo(x,500);b.lineTo(x,-15-i*9)
   b.quadraticCurveTo(x,-95-i*8,0,-132-i*18)
   b.stroke()
   b.fillStyle=u.ink+'0c';b.fillRect(x-7,-15-i*9,9,465)
  }
  b.restore()
 }
 b.rotate(Math.PI/8)
 for(let i=0;i<12;i++){
  b.rotate(tau/12);b.beginPath();b.moveTo(0,-12);b.lineTo(-14,-48);b.lineTo(0,-75)
  b.lineTo(14,-48);b.closePath();b.stroke()
 }
 for(const rad of [28,75,82]){b.beginPath();b.arc(0,0,rad,0,tau);b.stroke()}
 b.restore()
}

function deepDrift(e,t,dt){
 const a=e.a+(e.motion||0)
 e.motion=(e.motion||0)+dt*[.75,.4,.6,.48,.49][t-6]*(hard?1.1:1)
 let x=.5,y=.4
 if(t===6){x+=.34*sin(a);y+=.2*cos(2*a)}
 if(t===7){x+=.31*Math.tanh(sin(a)*2);y=.56+.13*sin(a*3)}
 if(t===8){const r=.21+.1*cos(a*2);x+=r*cos(a*2);y+=r*.72*sin(a*2)}
 if(t===9){x+=.28*sin(a*2);y=.38+.16*sin(a*3)}
 if(t===10){x+=(.18+phase*.04)*sin(a);y=.31+.065*sin(2*a)}
 e.x=x*W;e.y=max(min(106,H*.25),y*H)
}
// Telegraph and shot share a frozen score. No random re-aim at release.
function writeScore(e){
 const t=e.kind,n=e.turn,score=e.score=[]
 const point=(x,y)=>({x:max(15,min(W-15,x)),y:max(18,min(H-18,y))})
 const fork=(origin,a,s,split=false,curve=0)=>score.push({...origin,a,s,split,curve})
 const origin=point(e.x,e.y)
 function mirrors(){
  for(const side of [-1,1]){
   const source=point(e.x+side*S*.23,e.y+S*.05)
   const aim=Math.atan2(p.y-source.y,p.x-source.x)
   for(let j=-1;j<=1;j++)fork(source,aim+j*.29,j?1.18:1.62)
  }
 }
 function flower(){
  const o=point(p.x,p.y)
  for(let j=0;j<12;j++)fork(o,j*tau/12+n*.28,j%2?.91:1.23)
 }
 function spiral(){
  const flip=n%2?1:-1
  for(let j=0;j<8;j++){
   const a=e.aim+j*tau/8
   fork(origin,a,j%2?.85:1.28,j%2===0,flip*.39)
  }
 }
 function meteor(){
  const vertical=n%2===0,rev=n%4>1
  const bounds=limits(),length=vertical?W:bounds.bottom-bounds.top
  const count=max(4,min(14,Math.floor(length/54))),pitch=length/count
  for(let j=0;j<count;j++){
   if((j+n)%4===1)continue
   const v=(j+.5)*pitch
   fork(vertical?{x:v,y:rev?H:0}:{x:rev?W:0,y:bounds.top+v},
        (vertical?Math.PI/2:0)+(rev?Math.PI:0),1.75)
  }
 }
 if(t===6)mirrors()
 if(t===7)flower()
 if(t===8)spiral()
 if(t===9){meteor();fork(origin,e.aim,1.45)}
 if(t===10){
  if(phase===0){if(n%2)flower();else mirrors()}
  if(phase===1){spiral();if(n%2)mirrors()}
  if(phase===2){meteor();if(n%2)flower();else mirrors()}
  for(let i=0;i<8;i++)fork(origin,n*.3+i*tau/8,.79)
 }
}
function showScore(e){
 const horizon=max(0,e.cd)
 g.save()
 for(const o of e.score){
  const onEdge=o.x===0||o.y===0||o.x===W||o.y===H
  const reach=onEdge?W+H:min(S*.37,165)
  const endX=o.x+cos(o.a)*reach,endY=o.y+sin(o.a)*reach
  g.beginPath();g.moveTo(o.x,o.y);g.lineTo(endX,endY)
  path(onEdge?'#ff8e8c7a':'#ffad805e',onEdge?2:1.4)
  if(o.split)circle(endX,endY,4,'#ffc282',1.5)
 }
 g.setLineDash([])
 // A closing ring at each off-body source indicates the remaining time.
 const drawn=new Set()
 for(const o of e.score){
  if(o.x===e.x&&o.y===e.y||o.x===0||o.y===0||o.x===W||o.y===H)continue
  const key=o.x+'/'+o.y
  if(drawn.has(key))continue
  drawn.add(key);circle(o.x,o.y,9,'#ff9a6e',2)
  circle(o.x,o.y,12+30*horizon,'#ffcca2',1.6)
 }
 g.restore()
}
function singScore(e){
 if(!e.score)writeScore(e)
 for(const o of e.score){
  shoot(o,o.a,o.s,o.split,o.curve)
  if(!o.split)notes.at(-1).petal=e.turn%2?2:1
 }
 e.score=null;e.aim=null;e.turn++
 const delay=[2.25,2.75,2.42,2.9,[1.93,1.77,1.88][phase]][e.kind-6]
 e.cd=delay*(hard?.85:1)
 tone([440,175,98,587,73][e.kind-6],.42,.052,67)
}

function deepFauna(e){
 const t=e.kind,hue=undertows[t-4].ink,k=e.rad/30
 g.save();g.translate(e.x,e.y);g.scale(k,k)
 glow(0,0,59,hue+'52')
 if(t===6){
  g.rotate(.26*sin(T*2))
  for(const dir of [-1,1]){
   g.save();g.scale(dir,1+.12*sin(T*5))
   shape('M0 -25 Q25 -9 54 -23 Q45 9 0 22Z','#214468')
   shape('M0 -25 Q25 -9 54 -23 Q45 9 0 22',hue,2)
   shape('M3 13 L43 -15 L11 -7Z',hue+'9c')
   g.restore()
  }
  shape('M0 10 Q-8 39 4 53',hue,2)
 }
 if(t===7){
  for(const d of [-1,1]){
   g.save();g.scale(d,1)
   for(let i=0;i<3;i++){g.rotate(.19);shape('M14 2 L31 0 L42 16',hue,3)}
   shape('M18 -13 Q42 -33 44 -11 L33 -15 L42 -3 Q21 -1 18 -13',hue)
   g.restore()
  }
  circle(0,-4,27,'#73323a');circle(0,-4,27,hue,2)
  shape('M0 -4 A8 8 0 1 1 -8 -14 A16 16 0 1 1 -14 14',hue,3)
 }
 if(t===8){
  g.rotate(-T*.65)
  for(let i=0;i<9;i++){
   g.rotate(tau/9)
   shape('M-2 0 Q-29 -18 -2 -39 Q6 -31 6 -20Z','#6d2032')
   shape('M-2 0 Q-29 -18 -2 -39 Q6 -31 6 -20',hue,2)
  }
 }
 if(t===9){
  for(let i=0;i<4;i++){
   g.rotate(tau/4)
   shape('M-15 0 L0 -45 L15 0','#613486')
   shape('M-15 0 L0 -45 L15 0',hue,2)
   circle(0,-27,3,'#fff8dc')
  }
 }
 eye(0,2,10,hue)
 g.restore()
}
function drawWhale(e){
 const ink=['#ffdf99','#c699ff','#ff8272'][phase],k=e.rad/80
 g.save();g.translate(e.x,e.y);g.scale(k,k)
 glow(0,0,262,ink+'59')
 for(const side of [-1,1]){
  g.save();g.scale(side,1)
  const arch=sin(T*1.7)*21
  g.save();g.rotate(.13*sin(T*1.8))
  for(let i=4;i>=0;i--){
   const end=298-30*i,tip=-106+i*65+arch
   const d='M26 -28 Q172 -80 '+end+' '+tip+' Q175 '+(tip-20)+' 29 51Z'
   shape(d,'#102139');shape(d,ink,1.7)
   shape('M35 0 Q161 -45 '+(end-22)+' '+(tip+1),ink+'88',3)
   g.rotate(.04)
  }
  g.restore()
  shape('M0 -81 Q111 -80 144 -13 Q117 79 0 86Z','#c0d6da')
  shape('M0 -55 Q115 -51 119 -14 Q101 56 0 75Z','#28405a')
  shape('M0 -81 Q111 -80 144 -13 Q117 79 0 86',ink,3)
  for(let j=0;j<7;j++){
   const x=12+j*12
   shape('M'+x+' 4 l18 9 -14 '+(55-j*5),ink+'bc',3)
  }
  eye(96,-15,11,ink)
  g.restore()
 }
 circle(0,0,78,'#0d1b2b');circle(0,0,78,ink,3)
 for(let j=0;j<18;j++){
  g.rotate(tau/18)
  shape('M-8 -70L0 -52L8 -70Z',ink)
 }
 g.rotate(.2*sin(T*3));g.scale(1,max(.1,dying?dying/1.4:1))
 circle(0,29,12,ink)
 shape('M-42 23 Q-30 10 -29 -14 A29 29 0 1 1 29 -14 Q30 10 42 23Z',ink)
 shape('M-40 22 L40 22','#fff7d5',5)
 eye(0,-8,17,'#cc3848')
 g.restore()
}
