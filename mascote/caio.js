(()=>{
if(document.getElementById('caio'))return
const asset=file=>new URL(file,document.currentScript.src).href
const style=document.createElement('link')
style.rel='stylesheet'
style.href=asset('caio.css')
style.onload=()=>{pet.style.visibility='';place(homeX(),Infinity)}
document.head.append(style)
const pet=document.createElement('aside')
pet.id='caio'
pet.setAttribute('aria-label','Caio, guia do anuário')
pet.innerHTML=`
<svg class="wing" viewBox="0 0 220 114" aria-hidden="true">
<g stroke="#16162b" stroke-width="4" stroke-linejoin="round">
<path d="M110 12L81 107H139Z" fill="none"/>
<path fill="#204ff4" d="M110 3L4 66L78 51L110 67L142 51L216 66Z"/>
<path fill="#ff5638" d="M4 66L110 3L216 66L142 51L110 67L78 51Z"/>
<path fill="#ffedb0" d="M78 51L110 3L142 51L110 67Z"/>
</g></svg>
<span class="shade"></span>
<svg class="chute" viewBox="0 0 180 160" aria-hidden="true">
<g fill="none" stroke="#191821" stroke-width="2"><path d="M4 66L66 155M48 66L68 155M132 66L112 155M176 66L114 155"/></g>
<path fill="#ff462f" stroke="#171716" stroke-width="4" d="M4 70V50H10V36H20V24H35V15H52V8H70V4H110V8H128V15H145V24H160V36H170V50H176V70Q154 51 132 70Q90 50 48 70Q26 51 4 70Z"/>
<path fill="#fff8df" stroke="#171716" stroke-width="3" d="M48 70Q48 20 79 5H101Q132 20 132 70Q90 50 48 70Z"/>
<path fill="#204ff4" d="M78 60V32L85 5H95L102 32V60Z"/></svg>
<button class="actor" aria-label="Conversar com Caio. Arraste e solte que ele volta pro canto." title="Clique ou me arraste!">
<span class="body"><img src="${asset('caio.png')}" draggable="false" alt="">
<svg viewBox="0 0 887 1774" aria-hidden="true">
<defs><g id="caio-eyes"><rect x="365" y="167" width="53" height="30" fill="#f9a25f"/><rect x="463" y="167" width="52" height="30" fill="#f9a25f"/></g></defs>
<g class="blink"><use href="#caio-eyes"/><path stroke="#311b19" stroke-width="10" d="M365 185h53m45 0h52"/></g>
<g class="laugh"><use href="#caio-eyes"/><path stroke="#30191a" stroke-width="10" fill="none" d="M366 191l25-17 25 17m48 0 25-17 25 17"/></g>
<g class="mouth"><path fill="#4a171e" d="M397 252h89l-20 21h-49Z"/><path stroke="#f37473" stroke-width="9" d="M422 267h40"/></g>
<g class="oh"><use href="#caio-eyes"/><g fill="white"><circle cx="391" cy="183" r="20"/><circle cx="489" cy="183" r="20"/></g><circle cx="391" cy="183" r="10"/><circle cx="489" cy="183" r="10"/><path fill="#f59b5b" d="M381 244H500L476 278H404Z"/><ellipse cx="441" cy="263" rx="19" ry="21" fill="#401620"/></g>
</svg></span></button>
<button class="mini" aria-label="Recolher Caio" title="Recolher">−</button>
<div class="talk" hidden><span class="name">CAIO</span><button class="close" aria-label="Fechar fala">×</button><p aria-live="polite"></p><a class="next"></a></div>`
document.body.append(pet)
const q=s=>pet.querySelector(s), actor=q('.actor'), talk=q('.talk'), next=q('.next')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const sections=[...document.querySelectorAll('main section')]
const hints={
 capa:['Sou o Caio! Me arrasta ou dá cinco cliques.','Abrir anuário','anos'],
 anos:['Use as setas. Toque na foto pra ampliar.','Ver amizade','amizade'],
 amizade:['Olha há quanto tempo a gente se conhece!','Ver cápsula','maquina'],
 jogo:['Pegue os brainrots. Desvie das canetas!','Ver carta','carta'],
 carta:['Aperte o play pra ver a carta.','Voltar','capa']
}
function hint(){
 const custom=sections.find(s=>s.id===page)?.dataset.caio || document.body.dataset.caio
 if(custom)return [custom]
 const screen=document.querySelector('#maquina .screen')
 if(page!=='maquina'||!screen)return hints[page]||['Me arrasta ou dá cinco cliques!']
 if(screen.querySelector('video'))return ['Cápsula aberta! Aperte o play.']
 if(screen.querySelector('.digits')){
  const date=document.querySelector('#destino')?.textContent.replace(/^Abrir em /i,'')
  return [date?'A cápsula abre em '+date+'. Volte nesse dia!':'A cápsula abre quando o contador zerar.','Jogar','jogo']
 }
 return ['Vídeo em breve.','Jogar','jogo']
}
const seen=new Set()
let x=0,y=Infinity,page='',compact=true,drag=null,frame,hideTimer,faceTimer,voiceTimer,guideTimer,lastTap=-Infinity,taps=0
const clamp=(v,max)=>Math.max(10,Math.min(v,max))
const right=document.body.dataset.caioCanto==='direita'
const homeX=()=>right?innerWidth:0
const atHome=()=>Math.abs(x-clamp(homeX(),innerWidth-pet.offsetWidth-14))<3&&y>=floor()-1
const floor=()=>innerHeight-pet.offsetHeight-16-(parseFloat(getComputedStyle(pet).scrollMarginBottom)||0)
function place(a,b){
 x=clamp(a,innerWidth-pet.offsetWidth-14);y=clamp(b,floor())
 pet.style.transform='translate('+x+'px,'+y+'px)'
 if(talk.hidden)return
 const w=talk.offsetWidth,h=talk.offsetHeight,c=x+pet.offsetWidth/2
 const left=clamp(c-w/2,innerWidth-w-14)
 talk.style.left=left-x+'px'
 talk.style.setProperty('--tail',Math.max(18,Math.min(w-32,c-left-7))+'px')
 const below=y<h+25
 talk.classList.toggle('below',below)
 talk.style.top=(below?pet.offsetHeight+10:-h-12)+'px'
}
function quiet(){
 talk.hidden=true
 clearTimeout(hideTimer);clearTimeout(guideTimer)
 pet.classList.remove('speaking')
}
function say([msg,label,id]){
 quiet()
 if(drag||pet.hidden||pet.dataset.motion)return
 q('p').textContent=msg
 next.hidden=!id||!document.getElementById(id);next.textContent=label?label+' →':'';next.href='#'+id
 talk.hidden=false;place(x,y)
 pet.classList.add('speaking')
 clearTimeout(voiceTimer)
 voiceTimer=setTimeout(()=>pet.classList.remove('speaking'),1680)
 hideTimer=setTimeout(()=>{if(!talk.contains(document.activeElement))quiet()},5800)
}
function react(face){
 clearTimeout(faceTimer)
 pet.dataset.face=face
 faceTimer=setTimeout(()=>delete pet.dataset.face,1300)
}
function hop(){
 if(!reduced.matches)actor.animate([{translate:'0 0'},{translate:'0 -16px'},{translate:'0 0'}],{duration:350})
}
function stop(){
 cancelAnimationFrame(frame);delete pet.dataset.motion
}
function land(){
 stop()
 if(!atHome())return walk()
 react('laugh');hop();say(['Voltei pro meu canto.'])
}
function walk(){
 quiet();stop()
 if(reduced.matches){place(homeX(),Infinity);return}
 let prev=performance.now()
 pet.dataset.motion='walk'
 function move(now){
  const dt=Math.min(.04,(now-prev)/1000);prev=now
  const hx=clamp(homeX(),innerWidth-pet.offsetWidth-14),d=hx-x
  if(Math.abs(d)<3){place(hx,Infinity);return land()}
  place(x+Math.sign(d)*Math.min(Math.abs(d),240*dt),Infinity)
  frame=requestAnimationFrame(move)
 }
 frame=requestAnimationFrame(move)
}
function toss(vx,vy,wing=false){
 quiet();stop()
 if(reduced.matches){place(homeX(),Infinity);return}
 let prev=performance.now()
 pet.dataset.motion=wing?'wing':'fly'
 react('oh')
 function move(now){
  const dt=Math.min(.04,(now-prev)/1000);prev=now
  vy+=1700*dt
  if(!wing&&vy>0&&floor()-y>75)pet.dataset.motion='glide'
  if(pet.dataset.motion==='glide')vy=Math.min(165,vy)
  if(wing)vy=Math.min(135,vy)
  if(y+vy*dt<10)vy=1
  // Descendo: o paraquedas/asa-delta puxa o Caio de volta pro canto.
  if(vy>0&&pet.dataset.motion!=='fly'){
   const hx=clamp(homeX(),innerWidth-pet.offsetWidth-14)
   const want=Math.max(-260,Math.min(260,(hx-x)*1.6))
   vx+=(want-vx)*Math.min(1,(wing?2.2:3)*dt)
  }else vx*=Math.exp(-1.2*dt)
  const a=x+vx*dt
  place(a,y+vy*dt)
  if(x!==a)vx*=-.45
  if(y>=floor()-1&&vy>0)land()
  else frame=requestAnimationFrame(move)
 }
 frame=requestAnimationFrame(move)
}
function goHome(){
 if(floor()-y>75)toss(0,0)
 else walk()
}

function minimize(value){
 quiet();stop()
 compact=value
 pet.classList.toggle('compact',compact)
 actor.setAttribute('aria-label',compact?'Mostrar Caio':'Conversar com Caio. Arraste e solte que ele volta pro canto.')
 place(homeX(),Infinity)
 actor.focus({preventScroll:true})
}
function tap(){
 if(compact){hop();react('laugh');say(hint());return}
 const now=performance.now()
 taps=now-lastTap<1050?(taps+1)%5:0;lastTap=now
 hop()
 if(!taps)return say(hint())
 if(taps===4&&!reduced.matches)return toss(0,-1050)
 if(!reduced.matches&&taps===3)actor.animate([{rotate:'0deg'},{rotate:'360deg'}],{duration:490,easing:'ease-out'})
 react(taps%2?'laugh':'oh')
 say([['','Opa!','Ei, faz cócegas!','Mais um e eu decolo…','Ativei o modo avião!'][taps]])
}
actor.onpointerdown=e=>{
 if(drag||e.button!==0)return
 stop();recover();actor.setPointerCapture(e.pointerId)
 drag={turns:[],pivot:e.clientX,dir:0,id:e.pointerId,a:e.clientX,b:e.clientY,x,y,t:e.timeStamp,vx:0,vy:0}
}
actor.onpointermove=e=>{
 const d=drag
 if(!d||d.id!==e.pointerId)return
 const dx=e.clientX-d.a,dy=e.clientY-d.b
 if(!d.moved&&Math.hypot(dx,dy)<5)return
 d.moved=true;quiet()
 const dt=Math.max(8,e.timeStamp-d.t)/1000
 d.vx=(e.clientX-(d.lastX??d.a))/dt
 d.vy=(e.clientY-(d.lastY??d.b))/dt
 d.t=e.timeStamp;d.lastX=e.clientX;d.lastY=e.clientY
 // Count real reversals, ignoring small pointer jitter.
 const delta=e.clientX-d.pivot
 if(Math.abs(delta)>23){
  if(d.dir&&Math.sign(delta)!==d.dir)d.turns.push(e.timeStamp)
  d.dir=Math.sign(delta);d.pivot=e.clientX
 }else if(delta*d.dir>0)d.pivot=e.clientX
 d.turns=d.turns.filter(t=>e.timeStamp-t<1250)
 if(!compact&&d.turns.length>=3){d.sick=true;pet.classList.add('sick')}
 pet.dataset.motion='drag'
 pet.style.setProperty('--lean',Math.max(-14,Math.min(14,d.vx/60))+'deg')
 place(d.x+dx,d.y+dy)
}
let recovery
function recover(){clearTimeout(recovery);pet.classList.remove('sick')}
function release(e){
 if(drag?.id!==e.pointerId)return
 const d=drag;drag=null;stop()
 if(e.type!=='pointerup'){recover();return}
 if(d.sick){
  say(['Tô enjoado…'])
  recovery=setTimeout(()=>{
   recover()
   if(Math.random()<.5)toss(0,-700)
   else toss((Math.random()<.5?-1:1)*520,-650,true)
  },1600)
  return
 }
 if(!compact&&!reduced.matches&&e.timeStamp-d.t<130&&Math.abs(d.vx)>650&&Math.abs(d.vx)>Math.abs(d.vy)){
  toss(Math.sign(d.vx)*Math.min(920,Math.abs(d.vx)), -650,true)
  return
 }
 if(!d.moved)return tap()
 if(!compact&&!reduced.matches&&e.timeStamp-d.t<130&&d.vy<-310)
  toss(Math.max(-900,Math.min(900,d.vx)),Math.max(-1450,d.vy*1.35))
 else{react('laugh');goHome()}
}
actor.onpointerup=actor.onpointercancel=actor.onlostpointercapture=release
actor.onclick=e=>{if(e.detail===0)tap()}
q('.mini').onclick=()=>minimize(true)
q('.close').onclick=next.onclick=quiet
document.addEventListener('keydown',e=>{if(e.key==='Escape')quiet()})
function guide(){
 if(pet.hidden)return
 const mid=innerHeight*.5
 const current=sections.find(s=>s.getBoundingClientRect().bottom>mid)?.id||sections.at(-1)?.id||'default'
 if(current===page)return
 page=current;quiet();lastTap=-Infinity
 seen.add(page)
 guideTimer=setTimeout(()=>say(hint()),550)
}
function visibility(){
 const busy=document.body.hasAttribute('data-caio-pausa')||document.documentElement.classList.contains('jogo-aberto')||document.querySelector('#jogo #overlay')?.hidden||[...document.querySelectorAll('video')].some(v=>!v.paused)
 if(busy===pet.hidden)return
 if(busy){quiet();stop();drag=null}
 pet.hidden=busy
 if(!busy){place(homeX(),Infinity);guide()}
}
new MutationObserver(visibility).observe(document.body,{attributes:true,attributeFilter:['data-caio-pausa']})
new MutationObserver(visibility).observe(document.documentElement,{attributes:true,attributeFilter:['class']})
const overlay=document.querySelector('#jogo #overlay')
if(overlay)new MutationObserver(visibility).observe(overlay,{attributes:true,attributeFilter:['hidden']})
for(const event of ['play','pause','ended'])document.addEventListener(event,visibility,true)
const machine=document.querySelector('#maquina .screen')
if(machine)new MutationObserver(()=>{if(page==='maquina')say(hint())}).observe(machine,{childList:true})
addEventListener('scroll',guide,{passive:true})
addEventListener('resize',()=>{if(!pet.hidden&&!pet.dataset.motion&&!drag)place(homeX(),Infinity)})
pet.classList.add('compact')
actor.setAttribute('aria-label','Caio. Toque pra ele dizer o que fazer aqui.')
pet.style.visibility='hidden';visibility();guide()
})()
