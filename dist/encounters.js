// 漂流通信. All choices and counters live on the current diver. The radio,
// contracts and practice never roll an offer or spend a draw from their seed.
const sideJobs=[
 ['迷い子の灯','動く子クラゲの輪の中に合計５秒とどまる。','波にさらわれた小さな灯が、あなたの後ろで一度またたいた。'],
 ['眠り真珠','２つの貝を順に訪ね、輪の中で反撃せず各1.5秒待つ。','貝は音を立てずに開いた。真珠の中で誰かが眠っている。'],
 ['瓶の手紙','瓶を拾って港に届ける。途中で被弾したら拾い直し。','宛名はもう読めない。それでも港で待つ人がいた。'],
 ['潮待ちの鐘','鐘の輪が縮んで白くなる間に中にいる。５回のうち２回鳴らす。','二つの音が重なると、海面の月が一つに戻った。'],
 ['沈船の命綱','１つ目に触れてから10秒以内に、４つの浮標を順につなぐ。','綱の端を引くと、暗い船倉から歌が返ってきた。'],
 ['水底の合図','最初の輪で３音反撃。次の輪で全音反撃を放つ。','短い音と長い音。沈んだ町が、同じ合図を返してくれた。'],
 ['水門の鍵','白い◇を２列通過して鍵を作り、緑の水門まで運ぶ。','錆びた水門が百年ぶりに動き出した。'],
 ['青い種','この層で水色の音を６つ拾い、動く苗床に触れる。拾った音は使ってもよい。','光る藻が闇を押し分けて、細い道を作った。']
]
// Each reward competes for one of two independent slots. Effects survive
// ordinary gear swaps; using the same trigger twice never stacks.
const shipmates=[
 ['針の双子','３音反撃を続けると、２回ごとに近い敵２体へ落雷。'],
 ['灯守','水色の音を４つ拾うごとに、１秒間、自機の近くの赤い弾を消す。'],
 ['船尾の歌姫','３音反撃の直後に全音反撃を使うと、移動した跡が３回爆発。'],
 ['渡し守','白い◇を通るたびに、遠くの水色の音もすべて引き寄せる。'],
 ['走り蟹','前回の反撃地点から離れると、次の反撃時にその地点から貫通光線を放つ。'],
 ['真珠細工師','反撃した瞬間に赤い弾を５発以上消すと、その場に２秒間の結界を残す。'],
 ['深海の指揮者','９音以上の全音反撃で敵に波紋を３つ重ねる。所持上限が６音なら６音で発動。'],
 ['冬を呼ぶ魚','被弾時、画面内の赤い弾が半分の速さになる。金・紫の弾幕は対象外。']
]
function jobAt(level=lv){return p?.jobs?.[level]}
function selectRequest(id){
 if(state!=='shop'||broadcast||lv<1||lv>4||!Number.isInteger(id)||Math.floor(id/2)!==lv-1)return
 const jobs=p.jobs??={}
 if(jobs[lv+1]?.id===id)delete jobs[lv+1]
 else jobs[lv+1]={id,count:0,held:0,startHits:hits,startNotes:earned,startGates:passes}
 market()
}
function recruit(id){
 const j=jobAt()
 if(state!=='shop'||broadcast||!j?.done||j.claimed||!Number.isInteger(id)||Math.floor(id/2)!==lv-2)return
 const mates=p.mates??=[null,null]
 mates[id%2]=id
 j.claimed=true;fxSound('deal');market()
}
const requestActions={selectRequest,recruit}
const mateName=id=>(id%2?'守り手':'歌い手')+'・'+shipmates[id][0]
function requestsPanel(){
 if(broadcast)return ''
 const j=jobAt(),future=jobAt(lv+1)
 let s=''
 if(j){
  s='<div class="signal-history">'+(j.done?'✓ '+sideJobs[j.id][0]+'　'+sideJobs[j.id][2]:sideJobs[j.id][0]+'　未達成。依頼の失敗で失うものはありません。')+'</div>'
  if(j.done&&!j.claimed){
   s+='<div class="signal-prompt">お礼に１人を仲間に　<span>同じ役は交代。選べるのは今だけ</span></div><div class="signal-pair">'
   for(const id of [2*lv-4,2*lv-3]){
    const prev=p.mates?.[id%2]
    s+='<button class="signal-choice" data-action="recruit" data-index="'+id+'"><b>'+mateName(id)+'</b>'+shipmates[id][1]+(prev!=null?'<em>'+shipmates[prev][0]+'と交代</em>':'')+'</button>'
   }
   s+='</div>'
  }
 }
 if(p.mates)s+='<div class="signal-history">同行中　'+p.mates.filter(id=>id!=null).map(mateName).join(' ／ ')+'</div>'
 if(lv<=4){
  s+='<div class="signal-prompt">漂流通信　<span>次の層で１件だけ。達成で仲間を選べる</span></div><div class="signal-pair">'
  for(const id of [lv*2-2,lv*2-1]){
   const on=future?.id===id
   s+='<button class="signal-choice" data-action="selectRequest" data-index="'+id+'" aria-pressed="'+on+'"><b>'+(on?'✓ ':'＋ ')+sideJobs[id][0]+'</b>'+sideJobs[id][1]+'</button>'
  }
  s+='</div>'+(future?'<div class="signal-history">受信中：'+sideJobs[future.id][0]+'　／　もう一度押すと解除</div>':'')
 }
 return s?'<div class="signals">'+s+'</div>':''
}
function requestInventory(){
 if(broadcast||!p?.jobs)return ''
 const j=jobAt(),done=Object.values(p.jobs).filter(x=>x.done).length
 const job=j&&!j.done&&!j.failed?'<div>'+sideJobs[j.id][0]+'：'+sideJobs[j.id][1]+'</div>':''
 return '<div class="signals">漂流通信　'+done+' 件達成'+job+(p.mates||[]).filter(id=>id!=null).map(id=>'<div><b>'+mateName(id)+'</b>　'+shipmates[id][1]+'</div>').join('')+'</div>'
}
function requestPosition(j){
 const low=limits().top,high=limits().bottom
 // Keep every objective within a short swim, even on ultrawide displays.
 const dx=min(W*.28,255),dy=min((high-low)*.33,150)
 const x=W*.5,y=(low+high)*.5
 const at=(u,v)=>({x:x+u*dx,y:y+v*dy,r:min(76,max(37,S*.119))})
 const step=j.count
 switch(j.id){
  case 0:return at(.8*sin(time*.72),.68*cos(time*.93))
  case 1:return step?at(.86,.24):at(-.75,-.5)
  case 2:return step?at(.96,-.65):at(-.92,.65)
  case 3:return at(sin((j.beat+1)*2.4)*.7,.68*cos(j.beat*2))
  case 4:return at(...[[-.91,.5],[-.5,-.86],[.87,-.6],[.58,.91]][step])
  case 5:return step?at(.71,-.37):at(-.63,.7)
  case 6:return at(0,-.72)
  case 7:return at(sin(time*.89),.74*cos(time*.67))
 }
}
function onSignal(j){const o=requestPosition(j);return hypot(p.x-o.x,p.y-o.y)<=o.r}
function signalComplete(j){
 if(j.done)return
 j.done=true;fxSound('select')
 fx.push({x:W/2,y:H*.55,title:'依頼達成　'+sideJobs[j.id][0],col:'#caffb7',life:1.2})
}
function crewState(){
 if(!p.voyage||p.voyage.level!==lv)p.voyage={level:lv,notes:earned,hits,passes,quick:0,shield:0}
 return p.voyage
}
function requestShot(quick,shot,removed,R){
 if(broadcast)return
 const j=jobAt()
 if(j&&!j.done){
  if(j.id===1)j.held=0
  if(j.id===5&&quick===(j.count===0)&&onSignal(j)){
   if(++j.count===2)signalComplete(j);else tone(690)
  }
 }
 if(!p.mates)return
 const v=crewState(),[voice,guard]=p.mates
 v.quick=quick?v.quick+1:0
 const ink='#d9ff9b'
 if(voice===0&&v.quick>0&&v.quick%2===0)queue('arc',2,1,ink,R,.19)
 if(voice===2&&!quick&&v.prevQuick)queue('trail',3,1,ink,R,.15)
 if(voice===4&&v.last&&hypot(p.x-v.last.x,p.y-v.last.y)>min(180,S*.31)){
  queue('beam',1,1,ink,R,.13)
  Object.assign(casts.at(-1),v.last)
 }
 if(voice===6&&!quick&&shot.cost>=min(9,p.cap)){
  const e=targets(p.x,p.y)[0]
  if(e){queue('echo',3,1,ink,R*.56,.24);Object.assign(casts.at(-1),{x:e.x,y:e.y})}
 }
 if(guard===5&&removed>=5){
  queue('anchor',1,0,'#b9e7ff',min(109,R*.47))
  casts.at(-1).duration=2
 }
 v.last={x:p.x,y:p.y};v.prevQuick=quick
}
function crewTick(dt){
 const v=crewState(),[voice,guard]=p.mates
 if(guard===1){
  if(earned>=v.notes+4){v.notes+=4;v.shield=1}
  if(v.shield>0){
   const d=min(94,max(54,S*.14));v.shield-=dt
   circle(p.x,p.y,d,'#b9e7ff',1.5)
   erase((o,k)=>hypot(o.x-p.x,o.y-p.y)<d+k)
  }
 }
 if(guard===3&&passes>v.passes){
  for(const n of notes)if(!n.red){
   n.x=p.x+(n.x-p.x)*.025;n.y=p.y+(n.y-p.y)*.025
  }
 }
 if(guard===7&&hits>v.hits)for(const n of notes)if(n.red&&!n.chilled){
  n.vx*=.5;n.vy*=.5;n.chilled=true
 }
 if(voice===4&&v.last){
  const ready=hypot(p.x-v.last.x,p.y-v.last.y)>min(180,S*.31)
  circle(v.last.x,v.last.y,11,ready?'#caffb7':'#779e87',2)
  if(ready)circle(v.last.x,v.last.y,4,'#caffb7')
 }
 v.hits=hits;v.passes=passes
}
function marker(j,title,progress=0,hot=false){
 const {x,y,r}=requestPosition(j),ink=hot?'#fffdea':'#bbff9e'
 const inRange=onSignal(j)
 g.save();g.translate(x,y)
 circle(0,0,r,inRange?'#d9ffae20':'#a6e2a40c')
 g.setLineDash([6,6]);circle(0,0,r,ink,1.6);g.setLineDash([])
 if(progress>0){
  g.beginPath();g.arc(0,0,r-4,-tau*.25,tau*(min(1,progress)-.25));path(ink,3)
 }
 if(j.id===0){
  g.save();g.scale(.52,.52);shape('M-24 0 A24 24 0 0 1 24 0Q9 9 0 0 Q-9 9 -24 0Z',ink)
  for(let i=-1;i<=1;i++){g.beginPath();g.moveTo(i*13,4);g.quadraticCurveTo(i*13+sin(T*5)*9,15,i*13,22);path(ink,3)}
  g.restore()
 }else if(j.id===3){
  circle(0,0,max(6,r*(1-progress)),ink,2.5)
 }else if(j.id===2&&!j.count){
  shape('M-4 -12H4V-5L9 -1V12H-9V-1L-4 -5Z',ink,2)
 }else{
  for(let i=0;i<4;i++){g.rotate(tau/4);g.beginPath();g.moveTo(-5,-12);g.lineTo(0,-16);g.lineTo(5,-12);path(ink,2)}
 }
 const ty=y+r+24>limits().bottom?-r-11:r+19
 const w=min(W-8,Math.max(90,title.length*12+18)),tx=max(-x+w/2+3,min(W-x-w/2-3,0))
 g.fillStyle='#001d1cdb';g.fillRect(tx-w/2,ty-15,w,21)
 label(title,tx,ty,ink,12);g.restore()
}
function updateRequest(dt){
 if(broadcast)return
 if(p.mates)crewTick(dt)
 const j=jobAt()
 if(!j||j.done||j.failed)return
 let title='',fill=0,hot=false
 if(j.id===0){
  if(onSignal(j))j.held+=dt
  if(j.held>=5)return signalComplete(j)
  fill=j.held/5;title='護衛 '+j.held.toFixed(1)+' / 5秒'
 }else if(j.id===1){
  j.held=onSignal(j)?j.held+dt:0
  if(j.held>=1.5){if(++j.count===2)return signalComplete(j);j.held=0;tone(540)}
  fill=j.held/1.5;title='反撃せず待つ '+(j.count+1)+'/2'
 }else if(j.id===2){
  if(j.count&&j.startHits<hits)j.count=0
  if(onSignal(j)){if(j.count)return signalComplete(j);j.count=1;j.startHits=hits;tone(500)}
  title=j.count?'無傷で港へ':'瓶を拾う'
 }else if(j.id===3){
  const period=3.45
  j.beat=Math.floor(time/period)
  if(j.beat>=5){j.failed=true;fx.push({x:W/2,y:H*.55,title:'鐘が鳴りやんだ',life:1,col:'#ffd5a4'});return}
  fill=(time%period)/period
  hot=fill>=.7
  if(hot&&j.rung!==j.beat&&onSignal(j)){
   if(++j.count===2)return signalComplete(j)
   j.rung=j.beat;tone(844)
  }
  title=(j.rung===j.beat?'鳴った':hot?'今、輪の中へ':'白くなったら中へ')+' '+j.count+'/2'
 }else if(j.id===4){
  if(j.count&&time>j.deadline)j.count=0
  if(onSignal(j)){
   if(!j.count)j.deadline=time+10
   if(++j.count===4)return signalComplete(j)
   tone(400+100*j.count)
  }
  title='浮標 '+(j.count+1)+'/4'+(j.count?'　'+Math.ceil(j.deadline-time)+'秒':'')
 }else if(j.id===5)title=j.count?'全音反撃':'３音反撃'
 else if(j.id===6){
  const n=min(2,passes-j.startGates)
  if(n===2&&onSignal(j))return signalComplete(j)
  fill=n/2;title=n===2?'水門に触れる':'◇で解錠 '+n+'/2'
 }else{
  const n=min(6,earned-j.startNotes)
  if(n===6&&onSignal(j))return signalComplete(j)
  fill=n/6;title=n===6?'苗床に触れる':'集音 '+n+'/6'
 }
 marker(j,title,fill,hot)
}
