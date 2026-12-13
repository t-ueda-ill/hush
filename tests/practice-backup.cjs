// Verify rehearsal isolation, portable save validation and non-additive merging.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),read=f=>fs.readFileSync('dist/'+f,'utf8')
const code=[...read('index.html').matchAll(/<script src="([^"]+)"><\/script>/g)].map(m=>read(m[1])).join('\n')
const ctx=new Proxy({},{get:()=>()=>ctx}),els={}
const elem=k=>els[k]??={style:{},setAttribute(){},getContext:()=>ctx,addEventListener(){},setPointerCapture(){}}
const storage={hushBest:'1234',hushRep:'12',hushRadio:'{"days":{"20800":{"best":40,"rank":1,"notes":6}}}'}
const env={performance,innerWidth:390,innerHeight:844,devicePixelRatio:1,document:{getElementById:elem,createElement:()=>elem('tmp'),addEventListener(){}},localStorage:storage,Path2D:class{},requestAnimationFrame(){},setInterval(){},assert,console}
vm.runInNewContext(code+'\n;('+verify+')()',env)
function verify(){
 const original=JSON.stringify(localStorage)
 for(let i=0;i<6;i++){
  startPractice(i)
  assert(state==='play'&&broadcast.practice===i+1&&lv===i+1)
  updateHUD();assert(hud.innerHTML.includes('訓練'))
  if(i===5)assert(en[0].kind===5)
  earned=40;passes=6;broadcast.cleared=40;broadcast.kills=10
  finish(true)
  assert.equal(state,'practiceEnd');assert.equal(broadcast,null)
  assert.equal(JSON.stringify(localStorage),original)
 }
 const prior=currentBackup(),bad={Best:-1,Rep:15,Radio:{days:{20800:{notes:99,best:12,rank:2},str:{notes:8},20801:null}},Log:{wins:[1,'9',3,4],medals:[2,2,999]},Chords:['01','03','__proto__']}
 const corrected=parseBackup(JSON.stringify({format:'hush-backup',version:1,data:bad}))
 assert.throws(()=>parseBackup('{"format":"other","version":1,"data":{}}'))
 assert.equal(corrected.Radio.days[20800].notes,12)
 assert(!corrected.Radio.days.str)
 const merged=mergeBackup(prior,corrected)
 assert.equal(merged.Best,1234);assert.equal(merged.Rep,15)
 assert.equal(merged.Radio.days[20800].best,40)
 assert.equal(merged.Radio.days[20800].rank,2)
 assert.equal(merged.Log.wins[1],0)
 assert.equal(merged.Log.medals.join(','),'2')
 assert.equal(merged.Chords.join(','),'01,03')
 assert.equal(JSON.stringify(mergeBackup(merged,corrected)),JSON.stringify(merged))
 console.log('6 isolated rehearsals and save migration checks passed')
}
