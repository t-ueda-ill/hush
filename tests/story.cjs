// node tests/story.cjs: browser-facing story actions, media controls and safe progression.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const read=f=>fs.readFileSync(__dirname+'/../dist/'+f,'utf8')
const ordered=[...read('index.html').matchAll(/<script src="([^"]+)"><\/script>/g)]
const scripts=ordered.map(([,file])=>new vm.Script(read(file),{filename:file}))
function boot(profile={},w=320,h=568){
 const ctx=new Proxy({},{get:()=>()=>ctx})
 const elements={},voices=[]
 function elem(id){
  return elements[id]??={dataset:{},style:{},getContext:()=>ctx,
   addEventListener(event,cb){this[event]=cb}}
 }
 const env=vm.createContext({
  Audio:class{
   constructor(src){this.src=src;voices.push(this)}
   play(){this.played=true;return Promise.resolve()}
   pause(){this.paused=true}
   removeAttribute(){this.detached=true}
   load(){}
  },voices,
  performance,innerWidth:w,innerHeight:h,devicePixelRatio:1,localStorage:profile,console,assert,
  document:{getElementById:elem,createElement:()=>elem('tmp'),addEventListener(){}},
  requestAnimationFrame(){},setInterval(){},Path2D:class{}
 })
 vm.runInContext("Date.now=()=>Date.parse('2026-12-13T11:00:00Z')",env)
 for(const script of scripts)script.runInContext(env)
 return source=>vm.runInContext(source,env)
}
const run=boot()
run(`
assert.equal(sceneKeys.length,6);assert.equal(hushContracts.length,30)
assert.equal(new Set(sceneKeys.map(k=>hushScenes[k].title)).size,6)
for(const k of sceneKeys){
 const scene=hushScenes[k]
 assert(scene.lines.some(([speaker,line])=>speaker==='妹'&&line===scene.voice))
}
actions.storyArchive();assert.equal(state,'storyArchive')
assert(ui.innerHTML.includes('壁の向こうで'));assert(!ui.innerHTML.includes('三つ目の音'))
actions.storyReplay(5);assert.equal(state,'storyArchive')
actions.campaign();actions.contract(0);assert(ui.innerHTML.includes(hushContracts[0]))
actions.acceptContract(0);assert.equal(state,'story');assert.equal(broadcast,null)
assert.deepEqual(storySession.list,['prologue','book0'])
assert(ui.innerHTML.includes('prologue.webp'));assert(voices[0].played)
assert.equal(voices[0].src,'story/prologue-sister-hau.mp3');assert.equal(voices[0].volume,1)
actions.storyContinue();assert(voices[0].paused);assert.equal(state,'story')
assert(ui.innerHTML.includes('book0.webp'));assert.equal(voices[1].src,'story/book0-sister-hau.mp3')
actions.storyCancel();assert(voices[1].paused);assert.equal(state,'contract');assert.equal(broadcast,null)
actions.acceptContract(0);assert.equal(state,'play');assert.equal(broadcast.contract.id,0)
finish(true);actions.nextContract(1);assert.equal(state,'play');assert.equal(broadcast.contract.id,1);finish(false)
console.log('PASS first cut-in, matched caption, dismiss, continue, first-run and same-chapter next')
campaignSave.results[6]={rank:1,best:1,master:1,seal:false};save('Campaign',campaignSave)
actions.contract(7);actions.acceptContract(7);assert.equal(state,'story');assert(ui.innerHTML.includes('book1.webp'))
actions.storySkip();assert.equal(state,'play');assert.equal(broadcast.contract.id,7);finish(false)
assert(storySeen.includes('book1'));assert(!storySeen.includes('epilogue'))
campaignSave.results[29]={rank:1,best:1,master:1,seal:false};save('Campaign',campaignSave)
actions.storyEpilogue();assert(ui.innerHTML.includes('epilogue.webp'))
actions.storyContinue();assert.equal(state,'campaign')
console.log('PASS later chapter and epilogue unlock, direct skip without replay')
actions.settings();assert(ui.innerHTML.includes('voice-level'))
actions.storySetting(1);assert(!storyAutoplay())
actions.storySetting(0);assert(!storyEnabled())
$('voice-level').oninput({target:{value:'35'}})
actions.storyArchive();const previous=voices.length
actions.storyReplay(0);assert.equal(voices.length,previous)
actions.storyVoice();assert.equal(voices.at(-1).volume,.35)
$('sound').onclick();assert(voices.at(-1).paused);actions.storyVoice();assert.equal(voices.length,previous+1)
assert($('storyAudioState').textContent.includes('音をオン'))
$('sound').onclick();actions.storyVoice();assert.equal(voices.length,previous+2)
document.hidden=true;document.onvisibilitychange();assert(voices.at(-1).paused)
actions.storyCancel();assert.equal(state,'storyArchive')
const data=currentBackup();assert.deepEqual(data.Story,['prologue','book0','book1','epilogue'])
const merged=mergeBackup(data,normalizedBackup({Story:['book2','unknown','book0']}))
assert.deepEqual(merged.Story,['prologue','book0','book1','book2','epilogue'])
assert.equal(readSave('Sense',{}).voice,35)
console.log('PASS audio pause, global mute, voice volume, autoplay off, optional scenes and monotonic backup')
`)
