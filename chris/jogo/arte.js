// Símbolos desenhados numa malha de 100 por 100.
const icons={
 bolt:'M60 7L16 59 50 55 38 94 87 39 57 44 72 7Z',
 shield:'M50 6L89 21Q88 72 50 94Q12 72 11 21Z',
 skate:'M7 56Q16 69 32 61L74 37Q84 31 82 19Q101 31 89 45L33 78Q11 84 7 56Z',
 spin:'M80 38A32 32 0 1 0 68 77L80 87 90 54 55 62 66 71A23 23 0 1 1 70 40Z',
 sound:'M10 38H30L58 13V87L30 61H10Z',
 note:'M44 68V16L88 6V61C87 78 52 81 57 63Q61 51 78 54V25L53 32V73C42 101 9 94 13 78Q17 63 44 68Z',
 moon:'M69 8A43 43 0 1 0 91 70Q34 76 69 8Z',
 star:'M50 5L62 35 96 37 69 58 78 92 50 72 22 92 31 58 4 37 38 35Z',
 leaf:'M8 88L22 69Q5 25 91 9Q96 94 31 80Z',
 flower:'M50 24C75 -19 111 36 77 47C121 71 63 110 50 76C30 116 -13 72 23 50C-12 23 31 -9 50 24Z',
 fire:'M49 5Q48 38 28 47L20 29C-16 108 106 120 86 43L73 53Q78 24 49 5Z',
 pan:'M10 35H90L79 83H21Z',
 wave:'M5 79Q20 78 29 40Q49 -7 88 30Q53 24 63 52Q70 68 92 56Q69 102 5 79Z',
 bubble:'M45 17A38 38 0 1 1 44.9 17Z',
 mount:'M4 81L30 36 39 46 60 13 95 81Z',
 tower:'M12 14H29V30H42V14H58V30H72V14H89V43L78 51V87H22V51L12 43Z',
 gear:'M39 6H61L65 18 79 14 89 30 80 42 95 51 88 71 74 71 72 87 52 95 42 81 29 88 15 75 19 61 5 54 10 34 24 32 22 17 38 17Z',
 wrench:'M12 76L53 42Q44 8 77 9L63 26 75 37 91 23Q99 53 65 54L30 91Q13 97 12 76Z',
 heart:'M50 87C-42 27 27 -11 50 30C77 -12 142 28 50 87Z',
 ring:'M50 7A43 43 0 1 1 49.9 7Z',
 pencil:'M11 90L18 65 70 9Q78 2 92 22L34 81Z'
}
const detail={shield:icons.star,skate:'M29 86a5 5 0 1 0 10 0a5 5 0 1 0-10 0M75 60a5 5 0 1 0 10 0a5 5 0 1 0-10 0',sound:'M69 34Q85 50 69 66M77 23Q102 50 77 78',leaf:'M18 83L77 26M46 56L47 35M47 56L68 53',flower:'M50 36a14 14 0 1 0 .1 0',pan:'M5 31H95M30 26Q50 12 70 26M48 19V11M37 45V69M63 45V69',fire:'M41 85Q27 68 54 48Q72 72 57 85',bubble:'M18 56Q17 36 37 30M72 17a8 8 0 1 1 16 0a8 8 0 1 1 -16 0',mount:'M37 48L30 61M45 39L56 44 63 35 74 41',tower:'M41 87V68Q50 55 59 68V87M25 49H75',gear:'M50 31A19 19 0 1 0 50.1 31',ring:'M28 52L43 68 74 35',pencil:'M18 65L34 81M32 65L73 23M63 16L83 35'}
function icon(k,guide=false){
 const d=icons[k],p=d.match(/^M([0-9]+) ([0-9]+)/)
 return '<svg viewBox="0 0 100 100" aria-hidden="true"><path class="ink '+(guide?'guide':'')+'" d="'+d+'"/><path class="etch" '+(k==='shield'?'transform="translate(28 24) scale(.44)"':'')+' d="'+(detail[k]||'')+'"/>'+(guide?'<circle class="start" cx="'+p[1]+'" cy="'+p[2]+'" r="5"/><path class="trace"/>':'')+'</svg>'
}
// Pequena figura lateral de Diegão, em tinta azul, com rodas separadas.
const cadeira='<svg viewBox="0 0 96 110" role="img" aria-label="Diegão na cadeira de rodas"><g stroke="#112762" stroke-width="4" stroke-linejoin="round"><path d="M22 29H12V24H6V31H17L26 75H67L78 93H89" fill="none"/><path d="M34 33Q32 24 32 17L38 9H53L59 17V26L53 32V40Z" fill="#f4cb9d"/><path d="M29 25V12H34V6H52V10H58V17H43V23Z" fill="#24203c"/><path d="M24 60V40L35 33L52 38L56 59Z" fill="#3253b2"/><path d="M27 57H68L80 80L90 85V89H73L61 71H30Z" fill="#273052"/><path d="M43 45L47 55H63V61H42L35 49" fill="#f4cb9d"/><circle cx="76" cy="96" r="7" fill="#ffd948"/><g class="wheel"><circle cx="38" cy="80" r="23" fill="#f6f4e9"/><path d="M38 58V102M16 80H60M22 64L54 96M22 96L54 64" stroke-width="2"/><circle cx="38" cy="80" r="5" fill="#e93425"/></g></g></svg>'
const badges={
 music:'<path d="M4 16H8L14 21V3L8 8H4Z"/><path d="M17 8Q21 12 17 16M20 5Q26 12 20 19"/>',
 mute:'<path d="M4 16H8L14 21V3L8 8H4Z"/><path d="M17 9L22 15M22 9L17 15"/>',
 pause:'<path d="M8 5V19M16 5V19" stroke-width="4"/>',
 close:'<path d="M5 5L19 19M19 5L5 19"/>'
}
function symbol(k){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+badges[k]+'</svg>'}
function effect(key,incoming,damage,heal,reason,blocked){
 const stage=$('.stage'),x=incoming?24:76,o=incoming?76:24
 if(!stage)return
 const box=document.createElement('div')
 box.className='effect '+key+(incoming?' enemy':'')
 box.style.setProperty('--a',o+'%')
 box.style.setProperty('--b',x+'%')
 const shade=['wave','bubble','moon','shield','spin','pan'].includes(key)?'#1967cf':['leaf','flower'].includes(key)?'#157a51':'#d63119'
 box.style.color=shade
 const mode=['bolt','star'].includes(key)?'fall':['gear','spin','skate','wrench','note','pan'].includes(key)?'twirl':['sound','wave','fire'].includes(key)?'blast':'arc'
 const protective=['shield','tower','heart','bubble','pan'].includes(key)
 const rune={star:'star',flower:'flower',leaf:'leaf',fire:'fire',mount:'mount',sound:'note',note:'note',wave:'bubble',moon:'star',gear:'gear',wrench:'gear',heart:'heart'}[key]
 if(!damage&&!blocked)box.classList.add('supportfx')
 if(protective)box.classList.add('defend')
 const trail=rune?[-1,0,1].map((j,i)=>'<i class="trail" style="--j:'+j+';--t:'+(80+i*78)+'ms">'+icon(rune)+'</i>').join(''):''
 box.innerHTML='<div class="shot '+mode+'">'+icon(key)+'</div><i class="boom"></i>'+
 Array.from({length:10},(_,j)=>'<i class="fleck" style="--deg:'+j*36+'deg;--len:'+(10+j%3*3)+'cqw"></i>').join('')+
 '<strong class="float">'+(damage?'−'+damage:blocked?'BLOQUEIO':'')+'</strong>'+(heal?'<strong class="float cure">+'+heal+'</strong>':'')+
 '<b class="caption">'+reason+'</b>'+trail+
 (protective?'<div class="halo">'+icon(key)+'</div>':'')+
 (heal?'<div class="plus">✚ &nbsp; ✚ &nbsp; ✚</div>':'')+
 (key==='bolt'?'<svg viewBox="0 0 100 120" class="lightning"><path d="M44 2L17 48L52 42L32 85L43 79L49 103M66 10L41 39L78 32L48 74L77 71L61 98"/></svg>':'')
 stage.append(box)
 let actors=stage.querySelectorAll('.actor')
 actors[incoming?1:0].classList.add('cast')
 if(damage)actors[incoming?0:1].classList.add('hit')
}

