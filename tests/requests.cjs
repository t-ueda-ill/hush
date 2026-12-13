// node tests/requests.cjs -- deterministic checks against the playable production scripts.
const fs=require('node:fs'),assert=require('node:assert/strict')
const read=name=>fs.readFileSync('dist/'+name,'utf8')
const game=Array.from(read('index.html').matchAll(/<script src="([^"]+)"/g),m=>read(m[1])).join('\n')
const setup=`
let seed=19
const Math=Object.create(globalThis.Math)
Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
const ctx=new Proxy({},{get:()=>()=>ctx})
const elements={},el=id=>elements[id]??={style:{},dataset:{},getContext:()=>ctx,addEventListener(){},setAttribute(){},focus(){}}
const document={getElementById:el,createElement:()=>el('tmp'),addEventListener(){}},devicePixelRatio=1,localStorage={},requestAnimationFrame=()=>{},setInterval=()=>{},Path2D=class{}
`
const checks=`
function depart(id){
 start();lv=1+Math.floor(id/2);shop()
 assert(ui.innerHTML.includes(sideJobs[id][0]))
 const pair=id^1
 actions.selectRequest(pair)
 assert.equal(jobAt(lv+1).id,pair)
 actions.selectRequest(pair)
 assert(!jobAt(lv+1))
 actions.selectRequest(id);actions.selectRequest(-1)
 assert.equal(jobAt(lv+1).id,id)
 if(id%2)actions.goUndertow();else actions.next()
 descend();p.inv=99
 return jobAt()
}
function stand(j){const a=requestPosition(j);p.x=a.x;p.y=a.y}
function advance(j,ticks){
 for(let z=0;z<ticks&&!j.done;z++){
  time+=.04;stand(j);updateRequest(.04)
 }
}
function fire(quick=true,n=6){
 p.recover=0;p.n=n;pulse(quick)
}
for(let id=0;id<8;id++){
 const j=depart(id)
 play(.04)
 assert.equal(j.id,id)
 pause();assert(ui.innerHTML.includes(sideJobs[id][0]));resume()
 if(id===0){
  for(let z=0;z<145&&!j.done;z++){stand(j);play(.04)}
 }
 if(id===1){
  advance(j,34);fire();assert.equal(j.held,0)
  advance(j,45);assert.equal(j.count,1);advance(j,45)
 }
 if(id===2){
  advance(j,1);assert.equal(j.count,1)
  p.x=W/2;p.y=H/2;hits++;updateRequest(.04);assert.equal(j.count,0)
  advance(j,2)
 }
 if(id===3){
  advance(j,85);assert.equal(j.count,1);advance(j,85)
 }
 if(id===4){
  advance(j,1);p.x=W/2;p.y=H/2;time+=10.01;updateRequest(.04);assert.equal(j.count,0)
  advance(j,4)
 }
 if(id===5){
  stand(j);fire(false);assert.equal(j.count,0)
  fire();assert.equal(j.count,1);stand(j);fire(false)
 }
 if(id===6){
  passes++;advance(j,1);assert(!j.done);passes++;advance(j,1)
 }
 if(id===7){
  earned+=5;advance(j,1);assert(!j.done);earned++;advance(j,1)
 }
 assert(j.done,'request '+id)
 shop()
 assert(ui.innerHTML.includes(shipmates[id][0]))
 actions.recruit(id);actions.recruit(id^1)
 assert.equal(p.mates[id%2],id);assert.equal(p.mates[1-id%2],null)
 p.n=12;buy(0);assert.equal(p.mates[id%2],id)
 const saved=JSON.stringify(localStorage)
 next()
 assert.equal(p.mates[id%2],id)
 updateRequest(.04)
 if(id===0){
  fire();fire();assert.equal(casts.at(-1).kind,'arc')
 }
 if(id===1){
  earned+=4;shoot(p,1);updateRequest(.04);assert(!notes.length)
  assert(p.voyage.shield>0)
 }
 if(id===2){
  fire();fire(false);assert.equal(casts.at(-1).kind,'trail')
 }
 if(id===3){
  passes++;notes.push({x:30,y:85,red:false})
  updateRequest(.04);assert(hypot(notes[0].x-p.x,notes[0].y-p.y)<S*.2)
 }
 if(id===4){
  const origin=p.x
  fire();p.x=24;fire()
  assert.equal(casts.at(-1).kind,'beam');assert.equal(casts.at(-1).x,origin)
 }
 if(id===5){
  for(let i=0;i<5;i++)shoot(p,i)
  fire();assert.equal(casts.at(-1).kind,'anchor');assert.equal(casts.at(-1).duration,2)
 }
 if(id===6){
  fire(false,9);assert.equal(casts.at(-1).kind,'echo')
  p.cap=6;fire(false,6);assert.equal(casts.at(-1).kind,'echo')
 }
 if(id===7){
  shoot(p,0);const speed=notes[0].vx
  hits++;updateRequest(.04);hits++;updateRequest(.04)
  assert.equal(notes[0].vx,speed/2)
 }
 assert.equal(JSON.stringify(localStorage),saved)
}
const missed=depart(3)
time=17.8;updateRequest(.04);assert(missed.failed)
shop();actions.recruit(3);assert(!p.mates)
start();assert(!p.jobs&&!p.mates)
tune();assert.equal(requestsPanel(),'');assert(!p.jobs)
console.log('PASS requests and companions',W,H)
`
const probe=new Function('assert','innerWidth','innerHeight',setup+game+'\n'+checks)
for(const size of [[320,568],[390,844],[844,390],[1366,768],[3840,2160]])probe(assert,...size)
