// Run with node tests/regression.cjs. Simulated clock, canvas and input.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const read=file=>fs.readFileSync('dist/'+file,'utf8')
const scripts=[...read('index.html').matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)]
let code=scripts.map(([,attrs,body])=>attrs.includes('src=')?read(attrs.match(/src="([^"]+)"/)[1]):body).join('\n')
function boot(store={},width=390,height=844){
 let writes=0,seed=13
 const rng=Object.create(Math)
 rng.random=()=>((seed=seed*16807%2147483647)/2147483647)
 const ctx=new Proxy({},{get:()=>()=>ctx})
 const elements={}
 const elem=id=>elements[id]??={style:{},dataset:{},getContext:()=>ctx,setPointerCapture(){},setAttribute(){},addEventListener(){},set innerHTML(value){if(id==='hud')writes++;this.html=value},get innerHTML(){return this.html}}
 const sandbox={performance,innerWidth:width,innerHeight:height,devicePixelRatio:1,document:{getElementById:elem,createElement:()=>elem('tmp'),addEventListener(){}},localStorage:store,Math:rng,Path2D:class{},requestAnimationFrame(){},setInterval(){},assert,console,writes:()=>writes}
 vm.createContext(sandbox);vm.runInContext(code,sandbox);return s=>vm.runInContext(s,sandbox)
}
let run=boot({hushRep:'60',hushBest:'4321'})
run(`
assert.equal(record,4321);start();assert.equal(p.n,6);p.inv=100
for(let i=0;i<1080&&state==='play';i++)play(1/60)
assert(writes()<=18);console.log('HUD writes / 1080 frames',writes())
if(state==='play')play(.02)
assert.equal(state,'shop');offers=[0,1,2,6];p.n=12;buy(0);buy(0)
assert.equal(pairs(gear).length,1);assert.equal(p.n,3)
next();pause();catalog();backBook();assert.equal(state,'pause');resume()
assert.equal(gear.length,2);p.n=12;pulse();console.log('remaining after release',p.n)
start();assert.equal(gear.length,0)
let builds=0
for(chosen=0;chosen<4;chosen++)for(let i=0;i<6;i++)for(let j=i+1;j<6;j++)for(let k=j+1;k<6;k++){
 start();shop();offers=[i,j,k,6]
 for(let z=0;z<3;z++){p.n=12;buy(0)}
 assert.equal(pairs(gear).length,3)
 lv=5;next();p.inv=99;play(.04);p.x=en[0].x;p.y=en[0].y+90;p.n=12;pulse()
 for(let t=0;t<90&&state==='play';t++)play(.04)
 assert(en[0].h<en[0].m);assert.equal(casts.length,0);builds++
}
console.log('builds',builds,'recipes',seen.size);assert.equal(seen.size,15)
`)
for(const dims of [[390,844],[1366,768]]){
 run=boot({},...dims)
 run(`
 start()
 for(let j=0;j<5;j++){
 terrain();p.inv=60
 for(let t=0;t<460&&state==='play';t++)play(.04)
 assert.equal(state,'shop');next()
 }
 p.inv=99
 for(let i=0;i<3;i++){
 for(let t=0;t<100;t++)play(.04)
 assert.equal(phase,i);p.x=en[0].x;p.y=en[0].y;p.n=12;p.power=4;pulse()
 }
 for(let t=0;t<60&&state==='play';t++)play(.04)
 assert.equal(state,'end');assert.equal(stats.wins[chosen],1)
 console.log('cleared',W,H)
 `)
}
const store={hushBest:'5000',hushRep:'81',hushForm:'3',hushLog:'{"best":[2],"wins":[1],"medals":[0]}',hushChords:'["01","03"]'}
boot(store)(`
 assert.equal(rep,81);assert.equal(chosen,3);assert.equal(stats.wins[0],1)
 assert.equal(seen.size,2);start()
 p.n=12
 const pointer={pointerId:1,clientX:25,clientY:20,button:0}
 c.onpointerdown(pointer);c.onpointermove({...pointer,clientX:70});c.onpointerup(pointer)
 assert.equal(p.n,12)
 c.onpointerdown(pointer);c.onpointerup(pointer)
 assert.equal(p.n,9);assert.equal(casts.length,1)
 pulse();assert.equal(p.n,9)
 pause();toggleRelease();resume();p.recover=0
 c.onpointerdown(pointer);c.onpointermove({...pointer,clientX:85});c.onpointerup(pointer)
 assert.equal(p.n,1)
 shop();offers=[0,1,2,6];p.n=0;buy(0);assert.equal(gear.length,0)
 p.n=12;buy(0);buy(0);p.n=12;buy(0)
 offers=[3,4,5,6];chooseSlot(1)
 const before=preview(3);assert.equal(before.lost.length,2)
 buy(0);assert.deepEqual(before.player,p);assert.equal(p.power,1)
 assert.equal(p.combos.length,3)
 p.n=12;assert.equal(planShot(p,true).combos.length,0)
 assert.equal(planShot(p,false).combos.length,3)
 for(let n=0;n<=12;n++){
  p.n=n
  for(let quick of [true,false]){
   const shot=planShot(p,quick)
   if(n<3)assert.equal(shot,null)
   else assert.equal(shot.remaining,quick?n-3:Math.min(p.refund,Math.floor(n/3)))
  }
 }
 console.log('PASS legacy data, gesture, charge, cooldown, trade')
`)
boot(store)('assert(releaseCast);assert(seen.size>=3)')
boot({hushLog:'{',hushForm:'99',hushRep:'NaN',hushChords:'{}'})('start();assert.equal(chosen,0);assert.equal(rep,0);assert.equal(seen.size,0)')

const airStore={hushRep:'65',hushBest:'3210'}
boot(airStore)(`
const midnight=Date.parse('2026-12-12T15:00:00Z')
assert.equal(radioDay(midnight)-radioDay(midnight-1),1)
let day=radioDay(midnight)
Date.now=()=>day*86400000
chosen=1;hard=true
radio();assert(ui.innerHTML.includes("宛先のない歌"));tune();earned=5;finish(false)
assert.equal(savedDay(day).notes,5)
assert.equal(chosen,1);assert(hard)
tune();earned=7;finish(false)
assert.equal(countRecords(),1)
album();listen(0);assert.equal(playing,0);listen(7);assert.equal(playing,0)
radio();tune();earned=18;finish(true);assert.equal(countRecords(),1)
day+=4
for(let i=1;i<=20;i++,day++){
 radio();tune()
 assert.equal(targets(0,0).length,1)
 if(i<=5){
  p.inv=60
  for(let j=0;j<910&&state==='play';j++)play(.04)
  assert.equal(state,'airEnd');assert(savedDay(day).rank>=1)
  tune()
 }
 earned=12;finish(false);assert.equal(countRecords(),i+1)
}
assert.equal(scores.length,31)
for(let j=0;j<3;j++){changeSide(j);for(let k=0;k<7;k++){assert.equal(typeof recordName(j*7+k),"string");assert(ui.innerHTML.includes(recordName(j*7+k)));assert(ui.innerHTML.includes(records[j][6][k]))}}
album();listen(23);assert.equal(playing,23)
home();assert.equal(playing,-1)
assert.equal(record,3210);assert.equal(rep,65)
start();assert.equal(lv,1);assert.equal(gear.length,0)
`)
boot(airStore)('assert.equal(countRecords(),21);console.log("PASS radio, JST, retries, survival, records and reload")')

boot()(`
actions.start()
for(let i=1;i<=6;i++){
 assert.equal(state,'chapter')
 assert(ui.innerHTML.includes(zones[i-1][0]))
 assert(ui.innerHTML.includes(passage(i-1)))
 loop(last+20)
 if(i===1)onkeydown({code:'Space',preventDefault(){}})
 else if(i===2)for(let frame=0;frame<137;frame++)loop(last+40)
 else actions.descend()
 assert.equal(state,'play');assert.equal(lv,i);assert.equal(time,0)
 pause();assert(ui.innerHTML.includes(passage(i-1)));resume()
 if(i<6){shop();actions.next()}
}
finish(true);assert(ui.innerHTML.includes(passage(6)))
actions.tune();assert.equal(state,'play')
pause();assert(!ui.innerHTML.includes('passage'))
console.log('PASS chapter display, skip, timer, pause, ending and radio separation')
`)

boot()(`
 start();p.n=12;releaseCast=true
 const first={button:0,pointerId:4,clientX:40,clientY:100}
 const second={...first,pointerId:5}
 const x0=p.x
 c.onpointerdown(first);c.onpointermove({...first,clientX:120})
 c.onpointerdown(second);assert.equal(p.n,9)
 movePlayer(.04);assert(p.x>x0);assert.equal(drag.id,4)
 p.recover=0;movePlayer(.04);assert.equal(p.n,6)
 c.onpointerup(second);assert.equal(quickPointer,null)
 p.recover=0;movePlayer(.04);assert.equal(p.n,6)
 tap.onpointerdown(second);assert.equal(p.n,3)
 tap.onpointercancel(second);assert.equal(quickPointer,null)
 p.recover=0;tap.onclick({detail:1});assert.equal(p.n,3)
 c.onpointerup(first);assert.equal(p.n,3)
 c.onpointerdown(first);all.onpointerdown(second);assert.equal(p.n,0)
 assert.equal(drag.id,4);c.onpointerup(first)
 p.recover=0;p.n=9
 onkeydown({code:'ArrowRight'});onkeydown({code:'KeyF',preventDefault(){}})
 assert.equal(p.n,6);const startX=p.x
 p.recover=0;movePlayer(.04);assert.equal(p.n,3);assert(p.x>startX)
 onkeyup({code:'KeyF'});p.recover=0
 onkeydown({code:'Space',preventDefault(){}});assert.equal(p.n,0)
 p.n=9;p.recover=0;tap.onpointerdown(second);pause();resume()
 assert.equal(quickPointer,null)
 p.recover=0;movePlayer(.04);assert.equal(p.n,6)
 lv=2;next();p.inv=90
 const fish=en[0];fish.turn=1;fish.cd=.5;encounter(.04)
 assert(fish.line);const dest=fish.line
 for(let i=0;i<26;i++)encounter(.04)
 assert.equal(fish.x,dest.toX);assert.equal(fish.y,dest.toY)
 lv=4;next();const star=en[0];star.turn=1;star.aim=0;salvo(star)
 const vx=notes[0].vx;updateNotes(.04);assert.notEqual(notes[0].vx,vx)
 console.log('PASS simultaneous input, held fire, cancel, dash and curve')
`)

for(const size of [[320,568],[390,844],[844,390],[1366,768]]){
 boot({},...size)(`
 chosen=2
 for(const difficulty of [false,true])for(let level=1;level<=6;level++)for(let orientation=0;orientation<2;orientation++){
  hard=difficulty;start();lv=level;stage=orientation;time=6;p.inv=0
  if(level===6)cycle=orientation
  beginCurtain()
  const w=curtain,side=w.horizontal
  p.x=W/2;p.y=H/2
  let k=0
  for(let frame=0;frame<200&&curtain;frame++){
   const row=w.rows[k]||w.rows.at(-1)
   const {pitch,low}=gateGeometry(w,row)
   const target=low+(Math.round(((side?p.y:p.x)-low)/pitch-row.offset)+row.offset)*pitch
   drag=side?{tx:p.x,ty:target}:{tx:target,ty:p.y}
   movePlayer(.04);time+=.04;barrage()
   if(row.resolved&&k<w.rows.length)k++
  }
  assert.equal(hits,0,[level,orientation,W,H,hard,passes].join("-"))
  assert.equal(passes,w.rows.length,'level '+level+' at '+W+'x'+H)
  assert.equal(points,120*passes)
 }
 start();time=6;p.inv=0;p.x=20;beginCurtain()
 for(let f=0;f<130;f++){time+=.04;barrage()}
 assert.equal(hits,1);assert.equal(passes,0)
 console.log('PASS gates and collision',W,H)
 `)
}
boot()(`
 start();time=6;beginCurtain()
 time+=1.4+curtain.duration*.5
 p.x=W/2;p.y=H/2;p.inv=0
 assert(insideOpening())
 shoot(p,0,0);updateNotes(.04);assert.equal(hits,0)
 p.x+=90;assert(!insideOpening())
 shoot(p,0,0);updateNotes(.04);assert.equal(hits,1)
 next();assert.equal(curtain,null)
 console.log('PASS crossing protection and reset')
`)
