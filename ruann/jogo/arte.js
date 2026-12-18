'use strict'
const {cores:C,textos:T,fases:F,nomes:N}=window.JOGO_CONFIG
const canvas=document.querySelector('canvas'), main=document.querySelector('main')
let g=canvas.getContext('2d',{alpha:false}),H=740,ratio=1
const {noite:ink,rubro:red,ouro:gold,gelo:white,lima:lime,azul:cyan}=C
const PI=Math.PI,sin=Math.sin,cos=Math.cos,abs=Math.abs,round=Math.round,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
const heads={},reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h))}
function poly(c,...p){g.fillStyle=c;g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fill()}
function dot(x,y,r,c,ry=r){g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,ry,0,0,PI*2);g.fill()}
function line(x,y,u,v,c,w=1){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()}
function at(x,y,s,fn,r=0){g.save();g.translate(x,y);g.rotate(r);g.scale(s,s);fn();g.restore()}
function grad(y,h,...colors){let b=g.createLinearGradient(0,y,0,y+h);colors.forEach((c,i)=>b.addColorStop(i/(colors.length-1),c));return b}
function bake(w,h,fn){let prev=g,b=document.createElement('canvas');b.width=w;b.height=h;g=b.getContext('2d');g.imageSmoothingEnabled=false;fn();g=prev;return b}
function rng(seed){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)}
// Fonte de placar em matriz 5 x 7
const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!?.,:-/+º'
const glyphs=('EHHVHHH UHHUHHU FGGGGGF UHHHHHU VGGUGGV VGGUGGG FGGNHHF HHHVHHH E44444E 72222IC HIKOKIH GGGGGGV HRLLHHH HPLJHHH EHHHHHE UHHUGGG EHHHLID UHHUKIH FGGE11U V444444 HHHHHHE HHHHHA4 HHHLLLA HHA4AHH HHA4444 V1248GV EHJLPHE 4C4444E EH1248V U11611U 26AIV22 VGGU11U EGGUHHE V124888 EHHEHHE EHHF11E 4444404 EH12404 0000066 0000648 0600060 000V000 112448G 0044V44 4AA4000').split(' ')
const bits={}
alphabet.split('').forEach((c,i)=>bits[c]=[...glyphs[i]].map(k=>parseInt(k,32)))
function letters(str,x,y,size,col=white,max=350,align=0,slant=0){
 str=String(str).toUpperCase();let w=(str.length*6-1)*size,sx=Math.min(1,max/w)
 g.save();g.translate(round(x-w*sx*(align===0?.5:align===1?1:0)),round(y));g.transform(sx,0,-slant,1,slant*size*7,0);g.fillStyle=col
 for(let i=0;i<str.length;i++){
 let a=str[i].normalize('NFD'),map=bits[a[0]];if(!map)continue
 let X=i*6*size
 function pix(u,v,n=1){g.fillRect(X+u*size,v*size,n*size+.16,size+.16)}
 for(let j=0;j<7;j++){let k=0;while(k<5){if(map[j]&(16>>k)){let start=k;while(k<5&&(map[j]&(16>>k)))k++;pix(start,j,k-start)}else k++}}
 if(a.length>1){let t=a[1];if(t==='̧'){pix(2,7);pix(1,8)}else{
 g.save();g.scale(1,.60)
 if(t==='̃'){pix(1,-2.6,2);pix(3,-1.7,2)}else if(t==='̂'){pix(2,-3);pix(1,-2);pix(3,-2)}else{pix(2,-1.7);pix(t==='́'?3:1,-2.7)}
 g.restore()}}
 }g.restore()
}
function label(s,x,y,sz,col=white,w=340,align='center'){g.font='900 '+sz+'px Arial, sans-serif';g.textAlign=align;g.textBaseline='middle';g.fillStyle=col;g.fillText(s,x,y,w)}
function big(s,x,y,sz,col=white,w=334){
 for(let [dx,dy,c] of [[0,6,ink],[-2,-2,ink],[2,-2,ink],[-3,3,ink],[3,3,ink],[0,3,col===white?'#86b6e1':'#e96a19'],[0,0,col]])letters(s,x+dx,y+dy,sz,c,w,0,.16)
}
function tag(s,x,y,w,col=red,fg=white,h=22){
 poly(ink,x-w/2-5,y+3,x+w/2+8,y+3,x+w/2+1,y+h+3,x-w/2-12,y+h+3)
 poly(col,x-w/2,y,x+w/2+6,y,x+w/2,y+h,x-w/2-6,y+h)
 letters(s,x,y+(h-10)/2,1.5,fg,w-5)
}
let terrace,football,hero,stone
function buildArt(){
 terrace=bake(240,127,()=>{
 const r=rng(10)
 rect(0,0,240,127,grad(0,100,'#070d29','#402261','#e23b57'))
 for(let i=0;i<80;i++)rect(r()*240,r()*55,1,1,'#ffdaac88')
 for(let k of [0,1])at(k*240,0,1,()=>{
 if(k)g.scale(-1,1)
 poly('#c1eaff20',8,16,44,7,148,97,73,97)
 poly('#a4e6ff19',15,19,35,12,101,97,78,96)
 for(let i of [14,27])rect(i,19,3,50,ink)
 at(23,16,1,()=>{
 rect(-23,-10,46,20,ink);rect(-22,-9,44,18,'#629cdc')
 for(let j=0;j<3;j++)for(let i=0;i<8;i++)rect(-21+5.5*i,-8+j*5.5,4,4,white)
 },-.17)
 let l=g.createRadialGradient(22,17,0,22,17,40);l.addColorStop(0,'#e4ffffba');l.addColorStop(1,'#4bc2ff00');rect(-20,-26,90,90,l)
 })
 for(let i=0;i<240;i+=4){let d=round(24*sin(PI*i/240));rect(i,21+d,4,110,ink);rect(i,22+d,4,2,'#94a9d9');rect(i,26+d,4,1,red)}
 for(let j=0;j<12;j++)for(let i=-3;i<241;i+=4){
 let x=i+r()*2,y=31+j*6+round((1-j/12)*22*sin(PI*i/240))+r()*2
 rect(x,y,3,3,['#c87b69','#5d5163','#ffb670','#9e6171','#333347'][r()*5|0])
 rect(x-1,y+3,5,4,[red,ink,'#b20b35','#4b1845','#f94344',white,ink][r()*7|0])
 if(r()<.26)rect(x+3,y,1,5,white)
 }
 rect(0,76,240,7,ink);rect(0,77,240,2,red);rect(0,81,240,1,'#eec4b9')
 rect(0,106,240,21,ink);rect(0,107,240,2,red);rect(0,124,240,2,white)
 for(let i=0;i<4;i++)letters(T.faixas[i],30+i*60,113,1,i%2?gold:white,53)
 })
 football=bake(40,40,()=>{
 dot(20,20,20,ink);dot(20,20,18,'#88acce');dot(19,17,16,white)
 for(let j=0;j<5;j++)at(20,20,1,()=>{line(0,0,0,-15,'#45526f',1);poly(ink,-6,-18,-3,-12,3,-12,6,-18,1,-19)},j*2*PI/5+.3)
 poly(ink,21,12,28,18,24,26,15,25,13,17)
 })
 stone=bake(154,66,()=>{
 const r=rng(6);rect(0,0,154,66,ink);rect(2,2,150,62,'#68657a');rect(2,2,146,58,'#b9afad');rect(3,3,144,2,'#fff1d2')
 for(let i=0;i<1500;i++)rect(4+142*r(),6+53*r(),r()*2,r()*2,['#867882','#eeddc7','#585266'][i%3])
 })
 hero=bake(158,159,()=>{
 // Pose de voleio
 const skin='#ffaf71',shade='#c65b39',dark='#111328',sock='#eb2037'
 // braço à esquerda
 poly(ink,64,62,44,61,30,70,19,64,12,55,4,58,1,70,8,81,32,90,59,80)
 poly(shade,53,66,32,74,13,65,12,60,6,61,5,70,12,78,32,86,55,77)
 poly(skin,51,67,32,74,13,66,10,61,6,64,8,71,32,82,53,74)
 poly(white,13,69,19,67,24,78,18,81)
 // braço direito
 poly(ink,92,60,111,61,130,75,149,56,155,58,157,72,136,91,126,92,96,78)
 poly(shade,100,63,112,65,131,79,146,63,153,62,153,70,133,88,127,88,100,74)
 poly(skin,102,65,113,66,131,79,148,60,153,62,151,69,130,85,104,71)
 poly(white,138,70,144,64,151,72,145,78)
 // chuteira de apoio
 poly(ink,85,107,112,114,111,126,97,142,103,150,100,156,76,157,73,151,79,139,84,132)
 poly(sock,89,117,106,121,92,140,82,139)
 poly(ink,84,130,99,134,96,138,83,134)
 poly(gold,81,143,91,143,99,152,77,153)
 rect(79,148,12,2,white)
 // uniforme
 poly(ink,57,58,70,54,93,53,112,59,121,71,108,84,102,82,107,99,76,113,54,95,57,80,44,84,37,68)
 poly(red,58,61,91,55,111,62,116,71,108,79,99,76,101,96,70,101,60,91,61,76,46,79,42,69)
 poly(dark,44,71,110,65,115,73,47,80)
 poly(dark,59,88,100,84,101,93,61,97)
 poly(C.vinho,91,59,105,68,99,78,102,96,92,97,96,80,90,76)
 poly(white,45,65,54,61,66,60,58,64,47,68)
 poly(white,91,57,104,60,111,64,101,63)
 poly(gold,89,68,95,68,95,74,92,76,89,74)
 letters(T.camisa,79,78,2,white)
 poly(ink,59,94,102,97,114,112,111,124,88,125,76,116,62,118,46,108)
 poly('#95a6bf',61,98,99,100,110,113,108,120,89,121,75,112,63,114,50,106)
 poly(white,62,98,96,101,104,114,91,118,77,107,68,111,52,104)
 line(97,101,108,116,red,3)
 // perna estendida
 poly(ink,69,104,51,88,42,87,29,100,31,113,46,126,60,119)
 poly(shade,64,105,49,92,42,92,33,103,36,112,49,121,57,116)
 poly(skin,60,102,48,92,41,95,37,105,51,115)
 poly(ink,50,108,41,101,19,111,16,129,34,136,50,124)
 poly(red,45,111,40,106,23,115,27,129,34,131,46,122)
 line(32,109,40,128,ink,5)
 poly(ink,29,111,19,101,8,104,4,116,12,138,27,142,36,134)
 poly(gold,26,114,18,105,11,107,9,116,15,134,27,138,32,133)
 line(13,111,21,132,ink,4);line(19,110,28,131,white,3)
 at(77,32,1,()=>g.drawImage(heads.ruann,-29,-32,58,65),-.09)
 })
}
function stadium(bottom,t,scale=1){
 at(180,bottom,scale,()=>{
 g.drawImage(terrace,-180,-190,360,190)
 for(let k=0;k<6;k++){
 let x=-167+k*61,y=-82-abs(x)*.18+sin(t*4+k)*3
 line(x,y,x+5,y+32,ink,2)
 for(let i=0;i<10;i++){let dy=sin(t*5+i*.6+k)*2;rect(x+i*3,y+dy,3,18,red);rect(x+i*3,y+dy+6,3,6,ink)}
 }
 for(let j=0;j<18;j++){let x=(j*89)%351-174,y=-35-j*19%55
 if(sin(t*6+j*13)>.78){rect(x,y,2,6,white);rect(x-2,y+2,6,2,white)}}
 })
}
function ball(x,y,r,a=0){at(x,y,r/20,()=>g.drawImage(football,-20,-20),a)}
function heart(x,y,c){at(x,y,1,()=>{poly(c,-8,-4,-5,-7,-2,-7,0,-4,3,-7,6,-7,9,-4,9,0,0,9,-8,0);rect(-5,-4,3,2,white)})}
function lights(x,y,s){
 at(x,y,s,()=>{
 for(let k of [1,-1])at(0,0,1,()=>{
 g.scale(k,1)
 at(144,9,1,()=>{
 let l=g.createRadialGradient(0,0,1,0,0,55);l.addColorStop(0,'#dfffffcb');l.addColorStop(1,'#059aff00')
 rect(-36,-12,72,28,ink);rect(-35,-10,70,24,'#619bde')
 for(let j=0;j<3;j++)for(let i=0;i<9;i++)rect(-33+i*7.5,-9+7.5*j,6,6,white)
 rect(-56,-56,112,112,l)
 poly('#a5f4ff1e',-33,15,32,15,0,123,-153,123)
 },.24)
 })
 })
}
function field(top,bottom,t){
 let h=bottom-top
 rect(0,top,360,h,grad(top,h,C.escuro,C.piso,'#13b282'))
 for(let i=0;i<12;i++){
 let d=((i+t*.76)%12)/12,y=top+h*d*d
 rect(0,y,360,h*(.16*d+.006),i%2?'#07366524':'#22e2aa20')
 }
 for(let i=0;i<34;i++){
 let x=i-17
 line(180+5*x,top,180+19*x,bottom,i%2===0?'#99f7ff1e':'#0712211c',1)
 let a=((i*7.43+t*.27)%1)**2
 line(180+x*(5+14*a),top+h*a,180+(x+1)*(5+14*a),top+h*a,'#06122525')
 }
 for(let k of [-1,1]){
 line(180+k*106,top,180+k*255,bottom,'#e8fffbb5',3)
 line(180+k*108,top,180+k*260,bottom,'#02627a',2)
 }
 const p=((t*.145+.58)%1),y=top+h*p*p
 g.strokeStyle='#dcfff78c';g.lineWidth=2;g.beginPath();g.ellipse(180,y,42+76*p,12+36*p,0,0,PI*2);g.stroke()
 rect(0,y,360,2,'#dcfff78c');dot(180,y,5,white,2)
}
function trophy(x,y,s){at(x,y,s,()=>{
 for(let k of [-1,1]){rect(k*16-6,-12,12,16,gold);rect(k*16-3,-9,6,9,ink)}
 poly('#ff9418',-16,-15,16,-15,12,3,3,10,3,16,10,18,10,21,-10,21,-10,18,-3,16,-3,10,-12,3)
 poly(gold,-15,-15,10,-15,7,4,0,10,-11,3);rect(-16,-16,32,4,'#fff484');rect(-10,-10,4,10,white);rect(-13,21,26,6,ink);rect(-8,22,16,3,gold)
})}
function player(name,x,y,s,t,team,mode='',power=0){
 let rear=mode==='run'||mode==='kick',gk=name==='davi',kick=mode==='kick',hit=mode==='hit'
 const personagem=gk?'mussum':name
 at(x,y,s,()=>{
 dot(0,-2,27,'#06162667',6)
 let step=sin(t*12),skin=personagem==='mussum'||personagem==='aires'?'#ba643c':'#ffa971'
 for(let k of [-1,1]){
 let u=k*(9+abs(step)*3),v=-6-8*Math.max(0,k*step)
 if(kick&&k===1){v-=power*18;u+=power*15}
 line(k*6,-26,u,v,ink,12);line(k*6,-25,u,v,team,7)
 rect(u-7,v-2,15,8,ink);rect(u-5,v,10,4,rear?gold:white);rect(u-4,v-6,8,2,white)
 }
 at(0,-Math.abs(step)*3,1,()=>{
 for(let k of [-1,1]){
 let u=k*(gk?33:21+sin(t*12)*3),v=gk?-48:-28+k*step*6
 if(hit&&k===1){u=21+35*power;v=-42}
 line(k*10,-45,u,v,ink,12);line(k*10,-45,u,v,skin,8);line(k*10,-45,(u+k*10)/2,(v-45)/2,team,11)
 if(!hit&&!gk){dot(u,v,5,ink);dot(u,v,3.8,skin);rect(u-4,v-5,8,3,white)}
 if(hit||gk){dot(u,v,9,ink);dot(u,v,7,gk?gold:skin);rect(u-4,v-4,8,3,gk?white:'#ffdc9d')}
 }
 rect(-16,-51,32,32,ink);rect(-14,-29,28,8,white);rect(-14,-49,28,21,team)
 rect(-14,-45,28,5,ink);rect(-14,-34,28,4,ink)
 rect(-15,-28,30,2,'#9aabc9');rect(-1,-24,3,5,ink)
 for(let k of [-1,1]){rect(11*k-2,-47,4,18,'#05062044');rect(k*10-3,-49,6,2,white)}
 if(rear)rect(-11,-45,22,15,C.vinho)
 if(rear||name==='ruann'){letters(T.camisa,0,-44,1.8,white)}
 else if(gk)letters(N.davi,0,-41,1,white)
 else rect(-4,-40,8,5,white)
 if(rear){
 dot(0,-64,17,ink,16);rect(-18,-61,36,8,skin)
 for(let j=0;j<13;j++){let u=sin(j*13)*13,v=-64+sin(j*4)*10;dot(u,v,7,ink);dot(u,v-1,5,'#33212a');rect(u-3,v-4,5,2,'#64402e')}
 rect(-12,-55,24,5,'#2c1a22');rect(-7,-51,14,3,skin);rect(-8,-49,16,2,ink)
 }else{let h=heads[personagem];let w=40*h.width/h.height;g.drawImage(h,-w/2,-88,w,40)}
 },hit?power*.15:0)
 })
}
function item(x,y,s,type){
 at(x,y,s,()=>{
 dot(0,0,21,ink);dot(0,0,19,type==='boost'?gold:lime);dot(0,0,16,ink)
 if(type==='boost'){
 dot(-3,-1,11,'#ca612b');dot(-4,-3,10,'#ffd16a')
 for(let i=0;i<6;i++)rect(-6+cos(i*2)*6,-4+sin(i*2)*6,3,3,'#954125')
 poly(gold,-7,6,0,6,8,0,9,-9,13,-7,13,4,6,11,-3,11);rect(9,-10,4,3,'#ac4a27')
 }else{
 rect(-13,-7,26,17,'#91b2c8');rect(-12,-9,24,15,white)
 for(let i=0;i<3;i++){rect(-10+i*7,-7,6,12,'#ac3927');rect(-9+i*7,-5,4,2,'#5f2630');rect(-9+i*7,0,4,2,'#5f2630')}
 }
 })
}
function confetti(t,n=65){for(let i=0;i<n;i++)at((i*97+sin(t*3+i)*35+360)%360,(i*163+t*(54+i%23*3))%H,1,()=>rect(-2,-4,4,8,[white,red,gold,cyan][i%4]),i+t*3)}
