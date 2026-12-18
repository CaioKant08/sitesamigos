/* Monta o site a partir do conteudo.js: abertura, som, postais, carteira,
   quilometragem, coisas perdidas e encerramento. */
(function () {
  var C = window.CONTEUDO;
  var $ = function (id) { return document.getElementById(id); };
  var reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function el(tag, classe, texto) {
    var e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texto != null) e.textContent = texto;
    return e;
  }
  function icone(id) {
    var s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("aria-hidden", "true");
    s.innerHTML = '<use href="#' + id + '"/>';
    return s;
  }
  function dois(n) { return String(n).padStart(2, "0"); }
  var MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  function dataExtenso(d) { return d.getDate() + " de " + MESES[d.getMonth()] + " de " + d.getFullYear(); }
  function vibra(ms) { if (navigator.vibrate) navigator.vibrate(ms); }
  function guarda(k, v) { try { localStorage.setItem("sitesamigos-" + C.chave + "-" + k, JSON.stringify(v)); } catch (e) {} }
  function le(k) { try { return JSON.parse(localStorage.getItem("sitesamigos-" + C.chave + "-" + k)); } catch (e) { return null; } }

  // texto aparecendo letra por letra
  function digita(alvo, texto) {
    var inicio = performance.now(), dur = reduzido ? 1 : Math.max(500, texto.length * 26);
    var ficha = (alvo._digita = {});
    (function quadro() {
      if (alvo._digita !== ficha) return;
      var f = Math.min(1, (performance.now() - inicio) / dur);
      alvo.textContent = texto.slice(0, Math.round(f * texto.length));
      if (f < 1) requestAnimationFrame(quadro);
    })();
  }
  // prepara um canvas nitido; ajusta() devolve true quando o tamanho mudou
  function tela(cv) {
    var g = cv.getContext("2d"), o = { g: g, w: 0, h: 0 };
    o.ajusta = function () {
      var r = Math.min(2, window.devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight;
      if (!w || (w === o.w && h === o.h)) return false;
      o.w = w; o.h = h;
      cv.width = Math.round(w * r); cv.height = Math.round(h * r);
      g.setTransform(r, 0, 0, r, 0, 0);
      return true;
    };
    return o;
  }
  // chama quadro(dt, t) so enquanto o elemento esta na tela
  function anima(alvo, quadro) {
    var visivel = false, rodando = false, antes = 0;
    function passo(t) {
      if (!visivel || document.documentElement.classList.contains("jogo-aberto")) { rodando = false; return; }
      var dt = Math.max(0, Math.min(0.05, (t - antes) / 1000));
      antes = t;
      quadro(dt, t / 1000);
      requestAnimationFrame(passo);
    }
    function liga() { if (visivel && !rodando) { rodando = true; antes = performance.now(); requestAnimationFrame(passo); } }
    new IntersectionObserver(function (es) { visivel = es[es.length - 1].isIntersecting; liga(); }, { rootMargin: "60px" }).observe(alvo);
    // volta a andar quando o jogo fecha
    new MutationObserver(liga).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  }

  /* ---------- som ---------- */
  var ctx = null;
  // iPhone: trata o som do site como musica (toca mesmo no modo silencioso)
  try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) {}
  function audioCtx() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state !== "running") ctx.resume();
    return ctx;
  }
  ["click", "touchend"].forEach(function (ev) {
    document.addEventListener(ev, function () { if (ctx && ctx.state !== "running") ctx.resume(); }, { passive: true });
  });
  function nota(f, dur, vol, tipo, atraso, ate) {
    var a = audioCtx();
    if (!a) return;
    var t = a.currentTime + (atraso || 0), o = a.createOscillator(), g = a.createGain();
    o.type = tipo || "triangle";
    o.frequency.setValueAtTime(f, t);
    if (ate) o.frequency.exponentialRampToValueAtTime(ate, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(a.destination);
    o.start(t); o.stop(t + dur + 0.03);
  }
  // ronco: dente de serra grave, cortado pelo abre e fecha dos cilindros
  function ronco(dur, vol) {
    var a = audioCtx();
    if (!a) return;
    var t = a.currentTime, o = a.createOscillator(), o2 = a.createOscillator(), lfo = a.createOscillator();
    var f = a.createBiquadFilter(), g = a.createGain(), corta = a.createGain(), lg = a.createGain();
    o.type = "sawtooth"; o2.type = "square"; lfo.type = "square";
    [[o, 46], [o2, 23.3], [lfo, 13]].forEach(function (p) {
      p[0].frequency.setValueAtTime(p[1], t);
      p[0].frequency.exponentialRampToValueAtTime(p[1] * 2.7, t + dur * 0.35);
      p[0].frequency.exponentialRampToValueAtTime(p[1] * 1.7, t + dur * 0.55);
      p[0].frequency.exponentialRampToValueAtTime(p[1] * 3.4, t + dur);
      p[0].start(t); p[0].stop(t + dur + 0.05);
    });
    f.type = "lowpass"; f.Q.value = 3;
    f.frequency.setValueAtTime(260, t); f.frequency.linearRampToValueAtTime(900, t + dur);
    corta.gain.value = 0.65; lg.gain.value = 0.35;
    lfo.connect(lg); lg.connect(corta.gain);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.06);
    g.gain.setValueAtTime(vol, t + dur * 0.6);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(f); o2.connect(f); f.connect(corta); corta.connect(g); g.connect(a.destination);
  }

  var audio = $("musica"), botaoSom = $("som"), aviso = $("som-aviso"), avisoTempo = 0;
  function avisa(texto) {
    aviso.textContent = texto;
    aviso.classList.add("visivel");
    clearTimeout(avisoTempo);
    avisoTempo = setTimeout(function () { aviso.classList.remove("visivel"); }, 2600);
  }
  var nomeMusica = "♪ " + C.musica.titulo + ", " + C.musica.artista;
  var aoTocar = []; // quem precisa parar quando a musica do site volta (o canto)
  function tocar() {
    if (!audio.src) audio.src = C.musica.arquivo;
    var p = audio.play();
    if (p && p.catch) p.catch(function () { if (audio.paused) botaoSom.classList.remove("tocando"); });
    botaoSom.classList.add("tocando");
  }
  function pausar() { audio.pause(); botaoSom.classList.remove("tocando"); }
  botaoSom.addEventListener("click", function () {
    if (audio.paused) { aoTocar.forEach(function (f) { f(); }); tocar(); avisa(nomeMusica); }
    else { pausar(); avisa("música pausada"); }
  });
  window.SOM = {
    tocar: tocar, pausar: pausar, ctx: audioCtx, nota: nota, ronco: ronco,
    tocando: function () { return !audio.paused; },
    aoTocar: function (f) { aoTocar.push(f); }
  };

  /* ---------- 1. ABERTURA ---------- */
  // letras grossas desenhadas (nao dependem da fonte do celular), cada uma com uma paisagem dentro
  (function titulo() {
    var ESTRELA = "L4 11L15 12L6 19L9 30L0 24L-9 30L-6 19L-15 12L-4 11Z";
    var L = [
      ["M20 0H70L90 20V50H60V30H30V110H60V90H90V120L70 140H20L0 120V20Z", 0,
        '<rect width="90" height="140" fill="#1d3577"/><circle cx="46" cy="16" r="12" fill="#ffd865"/><path d="M0 96L26 70L52 98L72 84L90 100V140H0Z" fill="#0c1a42"/><path d="M12 40H15M20 64H23M76 34H79M8 84H11" stroke="#fff6df" stroke-width="3"/>'],
      ["M0 0H30V54H60V0H90V140H60V84H30V140H0Z", 100,
        '<rect width="90" height="140" fill="#fff6df"/><path d="M0 10H90M0 38H90M0 66H90M0 94H90M0 122H90" stroke="#c2302b" stroke-width="14"/>'],
      ["M0 0H70L90 20V68L79 80L90 94V140H60V102L50 92H30V140H0ZM30 28V64H60V28Z", 200,
        '<rect width="90" height="140" fill="#9cc9d3"/><path d="M0 62C30 44 60 72 90 52V140H0Z" fill="#4c9467"/><path d="M0 96C30 80 60 106 90 92V140H0Z" fill="#2c6247"/>'],
      ["M0 0H34V140H0Z", 300,
        '<rect width="34" height="140" fill="#c2302b"/><g fill="#fff6df"><path transform="translate(17 12)" d="M0 0' + ESTRELA + '"/><path transform="translate(17 55)" d="M0 0' + ESTRELA + '"/><path transform="translate(17 98)" d="M0 0' + ESTRELA + '"/></g>'],
      ["M20 0H70L90 20V46H60V28H30V56H70L90 76V120L70 140H20L0 120V94H30V112H60V84H20L0 64V20Z", 344,
        '<rect width="90" height="140" fill="#efb737"/><circle cx="45" cy="84" r="34" fill="#e8702f"/><path d="M0 92L20 72H42L50 88L90 80V140H0Z" fill="#8f3327"/>']
    ];
    var defs = "", tras = "", frente = "";
    L.forEach(function (l, i) {
      defs += '<clipPath id="lt' + i + '"><path d="' + l[0] + '" clip-rule="evenodd"/></clipPath>';
      var sombra = "";
      for (var k = 13; k > 0; k--) sombra += '<path d="' + l[0] + '" transform="translate(' + k + " " + k + ')"/>';
      tras += '<g transform="translate(' + l[1] + ' 0)" fill="#101f4a" fill-rule="evenodd"><g class="letra" style="--i:' + i + '">' + sombra + "</g></g>";
      frente += '<g transform="translate(' + l[1] + ' 0)"><g class="letra" style="--i:' + i + '"><g clip-path="url(#lt' + i + ')">' + l[2] + '</g><path d="' + l[0] + '" fill="none" stroke="#fff6df" stroke-width="5" stroke-linejoin="round"/></g></g>';
    });
    $("ab-titulo").setAttribute("aria-label", C.apelido);
    $("ab-titulo").innerHTML = '<svg viewBox="-6 -6 462 168" aria-hidden="true"><defs>' + defs + "</defs>" + tras + frente + "</svg>";
  })();
  $("ab-nome").textContent = C.nome;
  $("ab-moto").innerHTML = window.MOTO.svg;

  $("ab-entrar").addEventListener("click", function () {
    var ab = $("abertura");
    if (ab.classList.contains("partindo")) return;
    audioCtx();
    ronco(1.7, 0.22);
    vibra([60, 40, 160]);
    tocar();
    ab.classList.add("partindo");
    setTimeout(function () {
      window.scrollTo(0, 0);
      document.body.classList.remove("trancado");
      ab.classList.add("saindo");
      botaoSom.hidden = false;
      setTimeout(function () {
        ab.remove();
        document.body.removeAttribute("data-caio-pausa");
        avisa(nomeMusica);
        fotos.forEach(function (f, i) { if (obsFotos) obsFotos.observe(f.fig); else revela(i); });
      }, reduzido ? 50 : 750);
    }, reduzido ? 100 : 1500);
  });

  /* ---------- placas das rotas ---------- */
  [].forEach.call(document.querySelectorAll("main .secao > .cab"), function (cab, i) {
    var p = el("span", "placa");
    p.appendChild(icone("placa"));
    p.appendChild(el("small", null, "rota"));
    p.appendChild(el("b", null, i + 1));
    cab.insertBefore(p, cab.firstChild);
  });

  /* ---------- 2. POSTAIS ---------- */
  var fotos = C.fotos.map(function (f) { return { src: "fotos/" + f[0], leg: f[1], w: f[2], h: f[3], vista: false }; });
  var total = fotos.length, vistas = 0, boias = [];
  function revela(i) {
    if (fotos[i].vista) return;
    fotos[i].vista = true;
    fotos[i].fig.classList.add("chegou");
    vistas++;
    contaFotos();
  }
  function contaFotos() {
    $("album-conta").textContent = vistas + "/" + total;
    boias.forEach(function (b, i) { b.classList.toggle("vista", fotos[i].vista); });
    $("fim-conta").textContent = vistas === total ? "Coleção completa, " + total + " de " + total + " postais." : vistas + " de " + total + " postais. Toca nos que faltam.";
  }
  var obsFotos = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { revela(+e.target.dataset.i); obsFotos.unobserve(e.target); } });
  }, { threshold: 0.6 }) : null;

  function abreZoom(f) {
    $("zoom-img").src = f.src;
    $("zoom-img").alt = f.leg;
    $("zoom-leg").textContent = f.leg;
    $("zoom").hidden = false;
  }
  $("zoom").addEventListener("click", function () { $("zoom").hidden = true; });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") $("zoom").hidden = true; });

  var trilho = $("trilho"), SELOS = ["i-estrela", "i-nota", "i-folha", "i-engrenagem", "i-lapis", "i-coracao"];
  fotos.forEach(function (f, i) {
    var fig = f.fig = el("div", "postal" + (f.w / f.h > 1.1 ? " deitado" : ""));
    fig.dataset.i = i;
    fig.style.setProperty("--p", (f.w / f.h).toFixed(4));
    var vira = el("div", "vira"), frente = el("button", "frente");
    frente.type = "button";
    frente.setAttribute("aria-label", "Virar o postal: " + f.leg);
    var img = new Image(f.w, f.h);
    img.loading = "lazy"; img.decoding = "async"; img.alt = f.leg; img.src = f.src;
    frente.appendChild(img);
    vira.appendChild(frente);

    var verso = el("div", "verso"), selo = el("span", "selo");
    selo.appendChild(icone(SELOS[i % SELOS.length]));
    verso.appendChild(selo);
    verso.appendChild(el("span", "carimbo-rota", "rota 1"));
    verso.appendChild(el("strong", null, f.leg));
    verso.appendChild(el("span", "verso-num", "postal " + (i + 1) + " de " + total));
    var amplia = el("button", "verso-amplia", "ampliar");
    amplia.type = "button";
    amplia.addEventListener("click", function (e) { e.stopPropagation(); abreZoom(f); });
    verso.appendChild(amplia);
    verso.inert = true;
    vira.appendChild(verso);
    fig.appendChild(vira);
    vira.addEventListener("click", function () {
      revela(i);
      var v = fig.classList.toggle("virado");
      verso.inert = !v;
      frente.inert = v;
      nota(v ? 320 : 240, 0.09, 0.05, "triangle", 0, v ? 480 : 180);
    });
    trilho.appendChild(fig);

    var b = el("button", "mini");
    b.type = "button";
    b.setAttribute("aria-label", "Postal: " + f.leg);
    b.style.setProperty("--k", i - (total - 1) / 2);
    var m = new Image();
    m.loading = "lazy"; m.alt = ""; m.src = f.src;
    b.appendChild(m);
    b.addEventListener("click", function () { if (f.vista) abreZoom(f); else revela(i); });
    boias.push(b);
    $("fim-leque").appendChild(b);
  });
  function posicao() {
    var fs = trilho.children, centro = trilho.scrollLeft + trilho.clientWidth / 2, melhor = 0, dist = 1e9;
    for (var k = 0; k < fs.length; k++) {
      var d = Math.abs(fs[k].offsetLeft + fs[k].offsetWidth / 2 - centro);
      if (d < dist) { dist = d; melhor = k; }
    }
    $("trilho-pos").textContent = (melhor + 1) + " de " + total;
  }
  trilho.addEventListener("scroll", posicao, { passive: true });
  posicao();
  contaFotos();

  /* ---------- 3. CARTEIRA ---------- */
  C.carteira.forEach(function (l) {
    var d = el("div");
    d.appendChild(el("dt", null, l[0]));
    d.appendChild(el("dd", null, l[1]));
    $("doc-linhas").appendChild(d);
  });
  // passa o dedo: o documento inclina e o holograma corre
  var doc = $("doc");
  function inclina(e) {
    var r = doc.parentNode.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    doc.style.setProperty("--x", Math.max(0, Math.min(1, x)).toFixed(3));
    doc.style.setProperty("--y", Math.max(0, Math.min(1, y)).toFixed(3));
    doc.classList.add("mexendo");
  }
  function solta() {
    doc.classList.remove("mexendo");
    doc.style.setProperty("--x", 0.5);
    doc.style.setProperty("--y", 0.5);
  }
  doc.addEventListener("pointermove", inclina);
  doc.addEventListener("pointerdown", inclina);
  ["pointerup", "pointerleave", "pointercancel"].forEach(function (n) { doc.addEventListener(n, solta); });

  var vistosI = 0, atualI = null;
  C.insignias.forEach(function (p, i) {
    var b = el("button", "insignia ins-" + i);
    b.type = "button";
    b.setAttribute("aria-label", p.titulo);
    var s = el("span");
    s.appendChild(icone("i-" + p.icone));
    b.appendChild(s);
    b.addEventListener("click", function () {
      if (atualI) atualI.classList.remove("atual");
      atualI = b;
      if (!b.classList.contains("ganha")) vistosI++;
      b.classList.remove("gira"); void b.offsetWidth;
      b.classList.add("ganha", "atual", "gira");
      vibra(15);
      [0, 4, 7].forEach(function (k, j) { nota(392 * Math.pow(2, (k + i * 2) / 12), 0.22, 0.04, "square", j * 0.08); });
      $("ins-titulo").textContent = p.titulo;
      digita($("ins-frase"), p.texto);
      contaIns();
    });
    $("insignias").appendChild(b);
  });
  function contaIns() {
    var n = C.insignias.length;
    $("ins-conta").textContent = vistosI === n ? C.insigniasCompletas : vistosI + " de " + n + " insígnias";
    $("insignias").classList.toggle("completa", vistosI === n);
  }
  $("ins-titulo").textContent = "Suas insígnias";
  $("ins-frase").textContent = "Toca em cada uma pra ganhar.";
  contaIns();

  /* ---------- 5. QUILOMETRAGEM ---------- */
  var inicio = new Date(C.conhecemos), modo = 0, seg = C.musica.segundos;
  $("km-desde").textContent = dataExtenso(inicio);
  var LUA = 27.321661 * 86400; // uma volta da Lua em torno da Terra
  function hms(r) { return Math.floor(r / 3600) + "h " + dois(Math.floor(r / 60) % 60) + "min " + dois(Math.floor(r % 60)) + "s"; }
  var MODOS = [
    function (s) { return [Math.floor(s / 86400), "dias", "e mais " + hms(s % 86400)]; },
    function (s) { var r = s % seg; return [Math.floor(s / seg), "vezes “" + C.musica.titulo + "” sem parar", "a atual tá em " + Math.floor(r / 60) + "min " + dois(Math.floor(r % 60)) + "s"]; },
    function (s) { return [Math.floor(s / LUA), "voltas da Lua na Terra", "a atual tem " + Math.floor(s % LUA / 86400) + " dias e " + hms(s % LUA % 86400)]; }
  ];
  var marcas = "";
  for (var mk = 0; mk <= 20; mk++) {
    var ang = Math.PI * (1 - mk / 20), grande = mk % 5 === 0, r1 = grande ? 104 : 114;
    marcas += '<path d="M' + (150 + r1 * Math.cos(ang)).toFixed(1) + " " + (160 - r1 * Math.sin(ang)).toFixed(1) + "L" + (150 + 124 * Math.cos(ang)).toFixed(1) + " " + (160 - 124 * Math.sin(ang)).toFixed(1) + '" stroke-width="' + (grande ? 5 : 2) + '"/>';
  }
  $("painel-marcas").innerHTML = marcas;
  var tambores = $("tambores"), rolos = [];
  function mostraNumero(n) {
    var t = String(n).padStart(4, "0");
    if (rolos.length !== t.length) {
      tambores.textContent = "";
      rolos = t.split("").map(function () {
        var c = el("span", "tambor"), f = el("i");
        for (var d = 0; d < 10; d++) f.appendChild(el("b", null, d));
        c.appendChild(f);
        tambores.appendChild(c);
        return f;
      });
      tambores.style.setProperty("--n", t.length);
      void tambores.offsetWidth;
    }
    rolos.forEach(function (f, i) { f.style.transform = "translateY(" + (-10 * t[i]) + "%)"; });
  }
  function atualiza() {
    var s = Math.max(0, (Date.now() - inicio.getTime()) / 1000), m = MODOS[modo](s);
    mostraNumero(m[0]);
    $("tambor-nome").textContent = m[1];
    $("painel-resto").textContent = m[2];
    $("painel").setAttribute("aria-label", m[0] + " " + m[1] + ". Trocar a unidade.");
    $("ponteiro").style.transform = "rotate(" + (-88 + (Math.floor(s) % 60) / 59 * 176).toFixed(1) + "deg)";
  }
  $("painel").addEventListener("click", function () {
    modo = (modo + 1) % MODOS.length;
    vibra(15);
    ronco(0.6, 0.12);
    atualiza();
  });
  atualiza();
  setInterval(atualiza, 1000);

  /* ---------- coisas perdidas ---------- */
  var achou = (le("achados") || []).filter(function (k) { return C.perdidos.some(function (p) { return p[0] === k; }); });
  var prateleira = {};
  C.perdidos.forEach(function (p) {
    var s = el("span", "achado");
    s.appendChild(icone("p-" + p[0]));
    s.setAttribute("role", "img");
    $("achados").appendChild(s);
    prateleira[p[0]] = s;
  });
  function contaAchados() {
    C.perdidos.forEach(function (p) {
      var tem = achou.indexOf(p[0]) >= 0;
      prateleira[p[0]].classList.toggle("tem", tem);
      prateleira[p[0]].setAttribute("aria-label", tem ? p[1] : "ainda perdido");
    });
    var n = achou.length, t = C.perdidos.length;
    $("achados-conta").textContent = n === t ? "Achou tudo. Deve ser a primeira vez." :
      n === 0 ? "Você deixou " + t + " coisas caírem no caminho. Olha na beira da pista." :
      "Achou " + n + " de " + t + ". O resto ainda tá na beira da pista.";
  }
  function perdido(chave) {
    var p = C.perdidos.filter(function (x) { return x[0] === chave; })[0];
    if (!p || achou.indexOf(chave) >= 0) return null;
    var b = el("button", "perdido");
    b.type = "button";
    b.setAttribute("aria-label", "Pegar " + p[1]);
    b.appendChild(icone("p-" + chave));
    b.addEventListener("click", function () {
      if (b.classList.contains("pego")) return;
      achou.push(chave);
      guarda("achados", achou);
      b.classList.add("pego");
      vibra(25);
      [659, 880, 1319].forEach(function (f, i) { nota(f, 0.2, 0.05, "square", i * 0.07); });
      avisa("Achou " + p[1] + ". " + achou.length + " de " + C.perdidos.length + ".");
      contaAchados();
      setTimeout(function () { b.remove(); }, 700);
    });
    return b;
  }
  contaAchados();

  /* ---------- encerramento ---------- */
  $("fim-frase").textContent = C.despedida;
  if (C.assinatura) $("fim-assina").textContent = C.assinatura;
  $("fim-topo").addEventListener("click", function () { ronco(1, 0.15); window.scrollTo({ top: 0, behavior: reduzido ? "auto" : "smooth" }); });

  window.UTIL = { el: el, icone: icone, dois: dois, dataExtenso: dataExtenso, digita: digita, vibra: vibra, reduzido: reduzido, tela: tela, anima: anima, guarda: guarda, le: le, perdido: perdido };
})();
