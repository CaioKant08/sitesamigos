'use strict'
const C=window.JOGO_CONFIG,T=C.textos,E=C.elenco,$=s=>document.querySelector(s),page=$('#page'),layer=$('#layer'),root=$('main')
const embed=window.parent!==window, reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
const heroes=Object.keys(E), starters=['ruann','aires','guigay']
for(const [k,v] of Object.entries(C.cores))root.style.setProperty('--'+k,v)
root.style.setProperty('--hand',C.letra);root.style.setProperty('--font',C.fonte)
$('.rings').innerHTML='<i></i>'.repeat(15)
function post(tipo){if(embed)parent.postMessage({origem:'jogo',tipo},'*')}
function save(k,v){try{localStorage.setItem('jogo-chris-'+k,v)}catch{}}
function read(k){try{return localStorage.getItem('jogo-chris-'+k)}catch{return null}}
let muted=read('mute')==='1',losses=Number(read('perdas'))||0,ac,mutedByPage=false
let s={},screen='cover',panel='',paused=false,drag=null,waiting=null,raf=0,beat=0,beatTime=0
const img=(n,cls='')=>'<img draggable="false" class="'+cls+'" src="assets/'+n+'.webp" alt="'+(E[n]?.[0]||'')+'">'
const btn=(action,label,cls='cta',more='')=>'<button class="'+cls+'" data-act="'+action+'" '+more+'>'+label+'</button>'
const back=()=>embed?btn('exit',T.voltar,'link'):''
const name=n=>E[n][0]
const show=(tag,html,flip=true)=>{
 screen=tag;panel='';layer.hidden=true;layer.innerHTML='';cancelDrag()
 root.dataset.mode=tag
 page.innerHTML='<section class="'+tag+(flip?' flip':'')+'">'+html+'</section>';tools()
}
function tools(){
 $('#tools').innerHTML=btn('sound',symbol(muted?'mute':'music'),'mini','aria-label="'+(muted?'Ligar som':'Silenciar')+'"')+
 (!['cover','win'].includes(screen)?btn('pause',symbol('pause'),'mini','aria-label="Pausar"'):'')
}
function head(label=''){
 return '<header><strong>★ '+(label||T.credito)+'</strong><span>'+(s.ch+1)+' / 5</span></header>'
}
function openPanel(kind,html){
 cancelDrag();panel=kind;layer.hidden=false
 layer.innerHTML='<div class="dialog '+kind+'" role="dialog" aria-modal="true">'+html+'</div>'
}
function closePanel(){panel='';layer.hidden=true;layer.innerHTML=''}
function toast(t){$('#live').textContent=t;let a=$('#live');a.getAnimations().forEach(x=>x.cancel());a.animate([{opacity:1},{opacity:1,offset:.75},{opacity:0}],{duration:1450})}
function audioStart(){
 try{if(!ac)ac=new (window.AudioContext||window.webkitAudioContext)();if(!paused&&!muted&&!document.hidden&&ac.state==='suspended')ac.resume().catch(()=>{})}catch{}
}
function tone(hz,d=.15,type='triangle',vol=.052,glide=1,delay=0){
 if(!ac||muted||paused||document.hidden||mutedByPage)return
 const osc=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+delay
 osc.type=type;osc.frequency.setValueAtTime(hz,t);osc.frequency.exponentialRampToValueAtTime(hz*glide,t+d)
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d)
 osc.connect(g).connect(ac.destination);osc.start(t);osc.stop(t+d+.02)
}
function chime(){[392,494,587,784].forEach((f,i)=>tone(f,.26,'triangle',.075,1,i*.084))}
function soundFx(k){
 const i=Object.keys(icons).indexOf(k)
 tone(230+i*23,.28,i%3?'triangle':'sawtooth',.036,i%2?2:.44)
 tone(155+i*7,.17,'square',.024,.35,.31);tone(84,.19,'triangle',.075,.28,.32)
}
function pause(){
 if(paused||['cover','win'].includes(screen))return
 paused=true;cancelDrag();root.classList.add('paused');ac?.suspend().catch(()=>{})
 let p=document.createElement('div');p.id='pause';p.innerHTML='<div class="dialog"><div class="stamp">PAUSA</div><h2>'+T.pausa+'</h2>'+btn('resume',T.continuar)+back()+'</div>';root.append(p)
 cancelAnimationFrame(raf)
}
function resume(){
 if(!paused||document.hidden||mutedByPage)return
 paused=false;$('#pause')?.remove();root.classList.remove('paused');audioStart();startClock()
}
let last=0
function startClock(){cancelAnimationFrame(raf);last=performance.now();raf=requestAnimationFrame(frame)}
function frame(t){
 if(paused||document.hidden||mutedByPage)return
 const dt=Math.max(0,Math.min(t-last,65));last=t
 if(waiting){waiting.left-=dt;if(waiting.left<=0){let f=waiting.then;waiting=null;f()}}
 if(ac&&!muted&&screen!=='cover'&&screen!=='win'){
  beatTime-=dt
  if(beatTime<=0){
   const rainy=s.ch===3
   let scale=rainy?[294,349,440,523,392,349,294,0,262,330,392,440,392,330,262,0]:[330,494,588,740,0,659,494,392,294,440,587,659,0,494,440,392,262,392,523,659,784,659,523,392,294,440,587,494,440,392,370,294]
   let f=scale[beat%scale.length];if(f)tone(f,.25,'sine',.026)
   if(f&&beat%4===0)tone(f/2,.44,'triangle',.028)
   beat++;beatTime=rainy?395:s.ch===4?182:239
  }
 }
 raf=requestAnimationFrame(frame)
}
function wait(ms,then){waiting={left:reduced?Math.min(ms,340):ms,then}}
function cover(){
 s={ch:0};show('cover',img('capa','coverart')+'<i class="glint"></i><div class="open">'+btn('begin',T.capa+' &nbsp; ↗')+back()+'</div>',false)
}
function newGame(){
 s={ch:0,index:0,team:[],book:[],hp:{},help:false,completed:false,rank:[],rain:0}
 story('begin')
}
function story(id){
 let [title,body,art,next,word]={
 begin:[T.inicio,T.intro,0,'choose','Ver os desenhos'],
 lab:[T.hidr,T.hidr2,1,'battle',T.folha],
 tad:[T.tada,T.tada2,'torn','ranking',T.folha],
 ranking:[T.rank,T.rank2,2,'sort','Abrir o ranking'],
 rain:[T.chuva,T.chuva2,'chuva','climb','Subir juntos'],
 top:[T.respect,T.respect2,'chuva','garage','Guardar o desenho'],
 garage:[T.final,T.final2,3,'battle','Encarar o time do Kio'],
 last:[T.falta,T.falta2,0,'sign','Entregar o lápis']
 }[id]
 let visual=art==='torn'?'<div class="tear"><strong>'+T.rasgo+'</strong></div>':img(art,'land')+(id==='top'?duo():img(id==='garage'||id==='last'?'caio':'chris','speaker'))
 show('story',head()+'<div class="scene '+id+'">'+visual+'</div><div class="storytext"><em>'+C.folhas[s.ch]+'</em><h2>'+title+'</h2><p>'+body+'</p></div><div class="next">'+btn(next,word+' &nbsp; →')+'</div>')
}
function choose(){
 s.pick=starters[0]
 show('pick',head()+'<div class="picktop"><h2>'+T.escolha+'</h2><p>'+T.escolha2+'</p></div><div class="lineup">'+starters.map(n=>btn('pick:'+n,img(n)+'<b>'+name(n)+'</b>','candidate')).join('')+'</div><div class="preview"></div><div class="next">'+btn('start','Começar o duelo →')+'</div>')
 pick(s.pick)
}
function skills(n){
 return E[n].slice(3).map(m=>'<div class="row">'+icon(m[1])+'<div><b>'+m[0]+'</b><small>'+desc(m)+'</small></div></div>').join('')
}
function pick(n){
 s.pick=n;document.querySelectorAll('.candidate').forEach(el=>el.classList.toggle('selected',el.dataset.act==='pick:'+n))
 $('.preview').innerHTML=skills(n)
}
const MAX=84
function start(){
 const n=s.pick,others=starters.filter(a=>a!==n)
 s.team=[n];s.book=[n];s.hp[n]=MAX;s.active=n
 s.order=[others[0],'xandao','heitor','vitor','moreschi',others[1],'mussum','caio']
 battle()
}
function desc(m){
 const effects={reflect:'devolve até 24',boost:'+8 no próximo',wash:'limpa efeitos',pierce:'ignora defesa',burn:'+7 depois',drain:'rouba até 12'}
 return [m[2]&&m[2]+' dano',m[3]&&m[5]!=='reflect'&&'bloqueia '+m[3],m[4]&&'cura '+m[4],effects[m[5]]].filter(Boolean).join(' · ')
}
function hpBar(id,h,max){
 return '<div class="hp"><span><i id="'+id+'" style="width:'+100*h/max+'%"></i></span><b>'+h+'</b></div>'
}
function fighter(n,enemy=false){
 return '<div class="actor '+(enemy?'right':'left')+'"><div class="stats"><b>'+name(n)+'</b>'+hpBar(enemy?'foehp':'myhp',enemy?s.foeHP:s.hp[n],enemy?s.maxHP:MAX)+'</div>'+img(n)+'<i></i></div>'
}
function stamp(k){return '<div class="stamp">'+k+'</div>'}
function art(){return [0,1,2,0,3][s.ch]}
function battle(retry=false){
 if(retry)s.team.forEach(n=>s.hp[n]=MAX)
 if(!s.hp[s.active])s.active=s.team.find(n=>s.hp[n])
 s.enemy=s.order[s.index];s.maxHP=[52,73,71,76,79,80,90,113][s.index]
 s.foeHP=s.maxHP;s.turn=0;s.sung=false;s.guard=false;s.plus=0;s.burn=0;s.enemyBoost=0;s.poison=0
 s.bonus=s.ch===2&&s.rank[0]===s.active?6:0
 drawFight(true)
}
function forecast(){
 const moves=E[s.enemy].slice(3)
 let m=moves[[0,1,0,0,1,1][(s.turn+(s.index===1?0:s.index%2))%6]]
 let boost=s.enemyBoost+(s.turn%3===2?8:0)
 if(!s.index)return {m:moves[0],d:11,block:0,heal:0,effect:null}
 return {m,d:m[2]+boost,block:Math.min(m[3],14),heal:Math.min(m[4],9),effect:m[5]}
}
function moveButton(m,i){
 return btn('move:'+i,icon(m[1],true)+'<b>'+m[0]+'</b><small>'+desc(m)+'</small>','move')
}
function drawFight(flip=false){
 const n=s.active,k=s.enemy,foe=forecast(),join=s.foeHP<=0
 let hint=[foe.d+' de dano',foe.block&&'bloqueia '+foe.block,foe.heal&&'cura '+foe.heal,foe.effect==='reflect'&&'rebate',foe.effect==='burn'&&'+7 depois',foe.effect==='boost'&&'+8 depois'].filter(Boolean).join(' · ')
 let mod=s.plus+s.bonus+(s.help?12:0)
 let info=join?T.circulo:s.index===0&&s.turn===0?T.guia:[mod&&'Ataque +'+mod,s.burn&&'Pimenta +7',s.poison&&'Queima −7',s.guard==='on'&&'Protegido'].filter(Boolean).join(' • ')||T.traco
 const draw=join?btn('join',icon('ring',true)+'<b>'+T.guardar+'</b>','move join'):E[n].slice(3).map(moveButton).join('')
 const deck=btn('team','<span class="heads">'+s.team.map(a=>'<i class="'+(a===n?'sel':'')+'">'+img(a)+'</i>').join('')+'</span><b>Time ↔</b>','swap')
 show('battle',head('DUELO '+(s.index+1)+' / 8')+'<h1>'+C.folhas[s.ch]+'</h1><div class="stage">'+img(art(),'land')+fighter(n)+fighter(k,true)+'<i class="versus">vs.</i></div><div class="intent" aria-live="polite"><b>'+(join?name(k)+' baixou a guarda!':foe.m[0]+' • '+hint)+'</b><small>'+info+'</small></div><div class="moves">'+draw+'</div><footer>'+deck+btn('song',icon('note')+'<span>Cantoria<br><small>'+(s.sung?'Usada':'+20 vida')+'</small></span>','support',s.sung||join?'disabled':'')+(s.ch===4?btn('respect',icon('heart')+'<span>Respect<br><small>'+(s.guard?'Usado':'Protege')+'</small></span>','support',s.guard||join?'disabled':''):img('chris','corner'))+'</footer>',flip)
}
function updateBars(){
 for(let [id,v,max] of [['myhp',s.hp[s.active],MAX],['foehp',s.foeHP,s.maxHP]]){
  const el=$('#'+id);el.style.width=100*v/max+'%';el.parentNode.nextElementSibling.textContent=v
 }
}
function playMove(i,traced){
 const n=s.active,me=E[n][3+i],foe=forecast()
 if(!me||s.foeHP<=0)return
 const a=me[5],b=foe.effect
 const power=me[2]+s.plus+s.bonus+(traced?5:0)+(s.help?12:0)
 const blocked=a==='pierce'?0:Math.min(foe.block,power)
 const guard=s.guard==='on'?999:me[3]
 const ret=a==='reflect'?Math.min(24,foe.d):0
 const harm=power-blocked+ret+s.burn
 const loss=s.guard==='on'?0:Math.max(0,foe.d-guard)+(b==='reflect'?blocked:0)+(a==='wash'?0:s.poison)
 s.bonus=0;s.burn=a==='burn'?7:0;s.poison=b==='burn'?7:0
 s.plus=a==='boost'?8:0;s.enemyBoost=b==='boost'&&a!=='wash'?8:0
 if(b==='wash'){s.burn=0;s.plus=0}
 if(s.guard==='on')s.guard=true
 let gain=Math.min(MAX-s.hp[n],me[4]+(a==='drain'?Math.min(12,harm):0))
 s.hp[n]+=gain;s.foeHP=Math.max(0,s.foeHP-harm)
 effect(me[1],false,harm,gain,me[0]+(traced?' ★ +5':''),blocked);soundFx(me[1])
 wait(390,()=>{updateBars();wait(430,()=>{
  if(!s.foeHP){chime();drawFight();return}
  $('.effect')?.remove();document.querySelectorAll('.actor').forEach(el=>el.classList.remove('hit','cast'))
  const regen=Math.min(foe.heal+(b==='drain'?Math.min(12,loss):0),s.maxHP-s.foeHP)
  s.foeHP+=regen;s.hp[n]=Math.max(s.help?1:0,s.hp[n]-loss)
  effect(foe.m[1],true,loss,regen,foe.m[0],!loss);soundFx(foe.m[1])
  wait(390,()=>{updateBars();wait(440,()=>{
   s.turn++
   if(!s.hp[n]){
    const next=s.team.find(m=>s.hp[m])
    if(!next){lost();return}
    s.active=next;toast(name(next)+' entrou em campo!')
   }
   drawFight()
  })})
 })})
}
function support(heart){
 if(heart){if(s.guard||s.ch!==4)return;s.guard='on'}
 else{
  if(s.sung)return
  if(s.hp[s.active]===MAX){toast(T.somCheio);return}
  s.sung=Math.min(20,MAX-s.hp[s.active]);s.hp[s.active]=Math.min(MAX,s.hp[s.active]+20)
 }
 chime();effect(heart?'heart':'note',false,0,heart?0:s.sung,heart?'Respect!':'Fly Me to the Moon',false);wait(790,()=>drawFight())
}
function lost(){
 losses++;save('perdas',losses)
 openPanel('loss',stamp('SEM VIDA')+'<h2>'+T.perdeu+'</h2><p>'+T.erro+'</p>'+btn('retry',T.repetir)+(losses>=3?'<p>'+T.dicaAjuda+'</p>'+btn('help',T.ajuda):''))
}
function recruit(){
 const n=s.enemy
 s.book.push(n);s.hp[n]=MAX
 if(s.team.length<3)s.team.push(n)
 s.book.forEach(k=>s.hp[k]=Math.min(MAX,s.hp[k]+18))
 chime();profile(n,'recruit')
}
function profile(n,kind){
 let newer=kind==='recruit',album=kind==='album',ok=s.team.includes(n)
 let nav=album?btn('album',T.fichas):newer?btn('next',T.folha+' →'):btn('team','← Ver time','link')
 let select=album||n==='caio'||!s.hp[n]?'':btn('use:'+n,(ok?'Escalar ':'Pôr no time • ')+name(n),'cta blue')
 show('profile',head(newer?'NOVO DESENHO':'FICHA DO CADERNO')+'<div class="cardart">'+img(art(),'land')+img(n,'portrait')+stamp('Nº '+String(s.book.indexOf(n)+1).padStart(3,'0'))+'</div><div class="facts"><h2>'+name(n)+'</h2><em>'+E[n][1]+'</em><p>'+E[n][2]+'</p>'+skills(n)+'</div><div class="bottom">'+select+nav+'</div>')
 s.profileKind=kind;s.view=n
}
function team(album=false){
 show('team',head(album?'10 DESENHOS':'TIME • '+s.team.length+' / 3')+'<h2>'+(album?'A turma':'Quem entra?')+'</h2><p>'+(album?'Escolha um desenho para ver seus golpes.':T.desc)+'</p><div class="grid">'+s.book.map(n=>btn('info:'+n,img(n)+'<b>'+name(n)+'</b><small>'+(album?E[n][1]:s.hp[n]+' PV')+'</small>','tile '+(!album&&s.team.includes(n)?'in':'')+(!album&&n===s.active?' selected':''))).join('')+'</div><div class="next">'+btn(album?'end':'return',album?'Última página':'Voltar ao duelo')+'</div>')
 s.album=album
}
function use(n){
 if(!s.team.includes(n)){
  if(s.team.length===3){
   s.incoming=n;openPanel('replace','<h2>Quem dá lugar a '+name(n)+'?</h2><p>Você pode chamar de volta durante o duelo.</p>'+s.team.map(a=>btn('replace:'+a,name(a)+' • '+s.hp[a]+' PV')).join('')+btn('close','Cancelar','link'));return
  }
  s.team.push(n)
 }
 s.active=n
 if(s.ch===2&&!s.turn)s.bonus=s.rank[0]===n?6:0
 if(s.profileKind==='recruit')nextPage()
 else drawFight()
}
function nextPage(){
 s.index++
 switch(s.index){
  case 1:s.ch=1;story('lab');break
  case 3:story('tad');break
  case 4:sortRound(1);break
  case 5:s.ch=3;story('rain');break
  case 8:story('last');break
  default:battle()
 }
}
function sortRound(round){
 s.round=round;s.sorted=[]
 let seq=round?[56,91,78]:[72,48,96]
 s.speed=Object.fromEntries(s.team.map((n,i)=>[n,seq[i]]))
 show('rank',head('RODADA '+(round+1)+' / 2')+'<h2>'+C.folhas[2]+'</h2><div class="blackout"><s>xxxxxxxxxxxx</s> <em>'+T.criterio+'</em></div>'+img(2,'podium')+'<p>'+T.ordem+'</p><div class="lineup">'+s.team.map(n=>btn('speed:'+n,'<strong>'+s.speed[n]+'</strong>'+img(n)+'<b>'+name(n)+'</b>','candidate')).join('')+'</div><div class="next hand">1º &nbsp; ____ &nbsp; 2º &nbsp; ____ &nbsp; 3º &nbsp; ____</div>')
}
function order(n){
 if(s.sorted.includes(n))return
 let best=Math.max(...s.team.filter(a=>!s.sorted.includes(a)).map(a=>s.speed[a]))
 if(s.speed[n]!==best){toast(T.errou);tone(146);return}
 s.sorted.push(n);let el=$('[data-act="speed:'+n+'"]');el.classList.add('selected');el.querySelector('strong').textContent=s.sorted.length+'º'
 $('.rank .next').textContent=s.sorted.map((k,i)=>(i+1)+'º '+name(k)).join('   •   ')
 if(s.sorted.length===3){
  s.rank=s.sorted.slice();s.active=s.rank[0];if(!s.hp[s.active])s.hp[s.active]=18;s.team=s.rank.slice();chime()
  wait(950,()=>battle())
 }
}
function duo(){return '<div class="duo">'+img('chris')+cadeira+'</div>'}
const roads=['M19 111Q72 114 112 73T215 70Q251 72 309 24','M19 118L75 85 142 102 213 52 261 61 309 16','M19 120Q61 41 105 80T203 67T309 19','M19 113L82 113Q129 111 136 72T198 45H260L309 15','M19 110Q64 43 123 93Q152 118 195 60T309 23','M19 117L80 86 128 98 167 49 221 67 270 22 309 22']
function climb(){
 const k=s.rain,path=roads[k];s.mark=0
 show('hill',head('TRECHO '+(k+1)+' / '+roads.length)+'<h1>'+C.folhas[3]+'</h1><div class="hillside">'+img('chuva','land')+duo()+'<i class="drops"></i></div><p>'+T.trilha+'</p><svg id="road" viewBox="0 0 328 142"><path class="route" d="'+path+'"/><path class="done" d="'+path+'"/><circle r="10" cx="19" cy="115"/><path class="goal" transform="translate(292 5)scale(.35)" d="'+icons.star+'"/></svg><div class="next">'+btn('easyRoad',T.alternativa,'link')+'</div>',!k)
 const line=$('.route'),L=line.getTotalLength();s.length=L
 let pt=line.getPointAtLength(L)
 $('.goal').setAttribute('transform','translate('+(pt.x-17)+' '+(pt.y-17)+')scale(.35)')
 $('.done').style.strokeDasharray=L+' '+L
 markRoad(0)
}
function markRoad(v){
 s.mark=v;let p=$('.route').getPointAtLength(v*s.length)
 $('.done').style.strokeDashoffset=(1-v)*s.length
 let dot=$('#road circle');dot.setAttribute('cx',p.x);dot.setAttribute('cy',p.y)
 $('.hillside').style.setProperty('--walk',(s.rain+v)/roads.length)
 if(v>=.98&&!waiting){
  drag=null;chime();s.rain++;wait(680,()=>{if(s.rain===roads.length)story('top');else climb()})
 }
}
function sign(){
 show('sign',head('Nº 010')+'<h2>'+T.ultimo+'</h2><div class="sketch">'+img('chris')+'</div><p>'+T.pedido+'</p>'+btn('finish',icon('pencil',true)+'<b>'+T.assinar+'</b>','move'))
}
function win(){
 if(!s.completed){s.book.push('chris');s.completed=true;post('venceu');chime()}
 show('win',head('Nº 010 • CHRIS')+'<div class="family">'+s.book.map(a=>img(a)).join('')+'</div><div class="ending">'+stamp(T.vitoria)+'<h2>'+T.presente+'</h2><p>'+T.carta+'</p><em>— '+T.assinatura+'</em></div><div class="bottom">'+(embed?btn('exit',T.voltar):'')+btn('album',T.fichas,embed?'link':'cta')+btn('begin',T.novo,'link')+'</div>')
}
function action(key,trace=false){
 let [cmd,val]=key.split(':')
 if(cmd==='sound'){
  muted=!muted;save('mute',muted?'1':'0');tools()
  if(muted)ac?.suspend().catch(()=>{});else{audioStart();tone(700)}
  return
 }
 if(cmd==='exit'&&embed){pause();mutedByPage=true;ac?.suspend().catch(()=>{});post('sair');return}
 if(cmd==='resume'){resume();return}
 if(paused||mutedByPage)return
 if(cmd==='pause'){pause();return}
 if(waiting)return
 audioStart();tone(540,.06,'sine',.05,1.23)
 switch(cmd){
  case 'begin':newGame();break
  case 'choose':choose();break
  case 'pick':pick(val);break
  case 'start':start();break
  case 'battle':battle();break
  case 'move':playMove(+val,trace);break
  case 'respect':case 'song':support(cmd==='respect');break
  case 'join':recruit();break
  case 'next':nextPage();break
  case 'team':team();break
  case 'info':profile(val,s.album?'album':'team');break
  case 'use':use(val);break
  case 'replace':s.team[s.team.indexOf(val)]=s.incoming;closePanel();use(s.incoming);break
  case 'close':closePanel();break
  case 'return':drawFight();break
  case 'ranking':s.ch=2;story('ranking');break
  case 'sort':sortRound(0);break
  case 'speed':order(val);break
  case 'climb':climb();break
  case 'easyRoad':markRoad(1);break
  case 'garage':s.ch=4;s.book.forEach(n=>s.hp[n]=MAX);story('garage');break
  case 'retry':case 'help':if(cmd==='help')s.help=true;battle(true);break
  case 'sign':sign();break
  case 'finish':$('.sign').classList.add('signed');chime();wait(1250,win);break
  case 'album':team(true);break
  case 'end':win();break
 }
}
function cancelDrag(){
 if(drag?.trace)drag.trace.setAttribute('d','')
 drag=null
}
function record(e){
 if(!drag||e.pointerId!==drag.id||waiting)return
 let d=drag,p=new DOMPoint(e.clientX,e.clientY).matrixTransform(d.svg.getScreenCTM().inverse())
 if(d.road){
  let v=s.mark
  for(let i=s.mark;i<=Math.min(1.005,s.mark+.16);i+=.01){
   let pt=d.path.getPointAtLength(i*s.length)
   if(Math.hypot(p.x-pt.x,p.y-pt.y)<23)v=i
  }
  if(v>s.mark)markRoad(v)
  return
 }
 d.distance=Math.max(d.distance,Math.hypot(e.clientX-d.x,e.clientY-d.y))
 d.pts.forEach((pt,i)=>{if(Math.hypot(pt.x-p.x,pt.y-p.y)<19)d.hits.add(i)})
 d.d+=(d.d?' L':'M')+p.x+' '+p.y;d.trace.setAttribute('d',d.d)
}
root.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||drag||e.button!==0||waiting||paused||panel)return
 const el=e.target.closest('.move,#road')
 if(!el)return
 audioStart()
 const road=el.id==='road',svg=road?el:el.querySelector('svg'),path=svg.querySelector(road?'.route':'.guide')
 el.setPointerCapture(e.pointerId)
 drag={id:e.pointerId,road,el,svg,path,x:e.clientX,y:e.clientY,hits:new Set(),distance:0,d:'',trace:svg.querySelector('.trace'),pts:Array.from({length:40},(_,i)=>path.getPointAtLength(i*path.getTotalLength()/40))}
 record(e)
})
root.addEventListener('pointermove',record)
root.addEventListener('pointerup',e=>{
 if(!drag||drag.id!==e.pointerId)return
 record(e);if(!drag)return
 const {el,road,hits,distance}=drag;cancelDrag()
 if(road){if(s.help)markRoad(1);return}
 if(distance<14||hits.size>=23)action(el.dataset.act,hits.size>=23)
 else toast(T.pista)
})
for(let t of ['lostpointercapture','pointercancel'])root.addEventListener(t,e=>{if(drag?.id===e.pointerId)cancelDrag()})
root.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b||!b.isConnected||b.disabled||b.classList.contains('move')&&e.detail!==0)return
 if(paused&&!b.closest('#pause')||panel&&!paused&&!b.closest('#layer'))return
 action(b.dataset.act)
})
root.addEventListener('contextmenu',e=>e.preventDefault())
window.addEventListener('resize',cancelDrag)
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){pause();ac?.suspend().catch(()=>{});cancelAnimationFrame(raf)}
 else if(!paused&&!mutedByPage){audioStart();startClock()}
})
addEventListener('message',e=>{
 if(!embed||e.source!==parent||e.data?.origem!=='site')return
 if(e.data.tipo==='pausar'){pause();mutedByPage=true;ac?.suspend().catch(()=>{});cancelAnimationFrame(raf)}
 if(e.data.tipo==='retomar'){mutedByPage=false;if(!paused)startClock()}
})
cover();startClock();post('pronto')





