// Practice uses the real battle rules but cannot write score, collection or campaign progress.
const practiceLessons=[
 ['音を貯める','光の藻場で水色の音を拾う。満タンになったら F で3音だけ使い、また集める。',1,0,[0],0,16,36],
 ['盾をつくる','玻璃の峡谷で赤い弾を反撃で消す。金と紫は消さずに、白い◇を読む。',2,1,[1,3],1,12,36],
 ['連鎖をつなぐ','沈船墓場で離れた敵を追わず、全音反撃で「跳ねる雷」を使う。',3,3,[0,2,4],2,3,36],
 ['隙間を渡る','黒煙の庭で予告を見て、火の綾を往復する。４列の抜け道を通る。',4,2,[3,5],3,4,36],
 ['照準を先取り','逆さの星空で星の織機を読み、弾幕の列が重なる前に移動する。',5,1,[1,4],3,4,36],
 ['聖歌隊の三楽章','海底の主の３楽章を、攻撃と集音を切り替えて抜ける。',6,0,[0,1,5],2,1,95]
]
let practicePick=0
const practiceMetric=()=>[earned,broadcast.cleared,broadcast.kills,passes][practiceLessons[broadcast.practice-1][5]]
const practiceTarget=()=>practiceLessons[broadcast.practice-1][6]
const practiceName=()=>['集音','消した赤弾','倒した敵','抜け道'][practiceLessons[broadcast.practice-1][5]]
function practice(){
 screen('practice','<article class="release-panel"><small>REHEARSAL ROOM</small><h3>潜航訓練室</h3><p>苦手な場面だけ繰り返せます。ここでの集音・スコアは本番の記録に入りません。</p>'+
  practiceLessons.map(([name,line,zone,form,,,target,seconds],i)=>'<button class="card" data-action="startPractice" data-index="'+i+'"><strong>'+seconds+'秒</strong><b>'+name+'</b><span>'+zones[zone-1][0]+'　／　'+forms[form][0]+'<br>'+line+'</span></button>').join('')+btn('タイトルへ','home')+'</article>')
}
function startPractice(i){
 const lesson=practiceLessons[i]
 if(!lesson||broadcast)return
 practicePick=i
 const [, ,zone,form,items, , ,duration]=lesson
 broadcast={practice:i+1,zone,items,duration,rule:1,mission:0,todayNotes:0,previous:chosen,wasHard:hard,cleared:0,kills:0,random:randomStream(453+239*i)}
 chosen=form;hard=false;start()
}
function practiceHUD(seconds){
 return '訓練　'+seconds+'s<br><span class="practice-metric">'+practiceName()+' '+practiceMetric()+' / '+practiceTarget()+'</span><br><em>'+'♥'.repeat(p.hp)+'</em>'
}
function practicePause(){
 return '<p><b>訓練　'+practiceLessons[broadcast.practice-1][0]+'</b><br>'+practiceName()+' '+practiceMetric()+' / '+practiceTarget()+'。練習結果は本番に保存されません。</p>'
}
function endPractice(survived){
 const b=broadcast,metric=practiceMetric(),ok=survived&&metric>=practiceTarget()
 const target=practiceTarget(),name=practiceName()
 chosen=b.previous;hard=b.wasHard;broadcast=null
 const next=ok&&practicePick+1<practiceLessons.length?practicePick+1:null
 screen('practiceEnd','<article class="release-panel"><small>REHEARSAL COMPLETE</small><h3>'+(ok?'目標達成':'訓練終了')+'</h3><p>'+name+' '+metric+' / '+target+'<br>本番の記録は変更されていません。</p>'+
  resultActions(next===null?['訓練室へ戻る','practice']:['次の訓練：'+practiceLessons[next][0],'startPractice',next],[['同じ訓練に再挑戦','retryPractice'],...(next===null?[]:[['訓練室へ戻る','practice']])])+'</article>')
 if(ok)fxSound('win')
}
const retryPractice=()=>startPractice(practicePick)
function navigationBadge(){
 return '<button class="home-route contract-route" data-action="campaign"><small>02 / CONTRACTS</small><b>鈴の航路</b><span>期限なし　'+(typeof campaignCount==='function'?campaignCount():0)+' / 30 達成</span></button>'
}
const endingNames=['買い戻した声','最後の糸','岸の鈴']
const knownEndings=()=>knownIds(readSave('Endings',[]),[0,1,2])
function recordEnding(){
 const routes=new Set(p?.tides||[])
 const ending=routes.has(6)?(routes.size===5?2:1):0
 const list=knownEndings()
 if(!list.includes(ending))save('Endings',[...list,ending])
 return '<p class="ending-reward"><b>'+(list.includes(ending)?'結末：':'新しい結末：')+endingNames[ending]+'</b>　'+new Set([...list,ending]).size+' / 3</p>'
}
function endingShelf(){
 const got=knownEndings()
 return '<h4>結末　'+got.length+' / 3</h4>'+endingNames.map((name,i)=>'<div class="row">'+(got.includes(i)?'<b>◆ '+name+'</b>':'◇ 未発見')+'<span>'+['本編の最深層へ','最深層への異潮を選ぶ','すべての異潮を渡る'][i]+'</span></div>').join('')
}
const PREF_KEY='Sense'
let senses=readSave(PREF_KEY,{})
if(!senses||typeof senses!=='object')senses={}
function reducedEffects(){
 return typeof senses.reduced==='boolean'?senses.reduced:!!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
}
function preferenceVolume(k){return Number.isInteger(senses[k])?Math.max(0,Math.min(100,senses[k])):100}
function toggleSenses(){
 senses={...senses,reduced:!reducedEffects()};save(PREF_KEY,senses);settings()
}
const numeric=(v,limit=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>=0?Math.min(v,limit):0
const knownIds=(set,allowed)=>allowed.filter(x=>Array.isArray(set)&&set.includes(x))
function objectMap(x){return x&&typeof x==='object'&&!Array.isArray(x)?x:{}}
function normalizedBackup(raw){
 const src=objectMap(raw),log=objectMap(src.Log),out={}
 out.Best=numeric(src.Best);out.Rep=numeric(src.Rep)
 out.Log={best:forms.map((_,i)=>numeric(log.best?.[i])),wins:forms.map((_,i)=>numeric(log.wins?.[i])),medals:knownIds(log.medals,goals.map((_,i)=>i))}
 out.Chords=knownIds(src.Chords,Object.keys(recipes));out.Endings=knownIds(src.Endings,[0,1,2])
 const radio=objectMap(objectMap(src.Radio).days)
 out.Radio={days:Object.fromEntries(Object.keys(radio).filter(k=>/^[1-9][0-9]{3,5}$/.test(k)).sort().slice(-7300).map(k=>{
  const d=objectMap(radio[k]);return [k,{notes:numeric(d.notes,12),best:numeric(d.best),rank:numeric(d.rank,2)}]
 }))}
 if(typeof sanitizeCampaign==='function')out.Campaign=sanitizeCampaign(src.Campaign)
 if(typeof sanitizeRush==='function')out.Rush=sanitizeRush(src.Rush)
 if(typeof sanitizeMaster==='function')out.Master=sanitizeMaster(src.Master)
 if(typeof sanitizeStory==='function')out.Story=sanitizeStory(src.Story)
 return out
}
const unique=(a,b)=>[...new Set([...a,...b])]
function mergeBackup(a,b){
 const m={...a,Best:Math.max(a.Best,b.Best),Rep:Math.max(a.Rep,b.Rep)}
 m.Log={best:a.Log.best.map((n,i)=>Math.max(n,b.Log.best[i])),wins:a.Log.wins.map((n,i)=>Math.max(n,b.Log.wins[i])),medals:unique(a.Log.medals,b.Log.medals)}
 m.Chords=unique(a.Chords,b.Chords);m.Endings=unique(a.Endings,b.Endings)
 m.Radio={days:{...a.Radio.days}}
 for(const [k,d] of Object.entries(b.Radio.days)){
  const prior=a.Radio.days[k]||{notes:0,best:0,rank:0}
  m.Radio.days[k]={notes:Math.max(prior.notes,d.notes),best:Math.max(prior.best,d.best),rank:Math.max(prior.rank,d.rank)}
 }
 if(a.Campaign&&b.Campaign&&typeof mergeCampaign==='function')m.Campaign=mergeCampaign(a.Campaign,b.Campaign)
 if(a.Rush&&b.Rush&&typeof mergeRush==='function')m.Rush=mergeRush(a.Rush,b.Rush)
 if(a.Master&&b.Master&&typeof mergeMaster==='function')m.Master=mergeMaster(a.Master,b.Master)
 if(typeof sanitizeStory==='function')m.Story=sanitizeStory([...(a.Story||[]),...(b.Story||[])])
 return m
}
const backupFields=['Best','Rep','Log','Chords','Radio','Campaign','Endings','Rush','Master','Story']
function currentBackup(){
 return normalizedBackup(Object.fromEntries(backupFields.map(k=>[k,readSave(k,null)])))
}
function parseBackup(txt){
 if(typeof txt!=='string'||txt.length>1048576)throw Error('ファイルが大きすぎます。')
 const data=JSON.parse(txt)
 if(data?.format!=='hush-backup'||data.version!==1||!data.data||typeof data.data!=='object'||Array.isArray(data.data))throw Error('HUSHのバックアップではありません。')
 return normalizedBackup(data.data)
}
let pendingRestore=null
function settings(){
 pendingRestore=null
 screen('settings','<article class="release-panel"><small>SAFE HOUSE</small><h3>設定とバックアップ</h3>'+
  '<button class="card" data-action="toggleSenses"><b>画面の揺れ・点滅を減らす</b><strong>'+(reducedEffects()?'ON':'OFF')+'</strong><span>弾幕の予告や危険色はそのまま残ります。</span></button>'+
  '<div class="audio-sliders"><label>BGM <input id="music-level" type="range" min="0" max="100" value="'+preferenceVolume('music')+'"><output id="music-out">'+preferenceVolume('music')+'%</output></label>'+
  '<label>効果音 <input id="fx-level" type="range" min="0" max="100" value="'+preferenceVolume('fx')+'"><output id="fx-out">'+preferenceVolume('fx')+'%</output></label>'+
  '<label>物語の音声 <input id="voice-level" type="range" min="0" max="100" value="'+preferenceVolume('voice')+'"><output id="voice-out">'+preferenceVolume('voice')+'%</output></label></div>'+
  '<button class="card" data-action="storySetting" data-index="0"><b>初回のカットイン</b><strong>'+(storyEnabled()?'ON':'OFF')+'</strong><span>OFFでも「沈んだ記録」から読めます。</span></button>'+
  '<button class="card" data-action="storySetting" data-index="1"><b>カットインの音声を自動再生</b><strong>'+(storyAutoplay()?'ON':'OFF')+'</strong><span>OFFでも「音声を聞く」で再生できます。</span></button>'+
  '<h4>記録を持ち出す</h4><p>記録はこのブラウザーに保存されます。端末を替える前にバックアップを保存してください。</p>'+
  '<button class="card" data-action="exportBackup">バックアップをダウンロード</button>'+
  '<label class="backup-picker">バックアップを読み込む<input id="restoreFile" type="file" accept=".json,application/json"></label>'+
  '<p id="backupStatus" role="status">読み込むだけでは記録は変わりません。</p>'+
  '<button id="mergeButton" class="card" data-action="confirmRestore" hidden>今の記録と統合する</button>'+btn('タイトルへ','home')+'</article>')
 for(const k of ['music','fx','voice'])$(k+'-level').oninput=e=>{
  senses[k]=Math.max(0,Math.min(100,Number(e.target.value)||0))
  $(k+'-out').textContent=senses[k]+'%';save(PREF_KEY,senses);updateAudioLevels()
 }
 const field=$('restoreFile')
 field.onchange=async()=>{
  pendingRestore=null;$('mergeButton').hidden=true
  try{
   const file=field.files?.[0]
   if(!file)return
   if(file.size>1048576)throw Error('ファイルが大きすぎます。')
   const data=parseBackup(await file.text())
   if(state!=='settings'||$('restoreFile')!==field)return
   pendingRestore=data
   $('backupStatus').textContent='復元候補：最高 '+data.Best+' 点・累計 '+data.Rep+' 音。両方にある記録は高い方を残します。'
   $('mergeButton').hidden=false
  }catch(e){if(state==='settings'&&$('restoreFile')===field)$('backupStatus').textContent=e instanceof SyntaxError?'JSONを読み込めません。':e.message}
 }
}
function exportBackup(){
 try{
  const blob=new Blob([JSON.stringify({format:'hush-backup',version:1,data:currentBackup()})],{type:'application/json'})
  const a=document.createElement('a'),url=URL.createObjectURL(blob)
  a.href=url;a.download='HUSH-backup.json';a.click()
  setTimeout(()=>URL.revokeObjectURL(url),1000)
  $('backupStatus').textContent='バックアップを作成しました。'
 }catch{$('backupStatus').textContent='このブラウザーではバックアップを書き出せません。'}
}
function confirmRestore(){
 if(!pendingRestore||state!=='settings')return
 const values=mergeBackup(currentBackup(),pendingRestore),old={},changed=[]
 try{
  for(const [k,v] of Object.entries(values)){
   const key='hush'+k;old[key]=localStorage[key]
   localStorage[key]=JSON.stringify(v);changed.push(key)
  }
 }catch{
  let rollback=true
  for(const k of changed.reverse())try{if(old[k]===undefined)localStorage.removeItem(k);else localStorage[k]=old[k]}catch{rollback=false}
  $('backupStatus').textContent=rollback?'保存領域に書き込めません。変更は戻しました。':'保存領域に問題が発生しました。記録を確認してください。'
  return
 }
 record=values.Best;rep=values.Rep;stats=values.Log;seen=new Set(values.Chords);library=readRadio()
 if(typeof campaignSave!=='undefined')campaignSave=sanitizeCampaign(readSave('Campaign',null))
 if(typeof rushSave!=='undefined')rushSave=sanitizeRush(readSave('Rush',null))
 if(typeof masterSave!=='undefined')masterSave=sanitizeMaster(readSave('Master',null))
 if(typeof storySeen!=='undefined')storySeen=sanitizeStory(readSave('Story',null))
 pendingRestore=null;$('mergeButton').hidden=true
 $('backupStatus').textContent='記録を統合しました。'
}
const releaseActions={practice,startPractice,retryPractice,settings,toggleSenses,exportBackup,confirmRestore}
