// Keep the original keys so existing local runs and unlocks survive the update.
function readSave(key,fallback){
 try{return JSON.parse(localStorage['hush'+key])??fallback}catch{return fallback}
}
function save(key,value){
 try{localStorage['hush'+key]=JSON.stringify(value)}catch{}
}
const safeCount=(value,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(value)&&value>=0?Math.min(max,value):0
function readCount(key){return safeCount(readSave(key,0))}
function savedStats(){
 const old=readSave('Log',{})
 const counts=group=>forms.map((_,i)=>{
  const n=old[group]?.[i]
  return Number.isSafeInteger(n)&&n>0?n:0
 })
 return {best:counts('best'),wins:counts('wins'),medals:goals.map((_,i)=>i).filter(i=>Array.isArray(old.medals)&&old.medals.includes(i))}
}
let record=readCount('Best'),rep=readCount('Rep')
let muted=!!readSave('Mute',0),releaseCast=!!readSave('Release',0)
let chosen=readCount('Form')
if(!forms[chosen]||chosen===3&&rep<60)chosen=0
let stats=savedStats()
const found=readSave('Chords',[])
let seen=new Set(Object.keys(recipes).filter(k=>Array.isArray(found)&&found.includes(k)))
