// Run: node tests/balance.cjs 12 > sample.csv
// Deterministic simulation: 25 fps, no invulnerability overrides or free shop items.
const fs=require('node:fs')
const read=file=>fs.readFileSync((process.argv[3]||'dist')+'/'+file,'utf8')
const source=Array.from(read('index.html').matchAll(/<script src="([^"]+)"/g),m=>read(m[1])).join('\n')
const simulated=`
const noop=()=>{}
circle=glow=path=label=renderEffects=drawAim=drawPlayer=updateHUD=depthInfo=leviathan=fauna=noop
burst=noop
return function trial(form,seed,mode,difficulty,wide,priority){
 randomSeed=seed
 W=wide?1366:390;H=wide?768:844;S=min(W,H)
 chosen=form;rep=Number(startingRep);hard=difficulty;start()
 let quick=0,full=0,won=false,boss=0,turns=0,prior=0
 for(let tick=0;tick<5000;tick++){
  if(state==='end'){won=p.hp>0;break}
  if(state==='shop'){
   if(p.hp<=p.max-2&&p.n>=2)buy(offers.indexOf(6))
   for(let id of priority)if(offers.includes(id)&&gear.length<3&&preview(id).available)buy(offers.indexOf(id))
   next()
  }
  if(lv===6){boss=time;turns+=max(0,en[0].turn-prior);prior=en[0].turn}
  if(tick%5===0&&!dying){
   let nearest=null,best=Infinity,danger=false
   for(const o of notes){
    const d=hypot(o.x-p.x,o.y-p.y)
    if(o.red){if(d<50)danger=true;continue}
    if(d<best){nearest=o;best=d}
   }
   const enemy=targets(p.x,p.y)[0]
   const gap=enemy?hypot(enemy.x-p.x,enemy.y-p.y)-enemy.rad:Infinity
   const reach=chosen===1||chosen===3||gap<S*(planShot(p,false)?.range||0)
   const dest=p.n===12&&!reach?enemy:nearest
   if(dest)drag={tx:dest.x,ty:dest.y}
   if(process.env.GATES&&curtain){
    const row=curtain.rows.find(a=>!a.resolved)
    if(row){
     const {low,pitch,front}=gateGeometry(curtain,row),side=curtain.horizontal
     const t=low+(Math.round(((side?p.y:p.x)-low)/pitch-row.offset)+row.offset)*pitch
     if(Math.abs(front-(side?p.x:p.y))<(side?W:H)*.43)drag=side?{tx:p.x,ty:t}:{tx:t,ty:p.y}
    }
   }
   if(p.n>=3&&p.recover<=0){
    const urgent=danger||gap<42
    if(urgent||reach&&(lv===6||p.n>=9||mode==='spam')){
     const small=mode==='quick'||(mode==='mixed'&&lv!==6&&p.n<9)
     pulse(small);if(small)quick++;else full++
    }
   }
  }
  play(.04)
  fx.length=0
 }
 return [form,seed,mode,+difficulty,+wide,priority.join(''),gear.join(''),lv,+won,hits,quick,full,Math.round(boss),turns].join(',')
}
`
const setup=`
let randomSeed=1
const Math=Object.create(globalThis.Math)
Math.random=()=>((randomSeed=randomSeed*16807%2147483647)/2147483647)
const ctx=new Proxy({},{get:()=>()=>ctx})
const elem=()=>({style:{},dataset:{},getContext:()=>ctx,addEventListener(){}})
const document={getElementById:elem,createElement:elem,addEventListener(){}},innerWidth=390,innerHeight=844,devicePixelRatio=1,localStorage={},requestAnimationFrame=()=>{},setInterval=()=>{}
`
const trial=new Function('startingRep',setup+source+'\n'+simulated)(process.env.REP||60)
console.log('form,seed,mode,hard,wide,priority,gear,stage,win,hits,quick,full,boss,turns')
for(let i=1;i<=Number(process.argv[2]||6);i++)for(let form=0;form<4;form++)
 for(let wide of [false,true])for(let hard of [false,true])for(let mode of ['quick','spam','mixed']){
  const priority=[0,1,2,3,4,5].map(x=>(x+i)%6)
  if(process.env.BUILDS){
   if(mode!=='mixed')continue
   for(let a=0;a<4;a++)for(let b=a+1;b<5;b++)for(let d=b+1;d<6;d++)console.log(trial(form,777*i,mode,hard,wide,[a,b,d]))
  }else console.log(trial(form,777*i,mode,hard,wide,priority))
 }
