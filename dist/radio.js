// A broadcast belongs to the Japanese calendar date on which it began.
const radioDay=(now=Date.now())=>Math.floor((now+9*3600000)/86400000)
const dayLabel=day=>new Date(day*86400000).toISOString().slice(5,10).replace('-',' / ')
const records=[
 ['海底郵便局','#77fce4',50,78,[0,3,7,10,12,15,19],
 ['宛先のない歌','鯨の消印','気泡の便箋','青い染み','受取人不在','逆流する封筒','水面まであと一息'],
 ['沈んだ郵便局で一通の歌を拾った。','消印は百年前の鯨の声だった。','泡に耳をあてると私の名前が聞こえた。','便箋の青い染みはこの海の地図だった。','地図の先には空っぽの椅子がひとつ。','腰を下ろすと歌がひとりでに浮かんだ。','水面で誰かが返事をした。幼い日の私だった。']],
 ['夜を運ぶ列車','#ffb47d',45,104,[0,5,7,9,12,16,19],
 ['沈む切符','無人駅','銀の車窓','二つの月','発光信号','回送列車','朝の終点'],
 ['海溝の底へ向かう切符を買った。','列車は線路のない駅に滑り込んだ。','窓の外を銀色の町が流れていく。','月がふたつ。片方がゆっくり瞬いた。','赤い信号が灯り町が一斉に息を止めた。','私たちを乗せていたのは眠りかけの巨魚だった。','目を覚ました魚が朝日を吐き出した。']],
 ['最後の灯台','#caadff',48,88,[0,2,5,7,10,14,17],
 ['暗転','一秒の光','消えた船','灯台守','星の調律','点灯試験','夜明けの周波数'],
 ['海からすべての灯りが消えた。','一秒だけ海底の灯台が光った。','光の中に消えたはずの船が見えた。','灯台守は小さな耳を持つ貝だった。','貝は星の音を一つずつ合わせていた。','最後の響きを私が歌うと水平線が灯った。','あれから夜明けの少し前に海が私の声で鳴る。']]
]
const rules=[
 ['満ち潮','水色の音がいつもの約1.5倍出現',.42,1],
 ['氷海','敵弾の速度が25%低下',.64,.75],
 ['引力圏','集音距離が２倍',.64,1],
 ['残光','全音反撃のたびに１音を追加回収',.64,1],
 ['泡の嵐','敵弾が15%加速。水色の音も増加',.44,1.15]
]
const missions=[
 ['録音技師','集めた音',18],
 ['静寂商人','消した敵弾',24],
 ['海の調律師','倒した敵',6]
]
function randomStream(seed){
 let value=seed%2147483647||1
 return ()=>((value=value*16807%2147483647)/2147483647)
}
function program(day){
 const random=randomStream(day*3571+117)
 const pool=[0,1,2,3,4,5]
 const items=Array.from({length:3},()=>pool.splice(Math.floor(random()*pool.length),1)[0])
 return {day,form:day%4,items,zone:1+(day*3+Math.floor(day/5))%5,
  rule:(day+Math.floor(day/7))%5,mission:day%3,random:randomStream(day*1237+11)}
}
let broadcast=null
const readRadio=()=>{
 const data=readSave('Radio',{})
 const days={}
 for(const [key,row] of Object.entries(data?.days||{})){
  if(!/^[1-9][0-9]{3,5}$/.test(key)||!row||typeof row!=='object')continue
  days[key]={notes:safeCount(row.notes,12),rank:safeCount(row.rank,2),best:safeCount(row.best)}
 }
 return {days}
}
let library=readRadio()
const countRecords=()=>Math.min(21,Object.values(library.days).filter(d=>d?.notes>=12).length+campaignCount())
const savedDay=day=>library.days[day]||{notes:0,best:0,rank:0}
const discAt=index=>records[Math.floor(index/7)%records.length]
function recordName(i){return discAt(i)[5][i%7]}
function radioBadge(){
 const day=radioDay(),d=savedDay(day),show=program(day)
 return '<button class="radioBadge" data-action="radio"><i></i><span><b>深海ラジオ　'+dayLabel(day)+'</b><small>'+rules[show.rule][0]+'　／　36秒の挑戦</small></span><strong>'+(d.notes>=12?'録音済':d.notes+' / 12 音')+'　›</strong></button>'
}
function discIcon(i){
 const color=discAt(i)[1]
 return '<div class="vinyl" style="--ink:'+color+'"><div>HUSH<br>0'+(Math.floor(i/7)+1)+'</div></div>'
}
function radio(){
 const day=radioDay(),show=program(day),d=savedDay(day),n=countRecords(),i=Math.min(20,n-Number(d.notes>=12))
 const [title,effect]=rules[show.rule],m=missions[show.mission]
 const preview=program(day+1)
 screen('radio','<article class="radio"><small>ABYSSAL RADIO　／　'+dayLabel(day)+'　JST</small>'+
 '<div class="lead">'+discIcon(i)+'<div><h3>'+title+'</h3><b>'+zones[show.zone-1][0]+'　・　36秒</b><div>'+effect+'</div></div></div>'+
 '<div class="dailyGear">'+icon(show.form)+'<div>'+forms[show.form][0]+'　／　'+attacks[show.form][0]+'<br><b>'+pairs(show.items).map(k=>recipes[k][0]).join('・')+'</b></div></div>'+
 '<div class="broadcastGoal">36秒生存でクリア　／　★ '+m[1]+' '+m[2]+'以上<br>今日の最高 '+d.best+' 点　'+['未クリア','クリア','★ 達成'][d.rank]+'</div>'+
 '<div class="progressText">'+(n>=21?'全３枚のレコードが完成':d.notes>=12?'本日収録済み　／　次は「'+recordName(n)+'」':'今日の曲　「'+recordName(i)+'」')+'</div>'+
 '<div class="segments">'+Array.from({length:12},(_,k)=>'<i class="'+(k<d.notes?'on':'')+'"></i>').join('')+'</div>'+
 '<div class="fine">水色の音を集めよう。満タンなら反撃で消費。<br>今日の累計 '+d.notes+' / 12 音　失敗しても加算されます。<br>毎日０時に更新。明日は「'+rules[preview.rule][0]+'」と'+forms[preview.form][0]+'。</div>'+
 '<section>'+btn('放送を始める','tune')+'<button class="how" data-action="home">戻る</button></section>'+
 '<button class="logs" data-action="album">♫　レコード棚　'+Math.min(21,n)+' / 21 曲　›</button></article>')
}
function tune(){
 const show=program(radioDay())
 broadcast={...show,todayNotes:savedDay(show.day).notes,previous:chosen,wasHard:hard,cleared:0,kills:0}
 chosen=show.form;hard=false
 start()
}
function airMetric(){return broadcast.contract?contractMetric():[earned,broadcast.cleared,broadcast.kills][broadcast.mission]}
function endBroadcast(win){
 if(broadcast?.practice)return endPractice(win)
 if(broadcast?.contract)return endContract(win)
 const b=broadcast,metric=airMetric(),mission=missions[b.mission]
 const rank=win?(metric>=mission[2]?2:1):0
 library=readRadio()
 const before=countRecords(),last=savedDay(b.day)
 const score=points+metric*20+(win?500:0)+(rank===2?500:0)
 const d={notes:Math.min(12,last.notes+earned),best:Math.max(last.best,score),rank:Math.max(last.rank,rank)}
 library.days[b.day]=d
 save('Radio',library)
 chosen=b.previous;hard=b.wasHard;broadcast=null
 const added=d.notes>=12&&last.notes<12&&before<21
 const reward=added?'新曲「'+recordName(before)+'」を収録'+(before%7===6?'<br>レコード「'+discAt(before)[0]+'」完成':''):d.notes>=12?'本日の録音完了':'あと '+(12-d.notes)+' 音で今日の録音完了'
 screen('airEnd','<article class="radio"><small>ON AIR　／　'+dayLabel(b.day)+'</small><h3>'+['放送中断','放送完了','★ '+mission[0]][rank]+'</h3>'+
 '<b>'+score+' 点　／　自己最高 '+d.best+' 点</b><p>'+mission[1]+'　'+metric+' / '+mission[2]+'<br>今回の集音　'+earned+' 音</p>'+
 '<div class="lead">'+discIcon(Math.min(20,Math.max(0,countRecords()-1)))+'<div>'+reward+'</div></div>'+
 resultActions((added||win)&&countRecords()>0?['レコード棚へ','album']:['ラジオへ戻る','radio'],[['本日の放送に再挑戦','tune'],['タイトルへ','home']])+'</article>')
 fxSound(added||win?'win':'select')
}
// Each recording has its own motif. The seven motifs form a continuous side.
for(const [,color,key,bpm,scale] of records){
 const tracks=[]
 for(let i=0;i<7;i++){
  const melody=Array.from({length:16},(_,j)=>((j+i)%5===4||j===15)?null:scale[(i+j*(i%3+1)+Math.floor(j/4))%7]+12)
  const song=[bpm,key,[0,-5,-2,-7],melody]
  scores.push(song);tracks.push(...melody)
 }
 scores.push([bpm,key,[0,-5,-2,-7],tracks])
}
let side=0,playing=-1
function album(){
 side=Math.min(2,Math.floor(Math.max(0,countRecords()-1)/7))
 shelf()
}
function shelf(){
 const [title,color,,,,names,lines]=records[side],n=countRecords(),owned=Math.max(0,Math.min(7,n-side*7))
 const complete=owned===7,whole=side*8+7
 const row=(id,name,line)=>'<button class="song '+(playing===id?'live':'')+'" data-action="listen" data-index="'+id+'"><b>'+(playing===id?'Ⅱ':'▷')+'　'+name+'</b><span>'+line+'</span></button>'
 screen('album','<article class="radio" style="--ink:'+color+'"><small>RECORDS　／　★ '+Object.values(library.days).filter(d=>d.rank===2).length+' 日</small>'+
 '<div class="lead">'+discIcon(side*7)+'<div><h3>'+title+'</h3><b>'+owned+' / 7 曲</b>　'+(complete?'全曲再生できます':'７曲そろうと連続再生')+'</div></div>'+
 '<section class="tabs">'+records.map((a,i)=>'<button data-action="changeSide" data-index="'+i+'" class="'+(side===i?'active':'')+'">VOL. 0'+(i+1)+'</button>').join('')+'</section>'+
 (complete?row(whole,'全曲をつなげて聴く','７つの旋律を１枚のレコードに'):'')+
 names.map((name,i)=>i<owned?row(side*8+i,name,lines[i]):'<div class="locked">0'+(i+1)+'　未受信　／　あと '+(side*7+i+1-n)+' 回収録</div>').join('')+
 '<div class="fine">深海ラジオで12音集めると１日１曲。鈴の航路では契約を初達成するたびに１曲。日を待たずに全21曲を集められます。</div>'+
 '<button class="logs" data-action="campaign">鈴の航路へ　›</button>'+
 '<section>'+btn('深海ラジオへ','radio')+'<button class="how" data-action="home">タイトル</button></section></article>')
}
function changeSide(i){side=i;playing=-1;shelf()}
function listen(i){
 if(Math.floor(i/8)*7+Math.min(7,i%8+1)>countRecords())return
 playing=playing===i?-1:i
 if(muted&&playing>=0)$('sound').onclick()
 const scroll=ui.firstElementChild?.scrollTop||0
 shelf()
 if(ui.firstElementChild)ui.firstElementChild.scrollTop=scroll
}
let shownDay=radioDay()
function refreshRadio(){
 if(shownDay===radioDay())return
 shownDay=radioDay()
 if(state==='radio')radio()
 if(state==='home')home()
}
setInterval(refreshRadio,15000)
