function circle(x,y,a,col,l=0){g.beginPath();g.arc(x,y,a,0,tau);if(l){g.strokeStyle=col;g.lineWidth=l;g.stroke()}else{g.fillStyle=col;g.fill()}}
function glow(x,y,a,col){let z=g.createRadialGradient(x,y,0,x,y,a);z.addColorStop(0,col);z.addColorStop(1,'transparent');circle(x,y,a,z)}
function path(col,l=1){g.strokeStyle=col;g.lineWidth=l;g.stroke()}
function resize(){W=innerWidth;H=innerHeight;S=min(W,H);let d=min(2,devicePixelRatio);c.width=W*d;c.height=H*d;g.setTransform(d,0,0,d,0,0)
bg=document.createElement('canvas');bg.width=c.width;bg.height=c.height;let b=bg.getContext('2d');b.scale(d,d)
let z=b.createRadialGradient(W*.7,-H*.12,1,W*.65,H*.1,H*1.1);z.addColorStop(0,'#197988');z.addColorStop(.44,'#083440');z.addColorStop(1,'#020d16');b.fillStyle=z;b.fillRect(0,0,W,H)
for(let i=0;i<100;i++){let x=r()*W;b.fillStyle='rgba(100,255,240,'+r()*.018+')';b.beginPath();b.moveTo(x,0);b.lineTo(x+40*r(),0);b.lineTo(x-H*.6,H);b.fill()}
for(let i=0;i<W*H/45;i++){b.fillStyle='rgba(176,255,244,'+r()*.14+')';b.fillRect(r()*W,r()*H,r()*1.6,1)}
for(let j=0;j<4;j++){let x=W*(.4+r()*.6),y=H*r();for(let i=0;i<32;i++){b.save();b.translate(x+(r()-.5)*S*.5,y+(r()-.5)*S*.15);b.rotate(-.25);let k=r()*S*.013;b.scale(k,k);b.fillStyle='#00141f88';b.beginPath();b.moveTo(-1,0);b.quadraticCurveTo(0,-.55,1,.1);b.lineTo(1.4,-.3);b.lineTo(1.4,.4);b.quadraticCurveTo(.1,.25,-1,0);b.fill();b.restore()}}
}onresize=resize;resize()
function jelly(x,y,k,t,tilt){
g.save();g.translate(x,y);g.rotate(tilt);g.scale(k,k)
glow(0,-20,230,'#ff562844')
for(let i=0;i<(k<.9?10:42);i++){
let u=sin(i*47),a=80*u,len=110+220*(.5+.5*cos(i*67)),w=i%6===0?5:1
g.beginPath();for(let j=0;j<=70;j++){let f=j/70,h=f*len,X=a*(1-.55*f)+sin(h*.044-t*2+i)*f*24+sin(f*6-t+i*.1)*f*37-h*h*.0009+sin(h*.13+i+t)*w,Y=h-6+cos(i)*9;g.lineTo(X,Y)}
path(i%3?'#ff542872':'#ffd68db0',w)
if(w>1){path('#ff996c',1.4);g.setLineDash([1,5]);path('#fff4af',2);g.setLineDash([])}}
g.scale(1+.045*sin(t*3),1-.06*sin(t*3))
let z=g.createLinearGradient(0,-104,0,22);['#fff7b8','#ff9a4b','#f5351c','#9b1126','#ff7830'].forEach((v,i)=>z.addColorStop(i/4,v))
g.beginPath();g.moveTo(-110,0);g.bezierCurveTo(-111,-125,95,-155,110,0);g.bezierCurveTo(76,24,-80,23,-110,0);g.fillStyle=z;g.fill();path('#ffd99a',2)
g.save();g.clip()
for(let i=0;i<81;i+=k<.9?5:1){let u=i/40-1;g.beginPath();g.moveTo(-8,-106);g.bezierCurveTo(145*u,-112,118*u,-32,111*u,17);path(i%6?'#ffcf705f':'#fff4b8',i%6?.54:1.45)}
for(let i=0;i<(k<.9?55:1200);i++){circle(sin(i*919)*112,cos(i*17)*55-54,.25+i%7*.14,'#ffefaf99')}
glow(-28,-70,70,'#fffbb2cc');g.restore()
for(let i=0;i<3;i++){g.beginPath();for(let u=-110;u<=110;u++){g.lineTo(u,(1-u*u/12100)*(17-i*9)+sin(u*.32+t)*2)}path(['#ff6627','#fff8b0','#ffcf75'][i],i?2:5)}
for(let i=-9;i<=9;i++){let a=i*11,b=14-a*a*.001;glow(a,b,17,'#ff8733');circle(a,b,2,'#fffbc7')}
g.restore()}
function ocean(){
g.drawImage(bg,0,0,W,H)
let mob=W/H<.8,x=W*(mob?.62:.716),y=H*(mob?.266:.39),k=min(W*(mob?.0021:.00145),H*.00184)
if(state=='home'||state=='help'){
for(let j=1;j<=4;j++)circle(x,y,k*(105+j*39),'#88e7dc32',.8)
for(let i=0;i<144;i++){let a=i*tau/144;g.beginPath();for(let h of [262,i%6?266:275])g.lineTo(x+cos(a)*k*h,y+sin(a)*k*h);path('#a4f7e055')}
jelly(x,y+sin(T)*9,k,T,.34)
let z=g.createLinearGradient(0,mob?H*.29:0,mob?0:W*.65,mob?H*.84:0);z.addColorStop(0,mob?'transparent':'#010c15dc');z.addColorStop(1,mob?'#020e17f5':'transparent');g.fillStyle=z;g.fillRect(0,0,W,H)
}else{g.fillStyle='#00101a68';g.fillRect(0,0,W,H)}
for(let i=0;i<155;i++){let a=(i*.618%1)*W+sin(T*.55+i)*11,b=H-((i*.377*H+T*(4+i%14))%H);circle(a,b,.4+i%4*.38,i%5?'#b2fff979':'#ff9755');if(!(i%5))glow(a,b,6,'#ff74385c')}
}
