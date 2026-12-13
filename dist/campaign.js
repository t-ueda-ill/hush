// 鈴の航路. IDs are save slots; negative depths denote the undertow route.
// Rules [0..4] remain the radio schedule. Nothing here depends on the clock.
rules.push(
 ['真珠の薬','白い◇を２つ抜けるごとに体力＋１',.61,1],
 ['薄氷','最大体力３。基本威力＋２',.52,.91],
 ['早鐘','９音で自動的に全音反撃',.37,1],
 ['空の財布','所持上限６音。基本威力＋１',.47,.96],
 ['徴収人','敵を倒すたびに２音回収',.83,1.05],
 ['渡し賃','６秒ごとに２音を失う。◇で３音回収',.52,1],
 ['干満','４秒ごとに集音距離が３倍と半分に交替',.6,1.05],
 ['巡礼','３体倒すごとに体力＋１。敵弾は15%加速',.6,1.15],
 ['硝子の耳','被弾すると所持音が半減。集音距離２倍',.5,1],
 ['逆巻き','白い◇を抜けると赤い弾を全消去',.62,1.2]
)
const chartBooks=[
 [0,6,4,'漂着した手紙','浜で拾った封筒に、兄の名があった。','この消印は、生きた者の手では押せない。'],
 [7,13,4,'水底の切符','切符は片道二人分。行き先は、私が死んだ町。','改札の向こうで、兄が私の代わりに歌っていた。'],
 [14,21,5,'鐘守の嘘','「声を返す代わりに、妹の名を置いていけ」','あの人が忘れたのは、私の名前だけだった。'],
 [22,29,5,'岸辺の朝','兄が私を呼べないなら、私のほうから迎えに行く。','浜に立つ兄が振り向いた。「おかえり」']
]
const cargoGoals=['集音','消した弾','討伐','◇ 通過','残り体力','残した音']
// name, story, legs, seconds per leg, hull, equipment, tide, optional goal and target
const contracts=[
 ['波打ち際','封を切ると、鈴の音がひとつこぼれた。',[1],30,0,'03',0,0,18],
 ['宛名の裏','紙を日に透かす。兄の字で「戻るな」とある。',[2],30,1,'14',1,3,4],
 ['耳を澄ます','藻の間から、だれかが私の咳をまねている。',[1,2],24,2,'05',11,0,24],
 ['空き瓶の家','寝台に薬の小瓶。最後の一本だけが重い。',[3],34,3,'24',9,2,5],
 ['二度目の葬列','棺を担ぐ男の列が、上へ、下へとすれ違う。',[2,3],26,1,'35',5,1,25],
 ['白い切手','鯨の骨に、見覚えのある町の紋章を見つけた。',[1,3],27,0,'013',7,5,6],
 ['鯨の消印','「差出人に、間違いはありませんね？」',[1,2,6],24,3,'025',2,3,4],

 ['夜の改札','窓口の男は、私の影にだけ鋏を入れた。',[-2],36,1,'23',8,2,5],
 ['逆さの車窓','ガラスの向こうで、兄だけが後ろへ歩く。',[2,-2],27,0,'04',14,3,6],
 ['検札','車掌は私の声を聞き、首を横に振った。',[-3,2],28,2,'15',10,5,8],
 ['忘れ物','網棚の鞄に、母が縫った小さな上着がある。',[3,-3],28,3,'012',13,4,3],
 ['途中下車','「ここで降りると、もう大人になれませんよ」',[-2,4],30,2,'34',6,1,38],
 ['空席ふたつ','切符が二枚。座席には、まだぬくもりがあった。',[4,-3,-2],24,1,'145',12,2,11],
 ['終着駅の口','列車が息を吸う。出口はあの大きな喉の奥だ。',[-2,-3,-6],28,0,'135',5,3,7],

 ['灯台守の鍵','鍵穴に貝を当てると、小さな歯が噛み合った。',[4,-4],30,2,'023',3,0,27],
 ['煤けた名簿','売られた声の値段が、赤い字で並んでいる。',[-4,3,-2],26,1,'02',9,2,12],
 ['十字路の市','買い手の列で、幼い私が兄を待っていた。',[-3,4],32,0,'014',11,1,52],
 ['薬代','「その声なら三日ぶんだ」。兄の手が震えた。',[3,-4,5],27,3,'125',8,5,5],
 ['売れ残り','籠の底に、子守歌の続きを見つけた。',[-4,-2,4],28,1,'345',7,3,12],
 ['釣り銭','銀貨の側面に小さく、私の名が彫ってあった。',[5,4,-3],27,2,'035',10,4,5],
 ['鳴らない鐘','綱を引くと、町じゅうの扉がいっせいに開いた。',[-3,-4,5],28,3,'124',14,1,72],
 ['声の秤','「兄の声は、いくらで売ってくれますか」',[3,-4,5,6],28,1,'015',13,0,42],

 ['薄明の地図','海図の端に、朝だけ浮かぶ小さな岸がある。',[-5,2,-4],28,0,'245',5,3,13],
 ['星明かりの糸','空へ伸びる糸をたぐる。先には私の鈴がある。',[5,-5],34,2,'134',6,2,10],
 ['まだ暗いうちに','夜の番人が舟をつないだ縄を切ってくれた。',[-2,4,-5],31,3,'045',12,4,4],
 ['水葬の逆さ歌','葬列の歌を終わりから歌う。棺が静かに開く。',[-5,-4,-3,-2],26,1,'123',11,0,52],
 ['母の上着','大きすぎた袖に、今は指先まで届く。',[2,-3,4,-5],28,0,'235',10,5,9],
 ['呼び声','水面を叩いてみる。向こうから三度、音が返る。',[-3,5,-4,-5],30,2,'024',14,1,95],
 ['片道二人分','弟でも友でもない。私はあの人の妹だ。',[1,-2,-3,-4,-5],27,3,'035',9,3,19],
 ['ただいま','鈴を袖に縫いつけて、私は兄の手を引いた。',[-2,-3,-4,-5,-6],32,0,'125',12,2,17]
].map(([name,line,legs,duration,form,items,rule,metric,target],id)=>({
 id,name,line,legs,duration,form,items:Array.from(items,Number),rule,metric,target,
 book:chartBooks.findIndex(([first,last])=>id>=first&&id<=last),boss:legs.at(-1)===6||legs.at(-1)===-6
}))

function sanitizeCampaign(raw){
 const rows=raw?.version===1&&Array.isArray(raw.results)?raw.results:[]
 return {version:1,results:contracts.map(({id})=>{
  const row=rows[id]
  if(!row||typeof row!=='object')return null
  const rank=safeCount(row.rank,2)
  return {rank,best:safeCount(row.best),master:rank?safeCount(row.master):0,seal:rank===2&&row.seal===true}
 })}
}
function mergeCampaign(a,b){
 const out=sanitizeCampaign(a)
 sanitizeCampaign(b).results.forEach((row,i)=>{
  if(!row)return
  const old=out.results[i]
  out.results[i]=old?{rank:Math.max(row.rank,old.rank),best:Math.max(row.best,old.best),master:Math.max(row.master,old.master),seal:row.seal||old.seal}:row
 })
 return out
}
let campaignSave=sanitizeCampaign(readSave('Campaign',null))
const chartRank=i=>campaignSave.results[i]?.rank||0
const campaignCount=()=>campaignSave.results.filter(r=>r?.rank>0).length
const chartClears=book=>{
 const [first,last]=chartBooks[book]
 return campaignSave.results.slice(first,last).filter(r=>r?.rank>0).length
}
function chartOpen(c){
 if(!c)return false
 if(chartRank(c.id))return true
 if(c.book&&!chartRank(chartBooks[c.book-1][1]))return false
 const [,gate,need]=chartBooks[c.book]
 return !c.boss||c.id===gate&&chartClears(c.book)>=need
}
let chartPage=chartBooks.findIndex(([,gate])=>!chartRank(gate))
if(chartPage<0)chartPage=3
let chartFocus=0,chartTrial=false
const chartNo=n=>String(n+1).padStart(2,'0')
const chartZone=n=>n<0?undertows[-n].name:zones[n-1][0]
const chartGoal=c=>cargoGoals[c.metric]+' '+c.target+'以上'
const chartDuration=c=>c.duration*(c.legs.length-Number(c.boss))+'秒'+(c.boss?' ＋ 主討伐':'')
const chartReward=c=>campaignSave.results[c.id]?.seal?'✦':chartRank(c.id)===2?'★':chartRank(c.id)?'✓':''
function campaign(){
 const [first,last,need,title,line,ending]=chartBooks[chartPage]
 const stars=campaignSave.results.filter(row=>row?.rank===2).length
 const seals=campaignSave.results.filter(row=>row?.seal).length
 const opened=!chartPage||chartRank(chartBooks[chartPage-1][1])
 const n=chartClears(chartPage)
 const hint=!opened?'前章の主を討つと、この章が開きます。':chartRank(last)?ending:n>=need?'最終契約が開きました。主を倒してください。':'あと'+(need-n)+'件達成すると、章の主に挑めます。'
 screen('campaign','<article class="chart"><small>鈴の航路　／　'+campaignCount()+' / 30　★ '+stars+'　✦ '+seals+'</small>'+
 '<h3>'+title+'</h3><div class="chartLine">'+line+'</div>'+
 (opened?'<button class="logs" data-action="storyChapter" data-index="'+chartPage+'">章の幕間を読む</button>':'')+
 '<nav aria-label="章の選択">'+chartBooks.map(([a,b],i)=>'<button data-action="chartTab" aria-pressed="'+(i===chartPage)+'" data-index="'+i+'">第'+(i+1)+'章<span>'+ (chartClears(i)+Number(!!chartRank(b)))+' / '+(b-a+1)+'</span></button>').join('')+'</nav>'+
 '<div class="chartGate">'+hint+'</div>'+
 contracts.slice(first,last+1).map(c=>'<button class="chartRow'+(c.boss?' chartBoss':'')+'" data-action="contract" data-index="'+c.id+'" '+(chartOpen(c)?'':'disabled')+'><i>'+chartNo(c.id)+'</i><span>'+c.name+'<small>'+rules[c.rule][0]+'　/　'+chartDuration(c)+'</small></span><strong>'+(chartOpen(c)?chartReward(c)||'›':'未開放')+'</strong></button>').join('')+
 '<div class="chartNote">有効期限なし。初達成ごとにレコードを１曲収録（全21曲）。<br>★ 追加目標も達成　✦ 裏契約で目標も達成</div>'+
 '<section>'+btn('タイトルへ','home')+'<button class="how" data-action="album">レコード棚</button></section></article>')
}
function chartTab(i){if(chartBooks[i]){chartPage=i;campaign()}}
function contract(i,trial=false){
 const c=contracts[i]
 if(!chartOpen(c)||broadcast)return
 chartPage=c.book;chartFocus=i;chartTrial=!!trial&&!!chartRank(i)
 const result=campaignSave.results[i]
 const option=chartRank(i)?'<button class="trialSwitch" data-action="trialSwitch" aria-pressed="'+chartTrial+'">'+(chartTrial?'✦ 裏契約　／　通常に戻す':'裏契約に切り替え　／　深度＋・区間回復なし')+'</button>':''
 screen('contract','<article class="chart"><small>契約 '+chartNo(i)+'　／　'+(chartTrial?'裏契約':chartDuration(c))+'</small>'+
 '<h3>'+c.name+'</h3><div class="chartLine">'+c.line+'</div>'+
 (typeof hushContracts==='undefined'||!hushContracts[i]?'':'<div class="story-beat">'+hushContracts[i]+'</div>')+
 '<div class="chartRoute">'+c.legs.map((leg,j)=>'<span><i>'+chartNo(j)+'</i>'+chartZone(leg)+'</span>').join('')+'</div>'+
 '<div class="dailyGear">'+icon(c.form)+'<div><b>'+forms[c.form][0]+'　／　'+attacks[c.form][0]+'</b><br>全音：'+pairs(c.items).map(k=>recipes[k][0]).join('・')+'</div></div>'+
 '<p><b>'+rules[c.rule][0]+'</b>　'+rules[c.rule][1]+'<br>'+
 '各区間 '+c.duration+'秒を生き延び'+(c.boss?'、最後に主を倒す。':'る。')+(chartTrial?'深度＋。区間回復なし。':'区間を抜けると体力＋２。')+
 '<br><b>'+(chartTrial?'✦':'★')+' '+chartGoal(c)+'</b> で追加の印'+(result?'<br>自己最高 '+result.best+' 点　／　達成時の最高 '+result.master:'')+'</p>'+
 option+'<section><button class="go" data-action="acceptContract" data-index="'+i+'">'+(chartTrial?'裏契約に挑む':'契約を受ける')+'<span>⟶</span></button><button class="how" data-action="campaign">海図へ</button></section></article>')
}
function sail(i){
 const c=contracts[i]
 if(!chartOpen(c)||broadcast)return
 const trial=i===chartFocus&&chartTrial&&!!chartRank(i)
 chartPage=c.book;chartFocus=i;chartTrial=trial
 broadcast={contract:c,items:c.items,form:c.form,trial,rule:c.rule,leg:0,zone:Math.abs(c.legs[0]),alt:c.legs[0]<0,
  duration:c.duration,previous:chosen,wasHard:hard,random:randomStream(1493+7919*i),
  cleared:0,kills:0,todayNotes:0,lastPass:0,lastKill:0,lastHit:0,lastToll:0}
 hard=trial;chosen=c.form;start()
}
function prepareContract(){
 const b=broadcast
 if(b.rule===6){p.hp=p.max=3;p.power+=2}
 if(b.rule===8){p.cap=6;p.power++}
 if(b.rule===13)p.mag=52+2*p.mag
 b.magnet=52+p.mag
 lastVitals=lastCharge=''
}
function contractMetric(){
 return [earned,broadcast.cleared,broadcast.kills,passes,p.hp,p.n][broadcast.contract.metric]
}
function contractHUD(seconds){
 const {contract:c,leg,trial}=broadcast
 return (trial?'✦ ':'')+ (leg+1)+'/'+c.legs.length+'　'+(lv===6?'主討伐':seconds+'s')+'<br><em>'+'♥'.repeat(p.hp)+'</em>'+'♡'.repeat(p.max-p.hp)+'<br><span class="chartGoal">'+cargoGoals[c.metric]+' '+contractMetric()+'/'+c.target+'</span>'
}
function contractPause(){
 const {contract:c,leg,trial,rule}=broadcast
 return '<p><b>'+c.name+'　'+(leg+1)+' / '+c.legs.length+'</b><br>'+rules[rule][0]+'：'+rules[rule][1]+'<br>'+(trial?'✦ 裏契約　':'★ ')+cargoGoals[c.metric]+' '+contractMetric()+' / '+c.target+'</p>'
}
function progressContract(){
 const b=broadcast,c=b.contract
 const heal=n=>p.hp=Math.min(p.max,p.hp+n)
 const credit=n=>p.n=Math.min(p.cap,p.n+n)
 // Count crossings rather than testing exact frame boundaries.
 switch(b.rule){
  case 5:heal(Math.floor(passes/2)-Math.floor(b.lastPass/2));break
  case 7:if(p.n>=9)pulse(false);break
  case 9:credit((b.kills-b.lastKill)*2);break
  case 10:
   if(time>=b.lastToll+6){b.lastToll+=6;p.n=Math.max(0,p.n-2)}
   credit((passes-b.lastPass)*3)
   break
  case 11:p.mag=b.magnet*(Math.floor(time/4)%2?.5:3)-52;break
  case 12:heal(Math.floor(b.kills/3)-Math.floor(b.lastKill/3));break
  case 13:if(hits>b.lastHit)p.n=Math.floor(p.n/2);break
  case 14:if(passes>b.lastPass)erase(()=>true);break
 }
 b.lastPass=passes;b.lastKill=b.kills;b.lastHit=hits
 if(lv===6||time<b.duration)return
 if(b.leg+1===c.legs.length){finish(true);return}
 b.leg++;b.lastToll=0
 const leg=c.legs[b.leg]
 b.alt=leg<0;b.zone=Math.abs(leg);lv=b.zone-1
 if(!b.trial)heal(2)
 // Unlike a shop, this is a seamless transition. Keep held input alive.
 const held=keys,pointer=quickPointer,touch=drag
 next()
 keys=held;quickPointer=pointer;drag=touch
 if(drag){drag.tx=p.x;drag.ty=p.y}
}
let chartAdvance=null
function nextContract(i){
 if(state!=='contractEnd'||!chartAdvance||chartAdvance.id!==i)return
 const {trial}=chartAdvance
 const cross=contracts[i].book!==chartPage
 chartAdvance=null;chartFocus=i;chartTrial=trial
 if(cross&&typeof storySail==='function')storySail(contracts[i],()=>sail(i),()=>contract(i,trial))
 else sail(i)
}
function endContract(win){
 const b=broadcast,c=b.contract,value=contractMetric()
 const rank=win?(value>=c.target?2:1):0
 const score=points+(win?1000:0)+(rank===2?500:0)
 campaignSave=mergeCampaign(campaignSave,readSave('Campaign',null))
 const before=countRecords(),prior=campaignSave.results[c.id],gateBefore=chartOpen(contracts[chartBooks[c.book][1]])
 const old=prior||{rank:0,best:0,master:0,seal:false}
 const row={rank:Math.max(old.rank,rank),best:Math.max(old.best,score),master:Math.max(old.master,win?value:0),seal:old.seal||b.trial&&rank===2}
 campaignSave.results[c.id]=row
 save('Campaign',campaignSave)
 chosen=b.previous;hard=b.wasHard;broadcast=null
 const added=before<countRecords()
 const opened=!gateBefore&&chartOpen(contracts[chartBooks[c.book][1]])
 const message=win&&!old.rank?(c.boss?chartBooks[c.book][4]+(c.book<3?'<br>次の章が開きました。':'<br>全４章を踏破しました。'):opened?'この章の主に挑めます。':'裏契約が開きました。'):!win?'第'+(b.leg+1)+'区間で帰還。':b.trial&&rank<2?'裏の印は追加目標も達成すると獲得できます。':''
 const ahead=contracts.slice(c.id+1).filter(t=>chartOpen(t))
 const nextJob=win?ahead.find(t=>b.trial?chartRank(t.id)&&!campaignSave.results[t.id]?.seal:!chartRank(t.id)):null
 chartAdvance=nextJob?{id:nextJob.id,trial:b.trial}:null
 const queue=nextJob?['次の'+(b.trial?'裏':'')+'契約：'+nextJob.name,'nextContract',nextJob.id]:['海図へ戻る','campaign']
 const secondary=[['同じ契約に再挑戦','sail',c.id],...(win&&c.id===contracts.length-1?[['後日譚を読む','storyEpilogue']]:[]),...(nextJob?[['海図へ戻る','campaign']]:[])]
 screen('contractEnd','<article class="chart"><small>契約 '+chartNo(c.id)+'　／　'+c.name+'</small><h3>'+
 (!win?'契約未達':rank===2?b.trial?'✦ 裏の印を獲得':'★ 追加目標達成':'契約達成')+'</h3>'+
 '<div class="chartLine">'+message+'</div><p>'+cargoGoals[c.metric]+'　'+value+' / '+c.target+'<br>'+score+' 点　／　自己最高 '+row.best+' 点<br>'+
 '達成 '+campaignCount()+' / 30　·　◇ '+passes+'　·　討伐 '+b.kills+'</p>'+
 (added?'<div class="chartGate">♫　「'+recordName(before)+'」を収録</div>':'')+
 resultActions(queue,secondary)+'</article>')
 fxSound(win?'win':'select')
}
const campaignActions={campaign,chartTab,contract,sail,nextContract,trialSwitch:()=>contract(chartFocus,!chartTrial)}
