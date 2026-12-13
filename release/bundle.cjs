// Build a standalone preview from the exact shipped HTML and ordered CSS / JS.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const src=path.join(__dirname,'..','dist')
const read=f=>fs.readFileSync(path.join(src,f),'utf8')
const output=process.argv[2];if(!output)throw Error('node release/bundle.cjs /absolute/HUSH.html')
let document=read('index.html')
document=document.replace(/<link rel="stylesheet" href="([a-z-]+\.css)">/g,(_,f)=>'<style>'+read(f).replaceAll('</style>','<\\/style>')+'</style>')
const order=[]
document=document.replace(/<script src="([a-z-]+\.js)"><\/script>/g,(_,f)=>{order.push(f);return ''})
assert(order.includes('campaign.js')&&order.includes('undertow.js')&&order.at(-1)==='controller.js')
const media={}
for(const key of ['prologue','book0','book1','book2','book3','epilogue']){
 for(const [ext,mime] of [['webp','image/webp'],['mp3','audio/mpeg']]){
  const name='story/'+key+(ext==='mp3'?'-sister-hau':'')+'.'+ext
  media[name]='data:'+mime+';base64,'+fs.readFileSync(path.join(src,name)).toString('base64')
 }
}
media['story/voicevox-credits.txt']='data:text/plain;charset=utf-8;base64,'+fs.readFileSync(path.join(src,'story/voicevox-credits.txt')).toString('base64')
const bundle='globalThis.HUSH_INLINE_MEDIA='+JSON.stringify(media)+';\n'+order.map(f=>'// '+f+'\n'+read(f)).join('\n;\n')
new vm.Script(bundle,{filename:'HUSH-bundle.js'})
document=document.replace('</html>',()=>'<script>'+bundle.replaceAll('</script','<\\/script')+'</script>\n</html>')
assert(!/rel="stylesheet"|<script src=/.test(document),'standalone still refers to local assets')
fs.writeFileSync(output,document)
console.log(order.length+' scripts, '+Buffer.byteLength(document)+' bytes')
