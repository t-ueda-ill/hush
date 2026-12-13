// Run: node tests/results.cjs
// Result navigation, not difficulty: finish() supplies the outcome. Inspect and
// activate the actual result markup through the production delegated handler.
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
 vm.runInContext('('+fixtures.toString()+')()',env)
 return source=>vm.runInContext(source,env)
}
function fixtures(){
 globalThis.buttons=(primary,retry,id)=>{
  const section=ui.innerHTML.match(/<section class="result-actions"[^>]*>([\s\S]*?)<\/section>/)?.[1]
  assert(section,state+' does not render a result group')
  const list=Array.from(section.matchAll(/<button ([^>]*)>([^<]+)<\/button>/g),([,attrs,text])=>({
   text,className:attrs.match(/class="([^"]+)"/)[1],
   dataset:{action:attrs.match(/data-action="([^"]+)"/)[1],index:attrs.match(/data-index="([0-9]+)"/)?.[1]}
  }))
  assert(list.length>=2,state)
  assert.equal(list[0].dataset.action,primary,state)
  assert.match(list[0].className,/\bgo\b.*\bresult-next\b/)
  assert.doesNotMatch(list[0].text,/^(?:同じ|再挑戦|もう一度|再潜航)|undefined|NaN/)
  if(id!==undefined)assert.equal(list[0].dataset.index,String(id))
  for(const link of list.slice(1))assert.equal(link.className,'result-link')
  assert.equal(list.filter(b=>b.dataset.action===retry).length,1)
  assert.equal(list[1].dataset.action,retry)
  if(retry!=='quitRush')assert.match(list[1].text,/再挑戦|もう一度/)
  for(const b of list)assert.equal(typeof actions[b.dataset.action],'function')
  return list.map(b=>()=>ui.click({target:{closest:()=>b}}))
 }
}
// Every adjacent pair, including all three chapter boundaries. Complete the
// main chart before running the reverse-difficulty contracts in sequence.
const run=boot()
run(String.raw`
senses.story=false // gameplay result navigation without the optional first-time cut-ins
for(const trial of [false,true]){
 actions.campaign();actions.contract(0)
 if(trial)actions.trialSwitch()
 actions.sail(0)
 for(const c of contracts){
  assert.equal(state,'play')
  assert.equal(broadcast.contract.id,c.id);assert.equal(broadcast.trial,trial)
  assert.equal(hard,trial);assert.equal(broadcast.leg,0)
  assert.equal(lv,Math.abs(c.legs[0]));assert.equal(chosen,c.form)
  assert.equal(hits,0);assert.equal(points,0)
  earned=80;finish(true)
  assert.equal(state,'contractEnd')
  const hasNext=c.id+1<contracts.length
  const [nextClick]=buttons(hasNext?'nextContract':'campaign','sail',hasNext?c.id+1:undefined)
  if(hasNext){
   assert(ui.innerHTML.includes(contracts[c.id+1].name))
   assert(ui.innerHTML.includes(trial?'次の裏契約':'次の契約'))
   actions.nextContract(c.id);assert.equal(state,'contractEnd')
   nextClick()
   const active=broadcast;nextClick()
   assert.equal(broadcast,active,'double activation restarted the next job')
  }else{
   nextClick();assert.equal(state,'campaign')
  }
 }
 assert.equal(campaignCount(),30)
}
console.log('PASS direct progression, chapter boundaries, trial preservation and final exit (30 + 30)')
actions.contract(1);actions.trialSwitch();actions.sail(1);finish(false)
const [,retry]=buttons('campaign','sail')
retry();assert.equal(broadcast.contract.id,1);assert(hard&&broadcast.trial)
finish(false);buttons('campaign','sail')[0]();assert.equal(state,'campaign')
actions.contract(0);actions.sail(0);finish(true)
buttons('campaign','sail')[0]();assert.equal(state,'campaign')
console.log('PASS defeat, optional trial retry and exhausted queue')
`)
const won={rank:1,best:70,master:1,seal:false}
boot({hushCampaign:JSON.stringify({version:1,results:[null,won]})})(`
 actions.contract(0);actions.sail(0);finish(true)
 buttons('nextContract','sail',2)[0]()
 assert.equal(broadcast.contract.id,2)
 finish(false);actions.contract(5);actions.sail(5);finish(true)
 buttons('campaign','sail')[0]();assert.equal(state,'campaign')
 assert.equal(chartOpen(contracts[6]),false)
 console.log('PASS skips completed jobs and does not bypass a locked gate')
`)
boot({},844,390)(`
 actions.practice();actions.startPractice(0)
 for(let i=0;i<practiceLessons.length;i++){
  assert.equal(state,'play');assert.equal(broadcast.practice,i+1)
  earned=passes=broadcast.cleared=broadcast.kills=99;finish(true)
  const more=i+1<practiceLessons.length
  buttons(more?'startPractice':'practice','retryPractice',more?i+1:undefined)[0]()
 }
 assert.equal(state,'practice');assert.equal(rep,0)
 actions.startPractice(0);finish(true)
 buttons('practice','retryPractice')[1]();assert.equal(broadcast.practice,1)
 finish(false);buttons('practice','retryPractice')[0]();assert.equal(state,'practice')
 console.log('PASS 6 practice objectives, missed goal, retry, exit and final lesson')
 actions.radio();actions.tune();finish(false)
 buttons('radio','tune')[1]();assert.equal(state,'play')
 finish(true);buttons('radio','tune')[0]();assert.equal(state,'radio')
 actions.tune();earned=12;finish(true)
 buttons('album','tune')[0]();assert.equal(state,'album')
 console.log('PASS radio failure, empty album, retry and earned recording')
 actions.home();actions.picker();actions.start();actions.descend();finish(false)
 buttons('home','picker')[1]();assert.equal(state,'pick')
 actions.start();actions.descend();lv=6;finish(true)
 buttons('campaign','picker')[0]();assert.equal(state,'campaign')
 console.log('PASS ordinary defeat and ending: chart before replay')
`)

boot()(`
 const edge=Date.parse('2026-12-13T15:00:00Z')
 Date.now=()=>edge-1;actions.tune();const oldDay=broadcast.day
 Date.now=()=>edge;earned=12;finish(false)
 assert.equal(savedDay(oldDay).notes,12)
 assert(!ui.innerHTML.includes('同じ放送'))
 buttons('album','tune')[1]()
 assert.equal(broadcast.day,oldDay+1)
 console.log('PASS midnight recording earned on failure and new daily program')
`)
boot({hushLog:'{"wins":[1,0,0,0]}'},390,844)(`
 actions.rushMenu();actions.startRush(0)
 for(const [mode,route] of rushRoutes.entries()){
  for(let leg=0;leg<route.legs.length;leg++){
   assert.equal(state,'play');assert.equal(broadcast.mode,mode)
   assert.equal(broadcast.leg,leg);time=20;finish(true)
   if(leg+1<route.legs.length){
    assert.equal(state,'rushRest')
    const [advance]=buttons('advanceRush','quitRush')
    advance();advance();assert.equal(broadcast.leg,leg+1)
   }
  }
  assert.equal(state,'rushEnd')
  const onward=mode===0
  buttons(onward?'startRush':'rushMenu','retryRush',onward?1:undefined)[0]()
 }
 assert.equal(state,'rushMenu')
 actions.startRush(0);finish(false)
 buttons('rushMenu','retryRush')[1]()
 assert.equal(state,'play');assert.equal(broadcast.mode,0)
 finish(true);buttons('advanceRush','quitRush')[1]()
 buttons('rushMenu','retryRush')[0]();assert.equal(state,'rushMenu')
 console.log('PASS boss series: interludes, challenge unlock, defeat, retry, completed finale')
`)
