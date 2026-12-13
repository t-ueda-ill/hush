// Four boss movements, two routes. Health, sound and equipment carry through the chain.
const rushMovements=[
 {name:'遠雷',alt:false,pattern:0,limit:70,guide:'橙の円から離れる。着弾点から弾が広がる。'},
 {name:'逆巻く潮',alt:true,pattern:1,limit:76,guide:'上と下から迫る弾。間の空いた列に移動する。'},
 {name:'二重唱',alt:false,pattern:2,limit:76,guide:'左右に現れる渦は反対向きに回る。中央へ戻れる道を残す。'},
 {name:'最後の鐘',alt:true,pattern:3,limit:85,guide:'縦の波と横の波を交互に避け、中央の鐘に近づく。'}
]
const rushRoutes=[
 {name:'三楽章',legs:[0,1,3],rule:3,hard:false,desc:'３戦。残った体力と音を持ち越す。間奏ごとに１つだけ補給を選べる。'},
 {name:'無音の四楽章',legs:[0,1,2,3],rule:4,hard:true,desc:'４戦。深度＋の弾速。修復には３音かかる。次の戦いに残すかを選ぶ。'}
]
function sanitizeRush(raw){
 const n=(x,cap)=>Number.isSafeInteger(x)&&x>=0?Math.min(x,cap):0
 return rushRoutes.map((r,i)=>{
  const a=Array.isArray(raw)?raw[i]:null,t=n(a?.time,3000000)
  return {reached:n(a?.reached,r.legs.length),wins:n(a?.wins,1000000),best:n(a?.best,100000000),time:t}
 })
}
const minRushTime=(x,y)=>x&&y?Math.min(x,y):x||y
function mergeRush(a,b){
 const x=sanitizeRush(a),y=sanitizeRush(b)
 return x.map((r,i)=>({reached:max(r.reached,y[i].reached),wins:max(r.wins,y[i].wins),best:max(r.best,y[i].best),time:minRushTime(r.time,y[i].time)}))
}
let rushSave=sanitizeRush(readSave('Rush',null)),rushPick=0
const rushOpening=()=>stats.wins.some(Boolean)||campaignCount()>0
const rushRound=b=>rushMovements[rushRoutes[b.mode].legs[b.leg]]
const rushLegLimit=b=>rushRound(b).limit-(rushRoutes[b.mode].hard?8:0)
function rushMenu(){
 const opened=rushOpening()
 screen('rushMenu','<article class="release-panel"><small>SUBMERGED ORCHESTRA</small><h3>海底主連戦</h3>'+
 '<p>海域を挟まず、主の楽章に続けて挑みます。体力と音は持ち越し。間奏で修復・補給・装備交換のどれを選ぶかが次の戦いを決めます。</p>'+
 (!opened?'<p>通常潜航をクリアするか、鈴の航路で契約を１件達成すると開放されます。</p>':'')+
 rushRoutes.map((r,i)=>'<button type="button" class="card" data-action="startRush" data-index="'+i+'" '+(!opened||i===1&&!rushSave[0].wins?'disabled':'')+'><b>'+r.name+'</b><span>'+r.desc+'<br>'+
 (i===1&&!rushSave[0].wins?'三楽章クリアで開放':rushSave[i].reached+' / '+r.legs.length+' 楽章突破　最高 '+rushSave[i].best+' 点'+(rushSave[i].time?'　最速 '+(rushSave[i].time/1000).toFixed(1)+'秒':''))+'</span></button>').join('')+
 btn('タイトルへ','home')+'</article>')
}
function startRush(i){
 const route=rushRoutes[i]
 if(broadcast||!route||!rushOpening()||i===1&&!rushSave[0].wins)return
 rushPick=i
 broadcast={rush:true,mode:i,leg:0,alt:route.legs[0]===1,rule:route.rule,zone:6,items:[0,1,5],mission:0,
  todayNotes:0,previous:chosen,wasHard:hard,cleared:0,kills:0,duration:0,total:0,clock:0,attackNo:0,salvage:-1,random:randomStream(7301+61*i)}
 broadcast.duration=rushLegLimit(broadcast);hard=route.hard;start()
}
function retryRush(){startRush(rushPick)}
function rushHUD(seconds){
 const b=broadcast
 return (b.leg+1)+' / '+rushRoutes[b.mode].legs.length+'　'+seconds+'s<br><span class="rush-name">'+rushRound(b).name+'</span><br><em>'+'♥'.repeat(p.hp)+'</em>'+'♡'.repeat(p.max-p.hp)
}
function rushPause(){
 const b=broadcast,round=rushRound(b)
 return '<p><b>'+round.name+'　'+(b.leg+1)+' / '+rushRoutes[b.mode].legs.length+'</b><br>'+round.guide+'<br>倒すまで残り '+Math.ceil(b.duration-time)+' 秒</p>'
}
function bossRushUpdate(dt){
 const b=broadcast,e=en[0]
 if(!b?.rush||!e||e.h<=0)return
 if(time>=b.duration){finish(false);return}
 if(!b.pending&&time>=b.clock+4.7){
  b.clock=time
  b.pending={x:p.x,y:p.y,t:time+.92,n:b.attackNo++}
 }
 const a=b.pending
 if(!a)return
 const round=rushRound(b),n=round.pattern,warning='#ffcc9e'
 const radial=(x,y,count,start,s,curve=0)=>{for(let j=0;j<count;j++)shoot({x,y},start+j*tau/count,s,false,curve)}
 const vertical=n===1||n===3&&a.n%2===0
 const down=a.n%2===0,originY=down?20:H-16
 const bound=limits(),length=vertical?W:bound.bottom-bound.top
 const locations=Array.from({length:7},(_,i)=>(i+.5)*length/7)
 const safe=((a.n*2+2)%5)+1
 if(time<a.t){
  if(n===0){circle(a.x,a.y,max(23,S*.065),warning,2);circle(a.x,a.y,8,warning,1)}
  else if(n===2){for(const sign of [-1,1])circle(W*(.5+sign*.31),H*.42,max(18,S*.065),warning,2)}
  else locations.forEach((v,i)=>{if(i!==safe&&i!==safe+1)circle(vertical?v:W-14,vertical?originY:bound.top+v,6,warning,2)})
  return
 }
 b.pending=null
 if(n===0)radial(a.x,a.y,8,a.n*.4,1.17)
 if(n===2){radial(W*.19,H*.42,6,a.n*.55,1.12,.4);radial(W*.81,H*.42,6,-a.n*.55,1.12,-.4)}
 if(n===1||n===3)locations.forEach((v,i)=>{
  if(i===safe||i===safe+1)return
  if(vertical){shoot({x:v,y:originY},down?Math.PI/2:-Math.PI/2,1.54)}
  else shoot({x:W-14,y:bound.top+v},Math.PI,1.6)
 })
}
function rushSalvage(){
 const b=broadcast,next=rushMovements[rushRoutes[b.mode].legs[b.leg+1]],id=b.mode?3:2
 const choices=[
  ['船体を修復',b.mode?'３音を支払い、体力を１回復':'体力を２回復',p.hp>=p.max||b.mode&&p.n<3],
  ['予備音を受け取る','４音補充',p.n>=p.cap],
  ['装備を仕立て直す','３枠目を「'+relics[id][0]+'」へ交換',gear.includes(id)]
 ]
 screen('rushRest','<article class="release-panel"><small>INTERLUDE　／　'+(b.leg+1)+' 楽章突破</small><h3>静かな間奏</h3><p>次の主：'+next.name+'<br>'+next.guide+'</p>'+
 '<p>体力 '+p.hp+' / '+p.max+'　音 '+p.n+' / '+p.cap+'<br>補給は１つまで。選ばず進むこともできます。</p>'+
 choices.map(([name,desc,disabled],i)=>'<button class="card '+(b.salvage===i?'rush-selected':'')+'" data-action="chooseRushSalvage" data-index="'+i+'" aria-pressed="'+(b.salvage===i)+'" '+(disabled?'disabled':'')+'><b>'+name+'</b><span>'+desc+'</span></button>').join('')+
 resultActions(['次の主へ：'+next.name,'advanceRush'],[['連戦を終える','quitRush']])+'</article>')
}
function chooseRushSalvage(i){
 const b=broadcast
 if(state!=='rushRest'||!b?.rush||![0,1,2].includes(i))return
 if(i===0&&(p.hp>=p.max||b.mode&&p.n<3)||i===1&&p.n>=p.cap||i===2&&gear.includes(b.mode?3:2))return
 b.salvage=b.salvage===i?-1:i;rushSalvage()
}
function advanceRush(){
 const b=broadcast
 if(state!=='rushRest'||!b?.rush||b.leg+1>=rushRoutes[b.mode].legs.length)return
 if(b.salvage===0&&(!b.mode||p.n>=3)){p.hp=min(p.max,p.hp+(b.mode?1:2));if(b.mode)p.n-=3}
 if(b.salvage===1)p.n=min(p.cap,p.n+4)
 if(b.salvage===2){
  const replacement=b.mode?3:2
  gear=[...gear.slice(0,2),replacement]
  Object.assign(p,loadout(chosen,gear))
  p.hp=min(p.max,p.hp)
 }
 b.salvage=-1;b.leg++;b.clock=0;b.attackNo=0;b.pending=null;lv=5
 b.alt=rushRound(b).alt;b.duration=rushLegLimit(b);next()
}
function endRush(win){
 const b=broadcast,c=rushRoutes[b.mode]
 b.total+=time
 const reached=b.leg+Number(win)
 if(win&&reached<c.legs.length){rushSalvage();return}
 rushSave=mergeRush(rushSave,readSave('Rush',null))
 const row=rushSave[b.mode]
 row.reached=max(row.reached,reached);row.best=max(row.best,Math.floor(points))
 if(win){row.wins++;row.time=minRushTime(row.time,Math.round(b.total*1000))}
 save('Rush',rushSave);chosen=b.previous;hard=b.wasHard;broadcast=null
 screen('rushEnd','<article class="release-panel"><small>'+c.name+'</small><h3>'+(win?'全楽章を突破':'海底主連戦 終了')+'</h3><p>'+reached+' / '+c.legs.length+' 楽章　／　'+Math.floor(points)+' 点<br>戦闘時間 '+b.total.toFixed(1)+' 秒</p>'+
 resultActions(win&&b.mode===0?['次へ：無音の四楽章','startRush',1]:['連戦の一覧へ','rushMenu'],[['同じ連戦に再挑戦','retryRush'],['タイトルへ','home']])+'</article>')
}
function quitRush(){
 if(state!=='rushRest'||!broadcast?.rush)return
 // The last movement is already recorded as won in the interlude.
 broadcast.leg++;time=0;endRush(false)
}
const rushActions={rushMenu,startRush,retryRush,chooseRushSalvage,advanceRush,quitRush}
