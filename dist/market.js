let offers
function buildText(){
 return '<b>'+attacks[chosen][0]+'</b>　'+(p.combos.map(k=>recipes[k][0]).join(' ／ ')||'共鳴なし')
}
function inventory(){
 return '<div class="summary">'+buildText()+'<div>'+gear.map(i=>relics[i][0]).join('　')+'</div>'+sealText()+requestInventory()+'</div>'
}
function shop(){
 if(tideAt(lv)&&lv<6&&!broadcast)p.seal=lv
 if(!hits)clean=true;points+=300;slot=0;marketNote=''
 const pool=[0,1,2,3,4,5].filter(i=>!gear.includes(i))
 offers=[]
 while(offers.length<3)offers.push(pool.splice(Math.floor(r()*pool.length),1)[0])
 offers.push(6);tone(500,.6,.06,1000);market()
}
function preview(id){return trade(p,gear,slot,id,chosen)}
function chooseSlot(i){slot=i;marketNote='';market()}
function resonanceDetails(keys){
 return keys.map(k=>'<span class="fusion"><b>✦ '+recipes[k][0]+'</b>　'+recipes[k][1]+'</span>').join('')
}
const removalEffects=[
 '集音距離が35短くなる',
 '基本攻撃の威力が１下がる',
 '全音反撃で装備による１音の回収がなくなる。反響型は６音以上で合計２音から１音に戻る',
 '消音と範囲攻撃の半径 ＋30% がなくなる',
 '移動速度 ＋20% がなくなる',
 '最大体力が１下がる。装着時に得た回復は取り消さない'
]
function swapDetails(){
 if(gear.length!==SLOTS||!offers.some(id=>id!==6))return ''
 const id=gear[slot], [name, , , symbol,color]=relics[id]
 const kept=pairs(gear.filter((_,j)=>j!==slot))
 const lost=p.combos.filter(k=>!kept.includes(k))
 const hpWarning=id===5&&p.hp===p.max?'<span>次の装備に交換すると、現在の体力も新しい上限に合わせて１下がる。</span>':''
 return '<section class="card offer swap-detail" aria-label="入れ替えで失うもの">'+
  '<h4>失う装備・効果</h4><b style="color:'+color+'">'+symbol+'　'+name+'</b><span>'+removalEffects[id]+'</span>'+hpWarning+
  '<h4>消える共鳴</h4>'+(resonanceDetails(lost)||'<span>なし</span>')+'</section>'
}
function offerCard(id,index){
 const [name,desc,cost,symbol,color]=relics[id],deal=preview(id)
 let detail=resonanceDetails(deal.added)
 if(!gear.length&&id!==6){
  const partner=offers.find(o=>o!==id&&o!==6)
  if(partner!==undefined)detail='<span class="fusion">＋ '+relics[partner][0]+' → '+recipes[pairs([id,partner])[0]][0]+'</span>'
 }
 const remaining=deal.player.n
 const price=remaining<0?'不足 '+(-remaining):'残り '+remaining
 return '<button class="card offer" '+(deal.available?'':'disabled')+' data-action="buy" data-index="'+index+'">'+
  '<strong>◈ '+cost+'<span>'+price+'</span></strong><b style="color:'+color+'">'+symbol+'　'+name+'</b><span>'+desc+'</span>'+detail+'</button>'
}
function market(){
 const full=gear.length===SLOTS
 const slots=Array.from({length:SLOTS},(_,j)=>{
  const item=relics[gear[j]]
  return '<button class="socket '+(full&&slot===j?'swap':'')+'" '+(full?'aria-pressed="'+(slot===j)+'" data-action="chooseSlot" data-index="'+j+'"':'disabled')+'>'+
   (item?'<b style="color:'+item[4]+'">'+item[3]+'</b> '+item[0]:'＋ 空き枠')+'</button>'
 }).join('')
 const active=p.combos.map(k=>recipes[k][0]).join(' ／ ')
 const summary=marketNote||active||'装備２つで共鳴が発動'
 screen('shop','<article class="bazaar"><small>BLACK MARKET　/　0'+lv+'　→　'+zones[lv][0]+' −'+zones[lv][1]+'m</small>'+
 '<h3>静寂の闇市 <button class="book" data-action="catalog">共鳴図鑑 ↗</button></h3>'+
 '<div class="wallet"><b>◈ '+p.n+' 音</b>　<em>♥ '+p.hp+' / '+p.max+'</em>　'+attacks[chosen][0]+'</div>'+
 '<div class="slots"'+(full?' role="group" aria-label="入れ替える装備枠"':'')+'>'+slots+'</div><div class="summary">'+summary+sealText()+'</div>'+
 (full&&offers.some(id=>id!==6)?'<p class="swap-guide">装備枠を選ぶと、購入前に失う効果を確認できます。藻の包帯は入れ替えなし。</p>':'')+swapDetails()+
 requestsPanel()+offers.map(offerCard).join('')+btn(lv===5?'海底の主へ':'第 '+(lv+1)+' 層へ','next')+routeButton()+'</article>')
}
function buy(i){
 if(state!=='shop')return
 const id=offers[i],deal=preview(id)
 if(!deal?.available)return
 p=deal.player;gear=deal.items;offers.splice(i,1);buys++
 const added=deal.added
 marketNote=added.length?'✦ '+p.combos.map(k=>recipes[k][0]).join(' ／ '):relics[id][0]+(id===6?'で回復':'を装着')
 for(const k of added)seen.add(k)
 save('Chords',[...seen])
 fxSound(added.length?'win':'deal');market()
}
function catalog(){
 bookFrom=state
 let active=bookFrom==='home'?[]:pairs(gear)
 screen('catalog','<article><small>RESONANCE　/　発見 '+seen.size+' / 15</small><h3>共鳴図鑑 <button class="book" data-action="backBook">戻る ↩</button></h3><div class="summary">装備２つで全音反撃に追撃が加わります。<br>３枠で３つが同時に発動。装備は今回の潜航限りです。<br>◆ 発見済み　◇ 未発見</div>'+Object.keys(recipes).sort().map(k=>'<div class="entry"><b>'+(seen.has(k)?'◆ ':'◇ ')+recipes[k][0]+'</b> '+(active.includes(k)?'<em>発動中</em>':'')+'<div>'+relics[k[0]][0]+' ＋ '+relics[k[1]][0]+'</div>'+recipes[k][1]+'</div>').join('')+btn('戻る','backBook')+'</article>')
}
function backBook(){if(bookFrom==='shop')market();else if(bookFrom==='pause')pauseMenu();else home()}
