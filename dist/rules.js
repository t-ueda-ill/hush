const forms=[
 ['ミズクラゲ','標準型　反撃の半径 ＋15%','#9dfefa',5,1,'M-13 1Q-12-20 0-16Q12-20 13 1Q9 8 0 5Q-9 8-13 1M-8 4Q-3 10-9 18M0 5V21M8 4Q3 10 9 18'],
 ['トビエイ','高速型　反撃後の無敵 ＋0.35秒','#ffe597',5,1.4,'M0-14Q6-7 23-6Q14 1 7 9L1 5L0 22L-1 5L-7 9Q-14 1-23-6Q-6-7 0-14'],
 ['オウムガイ','重装型　集音範囲 ＋30px','#ff9975',7,.82,'M13 11Q3 17-9 10C-24-2-7-22 7-14Q21-7 11 5L3 2Q8-6 0-7Q-9-6-6 2Q-3 7 3 5Z'],
 ['リュウグウノツカイ','反響型　全音反撃で１音回収','#deaaff',4,1.12,'M0-13L8-22L6-10C23 6-8 6 6 21C-19 10 12 4-7-4L-7-20Z']
]
const goals=[
 ['一滴の静寂','１層を無傷で突破'],
 ['採譜師','１回の潜航で50音を集める'],
 ['海底の証人','海底の主を倒す'],
 ['無一文の王','買い物をせずにクリア'],
 ['不協和音ゼロ','無傷でクリア'],
 ['深淵の住人','深度＋でクリア'],
 ['変幻自在','全４種の自機でクリア']
]
const attacks=[
 ['潮の輪','広範囲に広がる衝撃波'],
 ['光の翼','最寄りの敵へ貫通光線を３本放つ'],
 ['螺旋貝','３粒の真珠が渦を描く'],
 ['雷の尾','近い敵から最大３体に稲妻が連鎖']
]
const relics=[
 ['真珠の義耳','集音距離 ＋35',4,'◉','#74edff'],
 ['骨伝導の鐘','基本攻撃の威力 ＋１',5,'♢','#ffc178'],
 ['反響する鰓','全音反撃で１音回収 ／ 反響型は６音以上で合計２音',4,'≋','#b9abff'],
 ['月の浮き袋','消音と範囲攻撃の半径 ＋30%',4,'☾','#fff2b0'],
 ['潮乗りの鰭','移動速度 ＋20%',3,'⋙','#83ffc3'],
 ['琥珀の心臓','最大体力 ＋１ ／ 装着時に２回復',5,'♥','#ff937f'],
 ['藻の包帯','体力を２回復 ／ 枠を使わない',2,'✚','#8fdab9']
]
const recipes={
 '01':['真珠砲','最寄りの敵を貫く太い光線','beam',1],
 '02':['跳ねる雷','最大３体をつなぐ連鎖放電','arc',3],
 '03':['引き潮','周囲の音を吸い寄せて破裂','pull',1],
 '04':['流星群','敵に向けて５本の光線を扇状に放つ','beam',5],
 '05':['紅い衛星','２つの琥珀が自機を守る','orbit',2],
 '12':['二重奏','同じ場所で２回鳴る衝撃波','echo',2],
 '13':['月食','最寄りの敵を中心に大爆発','mine',1],
 '14':['十字潮','最寄りの敵を光の十字で貫く','cross',4],
 '15':['赤い葬鐘','近距離に威力３の衝撃波','nova',3],
 '23':['月の残響','時間差で３回広がる波紋','echo',3],
 '24':['走る残響','移動経路に４つの爆発を残す','trail',4],
 '25':['血潮の雷','最寄りの敵に２度落雷','strike',2],
 '34':['満月の舞','４つの月が外へ渦を描く','spiral',4],
 '35':['琥珀の結界','２秒間周囲の弾を消し続ける','guard',2],
 '45':['緋色の花','全方位に８本の光線を放つ','star',8]
}
const zones=[
 ['光の藻場',200,'#137880','#042533','#61ffcf','ドラッグで水色の音を集める'],
 ['玻璃の峡谷',800,'#154875','#060f29','#74bdff','横切るイカの曲がる弾に注意'],
 ['沈船墓場',1600,'#273952','#090e1a','#eeb984','橙色の丸が出たら横に逃げろ'],
 ['黒煙の庭',2800,'#452036','#100916','#ff7541','火口ウニの渦は４回ごとに逆転する'],
 ['逆さの星空',4400,'#241841','#060619','#c483ff','星ヒトデは分裂弾と曲射を交互に放つ'],
 ['無響海溝',6000,'#270e22','#02040d','#ff483d','鳴動する眼を沈黙させろ']
]
// Pure rules shared by the preview, the shop and combat. IDs match saved progress.
const CAPACITY=12, MIN_CHARGE=3, SLOTS=3, ROUND_SECONDS=18
const initialNotes=total=>Math.min(6,Math.floor(total/6))
const pairs=items=>Object.keys(recipes).sort().filter(k=>items.includes(+k[0])&&items.includes(+k[1]))
function loadout(form,items){
 const has=id=>Number(items.includes(id))
 return {
  max:forms[form][3]+has(5),
  speed:forms[form][4]+.2*has(4),
  range:(form===0?1.15:1)+.3*has(3),
  mag:(form===2?30:0)+35*has(0),
  power:1+has(1),
  refund:Number(form===3)+has(2),
  combos:pairs(items)
 }
}
function planShot(player,quick){
 if(player.n<MIN_CHARGE)return null
 const cost=quick?MIN_CHARGE:player.n
 const level=Math.floor(cost/MIN_CHARGE)
 return {
  cost,remaining:player.n-cost+(quick?0:Math.min(level,player.refund)+(player.airRefund||0)),
  damage:level+player.power-1,
  range:(.29+cost*.047)*player.range,
  // A quick cast plays just the base note. A full chord includes every pair.
  combos:quick?[]:player.combos
 }
}
function trade(player,items,slot,id,form){
 const item=relics[id]
 if(!item||items.includes(id))return null
 const next=items.slice(),heal=id===6
 if(!heal)next[items.length===SLOTS?slot:items.length]=id
 const build=loadout(form,next)
 const hp=Math.min(build.max,player.hp+(id===5||heal?2:0))
 return {
  items:next,player:{...player,...build,hp,n:player.n-item[2]},
  available:player.n>=item[2]&&(!heal||hp>player.hp),
  added:build.combos.filter(k=>!player.combos.includes(k)),
  lost:player.combos.filter(k=>!build.combos.includes(k))
 }
}
