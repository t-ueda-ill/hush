// Journal and skippable portraits. Narrative is never a gameplay/save requirement.
const sceneKeys=['prologue','book0','book1','book2','book3','epilogue']
const storyArt={
 prologue:'夜の波止場。雨の中、兄がひびの入った真鍮の鈴を抱えている。',
 book0:'海底の郵便局。封書を拾う妹の影と、灯りの落ちた仕分け棚。',
 book1:'沈んだ闇市。秤の上にひびの入った鈴と、薬の瓶が置かれている。',
 book2:'難破船の帳簿。黒ずんだ鈴が並び、名前を失った札が水に揺れる。',
 book3:'鯨の骨の聖堂。光が差す水底で離れた二人を赤い糸が結ぶ。',
 epilogue:'夜明けの岸辺。ほどけた赤い糸と鈴が、差し出された掌にある。'
}
const storyPath=(path)=>globalThis.HUSH_INLINE_MEDIA?.[path]||path
const sanitizeStory=raw=>sceneKeys.filter(k=>Array.isArray(raw)&&raw.includes(k))
let storySeen=sanitizeStory(readSave('Story',[])),storySession=null,storyAudio=null
const storyEnabled=()=>senses.story!==false
const storyAutoplay=()=>senses.narrate!==false
const storySeenAdd=ids=>{storySeen=sanitizeStory([...storySeen,...sanitizeStory(readSave('Story',[])),...ids]);save('Story',storySeen)}
function storyIsOpen(i){
 if(i===0||i===1)return true
 if(i===5)return Boolean(chartRank(chartBooks[3][1]))
 return Boolean(chartRank(chartBooks[i-2][1]))
}
function storyNote(message){const e=$('storyAudioState');if(e&&state==='story')e.textContent=message}
function stopStoryAudio(clear=true){
 const a=storyAudio;storyAudio=null
 if(a){a.pause?.();a.removeAttribute?.('src');a.load?.()}
 if(clear&&state==='story')storyNote('')
}
function storyVoice(){
 if(state!=='story'||!storySession)return
 stopStoryAudio()
 if(muted||!preferenceVolume('voice')){storyNote('音をオンにし、設定の「物語の音声」を上げてください。');return}
 if(typeof Audio!=='function'){storyNote('この環境では音声を再生できません。台詞は画面で読めます。');return}
 const k=storySession.list[0]
 const player=new Audio(storyPath('story/'+k+'-irodori.mp3'))
 storyAudio=player;player.volume=preferenceVolume('voice')/100
 const still=()=>storyAudio===player&&state==='story'
 player.onended=()=>{if(still()){storyAudio=null;storyNote('音声の再生が終わりました。')}}
 player.onerror=()=>{if(still()){storyAudio=null;storyNote('音声を読み込めませんでした。台詞は画面で読めます。')}}
 try{
  storyNote('音声を再生中')
  const p=player.play()
  p?.catch(()=>{if(still()){storyAudio=null;storyNote('音声を再生できません。「音声を聞く」で再試行できます。')}})
 }catch{if(still()){storyAudio=null;storyNote('音声を再生できません。')}}
}
function storyOne(){
 const s=storySession,k=s?.list[0],scene=hushScenes[k]
 if(!scene)return
 stopStoryAudio()
 storySeenAdd([k])
 const last=s.list.length===1
 screen('story','<article class="story-film" aria-labelledby="storyTitle">'+
 '<figure class="story-frame"><img src="'+storyPath('story/'+k+'.webp')+'" alt="'+storyArt[k]+'" decoding="async" fetchpriority="high"><figcaption>'+scene.kicker+'</figcaption></figure>'+
 '<div class="story-copy"><h3 id="storyTitle">'+scene.title+'</h3>'+
 scene.lines.map(([who,line])=>'<p class="story-line'+(line===scene.voice?' voice-line':'')+'"><b>'+who+(line===scene.voice?'<small>音声</small>':'')+'</b><span>'+line+'</span></p>').join('')+'</div>'+
 '<div class="story-controls"><div class="story-audio"><button data-action="storyVoice">▷ 音声を聞く</button><button data-action="storyStop">停止</button><span id="storyAudioState" role="status"></span></div>'+
 '<section><button class="go" data-action="storyContinue">'+(last?s.label:'次の場面へ')+'</button>'+
 (s.auto?'<div><button class="how" data-action="storySkip">演出を飛ばす</button><button class="how" data-action="storyCancel">出撃を取り消す</button></div>':'')+'</section></div></article>')
 const autoplay=storyAutoplay()&&!muted&&preferenceVolume('voice')
 if(autoplay){storyVoice();return}
 if(!muted&&typeof effectBus!=='undefined'&&effectBus&&k==='epilogue'){
  for(const [f,delay] of [[196,0],[203,.19],[196,.62]])voice(f,.36,.024,f*.79,'sine',audio.currentTime+delay)
 }else if(!muted){tone(196,.65,.022,146);tone(392,.84,.018,294)}
}
function beginStory(ids,done,label,cancel){
 const list=sanitizeStory(ids)
 if(!list.length){done();return}
 storySession={list,done,label,cancel,auto:typeof cancel==='function'}
 storyOne()
}
function storyContinue(){
 if(!storySession||state!=='story')return
 stopStoryAudio()
 const s=storySession;s.list.shift()
 if(s.list.length){storyOne();return}
 storySession=null;s.done()
}
function storySkip(){
 if(!storySession||state!=='story')return
 const s=storySession;storySession=null;storySeenAdd(s.list);stopStoryAudio();s.done()
}
function storyCancel(){
 if(!storySession||state!=='story')return
 const s=storySession;storySession=null;stopStoryAudio();(s.cancel||s.done)()
}
function storySail(c,go,back){
 if(!storyEnabled()||chartTrial||chartRank(c.id)){go();return}
 const ids=c.book===0?['prologue','book0']:['book'+c.book]
 const todo=ids.filter(k=>!storySeen.includes(k))
 if(!todo.length){go();return}
 beginStory(todo,go,'潜航開始',back)
}
function acceptContract(i){
 const c=contracts[i]
 if(state!=='contract'||i!==chartFocus||!chartOpen(c)||broadcast)return
 storySail(c,()=>sail(i),()=>contract(i,chartTrial))
}
function storyArchive(){
 const seen=sceneKeys.filter((k,i)=>storyIsOpen(i)&&storySeen.includes(k)).length
 screen('storyArchive','<article class="chart story-archive"><small>STORY LOG　／　'+seen+' / 6</small><h3>沈んだ記録</h3>'+
 '<p>「鈴の航路」で深海をたどる妹の物語。各章の解放後に読み返せます。</p>'+
 sceneKeys.map((k,i)=>{const open=storyIsOpen(i);return '<button class="chartRow" data-action="storyReplay" data-index="'+i+'"'+(open?'':' disabled')+'><i>'+String(i+1).padStart(2,'0')+'</i><span>'+(open?hushScenes[k].title:'未開放')+'</span><strong>'+(open?storySeen.includes(k)?'既読':'読む':'')+'</strong></button>'}).join('')+
 '<details class="story-credits"><summary>音声とイラストのクレジット</summary><p>妹の音声：<a href="https://huggingface.co/Aratako/Irodori-TTS-v5-Small" rel="noopener">Aratako / Irodori-TTS v5-Small</a> と <a href="https://github.com/nyosegawa/speech.cpp" rel="noopener">speech.cpp</a> で合成。実在の人物の録音を使っていない、本作のための架空の声です。<a href="'+storyPath('story/irodori-credits.txt')+'" download="HUSH-音声クレジット.txt">音声の出典・ライセンス</a></p><p>場面イラスト：本作向けにAIで生成。</p></details>'+
 resultActions(['鈴の航路へ','campaign'],[['タイトルへ','home']])+'</article>')
}
function storyReplay(i){
 if(!Number.isInteger(i)||i<0||i>=sceneKeys.length||!storyIsOpen(i)||broadcast)return
 beginStory([sceneKeys[i]],storyArchive,'記録へ戻る')
}
function storyChapter(i){
 const idx=i+1
 if(!sceneKeys[idx]||idx>4||!storyIsOpen(idx)||broadcast)return
 beginStory([sceneKeys[idx]],campaign,'海図へ戻る')
}
function storyEpilogue(){
 if(!storyIsOpen(5)||broadcast)return
 beginStory(['epilogue'],campaign,'海図へ戻る')
}
function storySetting(i){
 if(state!=='settings')return
 if(i===1)senses.narrate=!storyAutoplay()
 else senses.story=!storyEnabled()
 save(PREF_KEY,senses);settings()
}
const storyActions={storyArchive,storyReplay,storyChapter,storyEpilogue,storyContinue,storySkip,storyCancel,storyVoice,storyStop:()=>stopStoryAudio(),acceptContract,storySetting}
