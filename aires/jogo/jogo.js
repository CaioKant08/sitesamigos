'use strict';
const C=window.JOGO_CONFIG, $=s=>document.querySelector(s), page=$('#page'), bar=$('#top'), overlay=$('#overlay'), toast=$('#toast')
const embedded=parent!==window, colors=C.cores, key='jogo-aires-derrotas', reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
for(const [k,v] of Object.entries({...colors,font:C.fonte,heavy:C.forte})) document.documentElement.style.setProperty('--'+k,v)
document.title=C.titulo
const assets={}, src=n=>'assets/'+n+'.webp'
const icons={
 sound:'M3 9H7L13 4V20L7 15H3Z M16 8Q20 12 16 16M19 5Q26 12 19 19',
 mute:'M3 9H7L13 4V20L7 15H3Z M16 9L22 15M22 9L16 15',
 pause:'M6 4H9V20H6Z M15 4H18V20H15Z',
 bus:'M4 18V5Q4 2 12 2T20 5V18Z M4 12H20 M8 15h.3M16 15h.3 M7 19V21 M17 19V21 M9 5H15',
 arrow:'M3 12H21M14 5L21 12L14 19',flag:'M5 21V3L19 7L5 12',
 back:'M4 10H15Q21 10 21 16T12 21M10 4L4 10L10 16'
}
function icon(k){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'}
// Hand-lettered masthead. Each glyph uses a 10 by 16 grid.
function logo(){
 const glyph={
 E:'M0 0H10V3H4V6H9V9H4V13H10V16H0Z',U:'M0 0H4V13H6V0H10V14L8 16H2L0 14Z',
 A:'M2 0H8L10 16H6.3L6 12H4L3.7 16H0ZM5 3L4.2 9H5.8Z',
 C:'M2 0H10V5H6V3H4V13H6V11H10V16H2L0 14V2Z',
 H:'M0 0H4V6H6V0H10V16H6V9H4V16H0Z', V:'M0 0H4L5 12L6 0H10L8 16H2Z',
 Q:'M2 0H8L10 2V13L11 17H7L6 16H2L0 14V2ZM4 3V13H6V3Z',
 R:'M0 0H8L10 2V8L8 9L10 16H6L4.5 10H4V16H0ZM4 3V7H6V3Z',
 I:'M0 0H4V16H0Z','!':'M0 0H5L4 11H1ZM1 12H5V16H1Z'
 }
 return '<svg viewBox="0 0 120 50" preserveAspectRatio="none" aria-hidden="true">'+['EU ACHAVA','QUE ERA AQUI!'].map((line,i)=>{
 let x=0,d=''
 for(let ch of line){if(ch!=' ')d+='<path transform="translate('+x+')" d="'+glyph[ch]+'"/>';x+=ch==' '?5.6:ch=='I'?5:ch=='!'?6.6:11.65}
 return '<g transform="translate('+(i?8:11)+','+(i?27:4)+') skewX(-7) scale('+(i?107:103)/x+','+(i?1.19:1.32)+')" fill-rule="evenodd" stroke-linejoin="round"><g stroke="'+colors.ink+'" stroke-width="2.3">'+d+'</g><g fill="'+(i?colors.gold:colors.paper)+'">'+d+'</g></g>'
 }).join('')+'</svg>'
}
const btn=(id,label,cls='')=>'<button data-id="'+id+'" class="'+cls+'">'+label+'</button>', big=(id,label)=>btn(id,label+icon('arrow'),'big')
const exit=embedded?btn('exit','Voltar ao site','plain exit'):''
function send(tipo){if(embedded)parent.postMessage({origem:'jogo',tipo},'*')}
function scene(n,cast='',tag=''){
 let people=cast==='dupla'?['caio','aires']:cast==='trio'?['caio','aires','senhora']:cast?[cast]:[]
 return '<div class="scene" style="background-image:url('+src(n)+')"><div class="cast '+(people.length===1? "portrait":cast)+'">'+people.map(k=>actor(k,people.length===1)).join('')+'</div>'+(tag?'<span class="label">'+tag+'</span>':'')+'</div>'
}
const actor=(k,solo=false)=>'<img draggable="false" alt="'+C.nomes[k]+'" class="actor '+k+(solo?' solo':'')+'" src="'+src(k)+'">'
let mode='home',ch=0,stage=0,lives=3,easy=false,losses=0,paused=false,hiddenBySite=false,locked=false
try{losses=Number(localStorage.getItem(key))||0}catch{}
let ctx,muted=false,beat=0,beatIn=0,noise
function drum(snare){
 if(!ctx)return
 if(!noise){
   noise=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.18),ctx.sampleRate)
   const data=noise.getChannelData(0)
   for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 }
 const s=ctx.createBufferSource(),g=ctx.createGain(),filter=ctx.createBiquadFilter(),t=ctx.currentTime
 filter.type='highpass';filter.frequency.value=snare?1100:7200
 s.buffer=noise;s.connect(filter).connect(g).connect(ctx.destination)
 g.gain.setValueAtTime(snare?.082:.04,t);g.gain.exponentialRampToValueAtTime(.0001,t+(snare?.16:.05))
 s.start();s.stop(t+.18)
}
function audioStart(){
 if(muted||paused)return
 try{ctx??=new (window.AudioContext||window.webkitAudioContext)();if(ctx.state==='suspended')ctx.resume().catch(()=>{})}catch{}
}
function tone(hz,duration=.12,level=.045,type='sine',end=hz){
 if(!ctx||muted||paused||hiddenBySite||document.hidden)return
 let t=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain()
 o.type=type;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+duration)
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(level,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+duration)
 o.connect(g).connect(ctx.destination);o.start();o.stop(t+duration+.01)
}
function music(dt){
 if(muted||mode==='home'||mode==='win')return
 beatIn-=dt;if(beatIn>0)return
 beatIn=15/[88,96,102,90][ch];let k=beat++%16,n=[110,87.31,130.81,98][(beat>>4)%4]
 if([0,6,10,13].includes(k)){tone(145,.24,.12,'sine',38);tone(n/2,.39,.08,'triangle')}
 if(k===4||k===12){drum(true);tone(260,.13,.052,'triangle',114)}
 if(!(k%2)||k===15)drum(false)
 if([0,3,7,11,14].includes(k)){
  let melody=[[4,6,4,8,6],[3,4,6,4,3],[6,8,12,10,8],[2,4,3,2,3]][ch]
  tone(n*melody[[0,3,7,11,14].indexOf(k)],.32,.024,'sine')
 }
}
function header(){
 let title=['home','win'].includes(mode)?'<div class="tag">'+icon('bus')+'Linha '+C.linha+'</div>':
 '<strong><em>0'+(ch+1)+'</em> / 04</strong><div class="progress">'+[0,1,2,3].map(i=>'<i class="'+(i<=ch?'on':'')+'"></i>').join('')+'</div>'
 bar.innerHTML=title+btn('sound',icon(muted?'mute':'sound'),'audio')+(!['home','win'].includes(mode)?btn('pause',icon('pause')):'')
 $('.audio').setAttribute('aria-label',muted?'Ligar som':'Silenciar')
 bar.lastChild.dataset.id==='pause'&&bar.lastChild.setAttribute('aria-label','Pausar')
}
function screen(m,html,cls=''){
 mode=m;locked=false;toast.textContent='';later=null;header()
 page.innerHTML='<section class="'+cls+'">'+html+'</section>'
}
function home(){
 screen('home','<div class="sky" style="background-image:url('+src(0)+')"></div><h1 aria-label="'+C.titulo+'">'+logo()+'</h1><div class="burst"></div><div class="cast">'+actor('caio')+actor('senhora')+actor('aires')+'</div><div class="label">'+C.dupla+'</div><div class="actions">'+big('start','Embarcar')+(exit||'<div class="row micro"><span class="barcode"></span> '+C.data+' <span class="barcode"></span></div>')+'</div>','cover')
}
function story(i){
 if(i<4){ch=i;stage=0;lives=3}
 let [bg,cast,loc,lines,call]=C.cenas[i]
 screen('story',scene(bg,cast)+'<div class="sheet"><span class="label">'+loc+'</span><h2>'+(i<4?C.capitulos[i]:i===4?'Big… Ben?!':'Fim da linha')+'</h2>'+lines.map(([who,s])=>'<p class="speech"><b class="'+(who.length>5?'long':'')+'">'+who+'</b><span>'+s+'</span></p>').join('')+'</div><div class="actions">'+big('story'+i,call)+'</div>','story')
}
function win(){
 if(mode==='win')return
 screen('win',scene(0,'dupla')+'<div class="sheet"><span class="label">Conquista desbloqueada</span><h2>'+C.apelido+'</h2><p class="prompt">'+C.fim+'</p><p>— '+C.assinatura+'</p></div><div class="actions">'+(embedded?'<p class="gold tag">Carta liberada!</p>':'')+big('start','Jogar de novo')+exit+'</div>','win')
 tone(440,.7);tone(660,.7);tone(880,.5);send('venceu')
}
let later=null,toastLeft=0,raf=0,prev=0
function note(msg,bad=false,time=1.3){
 toast.className=bad?'bad':'';toast.textContent=msg;toastLeft=time
 tone(bad?210:510,.18,.07,'triangle',bad?74:790)
}
function delay(sec,fn){locked=true;later={sec,fn}}
function tick(now){
 raf=0
 if(paused||hiddenBySite||document.hidden)return
 let dt=prev?Math.min(.06,(now-prev)/1000):0;prev=now
 if(toastLeft>0&&(toastLeft-=dt)<=0)toast.textContent=''
 if(later){later.sec-=dt;if(later.sec<=0){let f=later.fn;later=null;locked=false;f()}}
 else if(mode==='proof')watch(dt)
 else if(mode==='sneak')runZone(dt)
 music(dt);loop()
}
function loop(){if(!raf&&!paused&&!document.hidden&&!hiddenBySite&&!['home','win','lost'].includes(mode))raf=requestAnimationFrame(tick)}
function stop(){cancelAnimationFrame(raf);raf=prev=0;ctx?.suspend().catch(()=>{})}
function modal(title,body,actions){
 overlay.hidden=false;page.inert=bar.inert=true
 overlay.innerHTML='<div class="modal sheet"><span class="label">'+C.capitulos[ch]+'</span><h2>'+title+'</h2><p class="hint">'+body+'</p>'+actions+'</div>'
}
function closeModal(){overlay.hidden=true;page.inert=bar.inert=false;overlay.innerHTML=''}
function pause(){
 stop()
 if(paused||['home','win','lost'].includes(mode))return
 paused=true;$('#frame').classList.add('paused')
 modal('Pausa','Os gêmeos estão esperando você.',big('resume','Continuar')+btn('pauseSound',muted?'Ligar som':'Silenciar')+exit)
}
function resume(){paused=false;$('#frame').classList.remove('paused');closeModal();audioStart();loop()}
addEventListener('message',e=>{
 if(!embedded||e.source!==parent||e.data?.origem!=='site')return
 if(e.data.tipo==='pausar'){hiddenBySite=true;pause()}
 if(e.data.tipo==='retomar'){hiddenBySite=false;pause()}
})
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
addEventListener('pagehide',pause)
function meter(){
 return easy?'<span class="tag">Ajuda ativa</span>':'<span class="meter" aria-label="'+lives+' chances">'+[1,2,3].map(i=>'<i class="'+(i<=lives?'on':'')+'"></i>').join('')+'</span>'
}
const strip=(title,n)=>'<div class="strip row"><span class="micro">'+title+' '+(stage+1)+' / '+n+'</span><div id="lives">'+meter()+'</div></div>'
function fault(msg){
 if(!easy)lives--
 $('#lives').innerHTML=meter();note(msg,true)
 if(lives>0)return false
 losses++;try{localStorage.setItem(key,losses)}catch{}
 mode='lost';stop();toast.textContent=''
 modal('Deu ruim!',C.falhas[ch],big('retry','Tentar de novo')+(losses>=3?btn('help','Com ajuda • sem perder vidas'):'')+exit)
 return true
}
function nextStage(){
 stage++
 if(stage===[4,4,6,4][ch])story(ch===3?5:ch+1)
 else if(ch===2&&stage===4)story(4)
 else begin()
}
function begin(){[version,proof,route,sneak][ch]()}
let qi,choices
function version(){
 qi=0
 screen('memo',scene(1,'dupla',C.falas.ouvido)+strip(C.falas.versao,4)+'<div class="sheet"><span class="label">Decora essa!</span><p class="prompt">'+C.versoes[stage][0]+'</p><p class="hint">'+C.falas.instrucao+'</p></div><div class="actions">'+big('ready','Tô pronta')+'</div>')
}
function question(){
 const qs=C.versoes[stage][1],q=qs[qi]
 choices=[1,2,3];for(let i=2;i>0;i--){let j=Math.floor(Math.random()*(i+1));[choices[i],choices[j]]=[choices[j],choices[i]]}
 screen('quiz',scene(1,'senhora','Pergunta '+(qi+1)+' / '+qs.length)+strip('Versão',4)+'<div class="sheet compact"><p class="prompt">'+q[0]+'</p></div><div class="answers">'+choices.map((n,i)=>btn('q'+i,'<b>'+('ABC'[i])+'</b>'+q[n],easy&&n===1?'good':'')).join('')+'</div>')
}
function answer(i,b){
 if(choices[i]!==1){b.disabled=true;b.classList.add('bad');fault(C.falas.erro);return}
 b.style.background=colors.mint;note(['Sei…','Tá batendo!','Hum. Vocês ensaiaram?','Anotado.'][qi],false,.72)
 delay(.74,()=>++qi===C.versoes[stage][1].length?nextStage():question())
}
// Capítulo 2. As peças vêm de uma única composição local.
let tiles,first,photo,clock,seen,distractions,bonus
function picture(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=630
 const g=canvas.getContext('2d'),bg=assets[[0,3,4,1][stage]]
 g.drawImage(bg,-160,0,950,630)
 g.fillStyle='#12132440';g.fillRect(0,0,630,630)
 for(const [j,name] of (stage%2?['aires','caio']:['caio','aires']).entries()){
   let img=assets[name],w=300
   g.shadowColor=colors.ink;g.shadowBlur=12
   g.drawImage(img,15+j*290,55+j*48,w,w*img.height/img.width)
 }
 g.shadowBlur=0;g.translate(315,540);g.rotate(-.07)
 g.fillStyle=colors.gold;g.fillRect(-316,-42,632,84)
 g.fillStyle=colors.ink;g.textAlign='center';g.font='bold 46px monospace'
 g.fillText(C.falas.carimbos[stage],0,14)
 return canvas
}
function proof(){
 tiles=[[1,0,2,3,7,5,6,4,8],[6,1,5,3,2,4,8,7,0],[4,3,8,7,0,6,5,1,2],[8,6,4,5,2,3,1,0,7]][stage].slice()
 clock=0;bonus=0;first=-1;distractions=2;photo=picture()
 screen('proof',strip('Prova',4)+'<div class="look"><img alt="" src="'+src('senhora')+'"><div><strong></strong><div class="track"><div></div></div></div></div><div class="board"><div class="puzzle"></div></div><div class="sheet compact"><p class="prompt">'+C.provas[stage]+'</p><p class="hint">Toque em duas peças pra trocar. Quando ela olhar, pare ou distraia a senhora.</p></div><div class="tools">'+btn('peek','Ver original')+btn('distract','Distrair ×2','accent')+'</div>')
 drawTiles();watch(0)
}
function drawTiles(){
 $('.puzzle').innerHTML=tiles.map((t,i)=>'<button aria-label="Peça '+(i+1)+'" data-id="t'+i+'" class="'+(t===i?'fixed':i===first?'picked':'')+'" style="background-position:'+t%3*50+'% '+Math.floor(t/3)*50+'%"></button>').join('')
 for(const [idx,el] of [...document.querySelectorAll('.puzzle button')].entries()){
   const tile=document.createElement('canvas'),t=tiles[idx];tile.width=tile.height=210
   tile.getContext('2d').drawImage(photo,t%3*210,Math.floor(t/3)*210,210,210,0,0,210,210);el.append(tile)
 }
}
function watch(dt){
 clock+=dt
 const base=6-stage*.75
 if(clock>=base+bonus+1.9){clock=0;bonus=0}
 const safe=base+bonus
 seen=!easy&&clock>=safe
 let text=clock<bonus?C.falas.distrair[distractions]:easy?'Toque numa peça pra encaixar':seen?'De olho! Não mexa.':clock>=safe-1?'Ela vai olhar…':'Ela tá distraída'
 let el=$('.look')
 if(el.querySelector('strong').textContent!==text){el.classList.toggle('bad',seen);el.querySelector('strong').textContent=text;if(seen)tone(305,.22)}
 const progress=easy?1:seen?1-(clock-safe)/1.9:clock/safe
 $('.track div').style.width=100*Math.max(0,Math.min(1,progress))+'%'
}
function piece(i){
 if(tiles[i]===i)return
 if(seen){clock=0;bonus=0;first=-1;if(!fault('Ela viu a montagem!')){watch(0);drawTiles()}return}
 if(easy)first=tiles.indexOf(i)
 if(first===-1){first=i;drawTiles();return}
 ;[tiles[first],tiles[i]]=[tiles[i],tiles[first]];first=-1;drawTiles()
 if(tiles.every((v,k)=>v===k)){note(C.falas.provas[stage],false,1.56);delay(1.6,nextStage)}
}
function peek(){
 let save=tiles;tiles=tiles.map((_,i)=>i);drawTiles();tiles=save
 delay(1.8,drawTiles)
}
function distract(){
 if(!distractions)return
 distractions--;clock=0;bonus=2;watch(0)
 let b=$('[data-id=distract]');b.disabled=!distractions;b.textContent='Distrair ×'+distractions
 toast.textContent='';tone(510,.18,.07,'triangle',790)
}
// Capítulo 3. O saldo inicial equivale ao menor custo de uma rota válida.
const edges=[[0,1],[1,2],[3,4],[4,5],[6,7],[7,8],[0,3],[1,4],[2,5],[3,6],[4,7],[5,8]]
let fares,required,path,budget,balance,leg,hints
const edge=(a,b)=>edges.findIndex(pair=>pair.includes(a)&&pair.includes(b)&&a!==b)
function best(p){
 let a=p.at(-1)
 if(a===8)return {cost:required.every(v=>p.includes(v))?0:Infinity}
 let cost=Infinity,to=-1
 edges.forEach(([x,y],k)=>{
  if(a!==x&&a!==y)return
  let b=x+y-a;if(p.includes(b))return
  let sum=fares[k]+best([...p,b]).cost
  if(sum<cost){cost=sum;to=b}
 })
 return {cost,to}
}
function route(){
 hints=easy;leg=C.mapas[stage];fares=leg[2];required=leg[3];path=[0]
 budget=balance=best(path).cost
 screen('route',scene(stage===5?5:stage===4?4:stage===1?0:3,'',leg[1])+strip('Trajeto',6)+'<div class="sheet compact"><div class="row"><b>'+(stage===3?'Centro (?)':leg[0])+'</b><b id="cash"></b></div><p class="hint" id="directions"></p></div><div class="board transit"><div class="map"></div></div><div class="tools">'+btn('undo',icon('back')+'Voltar')+btn('guide','Pedir dica','accent')+'</div>')
 drawMap()
}
const coord=i=>[14+i%3*36,14+Math.floor(i/3)*36]
function drawMap(){
 $('#cash').textContent='Saldo R$ '+balance
 $('#directions').textContent=(required.length?'Passe pelos pontos amarelos. ':'Toque num vizinho de aro verde. ')+'Chegue à bandeira sem estourar o saldo. Cada trecho custa o valor indicado.'
 const a=path.at(-1)
 let html='<svg viewBox="0 0 100 100">'
 edges.forEach(([p,q],i)=>{
  let [x,y]=coord(p),[X,Y]=coord(q),m=(x+X)/2,n=(y+Y)/2,
  used=path.some((v,k)=>k&&edge(v,path[k-1])===i)
  html+='<path d="M'+x+' '+y+' L'+X+' '+Y+'" stroke="'+(used?'#089a86':colors.ink)+'" stroke-width="2"/><circle cx="'+m+'" cy="'+n+'" r="6" fill="'+colors.paper+'"/><text x="'+m+'" y="'+(n+2.3)+'" text-anchor="middle" font-size="7" font-weight="bold">'+fares[i]+'</text>'
 })
 html+='</svg>'
 for(let i=0;i<9;i++){
  let [x,y]=coord(i),active=edge(a,i)>=0&&!path.includes(i),type=i===a?'here':i===8?'target':path.includes(i)?'done':required.includes(i)?'visit':''
  html+='<button data-id="n'+i+'" aria-label="Ponto '+(i+1)+'" '+(active?'':'disabled')+' class="'+type+(active?' next':'')+'" style="left:'+x+'%;top:'+y+'%">'+(i===a?icon('bus'):i===8?icon('flag'):path.includes(i)?'✓':required.includes(i)?'★':i+1)+'</button>'
 }
 $('.map').innerHTML=html
 $('[data-id=undo]').disabled=path.length<2
 $('[data-id=undo]').classList.remove('hinted')
 $('[data-id=guide]').textContent=hints?'Ocultar dicas':'Pedir dica'
 $('[data-id=guide]').disabled=easy
 if(hints)guide()
}
function undo(){if(path.length>1){let b=path.pop();balance+=fares[edge(path.at(-1),b)];drawMap()}}
function guide(){
 let b=best(path),hint=b.cost>balance?'undo':'n'+b.to
 if(b.to>=0||hint==='undo')$('[data-id='+hint+']').classList.add('hinted')
}
function travel(i){
 let cost=fares[edge(path.at(-1),i)]
 if(!cost||path.includes(i))return
 if(i===8&&!required.every(v=>path.includes(v))){note('Faltou um ponto amarelo!',true);return}
 if(cost>balance){if(!fault('Faltou passagem! Volte um ponto.')){hints=true;drawMap()};return}
 balance-=cost;path.push(i);drawMap()
 if(i===8){note(C.falas.viagem[stage]);delay(1.2,nextStage)}
 else if(best(path).cost>balance){if(easy)guide();else if(best(path).cost===Infinity)note('Sem saída. Volte um ponto.',true)}
}

// Capítulo 4. Cada toque atravessa uma faixa entre dois esconderijos.
let pos,stepAt,flashes,shift,move,canvas,pen,field,signal,nRows
function sneak(){
 pos=[0,0];stepAt=0;flashes=0;shift=2;move=null;signal=['',''];nRows=stage?5:4
 screen('sneak',scene(5,'',C.setores[stage])+strip('Setor',4)+'<div class="board yard"><canvas class="zone" aria-label="Dois corredores de holofotes"></canvas></div><div class="sheet compact"><p class="hint">'+(stage?'Revezem os dois. Ninguém pode ficar mais de uma faixa atrás. ':'Toque em cada nome no verde pra cruzar uma faixa. ')+'Use a distração pra apagar as luzes.</p></div><div class="tools">'+btn('go0',C.nomes.aires,'go')+btn('switch','Distrair ×2','accent')+btn('go1',C.nomes.caio,'go')+'</div>')
 canvas=$('canvas');pen=canvas.getContext('2d');field=null;runZone(0)
}
function lane(k,r){
 const period=4.8-stage*.36
 const phase=(stepAt/period+k*.42+r*.63+stage*.29)%1
 return {free:easy||flashes>0||phase<.46,d:phase}
}
function status(k){
 if(pos[k]===nRows)return 'Chegou'
 if(stage&&pos[k]>pos[1-k])return 'Espere o outro'
 return lane(k,pos[k]).free?'Avançar':'Pare'
}
function cross(k){
 if(move||pos[k]>=nRows)return
 if(status(k)==='Espere o outro')return
 if(!lane(k,pos[k]).free){if(!fault('No foco da luz!')){flashes=1.8;runZone(0)}return}
 move={k,t:0}
}
function blackout(){
 if(!shift||flashes>0)return
 shift--;flashes=3.2
 $('[data-id=switch]').textContent='Distrair ×'+shift
 tone(200,.2,.05,'square',61)
}
function yardArt(W,H,D){
 let bg=document.createElement('canvas');bg.width=W*D;bg.height=H*D
 let g=bg.getContext('2d');g.scale(D,D)
 g.fillStyle='#142743';g.fillRect(0,0,W,H)
 for(let i=0;i<20;i++){
  for(let j=0;j<12;j++){
   let x=(j-(i%2)/2)*W/11,y=i*H/20
   g.fillStyle=['#203453','#1f3755','#213957','#1c3252'][(i*j+2*i+j)%4];g.fillRect(x,y,W/11-1,H/20-1)
  }
 }
 for(let k=0;k<2;k++){
  let x=W*(.26+.48*k)
  for(let r=0;r<=nRows;r++){
   let y=H*(.9-.78*r/nRows)
   g.fillStyle='#11223a';g.fillRect(x-.15*W,y-.04*H,.3*W,.09*H)
   g.fillStyle='#3b5572';g.fillRect(x-.15*W,y-.04*H,.3*W,2)
   g.fillStyle=colors.mint
   if(r===nRows){
    g.font='bold '+Math.round(W*.036)+'px monospace';g.textAlign='center';g.fillText('↑ SAÍDA',x,y+4)
   }else{
    for(let i=-2;i<=2;i++)g.fillRect(x+W*.05*i,y,W*.025,2)
   }
  }
 }
 for(let x of [0,.48*W,.96*W]){
  g.fillStyle='#10182b';g.fillRect(x,0,.04*W,H)
  for(let i=0;i<24;i++){g.fillStyle='#41516b';g.fillRect(x,i*H/24,.039*W,H/35)}
 }
 return bg
}
function runZone(dt){
 stepAt+=dt;flashes=Math.max(0,flashes-dt)
 let W=canvas.clientWidth,H=canvas.clientHeight,D=Math.min(devicePixelRatio||1,2)
 if(!W||!H)return
 if(!field||canvas.width!==Math.floor(W*D)||canvas.height!==Math.floor(H*D)){
   canvas.width=W*D;canvas.height=H*D;field=yardArt(W,H,D);pen.scale(D,D)
 }
 if(move){
  move.t+=dt/(reduced?.08:.54)
  if(move.t>=1){
   pos[move.k]++;move=null;tone(660)
   if(pos.every(v=>v===nRows)){note(stage===3?'Entramos!':'Setor livre!');delay(1,nextStage)}
  }
 }
 const g=pen
 g.drawImage(field,0,0,W,H)
 for(let k=0;k<2;k++){
  let x=W*(.26+.48*k)
  for(let r=0;r<nRows;r++){
   const y=H*(.9-.78*(r+.5)/nRows),s=lane(k,r),active=r===pos[k]
   let ox=k?W*.98:W*.02
   let radius=(s.free?.08:reduced?.44:.33+.13*Math.sin((s.d-.46)*Math.PI/.54))*W,dx=k?-radius:radius
   let col=s.free?colors.mint:'#ff6557'
   g.globalAlpha=active?1:.54
   if(!flashes&&!easy){
    g.beginPath();g.moveTo(ox,y);g.lineTo(ox+dx,y-H*.065);g.lineTo(ox+dx,y+H*.065);g.closePath()
    g.fillStyle=s.free?'#ffbf4c38':'#ff55396e';g.fill()
   }
   g.fillStyle=col;g.beginPath();g.arc(ox,y,W*.016,0,Math.PI*2);g.fill()
   if(active){
    g.fillStyle=col;g.fillRect(x-W*.12,y-2,W*.24*(flashes||easy?1:s.free?1-s.d/.46:(1-s.d)/.54),4)
   }
   g.globalAlpha=1
  }
  const name=k?'caio':'aires',a=assets[name],size=Math.min(W*.118,H*.14)
  const t=move?.k===k?move.t:0,y=H*(.9-.78*(pos[k]+t)/nRows)
  g.save();g.beginPath();g.arc(x,y,size*.55,0,Math.PI*2);g.fillStyle=colors.gold;g.fill();g.clip()
  g.drawImage(a,x-size*.53,y-size*.52,size*1.06,size*1.06*a.height/a.width);g.restore()
  let z=status(k)
  if(signal[k]!==z){
   signal[k]=z
   let b=$('[data-id=go'+k+']');b.innerHTML=C.nomes[name]+'<small>'+z+'</small>';b.classList.toggle('stop',z!=='Avançar')
   b.disabled=z==='Chegou'||z==='Espere o outro'
  }
 }
 $('[data-id=switch]').disabled=!shift||flashes>0
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b||b.disabled||document.hidden||hiddenBySite||page.inert&&page.contains(b))return
 let id=b.dataset.id
 if(id==='exit'){pause();send('sair');return}
 if(id==='pause'){pause();return}
 if(id==='resume'){resume();return}
 if(id==='sound'||id==='pauseSound'){
   muted=!muted
   if(muted)ctx?.suspend().catch(()=>{})
   else{audioStart();tone(570)}
   if(paused)b.textContent=muted?'Ligar som':'Silenciar'
   header();return
 }
 if(paused||locked)return
 audioStart();tone(390,.055,.03,'triangle')
 if(id==='start'){easy=false;story(0)}
 else if(id==='retry'||id==='help'){closeModal();lives=3;easy=id==='help';begin()}
 else if(id==='story5')win()
 else if(id.startsWith('story'))begin()
 else if(id==='ready')question()
 else if(mode==='quiz')answer(+id.slice(1),b)
 else if(mode==='proof'){
  if(id==='peek')peek()
  else if(id==='distract')distract()
  else piece(+id.slice(1))
 }else if(mode==='route'){
  if(id==='guide'){hints=!hints;drawMap()}
  else if(id==='undo')undo()
  else travel(+id.slice(1))
 }else if(mode==='sneak'){
   if(id==='switch')blackout()
   else cross(+id.slice(-1))
 }
 loop()
})
const secondary=new Set()
document.addEventListener('pointerdown',e=>{
 if(e.isPrimary)secondary.delete(e.pointerId)
 else{secondary.add(e.pointerId);e.preventDefault()}
},true)
document.addEventListener('pointercancel',e=>secondary.delete(e.pointerId),true)
document.addEventListener('pointerup',e=>{
 if(secondary.has(e.pointerId))setTimeout(()=>secondary.delete(e.pointerId),700)
},true)
document.addEventListener('click',e=>{if(secondary.delete(e.pointerId))e.stopImmediatePropagation()},true)
addEventListener('resize',()=>{if(mode==='sneak')field=null})
Promise.all([0,1,2,3,4,5,'caio','aires','senhora'].map(async n=>{
 let im=new Image();assets[n]=im;im.src=src(n);await im.decode()
})).then(()=>{home();send('pronto')}).catch(()=>{page.textContent='Faltou uma imagem. Abra o jogo com a pasta assets ao lado.'})

