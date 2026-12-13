// Real combat HP, timers and ammo. Seeds and an unlocked menu are the only fixtures.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const read=f=>fs.readFileSync('dist/'+f,'utf8')
const code=[...read('index.html').matchAll(/<script src="([^"]+)"><\/script>/g)].map(m=>read(m[1])).join('\n')
const noop=()=>{},ctx=new Proxy({},{get:()=>()=>ctx}),els={}
const elem=k=>els[k]??={style:{},getContext:()=>ctx,addEventListener(){},setPointerCapture(){}}
let seed=202
const math=Object.create(Math);math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
const env={document:{getElementById:elem,createElement:elem,addEventListener(){}},innerWidth:390,innerHeight:844,devicePixelRatio:1,
 performance,localStorage:{},Path2D:class{},requestAnimationFrame(){},setInterval(){},console,assert,Math:math,setSeed:(n)=>seed=n}
vm.runInNewContext(code+'\n;('+verify+')()',env)
function verify(){
 circle=glow=path=label=renderEffects=drawAim=drawPlayer=updateHUD=depthInfo=leviathan=fauna=burst=()=>{}
 const wins=[0,0],furthest=[0,0],attempts=[0,0]
 for(let mode=0;mode<2;mode++)for(const form of [0,1,2,3])for(const viewport of [[390,844],[844,390]])for(const seed of [29,705]){
  setSeed(seed+form*137+mode*51)
  ;[W,H]=viewport;S=min(W,H)
  chosen=form;stats.wins[0]=1;rushSave=sanitizeRush([{wins:mode}]);save('Rush',rushSave);startRush(mode)
  let rounds=0
  for(let i=0;i<10500&&state!=='rushEnd';i++){
   if(state==='rushRest'){
    rounds++;chooseRushSalvage((mode?p.hp<p.max&&p.n>=3:p.hp<=p.max-2)?0:p.n<p.cap-2?1:2);advanceRush()
   }
   if(state!=='play')break
   if(i%4===0&&!dying){
    const target=en[0],gap=hypot(target.x-p.x,target.y-p.y)-target.rad
    const inReach=chosen===1||chosen===3||gap<S*(planShot(p,false)?.range||0)
    const closest=notes.filter(o=>!o.red).sort((a,b)=>hypot(p.x-a.x,p.y-a.y)-hypot(p.x-b.x,p.y-b.y))[0]
    const pending=broadcast.pending,q=rushRound(broadcast).pattern,danger=notes.some(o=>o.red&&hypot(o.x-p.x,o.y-p.y)<58)
    drag=p.n===p.cap&&!inReach?{tx:target.x,ty:target.y}:{tx:closest?.x??p.x,ty:closest?.y??p.y}
    if(pending&&q===0&&hypot(p.x-pending.x,p.y-pending.y)<78)drag={tx:p.x+(pending.x>W/2?-78:78),ty:p.y}
    if(p.n>=3&&p.recover<=0&&(danger||inReach&&(p.n>=8||gap<52)))pulse(!inReach&&p.n<7)
   }
   play(.04);fx.length=0
  }
  assert.equal(state,'rushEnd')
  attempts[mode]++;wins[mode]+=rushSave[mode].wins;furthest[mode]=max(furthest[mode],rushSave[mode].reached)
 }
 console.log(JSON.stringify({attempts,wins,furthest}))
 assert(wins[0]>0,'scripted normal clears exist')
 assert(furthest[1]>=3,'scripted hard reaches later movement')
}
