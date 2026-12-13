// 深海の誓約. Stable bit positions; only victorious ordinary dives get a record.
// Selection lives in this session and is copied at departure, never inferred at finish.
const vows=[
 ['六音の壺',1,'所持上限は６音。闇市に残す分を考えて撃つ。'],
 ['泡沫',1,'水色の音は出現から2.5秒で消える。'],
 ['零れ荷',1,'被弾すると手持ちの音をすべて失う。'],
 ['縫い針',2,'４秒ごとに、予告線に沿って３本の赤い弾が走る。'],
 ['渦の底',1,'水色の音が海域の中心を回る。流れる先へ先回り。'],
 ['足音',2,'通った場所に輪が残り、1.2秒後に８方向へ弾が散る。'],
 ['返り波',2,'赤い弾が画面の端で１度だけ跳ね返る。'],
 ['弔花',2,'倒した敵の跡に残る花から、曲がる弾が６発開く。'],
 ['干上がる海',2,'各層の４秒目から、３秒間は新しい音が湧かない。以降７秒周期。'],
 ['遅咲き',3,'発射後１秒たった赤い弾が、一度だけ倍速になる。'],
 ['偽りの鈴',3,'金の輪に包まれた音は1.5秒後に破裂する。先に拾えば防げる。'],
 ['二重織り',3,'各層の白い◇の波が２回に増える。主の波も早まる。']
]
const vowIds=mask=>vows.map((_,i)=>i).filter(i=>mask&(1<<i))
const vowWeight=mask=>vowIds(mask).reduce((n,i)=>n+vows[i][1],0)
const vowNames=mask=>vowIds(mask).map(i=>vows[i][0]).join('・')
const vowKey=(mask,plus)=>mask+(plus?4096:0)
function sanitizeMaster(raw){
 const out={version:1,clears:{}}
 if(raw?.version!==1||!raw.clears||typeof raw.clears!=='object'||Array.isArray(raw.clears))return out
 for(const [key,row] of Object.entries(raw.clears)){
  const mask=Number(key)&4095
  if(!/^[1-9]\d{0,3}$/.test(key)||Number(key)>8191||!mask||vowIds(mask).length>3)continue
  if(!row||!safeCount(row.wins)||!safeCount(row.forms)||row.forms>15)continue
  out.clears[key]={wins:row.wins,forms:row.forms,best:safeCount(row.best)}
 }
 return out
}
function mergeMaster(left,right){
 const out=sanitizeMaster(left)
 for(const [key,row] of Object.entries(sanitizeMaster(right).clears)){
  const old=out.clears[key]
  out.clears[key]=old?{wins:Math.max(old.wins,row.wins),forms:old.forms|row.forms,best:Math.max(old.best,row.best)}:row
 }
 return out
}
let masterSave=sanitizeMaster(readSave('Master',null))
let vowSelection=0,vowRun=null
function vowSummary(){
 const keys=Object.keys(masterSave.clears).map(Number)
 const high=Math.max(0,...keys.map(vowWeight)),marked=keys.reduce((a,b)=>a|b,0)&4095
 // Success with unlocked vows opens the next group, never merely attempting them.
 const limit=!stats.wins.some(Boolean)?0:high>=5?12:high>=2?9:6
 return {limit,high,marked,keys}
}
function masterEntry(){
 const {limit,high}=vowSummary()
 const line=vowSelection?'負荷 '+vowWeight(vowSelection)+'　'+vowNames(vowSelection):limit?'未選択　／　最高負荷 '+high:'通常潜航の初勝利で解放'
 return '<button class="vowEntry" data-action="master"><b>深海の誓約</b><span>'+line+'</span>›</button>'
}
function masterMenu(){
 if(broadcast||state==='play'||state==='pause')return
 const {limit,high,marked,keys}=vowSummary()
 const active=vowIds(vowSelection),record=masterSave.clears[vowKey(vowSelection,hard)]
 const goal=!limit?'通常潜航で主を倒すと、最初の６つが開きます。':limit<12?'負荷 '+(limit===6?2:5)+' 以上で主を倒すと次の３つが開きます。':'全誓約を解放。未達成の誓約を選んで主に挑もう。'
 const book=keys.sort((a,b)=>vowWeight(b)-vowWeight(a)||a-b).map(key=>{
  const row=masterSave.clears[key]
  return '<div><b>'+vowWeight(key)+'　'+vowNames(key)+'</b>　'+(key>=4096?'深度＋':'通常')+'<br>'+row.wins+' 勝　最高 '+row.best+' 点　／　'+forms.filter((_,i)=>row.forms&(1<<i)).map(f=>f[0]).join('・')+'</div>'
 }).join('')
 screen('master','<article class="vowPanel"><small>ABYSSAL VOWS　／　最高負荷 '+high+'</small><h3>深海の誓約</h3>'+
 '<div class="vowInfo">最大３つまで。負荷は選んだ数字の合計。<br>'+goal+'</div>'+
 '<div class="vowActive"><div role="status"><b>負荷 '+vowWeight(vowSelection)+'　／　'+active.length+' 枠使用</b><span>'+(record?'この組み合わせで '+record.wins+' 勝 ・ '+record.best+' 点':vowNames(vowSelection)||'誓約なし')+'</span></div>'+
 '<button data-action="vowClear" '+(active.length?'':'disabled')+'>外す</button><button data-action="picker">自機選択へ</button></div>'+
 '<div class="vowGrid">'+vows.map(([name,weight,desc],i)=>{
  const on=active.includes(i),locked=i>=limit
  return '<button data-action="toggleVow" data-index="'+i+'" aria-pressed="'+on+'" '+(locked||!on&&active.length>=3?'disabled':'')+'>'+
   '<b>'+(on?'✓ ':'')+name+'　+'+weight+'</b><span>'+desc+'</span><em>'+(locked?i<6?'初勝利で解放':'負荷 '+(i<9?2:5)+' で勝利':marked&(1<<i)?'◆ 達成済':'◇ 未達成')+'</em></button>'
 }).join('')+'</div><div class="vowInfo">◆ '+vowIds(marked).length+' / 12 達成　／　選択はこのページを閉じるまで有効。通常潜航と深度＋のみ。</div>'+
 (book?'<details><summary>勝利した組み合わせ　'+keys.length+' 件</summary>'+book+'</details>':'')+btn('自機選択へ','picker')+'</article>')
}
function changeVows(i){
 if(state!=='master')return
 if(i===-1)vowSelection=0
 else{
  if(!Number.isInteger(i)||i<0||i>=vowSummary().limit)return
  const mask=vowSelection^(1<<i)
  if(vowIds(mask).length>3)return
  vowSelection=mask
 }
 const y=ui.firstElementChild?.scrollTop||0
 masterMenu()
 if(ui.firstElementChild)ui.firstElementChild.scrollTop=y
}
const masterActions={master:masterMenu,toggleVow:changeVows,vowClear:()=>changeVows(-1)}
function masterPause(){
 if(!vowRun||broadcast)return ''
 return '<div class="vowInfo"><b>深海の誓約　負荷 '+vowWeight(vowRun.mask)+'</b><br>'+vowIds(vowRun.mask).map(i=>vows[i][0]+'：'+vows[i][2]).join('<br>')+'</div>'
}
function masterStart(){
 vowRun=null
 if(broadcast||!vowSelection)return
 const {limit}=vowSummary()
 if(vowSelection>=1<<limit||vowIds(vowSelection).length>3)return
 vowRun={mask:vowSelection,plus:hard,hull:chosen,level:0,hits:0}
 if(vowSelection&1){p.cap=6;p.n=Math.min(p.n,p.cap)}
}
function masterEnd(win){
 const run=vowRun
 vowRun=null
 if(!run||broadcast||!win||lv!==6||p.hp<=0)return ''
 masterSave=mergeMaster(masterSave,readSave('Master',null))
 const before=vowSummary(),key=vowKey(run.mask,run.plus),weight=vowWeight(run.mask)
 const prev=masterSave.clears[key]||{wins:0,forms:0,best:0}
 const row={wins:Math.min(Number.MAX_SAFE_INTEGER,prev.wins+1),forms:prev.forms|(1<<run.hull),best:Math.max(prev.best,points)}
 masterSave.clears[key]=row
 save('Master',masterSave)
 const opened=vowSummary().limit-before.limit
 return '<div class="vowInfo"><b>誓約達成　負荷 '+weight+'　／　'+row.wins+' 勝</b><br>'+vowNames(run.mask)+'　最高 '+row.best+' 点'+(opened?'<br>新しい誓約を'+opened+'つ解放':'')+'</div>'
}
// Hazards mark the exact position and bearing used when the warning expires.
// Timers use the game's paused clock, not wall time.
function vowLines(mark,release){
 const {x,y,a,type}=mark
 const threads=type==='needles',count=threads?3:type==='wake'?8:type==='flower'?6:10
 const ink=type==='bell'?'#ffe080':'#ffa183'
 const size=10+Math.max(0,mark.at-time)*20
 if(!release)circle(x,y,size,ink,1.7)
 for(let i=0;i<count;i++){
  const angle=threads?a:a+i*tau/count
  const dx=cos(angle),dy=sin(angle),off=threads?(i-1)*34:0
  const at={x:x-dy*off,y:y+dx*off}
  if(release)shoot(at,angle,threads?1.8:1.03,false,type==='flower'?.43:0)
  else{
   const length=threads?W+H:38
   g.beginPath();g.moveTo(at.x,at.y);g.lineTo(at.x+length*dx,at.y+length*dy)
   path(ink+(threads?'77':'ac'),1.5)
  }
 }
}
function masterStep(dt){
 const run=vowRun
 if(!run||broadcast||dying)return
 const mask=run.mask
 if(run.level!==lv){
  Object.assign(run,{level:lv,marks:[],needle:2.4,wake:2,bell:3,repeat:0})
  if(mask&2048)nextCurtain=1.15
 }
 if(mask&4&&hits>run.hits)p.n=0
 run.hits=hits
 if(mask&8&&time>=run.needle){
  const right=run.repeat++%2
  run.marks.push({type:'needles',x:right?W-2:2,y:p.y,a:right?Math.PI:0,at:time+1})
  run.needle+=4
 }
 if(mask&32&&time>=run.wake){
  run.marks.push({type:'wake',x:p.x,y:p.y,a:time,at:time+1.2})
  run.wake+=3.5
 }
 if(mask&128)for(const e of en){
  if(e.h>0)e.mourned=false
  else if(!e.mourned){
   e.mourned=true
   run.marks.push({type:'flower',x:e.x,y:e.y,a:e.a,at:time+.95})
  }
 }
 if(mask&256&&time%7>=4)spawn=Math.max(spawn,.01)
 if(mask&1024&&time>=run.bell){
  // A collected/expired lure cancels this hazard, including on the last frame.
  const note=notes.find(o=>!o.red&&o.life>1.5)
  if(note){
   run.marks.push({type:'bell',note,a:time,at:time+1.5})
   run.bell+=4.5
  }
 }
 if(mask&2048){
  if(lv<6&&cycle===1&&!curtain&&time>=9.45)beginCurtain()
  if(lv===6&&cycle>0)nextCurtain=Math.min(nextCurtain,1.15+cycle*8.6)
 }
 if(mask&(2|16|64|512))for(const o of notes){
  if(o.red){
   if(mask&64&&!o.rebounded){
    const dx=o.x+o.vx*dt,dy=o.y+o.vy*dt
    if(dx<0&&o.vx<0||dx>W&&o.vx>0){o.vx=-o.vx;o.rebounded=true}
    if(dy<0&&o.vy<0||dy>H&&o.vy>0){o.vy=-o.vy;o.rebounded=true}
   }
   if(mask&512&&!o.raced&&o.life<=8){o.vx*=2;o.vy*=2;o.raced=true}
  }else{
   if(mask&2)o.life=Math.min(2.5,o.life)
   if(mask&16){
    const {top,bottom}=limits(),cx=W/2,cy=(top+bottom)/2
    const dx=(o.x-cx)/cx,dy=(o.y-cy)/Math.max(1,(bottom-top)/2)
    const angle=dt*.68
    o.x=Math.max(15,Math.min(W-15,cx+cx*(dx*cos(angle)-dy*sin(angle))))
    o.y=Math.max(top,Math.min(bottom,cy+(bottom-top)/2*(dx*sin(angle)+dy*cos(angle))))
   }
  }
 }
 for(let i=run.marks.length-1;i>=0;i--){
  const mark=run.marks[i],release=time>=mark.at
  if(mark.note){
   const j=notes.indexOf(mark.note)
   if(j<0){run.marks.splice(i,1);continue}
   mark.x=mark.note.x;mark.y=mark.note.y
   if(release)notes.splice(j,1)
  }
  vowLines(mark,release)
  if(release)run.marks.splice(i,1)
 }
}
