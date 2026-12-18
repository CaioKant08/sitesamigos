'use strict'
const embedded=parent!==window,key='jogo-ruann10-derrotas',buttons=new Map()
let state='title',paused=false,saved=false,muted=false,t=0,age=0,travel=0,last=0,pointer=null
let stage=0,goals=0,hp=4,score=0,dribbles=0,assist=false,losses=0,checkpoint=0,savedDribbles=0
let lane=1,pos=1,wave=0,clock=0,crossed=false,row,oldRow,oldTime,speed=0,flash=0,news='',newsTime=0
let target=0,keeper=0,success=false,strikes=0,misses=0,random,anim,ctx,beat=0,noteIndex=0,gain
try{losses=Number(localStorage.getItem(key))||0}catch{}
const phase=()=>F[stage],lanes=[0,1,2],laneX=l=>60+120*l
const send=(tipo,data={})=>{if(embedded)parent.postMessage({origem:'jogo',tipo,...data},'*')}
function audio(){
 if(muted||paused||!window.AudioContext)return
 try{
 if(!ctx){ctx=new AudioContext();gain=ctx.createGain();gain.gain.value=.18;gain.connect(ctx.destination)}
 if(ctx.state==='suspended')ctx.resume().catch(()=>{})
 }catch{}
}
function quiet(){if(ctx){gain.gain.value=0;ctx.suspend().catch(()=>{})}}
function wake(){audio();if(ctx&&!muted){gain.disconnect();gain=ctx.createGain();gain.gain.value=.18;gain.connect(ctx.destination)}}
function tone(f,d=.1,vol=.35,end=f,kind='square',delay=0){
 if(!ctx||muted||paused)return
 let a=ctx.createOscillator(),b=ctx.createGain(),s=ctx.currentTime+delay
 a.type=kind;a.frequency.setValueAtTime(f,s);a.frequency.exponentialRampToValueAtTime(end,s+d)
 b.gain.setValueAtTime(.001,s);b.gain.linearRampToValueAtTime(vol,s+.008);b.gain.exponentialRampToValueAtTime(.001,s+d)
 a.connect(b);b.connect(gain);a.start(s);a.stop(s+d+.01)
}
function melody(...notes){notes.forEach((n,i)=>tone(n,.23,.38,n,'triangle',i*.096))}
let crowdSample
function cheer(){
 if(!ctx||muted||paused)return
 if(!crowdSample){
 crowdSample=ctx.createBuffer(1,Math.floor(ctx.sampleRate*1.6),ctx.sampleRate)
 let a=crowdSample.getChannelData(0),noise=rng(92),x=0
 for(let i=0;i<a.length;i++){x=.83*x+.17*(noise()*2-1);a[i]=x}
 }
 let roar=ctx.createBufferSource(),v=ctx.createGain(),s=ctx.currentTime
 roar.buffer=crowdSample;roar.connect(v);v.connect(gain)
 v.gain.setValueAtTime(.015,s);v.gain.linearRampToValueAtTime(.65,s+.22);v.gain.exponentialRampToValueAtTime(.001,s+1.58);roar.start()
 tone(1200,.3,.08,1430,'sine',.23);tone(1700,.33,.05,1540,'sine',.5)
}
function music(dt){
 if(muted||!ctx)return
 if((beat-=dt)>0)return
 beat=.175-stage*.015;let j=noteIndex++%128,n=j%32
 if(n%4===0)tone(174,.14,.55,42,'sine')
 if(n%4===2)tone(405,.074,.12,83,'triangle')
 if(n%2===0)tone([147,147,196,165,147,220,196,165][n/4|0],.22,.18,undefined,'triangle')
 if(j<96&&[0,3,6,8,11,14].includes(n%16)){
 let a=[587,740,880,784,659,587,494,659,440,587,494,392,440,494,587,659,740,880,740,587,659,494,440,587][j/4|0]
 tone(n%2?a*.75:a,.145,.062,undefined,j>=32&&j<64?'triangle':'square')
 }
}
function enter(next){state=next;age=0;pointer=null;newsTime=0;flash=0}
function announce(msg,sec=1.1){news=msg;newsTime=sec}
function begin(easy=false){
 stage=goals=score=dribbles=checkpoint=savedDribbles=0;assist=easy;hp=4;random=rng(1010);startRun()
}
function startRun(){
 enter('run');lane=pos=1;wave=clock=crossed=speed=0;oldRow=null;oldTime=0;strikes=misses=0;row=spawn()
 melody(440,660,880)
}
function spawn(){
 let a=wave===0?1:Math.floor(random()*3)
 if(wave>0&&stage===0&&wave%2===1)a=lane
 else if(wave>0&&a===row.a)a=(a+1)%3
 let duo=stage>0&&wave%3!==0
 let b=duo?(a+1+(random()>.5?1:0))%3:-1
 let open=lanes.filter(i=>i!==a&&i!==b),free=open[Math.floor(random()*open.length)]
 let swap=stage===2&&wave%3===1
 if(swap&&abs(a-free)===2){b=free;free=1}
 let group=phase().rivais,idx=(wave+goals)%3
 return {a,b,free,swap,who:group[idx],other:group[(idx+1)%3],gift:wave===2?'boost':wave===5?'meal':null}
}
function dodge(){
 crossed=true
 if((lane===row.a||lane===row.b)&&!assist&&speed<=0){
 hp--;flash=.38;announce(T.dano);tone(165,.3,.65,38,'sawtooth')
 if(hp<=0){losses++;try{localStorage.setItem(key,losses)}catch{};enter('lost');return}
 }else{
 score+=100;dribbles++
 if(lane===row.free&&row.gift){
 if(row.gift==='boost'){speed=3.4;announce(T.biscoito+' + '+T.turbo,1.6)}
 else{hp=4;announce(T.carne+' + '+T.energia,1.6)}
 melody(523,659,784,1047);score+=150
 }else if(speed>0||assist&&(lane===row.a||lane===row.b)){announce(T.sprint,.85);tone(580,.2,.2,985)}
 else tone(240,.08,.24,480)
 }
}
function choose(l){
 if(state==='run'){if(l!==lane)tone(210,.055,.2,360);lane=l}
 else if(state==='aim'){
 target=l;keeper=goalie();success=assist||abs(keeper-l)>.48
 enter('shot');tone(180,.2,.85,44,'triangle')
 }else if(state==='punch'){
 if(assist||abs(meter()-.5)<=zone()){
 enter('smash');strikes++;score+=200;tone(350,.14,.6,70,'triangle')
 }else{misses++;announce(T.errou,.7);tone(130,.12,.23,86)}
 }
}
function goalie(){return 1+.98*sin(age*(1.8+stage*.42)+goals*2.35)}
function meter(){return .5-.485*cos(age*(2.9+.42*strikes))}
function zone(){return Math.min(.39,.19-.025*strikes+.05*misses)}
function finish(){
 enter('win');cheer();melody(523,659,784,1047,784,1047)
 if(!saved){saved=true;send('venceu',{pontos:score})}
}
function step(dt){
 t+=dt;age+=dt;newsTime-=dt;flash-=dt
 if(['run','aim','punch','smash','shot'].includes(state))music(dt)
 switch(state){
 case 'run':{
 let v=dt*(speed>0?1.35:1)
 speed-=dt;travel+=v;clock+=v;oldTime+=v
 pos+=clamp(lane-pos,-dt*8.4,dt*8.4)
 let q=clock/phase().ritmo
 if(!crossed&&q>=.92)dodge()
 if(state==='lost')break
 if(q>=1){
 oldRow=row;oldTime=0;wave++;clock-=phase().ritmo;crossed=false
 if(wave>=phase().ondas){
 enter(stage===2&&goals===2?'wall':'aim');tone(1280,.19,.24,1460)
 }else row=spawn()
 }break}
 case 'shot':
 if(age>.53){
 if(success){goals++;score+=500;enter('goal');cheer();melody(392,523,659,784,1047)}
 else{enter('save');tone(270,.29,.42,72)}
 }break
 case 'save':if(age>1.06)enter('aim');break
 case 'goal':
 if(age>1.82){
 if(goals<3){hp=4;checkpoint=score;savedDribbles=dribbles;startRun()}
 else if(stage===2)enter('replay')
 else enter('break')
 }break
 case 'wall':if(age>2.75)enter('punch');break
 case 'smash':
 if(age>=.18&&age-dt<.18){tone(128,.41,.94,31,'sawtooth');tone(570,.12,.38,64);flash=.16}
 if(age>(strikes===3?1.45:.69))enter(strikes===3?'aim':'punch')
 break
 case 'replay':if(age>2.65){enter('var');tone(940,.18,.24)}break
 case 'var':if(age>3.55)finish()
 }
}
function pause(){
 if(paused||['title','lost','break','win'].includes(state))return
 paused=true;pointer=null;quiet();last=0;draw()
}
function action(id){
 if(id==='exit'){quiet();send('sair');return}
 if(id==='audio'){muted=!muted;if(muted)quiet();else{wake();melody(540,810)};draw();return}
 if(id==='pause'){pause();return}
 if(id==='resume'){paused=false;last=0;wake()}
 else{
 audio()
 if(id==='start'){if(ctx&&!muted&&gain.gain.value===0)wake();saved=false;begin()}
 if(id==='retry'||id==='assist'){assist=id==='assist';hp=4;score=checkpoint;dribbles=savedDribbles;startRun()}
 if(id==='next'){stage++;goals=0;hp=4;checkpoint=score;savedDribbles=dribbles;startRun()}
 if(id==='home')enter('title')
 }
 draw()
}
function resize(){
 H=clamp(round(360*main.clientHeight/main.clientWidth),536,950)
 ratio=Math.min(2,devicePixelRatio||1)*main.clientWidth/360
 canvas.width=round(360*ratio);canvas.height=round(H*ratio)
 g.setTransform(canvas.width/360,0,0,canvas.height/H,0,0);g.imageSmoothingEnabled=false
 pointer=null;if(hero)draw()
}
function locationOf(e){let b=canvas.getBoundingClientRect();return [(e.clientX-b.left)*360/b.width,(e.clientY-b.top)*H/b.height]}
function control(e,down){
 let [x,y]=locationOf(e)
 if(paused||y<60)return
 if(state==='run'||down&&['aim','punch'].includes(state))choose(clamp(Math.floor(x/120),0,2))
}
canvas.onpointerdown=e=>{
 if(!e.isPrimary||pointer!==null)return
 pointer=e.pointerId;canvas.setPointerCapture(pointer);audio();control(e,true)
}
canvas.onpointermove=e=>{if(pointer===e.pointerId)control(e,false)}
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(pointer===e.pointerId)pointer=null}
document.addEventListener('visibilitychange',()=>{last=0;if(document.hidden){pause();quiet()}else if(!paused&&ctx)wake()})
window.addEventListener('resize',resize)
window.addEventListener('message',e=>{
 if(!embedded||e.source!==parent||e.data?.origem!=='site')return
 if(e.data.tipo==='pausar'||e.data.tipo==='retomar'){pause();if(e.data.tipo==='pausar')quiet()}
})
function frame(ms){
 if(!paused&&!document.hidden){
 let elapsed=last?Math.min((ms-last)/1000,.12):0
 while(elapsed>0){let d=Math.min(elapsed,1/60);step(d);elapsed-=d}
 draw()
 }
 last=ms;anim=requestAnimationFrame(frame)
}
async function init(){
 await Promise.all(Object.keys(N).filter(n=>n!=='davi').map(n=>new Promise((resolve,reject)=>{
 const im=heads[n]=new Image();im.onload=resolve;im.onerror=reject;im.src='assets/'+n+'.webp'
 })))
 buildArt();resize();send('pronto');anim=requestAnimationFrame(frame)
}
