// Run: node tests/campaign.cjs. No browser storage or real clock required.
// Fixtures fast-forward leg boundaries and the boss death only in the state-machine
// test. --play additionally drives each route at 25 fps without combat cheats.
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
const boot=(store,tests)=>new Function('localStorage','assert',shell+code+'\n'+tests)(store,assert)
const store={hushCampaign:'{"version":1,"results":[null,{"best":"<script>","rank":0,"seal":"true"}]}',hushRep:'90',hushBest:'345',hushForm:'3'}
boot(store,`
assert.equal(contracts.length,30)
assert.equal(new Set(contracts.map(c=>c.name)).size,30)
assert.equal(contracts.filter(c=>c.boss).length,4)
assert.equal(campaignCount(),0)
assert.equal(campaignSave.results[1].best,0)
assert(!campaignSave.results[1].seal)
assert.equal(chartOpen(contracts[6]),false)
assert.equal(chartOpen(contracts[7]),false)
actions.campaign()
actions.sail(6)
assert.equal(state,'campaign')
actions.contract(0);actions.sail(0)
assert.equal(lv,1);assert.equal(chosen,0)
pause();assert.equal(state,'pause');actions.leave()
assert.equal(campaignCount(),0)
assert.equal(chosen,3);assert.equal(record,345)
for(const c of contracts){
 assert(chartOpen(c))
 assert.equal(c.id===chartBooks[c.book][1],c.boss)
 assert(c.items.length>=2&&c.items.length<=3)
 assert(pairs(c.items).length>0)
 assert(c.metric!==4||loadout(c.form,c.items).max>=c.target)
 assert(c.metric!==5||(c.rule===8?6:12)>=c.target)
 actions.contract(c.id)
 assert.equal(state,'contract')
 assert(ui.innerHTML.includes(c.name))
 actions.sail(c.id)
 const before=countRecords()
 for(const [i,leg] of c.legs.entries()){
  assert.equal(lv,Math.abs(leg))
  assert.equal(broadcast.alt,leg<0)
  assert.equal(broadcast.leg,i)
  assert.equal(state,'play')
  play(.04);assert(hud.innerHTML.includes('/'+c.legs.length))
  assert.equal(p.hp,p.max)
  if(lv===6){
   assert.equal(en.length,1)
   time=200;progressContract();assert.equal(state,'play')
   for(let k=0;k<3;k++){phase=k;damage(en[0],200)}
   for(let k=0;k<40&&state==='play';k++)play(.04)
  }else{
   time=c.duration+.01
   progressContract()
  }
 }
 assert.equal(state,'contractEnd')
 assert.equal(campaignCount(),c.id+1)
 assert.equal(countRecords(),Math.min(21,before+1))
 assert.equal(rep,90);assert.equal(chosen,3);assert(!broadcast)
 if(c.id===3)assert(chartOpen(contracts[6]))
}
assert.equal(countRecords(),21)
album();listen(23);assert.equal(playing,23)
actions.contract(0);actions.trialSwitch();actions.sail(0)
assert(hard);earned=18;time=30;progressContract()
assert.equal(state,'contractEnd');assert.equal(campaignCount(),30)
assert.equal(chartRank(0),2);assert(campaignSave.results[0].seal)
assert.equal(hard,false)
actions.sail(0);finish(false)
assert(campaignSave.results[0].seal)
assert.equal(campaignSave.results[0].master,18)
assert.equal(countRecords(),21)
console.log('PASS 30 routes, '+contracts.reduce((n,c)=>n+c.legs.length,0)+' legs, 4 chapter gates, bosses, failure, trial and retry')
`)
boot(store,`
assert.equal(campaignCount(),30);assert.equal(countRecords(),21)
const merged=mergeCampaign(campaignSave,{version:1,results:[{rank:1,best:1e6,master:2}]})
assert(merged.results[0].seal)
assert.equal(merged.results[0].best,1e6)
assert.equal(merged.results[0].master,18)
assert.equal(merged.results[0].rank,2)
function take(rule){
 if(broadcast)finish(false)
 const c=contracts.find(c=>c.rule===rule)
 contract(c.id);sail(c.id)
}
take(5);p.hp--;passes=2;progressContract();assert.equal(p.hp,p.max)
take(6);assert.equal(p.max,3);assert(p.power>=3)
take(7);p.n=9;progressContract();assert(p.n<9)
take(8);assert.equal(p.cap,6);assert(p.power>=2)
take(9);p.n=0;broadcast.kills=2;progressContract();progressContract();assert.equal(p.n,4)
take(10);time=6;progressContract();assert.equal(p.n,4);passes=1;progressContract();assert.equal(p.n,7)
take(11);progressContract();const range=p.mag+52;time=4;progressContract();assert.equal(range,6*(p.mag+52))
take(12);p.hp-=2;broadcast.kills=3;progressContract();progressContract();assert.equal(p.hp,p.max-1)
take(13);hits=1;progressContract();assert.equal(p.n,3)
take(14);shoot(p,0);passes=1;progressContract();assert.equal(notes.length,0)
console.log('PASS 10 rule effects, reload, monotonic merge, once-per-event rewards')
`)
if(process.argv.includes('--play'))boot(store,`
circle=glow=path=label=renderEffects=drawAim=drawPlayer=updateHUD=depthInfo=leviathan=fauna=burst=noop
for(const expert of [false,true]){
 let won=0,stars=0,seconds=0,fails=[]
 for(const c of contracts){
  contract(c.id,expert);sail(c.id)
  for(let tick=0;tick<12000&&state==='play';tick++){
   if(tick%3===0&&!dying){
    let dest=null,best=Infinity,danger=false
    for(const o of notes){
     const d=hypot(o.x-p.x,o.y-p.y)
     if(o.red){if(d<60)danger=true;continue}
     if(d<best){dest=o;best=d}
    }
    const enemy=targets(p.x,p.y)[0]
    const gap=enemy?hypot(enemy.x-p.x,enemy.y-p.y)-enemy.rad:Infinity
    const reach=chosen===1||chosen===3||gap<S*(planShot(p,false)?.range||0)
    if(p.n===p.cap&&!reach&&enemy)dest=enemy
    if(dest)drag={tx:dest.x,ty:dest.y}
    if(curtain){
     const row=curtain.rows.find(a=>!a.resolved)
     if(row){
      const {low,pitch,front}=gateGeometry(curtain,row),side=curtain.horizontal
      const d=low+(Math.round(((side?p.y:p.x)-low)/pitch-row.offset)+row.offset)*pitch
      if(Math.abs(front-(side?p.x:p.y))<(side?W:H)*.42)drag=side?{tx:p.x,ty:d}:{tx:d,ty:p.y}
     }
    }
    if(p.n>=3&&(danger||gap<44||reach||p.n===p.cap))pulse(false)
   }
   play(.04);fx.length=0;seconds+=.04
  }
  assert.equal(state,'contractEnd','hung '+c.name)
  if(p.hp>0){won++;if(ui.innerHTML.includes(expert?'裏の印を獲得':'追加目標達成'))stars++}
  else fails.push(c.id+1)
 }
 console.log({expert,won,stars,seconds:Math.round(seconds),fails})
}
`)
