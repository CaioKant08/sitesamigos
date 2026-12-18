'use strict'
function hot(id,s,x,y,w,h){
 let b=buttons.get(id)
 if(!b){
 b=document.createElement('button');b.onclick=()=>{if(!b.hidden)action(id)}
 main.append(b);buttons.set(id,b)
 }
 b.active=true
 let layout=[x,y,w,h,H,s].join('/')
 if(b.layout!==layout){
 b.layout=layout;b.setAttribute('aria-label',s)
 b.style.cssText='left:'+x/3.6+'%;top:'+y*100/H+'%;width:'+w/3.6+'%;height:'+h*100/H+'%'
 }
}
function button(id,s,y,primary=true){
 let w=primary?266:248,x=180-w/2,c=primary?gold:'#22294b',h=primary?51:41
 poly(ink,x-4,y-4,x+w+10,y-4,x+w+10,y+h-4,x+w,y+h+7,x-9,y+h+7,x-9,y+6)
 poly(primary?'#d46219':'#485b82',x,y,x+w+6,y,x+w+6,y+h-5,x+w-1,y+h+3,x-5,y+h+3,x-5,y+5)
 poly(c,x,y,x+w+6,y,x+w+6,y+h-12,x+w-2,y+h-4,x-5,y+h-4,x-5,y+5)
 rect(x,y,w+5,3,primary?'#fff4a2':'#6585a4')
 if(primary)poly(ink,x+16,y+15,x+16,y+32,x+29,y+23)
 letters(s,primary?189:180,y+(h-4)/2-(primary?10:7),primary?2.9:2,primary?ink:white,w-63,0,.075)
 hot(id,s,x-5,y-3,w+12,h+10)
}
function exitButton(){if(embedded){letters(T.sair,180,H-24,1.65,white);hot('exit',T.sair,74,H-43,212,43)}}
function tools(){
 for(let i of (state==='title'||paused||['win','lost','break'].includes(state)?[0]:[0,1])){
 let x=336-45*i
 rect(x-19,6,38,37,ink);rect(x-17,8,34,33,'#262d51');rect(x-17,8,34,2,'#606e95')
 if(i){rect(x-8,16,6,17,white);rect(x+3,16,6,17,white)}
 else{
 poly(white,x-11,21,x-7,21,x,15,x,35,x-7,29,x-11,29)
 if(muted){line(x+4,21,x+12,29,red,3);line(x+4,29,x+12,21,red,3)}
 else for(let r of [6,11]){g.beginPath();g.arc(x,25,r,-.8,.8);g.strokeStyle=gold;g.lineWidth=2;g.stroke()}
 }
 hot(i?'pause':'audio',i?T.pausa:muted?T.audio:T.mudo,x-22,2,44,45)
 }
}
function title(){
 let k=reduce?0:t,y=H*.56,s=Math.min(2.13,(H-(embedded?299:279))/158),base=H-(embedded?127:109),mid=base-s*79
 rect(0,0,360,H,grad(0,H,'#090c22','#3e1036',red,ink))
 stadium(y+28,k,Math.max(1.35,H/508))
 field(y+28,H,1.6)
 rect(0,0,360,H*.37,grad(0,H*.37,'#060a20','#100a29ab','#0b113500'))
 for(let j=0;j<16;j++){
 let v=(j*37)%H,h=j%3===0?17:4,x=j%2?360:0,u=j%2?-1:1
 poly([red,'#ff7643',white][j%3],x,v,x+u*(40+j*4),v-u*37,x,v+h)
 }
 rect(0,base-35,360,H-base+35,grad(base-35,H-base+35,'#09122600',ink,ink))
 let top=clamp(mid-s*81-119,50,124)
 if(H>676)lights(180,top+144,.96)
 confetti(k,29)
 tag(T.copa,180,top-33,155,red)
 big(T.titulo,126,top,8.7,white,224)
 big(T.camisa,289,top,8.7,gold,93)
 tag(T.sub,180,top+74,217,ink,gold,24)
 dot(175,base-7,111,'#04132866',13)
 at(184,mid+sin(k*3)*3,s,()=>g.drawImage(hero,-79,-79),-.075)
 let bx=65+3*sin(k*2),by=mid+48*s+sin(k*3)*5,r=s*25
 for(let i=0;i<5;i++)poly(i%2?gold:white,bx-25,by-12+i*11,bx+98,by-75+i*10,bx+6,by+2+i*10)
 ball(bx,by,r,k*1.2)
 button('start',T.iniciar,base+16)
 if(embedded)exitButton()
 else letters(T.data,180,H-24,1.45,cyan)
}
function hud(){
 rect(0,0,360,69,ink);rect(0,47,360,21,'#202849')
 poly(red,0,0,148,0,136,47,0,47)
 letters(T.camisa,26,11,3.5,gold);letters(T.titulo,89,16,2.2,white,71)
 letters(T.placar,169,7,1.2,cyan);letters(goals+'/3',170,21,2.5,white)
 if(assist)letters(T.ajudado,231,20,1.6,lime)
 else for(let i=0;i<4;i++)heart(215+(i%2)*23,14+20*(i>1),hp>i?red:'#44456a')
 letters((stage+1)+'/'+F.length+' '+phase().nome,9,52,1.5,white,170,-1)
 letters(String(score).padStart(5,'0')+' '+T.pontos,350,52,1.5,gold,130,1)
}
function footer(msg,y=H-43,col=white){
 rect(0,y,360,H-y,ink);rect(0,y,360,2,col===white?cyan:col)
 label(msg,180,y+(H-y)*.51,16,col,340)
}
function pitch(){
 const top=clamp(.29*H,165,245),bottom=H-111,k=reduce?0:t
 stadium(top,k);if(top>=213)lights(180,101,.92);field(top,H,reduce?0:travel)
 let q=clock/phase().ritmo
 function X(i,p){return 180+(i-1)*(56+64*p)}
 for(let i of [.5,1.5]){
 for(let j=0;j<14;j++){
 let p=((j+travel*2)%14)/14,b=p+.038
 line(X(i,p),top+p*(bottom-top),X(i,b),top+b*(bottom-top),'#ffffff88',1+p*2)
 }}
 let x=laneX(pos)
 if(!reduce)poly(speed>0?'#fff94366':'#63fff92b',x-46,bottom+95,x+46,bottom+95,x+12,bottom-100,x-12,bottom-100)
 function showRow(r,u,old){
 let p=u*(.45+.55*u),y=top+p*(bottom-top),s=.52+.68*p
 let switchAt=clamp((u-.29)/.23)
 let a=r.swap?r.free+(r.a-r.free)*switchAt:r.a
 function opponent(i,name){
 let xx=X(i,p)
 if(!old){
 dot(xx,y,30*s,'#fb144e',8*s)
 if(r.swap&&i===a&&u<.41){
 let d=Math.sign(r.a-r.free)
 at(xx,y+22,1,()=>{g.scale(d,1);poly(gold,-21,-4,4,-4,4,-10,22,0,4,10,4,4,-21,4)})
 }
 }
 player(name,xx,y,s,t,phase().cor)
 if(!old&&u<.89&&(!r.swap||u<.26||u>.51))tag(N[name],xx,y-93*s-19,Math.min(72,49+p*35),ink,white,18)
 }
 if(!old&&r.gift&&(!r.swap||u>.52)&&u<1){
 let yy=y-18+4*sin(k*5)
 item(X(r.free,p),yy,s,r.gift)
 if(p>.15)tag(r.gift==='boost'?T.biscoito:T.carne,X(r.free,p),yy-32*s-11,90,ink,gold,17)
 }
 opponent(a,r.who);if(r.b>=0)opponent(r.b,r.other)
 }
 if(q<.848)showRow(row,q/.92,false)
 if(speed>0)for(let j=0;j<10;j++)rect(x-40+j*9,bottom-17+sin(j+t*17)*12,3,57,gold)
 player('ruann',x,bottom,1.22,t,red,'run')
 ball(x+25+sin(t*8)*4,bottom-8-abs(sin(t*8))*14,14,t*8)
 if(q>=.848)showRow(row,q/.92,false)
 if(oldRow&&oldTime<.46)showRow(oldRow,1/.92+oldTime/1.6,true)
 if(flash>0){rect(0,0,360,H,'#ff16362d');rect(0,70,5,H,red);rect(355,70,5,H,red)}
 if(newsTime>0)tag(news,180,Math.max(77,top-103),Math.min(302,news.length*11+31),news===T.dano?red:gold,news===T.dano?white:ink,26)
 else if(age<.95)tag(T.ataque+' '+(goals+1),180,Math.max(77,top-103),104,red,white,24)
 rect(0,69,360,6,ink);rect(0,69,360*(wave+q)/phase().ondas,6,lime)
 for(let i=1;i<phase().ondas;i++)rect(360*i/phase().ondas,69,2,6,ink)
 for(let i of lanes){
 let xx=laneX(i),selected=i===lane
 rect(xx-59,H-93,118,50,ink)
 rect(xx-57,H-91,114,45,selected?gold:'#1b2e4c')
 rect(xx-57,H-91,114,3,selected?'#fff79d':'#58648a')
 at(xx,H-68,1,()=>{poly(selected?ink:white,-12,4,0,-8,12,4,8,8,0,0,-8,8)},(i-1)*PI/2)
 }
 footer(row.swap?T.troca:age<5||stage>0?T.dica:T.arrastar)
}
function net(y){
 rect(0,68,360,y,grad(68,y-68,ink,'#15305d','#a63050'))
 stadium(y-10,reduce?0:t,Math.max(1,(y-72)/190));field(y-10,H,1)
 rect(19,y-112,322,119,ink);rect(24,y-107,312,112,'#243052')
 for(let i=0;i<26;i++)rect(24+i*12,y-107,1,110,'#7a94ae')
 for(let i=0;i<9;i++)rect(23,y-107+i*12,313,1,'#7a94ae')
 rect(18,y-112,324,7,white);rect(18,y-112,7,121,white);rect(335,y-112,7,121,white)
 for(let i=0;i<6;i++)for(let x of [18,335])rect(x,y-101+20*i,7,10,red)
}
function shooting(){
 let y=H*.48,k=state==='aim'?goalie():keeper,xx=76+104*k
 let n=stage===2?'davi':phase().rivais[2]
 net(y)
 let locked=state!=='aim',u=state==='shot'?clamp(age/.51):locked?1:0
 if(state==='aim')for(let l of lanes){
 let ok=assist||abs(k-l)>.48
 rect(28+l*104,y-101,96,100,ok?'#99ff3c42':'#ff2d482f')
 rect(28+l*104,y-3,96,5,ok?lime:red)
 if(ok)at(76+104*l,y-54,1,()=>{dot(0,0,17,ink);dot(0,0,14,lime);dot(0,0,10,ink);dot(0,0,5,lime)})
 }
 player(n,xx+(locked?(success?180-xx:76+104*target-xx)*u:0),y+10-13*sin(u*PI),1.19,t,phase().cor)
 tag(N[n],xx,y-141,75,ink,gold,21)
 let foot=H-106
 player('ruann',166,foot,1.53,0,red,'kick',sin(PI*u))
 if(state==='shot'&&u<.85){
 for(let i=1;i<6;i++){let z=Math.max(0,u-i*.035);dot(201+(76+104*target-201)*z,foot-9+(y-60-foot+9)*z-33*sin(z*PI),14-i*2,'#fff9a570')}
 }
 let bx=201+(76+104*target-201)*u,by=foot-9+(y-60-foot+9)*u
 if(state==='save'){bx+=55*age*(target>1?-1:1);by+=age*age*145}
 ball(bx,by-33*sin(u*PI),19-7*u,t*5)
 if(state==='aim'){
 big(stage===2&&goals===2?T.final:T.chutar,180,91,3.7,gold,286)
 for(let i of lanes){
 let ok=assist||abs(i-k)>.48
 rect(i*120+2,H-93,116,48,ink);rect(i*120+5,H-90,110,41,ok?lime:'#681c37')
 letters(ok?T.livre:'X',60+120*i,H-77,2,ok?ink:white)
 }
 footer(assist?T.ajudagol:T.mira)
 }else if(state==='save'){big(T.defesa,180,107,5,gold);footer(T.tente)}
 else if(state==='goal'){
 confetti(reduce?0:age,105)
 big(T.goool,180,H*.55,7.8,gold)
 tag(T.golfrases[stage*3+goals-1],180,H*.55+75,268,ink,white,30)
 }
}
function wall(){
 let y=H*.61,slow=state==='replay',u=slow?age/2.5:age
 let wind=state==='smash'?age:slow?u*.46:0
 let power=clamp(wind/.18)*clamp(1-(wind-.24)/.3),cracked=slow?3:strikes
 let hit=wind>=.18,broken=cracked===3&&hit
 net(y-49)
 if(state==='wall'){
 g.drawImage(stone,183,y-113,163,113)
 let w=clamp((age-1.22)/1.25)
 player('davi',232+204*w,y-16,1.5,t,phase().cor)
 if(w<.32&&H>=580)tag(N.davi,232+160*w,y-177,75,ink,gold)
 tag(T.fala,180,83,311,red,white,28)
 if(age>1.12)big(T.fala2,180,y+28,3.65,gold)
 }else{
 let shake=reduce?0:Math.max(flash,0)*28*sin(t*96)
 at(183+shake,y-113,1,()=>{
 if(!broken){
 g.drawImage(stone,0,0,163,113)
 for(let j=0;j<cracked-Number(!hit&&wind>0);j++){
 let x=5,a=55
 for(let i=0;i<8;i++){let b=a+(j-1)*8+sin(i*5+j)*9;line(x,a,x+16,b,ink,4);line(x,a-2,x+14,b-2,white,1);a=b;x+=16}
 }
 }else{
 let d=(wind-.18)*(slow?3.9:1.4)
 for(let i=0;i<20;i++){
 let xx=(i%5)*32+d*(15+i*11),yy=(i/5|0)*28-(90+i%4*90)*d+580*d*d
 at(xx,yy,1,()=>g.drawImage(stone,i%5*30,(i/5|0)*16,30,16,31,0,30,26),i*d)
 }
 }
 })
 }
 player('ruann',97,y,1.52,0,red,'hit',power)
 if(hit&&wind<.43){
 for(let i=0;i<13;i++){let a=i*2.4,b=(wind-.18)*194;line(182+cos(a)*b,y-65+sin(a)*b,182+cos(a)*(b+32),y-65+sin(a)*(b+32),i%2?white:gold,4)}
 big(T.soco,180,Math.max(126,y-232),6,gold)
 }
 if(state==='wall')big(T.muro,180,Math.max(127,y-250),3.9,gold)
 if(state==='punch'||state==='smash'){
 if(!hit)big(T.soco,180,Math.max(104,y-262),5.6,gold)
 letters(strikes+'/3',180,y+17,2.4,white)
 let p=H-121
 rect(23,p,314,45,ink);rect(29,p+6,302,33,C.vinho)
 rect(30+300*(.5-zone()),p+6,600*zone(),33,lime)
 if(assist)rect(29,p+6,302,33,lime)
 rect(26+300*meter(),p-4,9,52,ink);rect(28+300*meter(),p-5,5,50,white)
 footer(newsTime>0?news:assist?T.ajudasoco:T.toque)
 }
 if(slow){tag(T.replay,79,81,102,red);tag(T.lento,231,81,157,ink)}
}
function menu(){
 let center=H*.44
 stadium(center+32,reduce?0:t,1.3);field(center+32,H,1.3)
 rect(0,0,360,H,grad(0,H,ink,'#07092183','#090e22eb',ink))
 let top=H*.16
 if(paused){
 big(T.pausa,180,top,7,gold)
 player('ruann',180,center+45,1.5,0,red)
 tag(phase().nome+'  '+goals+'/3',180,center+67,204,red)
 button('resume',T.seguir,H*.7)
 exitButton();return
 }
 if(state==='break'){
 tag(phase().nome,180,top-30,166)
 big(T.placar+' 3/3',180,top+11,5,gold)
 for(let i of lanes)player(F[stage+1].rivais[i],laneX(i),center+37,1.28,t,F[stage+1].cor)
 tag(F[stage+1].nome,180,center+57,190)
 label(F[stage+1].frase,180,center+103,17)
 button('next',T.pronto,H*.77)
 }else if(state==='lost'){
 big(T.fome,180,top,4.9,gold)
 player('ruann',180,center,1.32,0,red)
 label(T.motivo,180,center+28,17);label(losses>=3?T.dica3:T.dica2,180,center+56,15,cyan)
 let y=Math.min(H*.65,H-177)
 button('retry',T.repetir,y)
 if(losses>=3)button('assist',T.ajuda,y+72,false)
 exitButton()
 }else if(state==='var'){
 rect(0,0,360,H,'#080b1b94')
 for(let i=0;i<H;i+=6)rect(0,i,360,1,'#8396bf22')
 tag(T.var,180,top,188,red)
 if(age>.55){player('caio',98,center+29,1.5,t,cyan);player('ruann',254,center+29,1.5,t,red)}
 if(age>1.12){big(T.veredito,180,center+74,3.6,gold,328);label(T.dupla,180,center+139,17)}
 }else{
 tag(T.copa,180,top-44,173)
 big(T.campeao,180,top,5.6,gold)
 player('ruann',151,center+43,Math.min(2.1,H/372),t,red);trophy(220,center-25,1.8)
 confetti(reduce?0:t,78)
 tag(dribbles+' '+T.estilo+'  '+score+' '+T.pontos,180,center+65,274,red,white,27)
 label(embedded?T.carta:T.cartaSolo,180,center+Math.min(124,110+Math.max(0,H-650)*.09),17)
 if(embedded){button('exit',T.sair,H*.765);button('start',T.mais,H*.765+64,false)}
 else button('start',T.mais,H*.78)
 }
}
function draw(){
 buttons.forEach(b=>b.active=false)
 rect(0,0,360,H,ink)
 if(state==='title')title()
 else if(paused||['lost','break','win','var'].includes(state))menu()
 else{
 if(state==='run')pitch()
 else if(['shot','goal','save','aim'].includes(state))shooting()
 else wall()
 hud()
 }
 tools()
 buttons.forEach(b=>{if(b.hidden===b.active)b.hidden=!b.active})
}
init()
