// Run node tests/deepmaster.cjs; script order follows the shipped page.
// Fast-forwarded results test persistence only. Sweep uses ordinary clock/input.
const fs=require('node:fs'),assert=require('node:assert/strict')
const read=f=>fs.readFileSync(__dirname+'/../dist/'+f,'utf8')
const code=Array.from(read('index.html').matchAll(/<script src="([^"]+)"/g),m=>read(m[1])).join('\n')
const shell=`
class Path2D{}
const noop=()=>{},ctx=new Proxy({},{get:()=>()=>ctx})
const elem=()=>({style:{},dataset:{},getContext:()=>ctx,addEventListener:noop})
const document={getElementById:elem,createElement:elem,addEventListener:noop}
const innerWidth=390,innerHeight=844,devicePixelRatio=1,requestAnimationFrame=noop,setInterval=noop
let seed=3
const Math=Object.create(globalThis.Math)
Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
`
const boot=(store,test)=>new Function('localStorage','assert',shell+code+'\n;('+test+')()')(store,assert)
const store={hushRep:'60'}
boot(store,function milestones(){
 actions.picker();actions.master()
 assert.equal(state,'master');assert.equal(vowSummary().limit,0)
 actions.toggleVow(0);assert.equal(vowSelection,0)
 start();finish(false);assert.equal(vowSummary().limit,0)
 start();lv=5;next();finish(true)
 assert.equal(vowSummary().limit,6)
 actions.master();actions.toggleVow(7);assert.equal(vowSelection,0)
 actions.toggleVow(0);actions.toggleVow(1)
 assert.equal(vowSelection,3)
 actions.picker();actions.start();actions.descend()
 assert.equal(p.cap,6)
 pause();assert(ui.innerHTML.includes(vows[0][0]))
 actions.leave();assert.equal(vowSummary().limit,6)
 assert.equal(localStorage.hushMaster,undefined)
 actions.tune();assert.equal(p.cap,12);assert.equal(vowRun,null);finish(true)
 actions.contract(0);actions.sail(0);assert.equal(vowRun,null);finish(true)
 actions.startPractice(0);assert.equal(vowRun,null);finish(true)
 actions.startRush(0);assert.equal(vowRun,null);finish(false)
 assert.equal(localStorage.hushMaster,undefined)
 start();lv=5;next();finish(true)
 assert.equal(vowSummary().limit,9);assert.equal(vowSummary().high,2)
 assert.equal(masterSave.clears[3].wins,1);assert.equal(masterEnd(true),'')
 actions.master();actions.vowClear()
 for(const i of [3,5,8,4])actions.toggleVow(i)
 assert.equal(vowIds(vowSelection).length,3);assert.equal(vowWeight(vowSelection),6)
 assert.equal(vowSelection,296)
 start();lv=5;next();finish(true)
 assert.equal(vowSummary().limit,12)
 hard=true;chosen=1;start();lv=5;next();points=1200;finish(true)
 assert.equal(masterSave.clears[4096+296].best,6300)
 hard=false;start();lv=5;next();finish(true)
 assert.equal(masterSave.clears[296].forms,3)
 assert.equal(masterSave.clears[296].wins,2)
 assert.deepEqual(currentBackup().Master,masterSave)
 assert.deepEqual(mergeMaster(masterSave,masterSave),masterSave)
 assert.deepEqual(sanitizeMaster({version:1,clears:{0:{wins:5,forms:1},15:{wins:2,forms:1},'oops':{},2:{wins:-1},3:{wins:5,forms:17}}}).clears,{})
 console.log('PASS lock, loss, victory gates, broadcast separation, score, hulls, backup')
})
boot(store,function effects(){
 assert.equal(vowSummary().limit,12)
 assert.equal(vowSelection,0)
 function single(i){vowSelection=1<<i;start();masterStep(.04)}
 single(0);assert.equal(p.cap,6)
 single(1);notes=[{life:8,x:70,y:70}];masterStep(.04);assert.equal(notes[0].life,2.5)
 single(2);hits=1;masterStep(.04);assert.equal(p.n,0)
 single(3);time=2.5;masterStep(.04);assert.equal(vowRun.marks.length,1)
 time=3.6;masterStep(.04);assert.equal(notes.length,3)
 single(4);notes=[{life:8,x:90,y:210}];masterStep(.04);assert.notEqual(notes[0].x,90)
 single(5);time=2;masterStep(.04);time=3.25;masterStep(.04);assert.equal(notes.length,8)
 single(6);shoot({x:1,y:200},Math.PI);masterStep(.04);assert(notes[0].vx>0)
 notes[0].x=W;masterStep(.04);assert(notes[0].vx>0)
 single(7);damage(en[0],10);masterStep(.04);time=1;masterStep(.04);assert.equal(notes.length,6)
 single(8);time=4;masterStep(.04);assert(spawn>0)
 single(9);shoot(p,0);const n=notes[0],v=n.vx;n.life=7.9;masterStep(.04);masterStep(.04);assert.equal(n.vx,v*2)
 single(10);time=3;notes=[{life:8,x:130,y:130}];masterStep(.04);notes=[];time=5;masterStep(.04);assert.equal(notes.length,0)
 time=8;notes=[{life:8,x:130,y:130}];masterStep(.04);time=10;masterStep(.04);assert.equal(notes.length,10)
 single(11);time=1.4;barrage();assert.equal(cycle,1);time=9.3;barrage();time=9.5;masterStep(.04);assert.equal(cycle,2)
 console.log('PASS all 12 vow effects and collecting a marked lure')
})
boot(store,function sweep(){
 let count=0,ticks=0
 circle=glow=path=label=renderEffects=drawAim=drawPlayer=updateHUD=depthInfo=leviathan=fauna=burst=noop
 for(let mask=1;mask<4096;mask++){
  if(vowIds(mask).length>3)continue
  count++;vowSelection=mask
  hard=!!(mask&1);chosen=count%4
  start()
  for(let tick=0;tick<460&&state==='play';tick++){
   if(tick%5===0){
    const nearest=notes.filter(o=>!o.red).sort((a,b)=>hypot(p.x-a.x,p.y-a.y)-hypot(p.x-b.x,p.y-b.y))[0]
    if(nearest)drag={tx:nearest.x,ty:nearest.y}
    if(p.n>=3)pulse(false)
   }
   play(.04);fx.length=0;ticks++
   assert(p.n>=0&&p.n<=p.cap)
   assert(notes.length<1000)
   assert(notes.every(o=>Number.isFinite(o.x+o.y+o.life+o.vx+o.vy)))
  }
 }
 assert.equal(count,298)
 console.log('PASS single-layer sweep:',count,'combinations,',ticks,'ticks')
})
