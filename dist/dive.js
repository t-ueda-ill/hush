let hard=false,hits=0,buys=0,clean=false
function icon(i){return '<svg width="50" height="46" viewBox="-26 -24 52 48"><path fill="'+forms[i][2]+'" stroke="'+forms[i][2]+'" stroke-width="1.8" d="'+forms[i][5]+'"/><circle cy="-4" r="4" fill="#12303b"/><circle cx="1" cy="-5" r="1.6" fill="white"/></svg>'}
function picker(){
 screen('pick','<article><small>DIVE　/　'+rep+' 音</small><h3>自機を選ぶ</h3>'+forms.map(([name,desc,color,hp,speed],i)=>{
 let lock=i===3&&rep<60
 return '<button class="card form" '+(lock?'disabled':'')+' aria-pressed="'+(i===chosen)+'" data-action="choose" data-index="'+i+'">'+icon(i)+'<div><b style="color:'+color+'">'+name+'</b><span>'+(lock?'累計60音で解放　'+rep+' / 60':desc+'<br><b>'+attacks[i][0]+'</b>　'+attacks[i][1]+'<br>体力 '+hp+'　速度 '+Math.round(speed*100)+'%')+'</span></div></button>'
 }).join('')+'<button class="mode" '+(stats.wins.some(Boolean)?'':'disabled')+' data-action="difficulty">'+(hard?'◆ 深度＋　弾速＋25%・弾幕強化　得点 ×1.5':'◇ 通常潜航　'+(stats.wins.some(Boolean)?'タップで深度＋へ':'初クリアで深度＋解放'))+'</button>'+(typeof masterEntry==='function'?masterEntry():'')+'<section>'+btn('潜航開始','start')+'<button class="how" data-action="home">戻る</button></section></article>')
}
function choose(i){chosen=i;save('Form',i);fxSound('select');picker()}
function logbook(){
 screen('log','<article><small>DIVE LOG　/　累計 '+rep+' 音</small><h3>潜航記録</h3>'+forms.map(([name],i)=>'<div class="row">'+icon(i)+name+'<b>'+stats.wins[i]+' 勝　'+stats.best[i]+' 点</b></div>').join('')+'<h4>勲章　'+stats.medals.length+' / '+goals.length+'</h4>'+goals.map(([name,goal],i)=>'<div class="row">'+(stats.medals.includes(i)?'<b>◆ '+name+'</b>':'◇ '+name)+'<span>'+goal+'</span></div>').join('')+endingShelf()+btn('戻る','home')+'</article>')
}
function tally(win){
 let news=[]
 if(hard)points=Math.floor(points*1.5)
 stats.best[chosen]=max(stats.best[chosen],points)
 if(win){if(!stats.wins.some(Boolean))news.push('深度＋ 解放');stats.wins[chosen]++}
 if(rep<60&&rep+earned>=60)news.push('リュウグウノツカイ 解放')
 ;[clean,earned>=50,win,win&&!buys,win&&!hits,win&&hard,stats.wins.every(Boolean)].forEach((pass,i)=>{
 if(pass&&!stats.medals.includes(i)){stats.medals.push(i);news.push('◆ '+goals[i][0])}})
 save('Log',stats)
 return news.length?'<b>'+news.join('<br>')+'</b>':''
}
function avatar(){
 const color=forms[chosen][2]
 glow(0,0,40,color+'ae')
 if(p.inv>0)circle(0,0,23,'#fff',1)
 g.save()
 for(let i=-1;i<=1;i++){g.beginPath();g.moveTo(i*4,0);g.bezierCurveTo(i*9,16,sin(T*8+i)*12,24,i*4+sin(T*7)*8,32);path(color,1.5)}
 g.scale(.93+.08*sin(T*6),.93-.06*sin(T*6))
 let shape=new Path2D(forms[chosen][5]);g.fillStyle=color;g.fill(shape);g.lineWidth=1.5;g.strokeStyle='#fff';g.stroke(shape)
 circle(0,-4,5,'#093240');circle(1,-5,2,'white');g.restore()
}
