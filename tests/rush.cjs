// Headless production-script integration. Boss kills are injected only to exercise exit/selection paths.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const read=f=>fs.readFileSync('dist/'+f,'utf8')
const source=[...read('index.html').matchAll(/<script src="([^"]+)"><\/script>/g)].map(m=>read(m[1])).join('\n')
const ctx=new Proxy({},{get:()=>()=>ctx}),els={}
const elem=k=>els[k]??={style:{},getContext:()=>ctx,setPointerCapture(){},addEventListener(){},setAttribute(){}}
const localStorage={hushRep:'60',hushBest:'123',hushLog:'{"wins":[1,0,0,0]}'}
const env={document:{getElementById:elem,createElement:()=>elem('tmp'),addEventListener(){}},innerWidth:390,innerHeight:844,devicePixelRatio:1,performance,localStorage,Path2D:class{},requestAnimationFrame(){},setInterval(){},console,assert}
vm.runInNewContext(source+'\n;('+verify+')()',env)
function verify(){
 function attack(expected,index){
  assert.equal(rushRound(broadcast).pattern,index)
  notes=[];time=5;bossRushUpdate(.04)
  assert(broadcast.pending&&notes.length===0)
  time=6;bossRushUpdate(.04)
  assert.equal(notes.length,expected);assert(notes.every(n=>n.red))
 }
 const action=()=>ui.innerHTML.match(/class="go result-next" data-action="([^"]+)/)?.[1]
 const old=Object.fromEntries(['Rep','Best','Log','Endings','Campaign','Radio'].map(k=>[k,localStorage['hush'+k]]))
 assert(rushOpening())
 rushMenu();assert(ui.innerHTML.includes('三楽章クリアで開放'))
 startRush(1);assert.equal(broadcast,null)
 startRush(0);assert.equal(lv,6);assert.equal(en.length,1)
 attack(8,0);p.hp=3;p.n=2;time=20;finish(true)
 assert.equal(state,'rushRest');assert.equal(action(),'advanceRush');assert.equal(rushSave[0].wins,0)
 chooseRushSalvage(0);advanceRush()
 assert.equal(p.hp,5);assert.equal(p.n,2);assert.equal(broadcast.leg,1);assert.equal(en[0].kind,10)
 attack(5,1);p.n=2;time=20;finish(true);chooseRushSalvage(1);advanceRush();assert.equal(p.n,6)
 attack(5,3);time=20;finish(true)
 assert.equal(state,'rushEnd');assert.equal(action(),'startRush')
 assert.equal(rushSave[0].wins,1);assert.equal(rushSave[0].reached,3);assert.equal(rushSave[0].time,60000)
 startRush(1);p.hp=2;time=14;finish(true);chooseRushSalvage(0);advanceRush();assert.equal(p.hp,3);assert.equal(p.n,3)
 time=14;finish(true);advanceRush();attack(12,2);time=broadcast.duration;bossRushUpdate(.04)
 assert.equal(state,'rushEnd');assert.equal(action(),'rushMenu');assert.equal(rushSave[1].wins,0)
 assert.equal(rushSave[1].reached,2)
 for(const k of Object.keys(old))assert.equal(localStorage['hush'+k],old[k],k+' not farmed')
 assert.deepEqual(mergeRush(rushSave,rushSave),rushSave)
 console.log('Boss rush: four warning patterns, two routes, supplies, next action, timer and isolated records pass.')
}
