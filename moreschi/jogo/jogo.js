(()=>{
'use strict'
const C=window.JOGO_CONFIG,T=C.ui,embedded=window.parent!==window
const $=s=>document.querySelector(s),app=$('#app'),screen=$('#screen'),modal=$('#modal')
for(const [k,v] of Object.entries({...C.cores,...C.fontes})) app.style.setProperty('--'+k,v)
document.title=C.titulo
const src=n=>'assets/'+n+'.webp'
const cache=['sala','ciranda','capa','moreschi','caio',...Array.from({length:6},(_,i)=>['cam'+i,'prato'+i]).flat()].map(n=>{const im=new Image();im.src=src(n);return im})
function send(tipo,extra={}){if(embedded)window.parent.postMessage({origem:'jogo',tipo,...extra},'*')}
function read(key){try{return Number(localStorage.getItem('jogo-moreschi-'+key))||0}catch{return 0}}
function save(key,v){try{localStorage.setItem('jogo-moreschi-'+key,String(v))}catch{}}
let stage='cover',paused=false,muted=!!read('mute'),losses=read('perdas'),assist=false,sent=false
let ch=0,q=0,lives=3,errors=0,cam=0,selected=[],order=[],part=-1,doc=-1,dials=[],mistake='',lost=false
const file=()=>C.casos[ch],task=()=>file().rodadas[q],pad=n=>String(n).padStart(2,'0')
let ac,bus,beat,step=0
function tone(freq,len,gain,type='sine',end=0,delay=0){
 if(!ac||muted||paused)return
 let t=ac.currentTime+delay,o=ac.createOscillator(),a=ac.createGain()
 o.type=type;o.frequency.setValueAtTime(freq,t)
 if(end)o.frequency.exponentialRampToValueAtTime(end,t+len)
 a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(gain,t+.007);a.gain.exponentialRampToValueAtTime(.0001,t+len)
 o.connect(a).connect(bus);o.start(t);o.stop(t+len+.02)
}
function sound(){
 clearInterval(beat)
 if(paused||muted||document.hidden){if(ac){bus.gain.value=0;ac.suspend().catch(()=>{})}return}
 if(!ac){try{ac=new (window.AudioContext||window.webkitAudioContext)();bus=ac.createGain();bus.connect(ac.destination)}catch{return}}
 bus.gain.value=.68;ac.resume().catch(()=>{})
 if(stage==='win'||stage==='cover'||lost)return
 beat=setInterval(()=>{
  const n=step++%32,b=[146.83,110,130.81,98][n>>3]
  if([0,3,6].includes(n%8))tone(156,.19,.19,'sine',46)
  if(n%4===2)tone(1060,.048,.024,'triangle',180)
  if(n%8===0||n%8===5)tone(b/2,.33,.095,'triangle')
  if(n%4===0)tone(b*[2,3,4,3][n%16>>2],.5,.047,'triangle')
 },125)
}
function hammer(){tone(320,.18,.5,'triangle',48);tone(620,.09,.16,'square',160);tone(196,.3,.13,'triangle',80,.1)}
const paths={
 sound:'M3 9h4l5-4v14l-5-4H3z M16 8q4 4 0 8 M19 5q7 7 0 14',
 mute:'M3 9h4l5-4v14l-5-4H3z M16 9l6 6m0-6-6 6',
 pause:'M8 5v14M16 5v14',left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',
 next:'M3 12h18m-7-7 7 7-7 7',plus:'M4 12h16M12 4v16',minus:'M4 12h16',
 scale:'M12 2v18M7 22h10M4 6h16M5 6l-4 9q4 5 8 0L5 6M19 6l-4 9q4 5 8 0L19 6M1 15h8m6 0h8',
 check:'M4 12l5 5L20 6',close:'M5 5l14 14M19 5 5 19',
 gavel:'M6 5l9 9m-6-12 9 9m-8-8-5 5m11 1-5 5m1-6 10 10-3 3-10-10M2 21h10M4 18h6'
}
const icon=n=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(n==='pause'?4:1.8)+'" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[n]+'"/></svg>'
const btn=(id,label,cls='gold',attr='')=>'<button data-a="'+id+'" class="'+cls+'" '+attr+'>'+label+'</button>'
const ctl=(id,pic,name,cls='circle')=>btn(id,icon(pic),cls,'aria-label="'+name+'"')
const exit=()=>embedded?btn('exit',T.sair,'link'):''
const mute=()=>ctl('sound',muted?'mute':'sound',muted?T.ouvir:T.calar)
const img=(name,cls='')=>'<img draggable="false" alt="" class="'+cls+'" src="'+src(name)+'">'
const ornament='<div class="orn">◆</div>'
function head(){
 return '<header><div class="case"><small>'+T.processo+' '+pad(ch+1)+' / 04</small><strong>'+file().nome+'</strong></div>'+mute()+ctl('pause','pause',T.pausar)+'</header>'
}
function scene(school=false,focus=0){
 return '<div class="scene">'+img(school?'ciranda':'sala','back')+'<div class="actors f'+focus+'">'+img('caio','caio')+img('moreschi','dra')+'</div><div class="rail"></div></div>'
}
const quote=(who,line)=>'<div class="quote"><small>'+C.nomes[who]+'</small><p>“'+line+'”</p></div>'
function story(){
 const f=file(),first=stage==='intro',end=stage==='verdict',last=stage==='memory'
 let text=first?quote(f.voz,f.intro)+quote(0,f.defesa):last?quote(0,T.pergunta)+quote(1,T.resposta):quote(2,f.fim)
 let label=first?f.botao:last?T.encerrar:ch===3?T.lembranca:T.proximo
 return head()+scene(last||ch===3,first?1:0)+'<article class="story"><div class="seal">'+icon('scale')+'</div><small>'+(last?T.lembranca:end?T.fim:C.tribunal)+'</small><h1>'+(last?T.data:f.nome)+'</h1>'+ornament+text+(first?'<div class="how">'+f.instrucao+'</div>':'')+btn('go',label+icon('next'))+'</article>'
}
function progress(){
 return '<div class="progress"><span>'+T.prova+' '+(q+1)+'/5</span><div class="steps">'+[0,1,2,3,4].map(i=>'<b class="'+(i<q?'done':i===q?'now':'')+'"></b>').join('')+'</div>'+(assist?T.guiado:'<div class="lives" aria-label="'+lives+' '+T.vidas+'">'+[0,1,2].map(i=>'<i class="'+(lives>i?'on':'')+'">◆</i>').join('')+'</div>')+'</div>'
}
function monitor(){
 const r=task(),[loc,p]=r[2].split(' ')[cam].split('').map(Number)
 const hour=pad(r[1]+Math.floor(cam/6))+':'+pad(cam%6*10)
 return img('cam'+loc,'back')+'<div class="record"><b>●</b> '+T.cam+' 0'+(loc+1)+'<strong>'+hour+'</strong></div><div class="people">'+([0,2].includes(p)?img('caio'):'')+([1,2].includes(p)?img('moreschi'):'')+'</div><div class="loc">'+T.locais[loc]+' &nbsp;·&nbsp; '+T.pessoas[p]+'</div>'
}
function camera(){
 return '<div class="monitor">'+monitor()+'</div><div class="range">'+ctl('back','left',T.antes)+'<input type="range" min="0" max="8" step="1" value="'+cam+'" aria-label="'+T.hora+'">'+ctl('forward','right',T.depois)+'</div><p class="hint">'+file().instrucao+'</p>'+btn('submit',T.gravar+icon('gavel'))
}
function food(){
 let r=task(),count=r[1].length
 return '<div class="table">'+order.map(i=>btn('dish'+i,img('prato'+i)+(selected.includes(i)?'<b>'+icon('check')+'</b>':''),'dish '+(selected.includes(i)?'chosen':'')+(assist&&r[1].includes(i)?' guide':''),'aria-label="'+T.pratos[i]+'" aria-pressed="'+selected.includes(i)+'"')).join('')+'</div><p class="hint" aria-live="polite">'+(selected.length?selected.map(i=>T.pratos[i]).join(' • '):T.escolha)+'</p>'+btn('submit',T.confirmar+'  ('+selected.length+'/'+count+')'+icon('gavel'),'gold',selected.length===count?'':'disabled')
}
function cross(){
 const r=task()
 const options=(k,key,pick)=>r[k].map((str,i)=>btn(key+i,'<b>'+(k===1?String.fromCharCode(65+i):i+1)+'</b><span>'+str+'</span>','option '+(i===pick?'chosen':'')+(assist&&i===r[k+2]?' guide':''),'aria-pressed="'+(i===pick)+'"')).join('')
 return '<div class="cross"><p>'+T.fala+'</p>'+options(1,'line',part)+'<p>'+T.doc+'</p>'+options(2,'proof',doc)+'</div>'+btn('submit',T.protestar+icon('gavel'),'gold',part<0||doc<0?'disabled':'')
}
const displayNum=(i,num)=>q===4?(i===2?'2':'0')+num:q===0&&i===2?pad(num):num
function time(){
 const goal=task()[1]
 return '<div class="device"><small>'+T.meta+'</small><div class="goal">'+(q===0?goal[0]+''+goal[1]+':'+pad(goal[2]):goal.map((n,i)=>displayNum(i,n)).join(q===4?' / ':' · '))+'</div><div class="wheels">'+dials.map((n,i)=>'<div><small>'+T.tempo[i]+'</small>'+ctl('up'+i,'plus',T.avancar+' '+T.tempo[i],'turn')+'<div class="wheel '+(goal[i]===n?'match':'')+'">'+displayNum(i,n)+'</div>'+ctl('down'+i,'minus',T.recuar+' '+T.tempo[i],'turn')+'</div>').join('')+'</div></div><p class="hint">'+T.dica+'</p>'+(assist&&dials.some((v,i)=>goal[i]!==v)?btn('auto',T.ajustar):btn('submit',T.fixar+icon('gavel')))
}
function desk(){
 return head()+scene(ch===3,ch===2?1:0)+'<div class="desk c'+ch+'">'+progress()+'<h2>'+task()[0]+'</h2><div id="play">'+[camera,food,cross,time][ch]()+'</div></div>'
}
function win(){
 return '<div class="credits">'+mute()+'<div class="medal">'+icon('scale')+'</div><small>'+T.dest+'</small><h1>'+T.fim+'</h1>'+ornament+'<p>'+T.mensagem+'</p><p>'+T.obrigado+'</p><em>— '+T.assinatura+'</em><div class="score">'+T.resultado+' · '+Math.max(200,2000-errors*25)+' '+T.pontos+'</div>'+(embedded?'<small>'+T.liberou+'</small>'+exit():'')+btn('new',T.novo,'link')+'</div>'
}
function draw(){
 screen.className=stage
 screen.innerHTML=stage==='cover'?img('capa','poster')+'<footer>'+mute()+btn('begin',T.jogar+icon('next'))+(losses>=3?btn('guided',T.ajuda,'link'):'' )+exit()+'</footer>':stage==='win'?win():stage==='play'?desk():story()
 overlay()
}
function overlay(){
 const good=stage==='ok',show=paused||lost||!!mistake||good
 screen.inert=show
 modal.hidden=!show
 if(!show){modal.innerHTML='';return}
 let title,txt,buttons,pic
 if(paused){title=T.pausa;txt=file().nome;buttons=btn('resume',T.voltar)+exit();pic='pause'}
 else if(lost){title=T.perdeu;txt=T.explica+(losses>=3?' '+T.modo:'');buttons=(losses>=3?btn('help',T.ajuda):'')+btn('retry',T.repetir,losses>=3?'plain':'gold')+exit();pic='gavel'}
 else if(good){title=T.acerto;txt=task().at(-1);buttons=btn('next',(q===4?T.ver:T.seguir)+icon('next'));pic='check'}
 else{title=T.erro;txt=mistake;buttons=btn('again',T.tentar);pic='close'}
 const line=good&&!paused?quote(file().replicas[q],txt):'<p>'+txt+'</p>'
 modal.innerHTML='<div role="dialog" aria-modal="true" class="panel '+(good?'good':'')+'"><div class="seal">'+icon(pic)+'</div><small>'+T.processo+' '+pad(ch+1)+' · '+T.prova+' '+(q+1)+'/5</small><h1>'+title+'</h1>'+ornament+line+buttons+'</div>'
}
function startRound(){
 stage='play';mistake='';lost=false;selected=[];part=doc=-1
 cam=ch===0&&assist?task()[3]:0
 if(ch===1){order=[0,1,2,3,4,5];for(let i=5;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}}
 if(ch===3)dials=task()[2].slice()
 draw()
}
function submit(){
 const r=task()
 let fail=-1
 if(ch===0&&cam!==r[3])fail=0
 if(ch===1&&(selected.length!==r[1].length||selected.some(v=>!r[1].includes(v))))fail=1
 if(ch===2)fail=part!==r[3]?2:doc!==r[4]?3:-1
 if(ch===3&&dials.some((v,i)=>v!==r[1][i]))fail=4
 if(fail<0){stage='ok';hammer();tone(587,.46,.12,'sine',0,.18);tone(880,.6,.08,'sine',0,.27)}
 else{
  errors++;mistake=T.falhas[fail]
  if(!assist&&--lives===0){lost=true;save('perdas',++losses);sound()}
  if(fail===2)part=doc=-1
  if(fail===3)doc=-1
  tone(190,.4,.19,'triangle',72)
 }
 overlay()
}
function finish(){
 if(sent)return
 sent=true;stage='win';sound();draw();hammer()
 ;[293.66,369.99,440,587.33].forEach((n,i)=>tone(n,.95,.12,'triangle',0,.24+i*.14))
 send('venceu',{pontos:Math.max(200,2000-errors*25)})
}
function pause(){
 if(paused||stage==='cover'||stage==='win'){if(ac){bus.gain.value=0;ac.suspend().catch(()=>{})}return}
 paused=true;app.classList.add('paused');sound();overlay()
}
function seek(v){
 cam=Math.max(0,Math.min(8,v));$('.monitor').innerHTML=monitor();$('input').value=cam
 tone(270+cam*20,.05,.045,'triangle')
}
function act(a){
 if(a==='exit'){pause();send('sair');return}
 if(a==='resume'){paused=false;app.classList.remove('paused');overlay();sound();return}
 if(paused)return
 if(a==='sound'){muted=!muted;save('mute',+muted);sound();tone(440,.16,.12);$('[data-a=sound]').outerHTML=mute();return}
 if(a==='pause'){pause();return}
 if(a==='begin'||a==='new'||a==='guided'){ch=q=errors=0;assist=a==='guided';sent=lost=false;lives=3;mistake='';stage='intro';sound();hammer();draw();return}
 if(a==='go'){
  if(stage==='intro')return startRound()
  if(stage==='memory')return finish()
  if(ch===3)stage='memory'
  else{ch++;q=0;lives=3;stage='intro'}
  draw();return
 }
 if(a==='next'){if(q===4){stage='verdict';draw()}else{q++;startRound()}return}
 if(a==='again'){mistake='';draw();return}
 if(a==='help'||a==='retry'){assist=assist||a==='help';q=0;lives=3;startRound();sound();return}
 if(stage!=='play')return
 if(a==='submit')return submit()
 if(a==='forward'||a==='back')return seek(cam+(a==='forward'?1:-1))
 const i=Number(a.slice(-1))
 if(a.startsWith('dish')){
   if(selected.includes(i))selected=selected.filter(n=>n!==i)
   else{if(selected.length===task()[1].length)selected.shift();selected.push(i)}
 }else if(a.startsWith('line'))part=i
 else if(a.startsWith('proof'))doc=i
 else if(a==='auto')dials=task()[1].slice()
 else if(a.startsWith('up')||a.startsWith('down')){
   for(let j=i;j<=Math.min(2,i+1);j++)dials[j]=(dials[j]+(a.startsWith('up')?1:9))%10
 }
 tone(310+50*(i||0),.09,.095,'triangle',215)
 $('#play').innerHTML=[camera,food,cross,time][ch]()
}
app.addEventListener('click',e=>{
 let b=e.target.closest('button')
 if(!b||b.disabled||!app.contains(b)||(!modal.hidden&&!modal.contains(b)))return
 act(b.dataset.a)
})
app.addEventListener('input',e=>{if(!paused&&stage==='play'&&ch===0&&modal.hidden)seek(+e.target.value)})
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
addEventListener('pagehide',pause)
addEventListener('message',e=>{
 if(!embedded||e.source!==parent||e.data?.origem!=='site')return
 if(e.data.tipo==='pausar'||e.data.tipo==='retomar')pause()
})
draw()
Promise.allSettled(cache.map(im=>im.decode())).then(()=>send('pronto'))
})()

