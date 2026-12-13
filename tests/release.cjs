// node tests/release.cjs | node tests/release.cjs --baseline
// Static scripts in their HTML order; no external runtime or real user storage.
// Real clock and graphics performance must be checked separately on devices.
const fs=require('node:fs')
const path=require('node:path')
const vm=require('node:vm')
const assert=require('node:assert/strict')
const baseline=process.argv.includes('--baseline')
const dist=path.resolve(__dirname,'../dist')
const read=file=>baseline?require('node:child_process').execFileSync('git',['show','bde096f:dist/'+file],{encoding:'utf8',cwd:__dirname}):fs.readFileSync(path.join(dist,file),'utf8')
const html=read('index.html')
const scripts=Array.from(html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g),([,attrs,body])=>{
 const src=attrs.match(/src="([^"]+)"/)?.[1]
 return new vm.Script(src?read(src):body,{filename:src||'inline'})
})
assert(scripts.length>0)
function boot(store={},width=390,height=844,seed=13){
 const math=Object.create(Math)
 math.random=()=>((seed=seed*16807%2147483647)/2147483647)
 const elements=new Map(),listeners={}
 const counters={depth:0,hud:0,paths:0}
 const ctx=new Proxy({
  save(){counters.depth++},restore(){assert(counters.depth>0);counters.depth--},
  arc(x,y,r){assert(Number.isFinite(x+y+r)&&r>=0,'invalid arc')},
  createRadialGradient(){return ctx},createLinearGradient(){return ctx},
  measureText(text){return {width:String(text).length*11}}
 },{get:(o,k)=>o[k]??noop})
 function noop(){}
 function elem(id){
  if(!elements.has(id))elements.set(id,{style:{},dataset:{},classList:{toggle:noop,add:noop,remove:noop},
   getContext:()=>ctx,setPointerCapture:noop,setAttribute:noop,focus:noop,click(){this.onclick?.({detail:0})},
   addEventListener(event,callback){listeners[id+event]=callback},
   set innerHTML(value){if(id==='hud')counters.hud++;this.html=value},get innerHTML(){return this.html||''}
  })
  return elements.get(id)
 }
 const sandbox={performance,innerWidth:width,innerHeight:height,devicePixelRatio:3,
  document:{body:elem('body'),getElementById:elem,createElement:()=>elem('tmp'),
   addEventListener(event,callback){listeners['document'+event]=callback},querySelector:()=>null,querySelectorAll:()=>[]},
  localStorage:store,Math:math,Path2D:class{constructor(){counters.paths++}},
  requestAnimationFrame:noop,setInterval:noop,setTimeout:noop,clearTimeout:noop,
  addEventListener:noop,matchMedia:()=>({matches:false,addEventListener:noop}),navigator:{},assert,console,counters}
 sandbox.window=sandbox
 vm.createContext(sandbox)
 vm.runInContext("Date.now=()=>Date.parse('2026-12-13T12:00:00Z')",sandbox)
 for(const script of scripts)script.runInContext(sandbox)
 return code=>vm.runInContext(code,sandbox,{timeout:30000})
}
let failures=0
function test(name,callback){
 try{callback();console.log('PASS',name)}
 catch(error){failures++;console.error('FAIL',name,error.stack)}
}
const legacy=()=>({
 hushBest:'54321',hushRep:'81',hushForm:'3',hushRelease:'1',hushMute:'1',
 hushLog:'{"best":[400,500,0,781],"wins":[2,0,0,1],"medals":[0,2]}',
 hushChords:'["01","24","35"]',
 hushRadio:'{"days":{"20798":{"notes":12,"best":728,"rank":2},"20799":{"notes":3,"best":80,"rank":0}}}'
})
test('previous release save survives reload and ordinary loss',()=>{
 const store=legacy()
 const invariants="assert.equal(record,54321);assert.equal(rep,81);assert.equal(chosen,3);assert(muted&&releaseCast);assert.equal(stats.wins.join(','),'2,0,0,1');assert.equal(stats.medals.join(','),'0,2');assert.equal([...seen].sort().join(','),'01,24,35');assert.equal(savedDay(20798).rank,2);assert.equal(countRecords(),1)"
 const run=boot(store)
 run(invariants)
 run("actions.picker();actions.start();actions.descend();assert.equal(p.n,6);pause();actions.leave();assert.equal(state,'end')")
 boot(store)(invariants)
})
test('storage denied does not stop gameplay',()=>{
 const denied=()=>{throw new Error('storage denied')}
 boot(new Proxy({},{get:denied,set:denied}))("actions.picker();actions.start();actions.descend();loop(last+20);pause();actions.leave();actions.home();assert.equal(state,'home')")
})
test('corrupt local radio does not leak markup or crash record shelf',()=>{
 const day=Math.floor(Date.parse('2026-12-13T12:00:00Z')/86400000)
 const run=boot({hushRadio:JSON.stringify({days:{1:null,[day]:{best:'<b>unsafe</b>',notes:-1,rank:99}}})})
 run("radio();assert(!ui.innerHTML.includes('unsafe'));album();assert(!/undefined|NaN/.test(ui.innerHTML))")
})
test('JST midnight: credit the old broadcast; retries do not duplicate the reward',()=>{
 const store=legacy()
 const run=boot(store)
 run("const edge=Date.parse('2026-12-13T15:00:00Z');Date.now=()=>edge-1;const prev=radioDay();actions.tune();Date.now=()=>edge;earned=12;finish(false);assert.equal(savedDay(prev).notes,12);assert.equal(savedDay(prev+1).notes,0);assert.equal(countRecords(),2);actions.tune();earned=12;finish(true);actions.tune();earned=12;finish(false);assert.equal(countRecords(),3);assert(savedDay(prev+1).rank>=1);assert.equal(chosen,3);assert.equal(rep,81)")
 boot(store)("assert.equal(countRecords(),3)")
})
for(const [w,h] of [[320,568],[390,844],[844,390],[1366,768]]){
 test(w+'x'+h+' input cancellation, rotation, pause, frame and HUD budgets',()=>{
  const run=boot(legacy(),w,h)
  run("actions.picker();actions.start();actions.descend();assert.equal(state,'play');assert(!dock.hidden);assert(c.width<=2*W&&c.height<=2*H);const one={button:0,pointerId:3,clientX:110,clientY:211},two={...one,pointerId:4};c.onpointerdown(one);c.onpointermove({...one,clientX:150});tap.onpointerdown(two);tap.onpointercancel(two);c.onpointercancel(one);assert(!drag&&quickPointer==null);document.hidden=true;document.onvisibilitychange();assert.equal(state,'pause');assert(dock.hidden);const t0=time;loop(last+1000);assert.equal(time,t0);document.hidden=false;actions.resume();[innerWidth,innerHeight]=[H,W];onresize();loop(last+20);assert(Number.isFinite(p.x+p.y)&&p.x>=0&&p.x<=W&&p.y>=0&&p.y<=H);const h0=counters.hud;for(let i=0;i<120;i++)loop(last+1000/60);assert.equal(counters.depth,0);assert(counters.hud-h0<20,'HUD rewritten every frame');assert(!/NaN|undefined/.test(hud.innerHTML));assert.equal(state,'play')")
 })
}
test('same-seed gameplay, real input and ordinary death without unbounded projectiles',()=>{
 const trial=()=>boot(legacy())("actions.picker();actions.start();actions.descend();let peak=0;for(let tick=0;tick<5000&&(state==='play'||state==='shop');tick++){if(state==='shop'){actions.next();actions.descend()}if(tick%53===0)onkeydown({code:'KeyF',preventDefault(){}});if(tick%53===31)onkeyup({code:'KeyF'});play(.04);peak=max(peak,notes.length);assert(Number.isFinite(p.n+p.hp+points+time));assert(p.n>=0&&p.n<=p.cap);assert(peak<1000)}assert.equal(state,'end');assert.equal(counters.depth,0);JSON.stringify([lv,p.hp,points,hits,peak])")
 const a=trial();assert.equal(trial(),a);console.log('  layer, hp, points, hits, peak notes:',a)
})
if(!baseline){
 test('each injected write failure rolls back the entire imported profile',()=>{
  const fields=boot(legacy())('backupFields.length')
  for(let n=1;n<=fields;n++){
   const data=legacy(),original=JSON.stringify(data);let writes=0
   const store=new Proxy(data,{get:(o,k)=>k==='removeItem'?key=>delete o[key]:o[k],set(o,k,v){if(++writes===n)throw new Error('quota');o[k]=v;return true}})
   const run=boot(store)
   run("actions.settings();pendingRestore=normalizedBackup({Best:89765,Rep:52,Chords:['15']});actions.confirmRestore();assert.equal(record,54321);assert.equal(rep,81);assert(!seen.has('15'));assert(!/統合しました/.test($('backupStatus').textContent))")
   assert(writes>=n);assert.equal(JSON.stringify(data),original)
  }
 })
 test('practice boss uses one enemy; retry and timeout leave the profile intact',()=>{
  const data=legacy(),original=JSON.stringify(data)
  boot(data)("actions.practice();actions.startPractice(5);assert.equal(en.length,1);assert.equal(en[0].kind,5);time=broadcast.duration-.01;play(.04);assert.equal(state,'practiceEnd');assert(!ui.innerHTML.includes('目標達成'));actions.retryPractice();pause();actions.leave();assert.equal(state,'practiceEnd');assert.equal(chosen,3)")
  assert.equal(JSON.stringify(data),original)
 })
 test('all 32 routes: branch and equipment reset, boss lifecycle and 3 endings',()=>{
  const run=boot(legacy())
  run(`
   const endings=new Set()
   for(let mask=0;mask<32;mask++){
    actions.picker();actions.start();actions.descend()
    assert(!p.seal&&!p.tides?.length&&!gear.length)
    for(let i=1;i<=5;i++){
     const alt=!!(mask&(1<<(i-1)))
     shop();assert(ui.innerHTML.includes('goUndertow'))
     if(alt)actions.goUndertow();else actions.next()
     assert.equal(state,'chapter');actions.descend()
     assert.equal(lv,i+1);assert.equal(!!tideAt(lv),alt)
     loop(last+20);assert.equal(counters.depth,0)
    }
    assert.equal(en.length,1);assert.equal(en[0].kind,mask&16?10:5)
    const ending=passage(6);endings.add(ending)
    // Bypass attrition to test every ending, not a difficulty measurement.
    p.inv=100
    for(let f=0;f<3;f++){
     assert.equal(phase,f);damage(en[0],100);play(.04)
    }
    for(let j=0;j<60&&state==='play';j++)play(.04)
    assert.equal(state,'end');assert(ui.innerHTML.includes(ending))
    assert.equal(stats.wins[3],mask+2)
   }
   assert.equal(endings.size,3);assert.equal(knownEndings().length,3);assert.equal(counters.depth,0)
  `)
 })
 test('contract exit, distinct win, duplicate win, failed replay and new device restore',()=>{
  const store=legacy()
  const run=boot(store)
  const exported=run(`
   actions.campaign();actions.contract(0);actions.sail(0)
   assert.equal(broadcast.contract.id,0);loop(last+20);pause();actions.leave()
   assert.equal(campaignCount(),0);assert.equal(countRecords(),1)
   for(const result of [true,true,false]){
    actions.sail(0)
    // Simulate the final tick. This tests settlement, not survival skill.
    earned=result?20:1;time=broadcast.duration-.01
    if(result)play(.04);else finish(false)
    assert.equal(state,'contractEnd');assert.equal(campaignCount(),1)
    assert.equal(campaignSave.results[0].rank,2)
    assert.equal(countRecords(),2);assert(!chartOpen(contracts[6]))
    assert.equal(chosen,3);assert.equal(rep,81)
   }
   JSON.stringify({format:'hush-backup',version:1,data:currentBackup()})
  `)
  const fresh={}
  for(let i=0;i<2;i++)boot(fresh)("actions.settings();pendingRestore=parseBackup("+JSON.stringify(exported)+");actions.confirmRestore();assert.equal(campaignCount(),1);assert.equal(countRecords(),2);assert.equal(rep,81);assert.equal(stats.wins[0],2)")
  boot(fresh)("assert.equal(campaignCount(),1);assert.equal(countRecords(),2)")
 })
}
if(failures)process.exitCode=1
