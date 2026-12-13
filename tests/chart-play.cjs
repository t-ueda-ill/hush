// Scripted player with regular HP, firing costs, and actual enemy ticks.
// Each mission gets an independent fixture for access; the bot does not grant itself progress.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const read=f=>fs.readFileSync('dist/'+f,'utf8')
const code=[...read('index.html').matchAll(/<script src="([^"]+)"><\/script>/g)].map(m=>read(m[1])).join('\n')
const noop=()=>{},ctx=new Proxy({},{get:()=>()=>ctx}),els={}
const elem=k=>els[k]??={style:{},setAttribute(){},getContext:()=>ctx,addEventListener(){},setPointerCapture(){}}
let seed=11
const math=Object.create(Math)
math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
const env={performance,innerWidth:390,innerHeight:844,devicePixelRatio:1,document:{getElementById:elem,createElement:()=>elem('tmp'),addEventListener(){}},localStorage:{},Path2D:class{},requestAnimationFrame(){},setInterval(){},Math:math,assert,console,setSeed:n=>seed=n}
vm.runInNewContext(code+'\n;('+verify+')()',env)
function verify(){
 circle=glow=path=label=renderEffects=drawAim=drawPlayer=updateHUD=depthInfo=leviathan=fauna=burst=()=>{}
 const completed=[0,0],mastered=[0,0],reached=[0,0],minimum=[10000,10000]
 let playSeconds=0,bossFights=0
 const report=[]
 for(const trial of [false,true])for(const c of contracts){
  const category=Number(trial)
  setSeed(3853+97*c.id+31*category);W=c.id%2?844:390;H=c.id%2?390:844;S=min(W,H)
  campaignSave={version:1,results:contracts.map(t=>t.id!==c.id||trial?{rank:1,best:0,master:0,seal:false}:null)}
  save('Campaign',campaignSave);chartFocus=c.id;chartTrial=trial;sail(c.id)
  assert.equal(state,'play','start '+c.id)
  let seconds=0,deepest=0,peak=0
  for(;seconds<Math.max(190,c.duration*c.legs.length+95)&&state==='play';seconds+=.04){
   deepest=Math.max(deepest,broadcast.leg+1)
   if(Math.floor(seconds/.04)%4===0&&!dying){
    let near=null,closest=Infinity,danger=false
    for(const n of notes){
     const dist=hypot(n.x-p.x,n.y-p.y)
     if(n.red){if(dist<54)danger=true;continue}
     if(dist<closest){near=n;closest=dist}
    }
    const enemy=targets(p.x,p.y)[0],gap=enemy?hypot(p.x-enemy.x,p.y-enemy.y)-enemy.rad:Infinity
    const inReach=chosen===1||chosen===3||gap<S*(planShot(p,false)?.range||0)
    const dest=(p.n===p.cap&&!inReach?enemy:near)
    drag=dest?{tx:dest.x,ty:dest.y}:null
    if(curtain){
     const row=curtain.rows.find(a=>!a.resolved)
     if(row){
      const {low,pitch,front}=gateGeometry(curtain,row),side=curtain.horizontal
      const t=low+(Math.round(((side?p.y:p.x)-low)/pitch-row.offset)+row.offset)*pitch
      if(Math.abs(front-(side?p.x:p.y))<(side?W:H)*.44)drag=side?{tx:p.x,ty:t}:{tx:t,ty:p.y}
     }
    }
    if(p.n>=3&&p.recover<=0&&(danger||gap<43||inReach&&(lv===6||p.n>=Math.min(8,p.cap))))pulse(lv!==6&&p.n<7)
   }
   play(.04);peak=Math.max(peak,notes.length);fx.length=0
  }
  const result=campaignSave.results[c.id],first=category?result.seal:result?.rank>0
  if(first)completed[category]++
  if(result?.rank===2)mastered[category]++
  if(deepest===c.legs.length)reached[category]++
  if(c.boss&&deepest===c.legs.length)bossFights++
  minimum[category]=Math.min(minimum[category],seconds)
  assert(peak<1200,'projectile cap during '+c.id)
  if(state==='play')finish(false)
  assert(state==='contractEnd'&&!broadcast,'settle '+c.id)
  playSeconds+=seconds
  report.push([c.id+1,category,deepest,c.legs.length,first?1:0,Math.round(seconds),peak])
 }
 console.log(JSON.stringify({attempts:report.length,normalClears:completed[0],hardSeals:completed[1],reachedLastLeg:reached,bossFights,playSeconds:Math.round(playSeconds),runs:report}))
 assert(completed[0]>0)
}
