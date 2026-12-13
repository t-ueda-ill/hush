function screen(s,html=''){
 const prior=state,focus=document.activeElement?.dataset?.action,focusIndex=document.activeElement?.dataset?.index
 if(prior==='story'&&s!=='story'&&typeof stopStoryAudio==='function')stopStoryAudio(false)
 if(s==='story')document.body?.classList?.toggle('story-still',reducedEffects())
 if(s!=='album')playing=-1
 state=s;dock.hidden=s!=='play';switchTrack();ui.className=s==='home'||s==='play'?'':'modal';ui.innerHTML=html
 $('brand').style.visibility=s==='home'?'visible':'hidden';$('pause').hidden=s!=='play';$('foot').hidden=s!=='home';$('foot').style.display=s==='home'?'flex':'none';hud.hidden=s!=='play';drag=null;keys={};quickPointer=null
 if(prior!==s&&s!=='play'&&prior!=='play')ui.focus?.({preventScroll:true})
 else if(prior===s&&focus&&/^[a-zA-Z]+$/.test(focus))ui.querySelector?.('[data-action="'+focus+'"]'+(/^\d+$/.test(focusIndex||'')?'[data-index="'+focusIndex+'"]':''))?.focus?.({preventScroll:true})
}
const btn=(label,fn)=>'<button class="go" data-action="'+fn+'">'+label+'<span>⟶</span></button>'
// The first action should continue the player's progress, never repeat it.
function resultActions(primary,secondary=[]){
 const button=([label,action,index],isPrimary)=>'<button type="button" class="'+(isPrimary?'go result-next':'result-link')+'" data-action="'+action+'"'+(index==null?'':' data-index="'+index+'"')+'>'+label+'</button>'
 return '<section class="result-actions" aria-label="結果画面の操作">'+button(primary,true)+
  '<div class="result-secondary">'+secondary.map(a=>button(a,false)).join('')+'</div></section>'
}
function home(){
 screen('home','<div class="intro"><div class="home-kicker">ABYSSAL EDITION</div><h1>HUSH</h1><h2>静寂密売人</h2><p>音は武器にも通貨にもなる。<br>今撃つか、次の闇市まで残すか。</p>'+
 '<div class="home-nav"><button class="home-route dive-route" data-action="picker"><small>01 / DIVE</small><b>通常潜航</b><span>６層と異潮の分岐</span></button>'+navigationBadge()+'</div>'+
 radioBadge()+
 '<div class="home-tools"><button class="logs" data-action="storyArchive">沈んだ記録</button><button class="logs" data-action="practice">潜航訓練室</button><button class="logs" data-action="rushMenu">海底主連戦</button><button class="logs" data-action="master">深海の誓約</button><button class="logs" data-action="help">遊び方</button><button class="logs" data-action="logbook">潜航記録</button><button class="logs" data-action="catalog">共鳴図鑑 <span>'+seen.size+' / '+Object.keys(recipes).length+'</span></button><button class="logs" data-action="settings">設定・バックアップ</button></div></div>')
 $('foot').innerHTML='<span>◈ BEST '+String(record).padStart(6,'0')+'</span><span>DEPTH / −6,000 M</span>'
}
function help(){
 screen('help','<article><small>FIELD MANUAL</small><h3>静寂のつくり方</h3>'+
 '<p>ドラッグか矢印キーで水色の音を集めます。赤い音と敵の中心を避けてください。</p>'+
 '<p><b>弾幕の抜け道</b><br>金と紫の弾は消せません。自機の中心を白い◇に合わせて通ると１列につき120点。通過の瞬間は通常弾と接触を防ぎます。</p>'+
 '<p><b>３音反撃　F</b><br>移動中も別の指で画面を押すと反撃。長押しで連射します。残した音は闇市で使えます。</p>'+
 '<p><em>全音反撃　Space</em><br>移動中も全音ボタンで発動。３音ごとに威力が増します。装備を２つ以上そろえると追撃が加わります。</p>'+
 '<p><b>闇市の分岐</b><br>闇市では異潮も選べます。強敵を抜けて刻印を手に入れ、異潮の数で変わる結末を探してください。漂流通信の依頼は任意。成功すると潜航中だけ同行する仲間を選べます。</p>'+
 '<p>５つの海域を抜けて海底の主を倒せば脱出です。右上の一時停止か Esc で操作設定を変更できます。</p>'+btn('戻る','home')+'</article>')
}
let lastVitals='',lastCharge=''
function updateHUD(){
 const seconds=max(1,Math.ceil((broadcast?.duration??(broadcast?36:ROUND_SECONDS))-time))
 const recorded=broadcast&&!broadcast.practice&&!broadcast.contract&&!broadcast.rush?min(12,broadcast.todayNotes+earned):0
 const route=broadcast?.rush?'rush'+broadcast.mode+'/'+broadcast.leg:broadcast?.contract?.id||broadcast?.practice||''
 const metric=broadcast?.practice?practiceMetric():broadcast?airMetric():-1
 const vitals=[route,recorded,metric,lv,broadcast||lv!==6?seconds:0,p.hp,p.max,hard].join('/')
 if(lastVitals!==vitals){
  lastVitals=vitals
  hud.innerHTML=broadcast?.rush?rushHUD(seconds):broadcast?.practice?practiceHUD(seconds):broadcast?.contract?contractHUD(seconds):broadcast?'FM　'+seconds+'s　★ '+airMetric()+'/'+missions[broadcast.mission][2]+'<br><em>'+'♥'.repeat(p.hp)+'</em><br><span style="font-size:11px">'+missions[broadcast.mission][1]+'　録音 '+recorded+'/12</span>':(hard?'＋ ':'')+'0'+lv+' / 06　'+(lv===6?'海底の主':seconds+'s')+
    '<br><em>'+'♥'.repeat(p.hp)+'</em>'+'♡'.repeat(p.max-p.hp)
 }
 const charge=[p.recover>0,p.n,chosen,p.combos.join(),p.power,p.airRefund,quickPointer!==null,!!keys.KeyF,releaseCast].join('/')
 if(lastCharge===charge)return
 lastCharge=charge
 const shot=planShot(p,false)
 tap.disabled=false
 tap.classList?.toggle('charging',!shot||p.recover>0)
 all.disabled=!shot||p.recover>0
 const type=attacks[chosen][0]
 $('meter').innerHTML=Array.from({length:p.cap},(_,i)=>'<i class="'+(i<p.n?'lit':'')+'"></i>').join('')
 $('balance').textContent=p.n+' / '+p.cap+' 音'
 $('hint').textContent=quickPointer!==null||keys.KeyF?'３音連射中':!shot?'あと'+(MIN_CHARGE-p.n)+'音':shot.remaining?'全音で'+shot.remaining+'音回収':releaseCast?'離すと全音':'別の指で反撃'
 $('basic').textContent=type+'　威力 '+p.power
 $('boost').textContent='威力 '+(shot?.damage??0)+'　共鳴 '+p.combos.length
}
function drawAim(){
 const shot=planShot(p,false)
 if(!shot)return
 const R=S*shot.range
 circle(p.x,p.y,R,'#71fff044',1)
 if(p.n>MIN_CHARGE){
  g.save();g.setLineDash([4,8])
  circle(p.x,p.y,S*planShot(p,true).range,'#a5fff64a',1);g.restore()
 }
 if(chosen===1||chosen===3){
  const e=targets(p.x,p.y)[0]
  if(!e)return
  g.save();g.setLineDash([4,10]);g.beginPath();g.moveTo(p.x,p.y);g.lineTo(e.x,e.y)
  path(forms[chosen][2]+'80',1.5);g.restore()
 }
}

// 妹の鈴
const chapters=[
 ['光る藻の下で鈴が鳴った。','妹の棺に入れた鈴だ。'],
 ['水晶の壁に耳を当てた。','「兄さん。呼ばれても答えないで」'],
 ['沈んだ船に闇市の帳簿があった。','妹の声を売ったのは私だ。'],
 ['あの夜も町は黒煙に包まれていた。','薬は買えた。妹はもう冷たかった。'],
 ['星に見えたのは死者の目だった。','みんな妹の声で私を呼ぶ。'],
 ['海底の主が鈴を鳴らした。','「兄さん。私の声を買い戻しに来たの？」'],
 ['「ああ」と答えてしまった。','今も海の底で私の声が歌っている。']
]
function passage(index){
 return '<div class="passage">'+(typeof tideAt==='function'&&tideAt(index+1)?.story||chapters[index]).join('<br>')+'</div>'
}
let chapterLevel=1,chapterTime=0
function chapter(level){
 chapterLevel=level
 chapterTime=0
 let [name,depth,,,ink]=zones[level-1]
 const tide=typeof tideAt==='function'?tideAt(level):null
 name=tide?.name||name;ink=tide?.ink||ink
 screen('chapter','<button class="chapter" data-action="descend" style="--ink:'+ink+'">'+
 '<small>第 '+level+' 層　／　−'+depth.toLocaleString('en-US')+' m</small>'+
 '<strong>'+name+'</strong><i></i>'+passage(level-1)+'<span>タップで進む</span></button>')
 tone(880,1.6,.045);tone(1319,1.2,.025)
}
function descend(){
 if(state!=='chapter')return
 if(chapterLevel===1)start()
 else next()
}
