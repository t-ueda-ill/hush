// node tests/depth.cjs -- deterministic checks against the playable production scripts.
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
const endings=new Set()
for(let mask=0;mask<32;mask++){
 start()
 assert(!p.tides&&!p.seal&&!tideAt(2))
 let seal
 for(let depth=2;depth<=6;depth++){
  const alt=!!(mask&(1<<(depth-2)))
  shop()
  assert.equal(p.seal,seal)
  assert(ui.innerHTML.includes(undertows[depth].name))
  if(alt)actions.goUndertow();else actions.next()
  assert.equal(state,'chapter')
  assert(ui.innerHTML.includes((alt?undertows[depth].name:zones[depth-1][0])))
  actions.descend()
  assert.equal(lv,depth)
  assert.equal(!!tideAt(lv),alt)
  assert.equal(en[0].kind,alt?lv+4:lv-1)
  if(alt)seal=depth
 }
 assert.equal(en.length,1)
 endings.add(passage(6))
}
assert.equal(endings.size,3)
start()
for(const seal of [2,3,4]){
 p.seal=seal;p.n=9;p.recover=0;notes=[];clearCasts()
 if(seal===4)for(let i=0;i<5;i++)shoot(p,i,0)
 pulse(seal===3)
 assert.equal(casts.length,2)
 assert.equal(casts[1].kind,['wave','anchor','mine'][seal-2])
 if(seal===3){
  const origin={x:p.x,y:p.y}
  p.y+=90;shoot(origin,0,0);updateCasts(.04);assert(!notes.length)
  for(let j=0;j<26;j++)updateCasts(.04)
  shoot(origin,0,0);updateCasts(.04);assert.equal(notes.length,1)
 }
}
for(const difficulty of [false,true])for(let depth=2;depth<=6;depth++)for(let flip=0;flip<2;flip++){
 chosen=2;hard=difficulty;start();lv=depth-1;shop();actions.goUndertow();descend();terrain()
 const elite=en[0]
 p.inv=99
 for(let t=0;t<86;t++){
  // Move off the crab's telegraphed mine, avoiding point-blank absorption.
  if(t===25)drag={tx:W*.76,ty:H*.59}
  play(.04)
 }
 assert(elite.turn>0)
 assert(notes.some(o=>o.red))
 assert(notes.every(o=>Number.isFinite(o.x)&&Number.isFinite(o.y)))
 // With an active warning the enemy must not re-aim after the player moves.
 elite.cd=.88;elite.aim=null;encounter(.04)
 assert(elite.score?.length)
 const plan=elite.score
 p.x=W-p.x*.5;p.y=H*.8;notes=[]
 salvo(elite)
 assert.equal(notes.length,plan.length)
 for(let i=0;i<notes.length;i++){
  const o=notes[i],q=plan[i]
  assert.equal(o.x,q.x);assert.equal(o.y,q.y)
  assert(Math.abs(Math.atan2(o.vy,o.vx)-Math.atan2(Math.sin(q.a),Math.cos(q.a)))<1e-5)
 }
 stage=flip;time=6;p.inv=0;p.seal=5;p.n=0;p.x=W/2;p.y=H/2
 resetCurtain();if(depth===6)cycle=flip
 beginCurtain()
 const w=curtain,side=w.horizontal
 for(let frame=0;frame<240&&curtain;frame++){
  const row=w.rows.find(row=>!row.resolved)||w.rows.at(-1)
  const {pitch,low}=gateGeometry(w,row)
  const target=low+(Math.round(((side?p.y:p.x)-low)/pitch-row.offset)+row.offset)*pitch
  drag=side?{tx:p.x,ty:target}:{tx:target,ty:p.y}
  movePlayer(.04);time+=.04;barrage()
 }
 assert.equal(hits,0,[W,H,difficulty,depth,flip].join('-'))
 assert.equal(passes,w.rows.length)
 assert.equal(p.n,w.rows.length)
}
hard=false;start();lv=5;shop();actions.goUndertow();descend()
const whale=en[0]
p.inv=99
for(let part=0;part<3;part++){
 for(let i=0;i<125;i++)play(.04)
 assert.equal(phase,part);assert(whale.turn>=1)
 damage(whale,100)
}
assert(dying>0)
for(let z=0;z<40&&state==='play';z++)play(.04)
assert.equal(state,'end')
assert(ui.innerHTML.includes(undertows[7].story[0]))
start();assert(!p.seal&&!p.tides&&!tideAt(6))
for(const alt of [false,true]){
 broadcast={practice:6,rule:1,mission:0,items:[],zone:6,alt,random:randomStream(15)}
 start();assert.equal(en.length,1);assert.equal(en[0].kind,alt?10:5)
}
if(W===3840)for(let i=0;i<64;i++){
 broadcast=null;start();lv=3;hard=true;time=6;stage=i%2
 p.inv=0;p.x=W/2+i;p.y=limits().top+3
 beginCurtain()
 for(let j=0;j<180&&curtain;j++){time+=.04;barrage()}
 assert.equal(hits,1,'4K horizontal wall skipped at offset '+i)
}
console.log('PASS',W,H,'32 routes, 3 endings, 4 seals, 20 gate/telegraph trials, whale and practice')
`
const probe=new Function('assert','innerWidth','innerHeight',setup+game+'\n'+checks)
for(const size of [[320,568],[390,844],[844,390],[1366,768],[3840,2160]])probe(assert,...size)
