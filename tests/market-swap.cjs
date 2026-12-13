// Run: node tests/market-swap.cjs
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const read=f=>fs.readFileSync(__dirname+'/../dist/'+f,'utf8')
const ordered=[...read('index.html').matchAll(/<script src="([^"]+)"><\/script>/g)]
const scripts=ordered.map(([,file])=>new vm.Script(read(file),{filename:file}))
function boot(profile={},w=320,h=568){
 const ctx=new Proxy({},{get:()=>()=>ctx})
 const elements={}
 function elem(id){
  return elements[id]??={dataset:{},style:{},getContext:()=>ctx,
   addEventListener(event,cb){this[event]=cb}}
 }
 const env=vm.createContext({
  performance,innerWidth:w,innerHeight:h,devicePixelRatio:1,localStorage:profile,console,assert,
  document:{getElementById:elem,createElement:()=>elem('tmp'),addEventListener(){}},
  requestAnimationFrame(){},setInterval(){},Path2D:class{}
 })
 vm.runInContext("Date.now=()=>Date.parse('2026-12-13T11:00:00Z')",env)
 for(const script of scripts)script.runInContext(env)
 return source=>vm.runInContext(source,env)
}
for(const [w,h] of [[320,568],[1366,768]])boot({},w,h)(String.raw`{
let checks=0
function prepare(items,available,damage=0){
 lv=3;chosen=0;gear=items;slot=0;marketNote='';offers=available.slice()
 p={...loadout(chosen,gear),n:20};p.hp=p.max-damage
 market()
}
function click(action,index){
 ui.click({target:{closest:()=>({dataset:{action,index:String(index)}})}})
}
function loss(){
 return ui.innerHTML.match(/<section class="card offer swap-detail"[^>]*>([\s\S]+?)<\/section>/)?.[1]
}
for(let a=0;a<4;a++)for(let b=a+1;b<5;b++)for(let c=b+1;c<6;c++){
 const loadoutIds=[a,b,c]
 prepare(loadoutIds,[0,1,2,3,4,5,6].filter(i=>!loadoutIds.includes(i)))
 const order=gear.slice(),before=p
 for(let j=0;j<3;j++){
  click('chooseSlot',j)
  assert.equal(gear.join(','),order.join(','));assert.equal(p,before)
  assert(ui.innerHTML.includes('aria-pressed="true" data-action="chooseSlot" data-index="'+j+'"'))
  assert(loss().includes(relics[order[j]][0]))
  assert(loss().includes(removalEffects[order[j]]))
  for(const id of offers.filter(i=>i!==6)){
   const deal=preview(id)
   assert.equal(deal.lost.length,2)
   for(const [k,[name,desc]] of Object.entries(recipes)){
    assert.equal(loss().includes(name),deal.lost.includes(k),k)
    assert.equal(loss().includes(desc),deal.lost.includes(k),k)
    if(deal.added.includes(k))assert(offerCard(id,0).includes(desc))
   }
   checks++
  }
  assert(!offerCard(6,0).includes('class="fusion"'))
 }
}
prepare([0,1],[2,3,4,6]);assert.equal(loss(),undefined)
prepare([0,1,5],[6]);assert.equal(loss(),undefined)
prepare([0,1,5],[2,6]);click('chooseSlot',2)
assert(loss().includes('現在の体力も'))
const next=preview(2);click('buy',0)
assert.equal(gear.join(','),'0,1,2');assert.equal(p.hp,next.player.hp);assert.equal(loss(),undefined)
prepare([0,1,5],[2,6],2);click('chooseSlot',2)
assert(!loss().includes('現在の体力も'))
const order=gear.slice();click('buy',1)
assert.equal(gear.join(','),order.join(','));assert.equal(p.hp,p.max)
assert.equal(checks,180)
console.log('PASS '+innerWidth+'×'+innerHeight+': '+checks+' full-slot replacement previews, plus healing and open slots')
}`)
