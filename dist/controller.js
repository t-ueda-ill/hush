let drag=null,keys={},quickPointer=null
function fireMoving(quick){
 if(state!=='play')return
 if(drag)drag.fired=true
 pulse(quick)
}
function releaseQuick(e){
 if(quickPointer===e.pointerId)quickPointer=null
}
function holdQuick(e,target){
 if(quickPointer!==null)return
 target.setPointerCapture(e.pointerId)
 quickPointer=e.pointerId
 fireMoving(true)
}
const dock=$('dock'),tap=$('tap'),all=$('all')
const limits=()=>({top:Math.min(106,H*.25),bottom:H-(H<490?63:89)})
function movePlayer(dt){
 if(quickPointer!==null||keys.KeyF)fireMoving(true)
 const bounds=limits()
 const speed=Math.min(490,Math.max(265,S*.57))*p.speed*dt
 const dx=drag?drag.tx-p.x:100*(Number(!!(keys.KeyD||keys.ArrowRight))-Number(!!(keys.KeyA||keys.ArrowLeft)))
 const dy=drag?drag.ty-p.y:100*(Number(!!(keys.KeyS||keys.ArrowDown))-Number(!!(keys.KeyW||keys.ArrowUp)))
 const distance=Math.max(speed,Math.hypot(dx,dy),.01)
 p.x=max(12,min(W-12,p.x+dx*speed/distance))
 p.y=max(bounds.top,min(bounds.bottom,p.y+dy*speed/distance))
}
c.onpointerdown=e=>{
 if(state!=='play'||e.button!==0)return
 if(drag){
  if(e.pointerId!==drag.id)holdQuick(e,c)
  return
 }
 c.setPointerCapture(e.pointerId)
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,tx:p.x,ty:p.y,travel:0}
}
c.onpointermove=e=>{
 if(!drag||drag.id!==e.pointerId)return
 const d=drag,b=limits(),dx=e.clientX-d.x,dy=e.clientY-d.y
 d.travel+=hypot(dx,dy)
 d.tx=max(12,min(W-12,d.tx+dx*1.35))
 d.ty=max(b.top,min(b.bottom,d.ty+dy*1.35))
 d.x=e.clientX;d.y=e.clientY
}
c.onpointerup=e=>{
 releaseQuick(e)
 if(!drag||drag.id!==e.pointerId)return
 const wasTap=drag.travel<8, fired=drag.fired
 drag=null
 if(fired)return
 if(releaseCast)pulse()
 else if(wasTap)pulse(true)
}
c.onlostpointercapture=c.onpointercancel=e=>{
 releaseQuick(e)
 if(drag?.id===e.pointerId)drag=null
}
tap.onpointerdown=e=>{
 if(e.button===0&&state==='play')holdQuick(e,tap)
}
tap.onpointerup=tap.onpointercancel=tap.onlostpointercapture=releaseQuick
all.onpointerdown=e=>{if(e.button===0)fireMoving(false)}
// Accessibility activations have no preceding pointer event.
tap.onclick=e=>{if(!e.detail)fireMoving(true)}
all.onclick=e=>{if(!e.detail)fireMoving(false)}
onblur=()=>{drag=null;quickPointer=null;keys={}}
$('pause').onclick=pause
document.onvisibilitychange=()=>{if(!document.hidden)return;if(state==='play')pause();else if(state==='story')stopStoryAudio()}
onkeydown=e=>{
 keys[e.code]=true
 if(e.repeat)return
 if(state==="chapter"&&["Space","Enter","Escape"].includes(e.code)){e.preventDefault();descend();return}
 if(e.code==='Escape'){
  if(state==='story'){e.preventDefault();storyCancel();return}
  if(state==='storyArchive'){home();return}
  if(state==='catalog')backBook()
  else if(state==='album')radio()
  else if(state==='radio'||state==='settings'||state==='practice'||state==='campaign'||state==='help'||state==='log'||state==='pick')home()
  else if(state==='practiceEnd')practice()
  else if(state==='rushEnd')rushMenu()
  else if(state==='rushMenu')home()
  else if(state==='master')picker()
  else if(state==='contract'||state==='contractEnd')campaign()
  else pause()
 }
 if(state==='play'&&['Space','KeyF'].includes(e.code)){
  e.preventDefault()
  fireMoving(e.code==='KeyF')
 }
 if(e.code==='Enter'&&state==='home'&&(e.target===document.body||e.target===ui))picker()
}
onkeyup=e=>keys[e.code]=false
function toggleRelease(){
 releaseCast=!releaseCast
 save('Release',Number(releaseCast))
 pauseMenu()
}
function pauseMenu(){
 screen('pause','<article><small>PAUSED</small><h3>潜航中断</h3>'+inventory()+
 (broadcast?.rush?rushPause():broadcast?.practice?practicePause():broadcast?.contract?contractPause():broadcast?'<p>'+rules[broadcast.rule][0]+'　'+rules[broadcast.rule][1]+'<br>★ '+missions[broadcast.mission][1]+' '+airMetric()+' / '+missions[broadcast.mission][2]+'</p>':passage(lv-1)+(typeof masterPause==='function'?masterPause():''))+
 '<button class="logs" data-action="catalog">共鳴図鑑 ↗</button>'+
 '<button class="card" data-action="toggleRelease">指を離して全音反撃　<b>'+(releaseCast?'ON':'OFF')+'</b><span>'+
 (releaseCast?'ドラッグを終えると自動で全音を使います':'ドラッグで移動　タップで３音反撃')+'</span></button>'+
 '<p>移動中も別の指で反撃。長押しで３音連射。<br>F で３音　Space で全音　Esc で再開</p><section>'+
 btn('再開','resume')+'<button class="how" data-action="leave">帰還する</button></section></article>')
}
function pause(){
 if(dying)return
 if(state==='play')pauseMenu()
 else if(state==='pause')resume()
}
function resume(){screen('play')}

const actions={
 ...releaseActions,...rushActions,...(typeof storyActions==='undefined'?{}:storyActions),...(typeof masterActions==='undefined'?{}:masterActions),...(typeof requestActions==='undefined'?{}:requestActions),...(typeof campaignActions==='undefined'?{}:campaignActions),goUndertow:()=>goUndertow(),
 radio,tune,album,listen,changeSide,
 home,help,logbook,catalog,backBook,picker,choose,start:()=>chapter(1),buy,chooseSlot,next:()=>chapter(lv+1),descend,
 resume,toggleRelease,leave:()=>finish(false),
 difficulty:()=>{hard=!hard;picker()}
}
ui.addEventListener('click',event=>{
 const button=event.target.closest('button[data-action]')
 if(!button||button.disabled)return
 const {action,index}=button.dataset
 actions[action]?.(Number(index))
})

home()
requestAnimationFrame(loop)
