/* Monta o site a partir do conteudo.js */
(function () {
  var C = window.CONTEUDO;
  var $ = function (id) { return document.getElementById(id); };

  function el(tag, classe, texto) {
    var e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texto != null) e.textContent = texto;
    return e;
  }
  // desenho guardado no <defs> do index.html
  function icone(id, w, h) {
    var s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("viewBox", "0 0 " + w + " " + h);
    s.setAttribute("aria-hidden", "true");
    s.innerHTML = '<use href="#' + id + '"/>';
    return s;
  }
  function dois(n) { return String(n).padStart(2, "0"); }
  var MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  function dataExtenso(d) { return d.getDate() + " de " + MESES[d.getMonth()] + " de " + d.getFullYear(); }
  function milhar(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "."); }
  function vibra(ms) { if (navigator.vibrate) navigator.vibrate(ms); }
  var reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // texto aparecendo letra por letra
  function digita(alvo, texto) {
    var inicio = performance.now(), dur = reduzido ? 1 : Math.max(700, texto.length * 32);
    var ficha = (alvo._digita = {});
    (function quadro() {
      if (alvo._digita !== ficha) return;
      var f = Math.min(1, (performance.now() - inicio) / dur);
      alvo.textContent = texto.slice(0, Math.round(f * texto.length));
      if (f < 1) requestAnimationFrame(quadro);
    })();
  }

  /* ---------- 1. ABERTURA ---------- */
  // a palavra de baixo e cortada em tiras, e cada tira balanca como reflexo
  (function titulo() {
    var alvo = $("ab-titulo"), tiras = "", cortes = "", N = 14, ALT = 164;
    alvo.setAttribute("aria-label", C.apelido);
    function palavra(t, y) { return '<text x="0" y="' + y + '" textLength="320" lengthAdjust="spacingAndGlyphs">' + t + "</text>"; }
    for (var i = 0; i < N; i++) {
      var y = 130 + i * ALT / N;
      cortes += '<clipPath id="tira' + i + '"><rect x="-30" y="' + y + '" width="380" height="' + (ALT / N + 0.4) + '"/></clipPath>';
      tiras += '<g class="faixa-agua" style="--i:' + (i + 1) + '"><g clip-path="url(#tira' + i + ')">' + palavra(C.capa[1], 284) + "</g></g>";
    }
    alvo.innerHTML = '<svg viewBox="0 0 320 290" aria-hidden="true"><defs>' + cortes +
      '<clipPath id="fora"><rect x="-30" y="-60" width="380" height="186"/></clipPath></defs>' +
      '<g clip-path="url(#fora)"><g class="ab-cima">' + palavra(C.capa[0], 116) + '</g></g><g class="ab-baixo">' + tiras + "</g></svg>";
  })();
  $("ab-nome").textContent = C.nome;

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

  var audio = $("musica"), botaoSom = $("som"), aviso = $("som-aviso"), avisoTempo = 0;
  function avisa(texto) {
    aviso.textContent = texto;
    aviso.classList.add("visivel");
    clearTimeout(avisoTempo);
    avisoTempo = setTimeout(function () { aviso.classList.remove("visivel"); }, 2600);
  }
  var nomeMusica = "♪ " + C.musica.titulo + ", " + C.musica.artista;
  var aoTocar = []; // quem precisa parar quando a musica do site volta (o beat)
  function tocar() {
    if (!audio.src) audio.src = C.musica.arquivo;
    audio.volume = 1;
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
    tocar: tocar, pausar: pausar, ctx: audioCtx,
    tocando: function () { return !audio.paused; },
    aoTocar: function (f) { aoTocar.push(f); }
  };

  $("ab-entrar").addEventListener("click", function () {
    var ab = $("abertura");
    if (ab.classList.contains("mergulhando")) return;
    tocar();
    audioCtx();
    ab.classList.add("mergulhando");
    setTimeout(function () {
      // a agua cobriu tudo; agora ela recua e mostra a praia
      window.scrollTo(0, 0);
      ab.classList.add("saindo");
      ab.classList.remove("mergulhando");
      $("ab-titulo").remove();
      ab.querySelector(".ab-pe").remove();
      botaoSom.hidden = false;
      $("fundo").hidden = false;
      document.body.classList.remove("trancado");
      setTimeout(function () {
        ab.remove();
        document.body.removeAttribute("data-caio-pausa");
        avisa(nomeMusica);
        // so agora as fotos comecam a ser reveladas
        fotos.forEach(function (f, i) { if (obsFotos) obsFotos.observe(f.fig); else revela(i); });
      }, reduzido ? 50 : 1250);
    }, reduzido ? 100 : 1250);
  });

  /* ---------- 2. VARAL ---------- */
  var fotos = C.fotos.map(function (f) { return { src: "fotos/" + f[0], leg: f[1], w: f[2], h: f[3], vista: false }; });
  var total = fotos.length, vistas = 0, aoContar = [];
  function contaAlbum() {
    $("album-conta").textContent = vistas + "/" + total;
    aoContar.forEach(function (f) { f(); });
  }
  function revela(i) {
    if (fotos[i].vista) return;
    fotos[i].vista = true;
    fotos[i].fig.classList.add("revelada");
    vistas++;
    contaAlbum();
  }
  var obsFotos = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) { revela(+e.target.dataset.i); obsFotos.unobserve(e.target); }
    });
  }, { threshold: 0.6 }) : null;

  function abreZoom(f) {
    $("zoom-img").src = f.src;
    $("zoom-img").alt = f.leg;
    $("zoom-leg").textContent = f.leg;
    $("zoom").hidden = false;
  }
  $("zoom").addEventListener("click", function () { $("zoom").hidden = true; });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") $("zoom").hidden = true; });

  var trilho = $("trilho");
  fotos.forEach(function (f, i) {
    var fig = f.fig = el("div", "roupa");
    fig.dataset.i = i;
    fig.style.setProperty("--p", (f.w / f.h).toFixed(4));
    var pano = el("div", "pano"), vira = el("div", "vira");
    var frente = el("button", "frente");
    frente.type = "button";
    frente.setAttribute("aria-label", "Virar a foto: " + f.leg);
    var img = new Image(f.w, f.h);
    img.loading = "lazy";
    img.decoding = "async";
    img.alt = f.leg;
    img.src = f.src;
    frente.appendChild(img);
    vira.appendChild(frente);

    var verso = el("div", "verso");
    verso.appendChild(el("span", null, "foto " + (i + 1) + " de " + total));
    verso.appendChild(el("strong", null, f.leg));
    var amplia = el("button", "verso-amplia", "ampliar");
    amplia.type = "button";
    amplia.addEventListener("click", function (e) { e.stopPropagation(); abreZoom(f); });
    verso.appendChild(amplia);
    verso.inert = true;
    vira.appendChild(verso);
    pano.appendChild(vira);
    fig.appendChild(pano);
    fig.appendChild(el("p", "roupa-leg", f.leg));
    vira.addEventListener("click", function () {
      revela(i);
      var v = fig.classList.toggle("virada");
      verso.inert = !v;
      frente.inert = v;
    });
    trilho.appendChild(fig);
  });
  function posicao() {
    var fs = trilho.children, centro = trilho.scrollLeft + trilho.clientWidth / 2, melhor = 0, dist = 1e9;
    for (var k = 0; k < fs.length; k++) {
      var d = Math.abs(fs[k].offsetLeft + fs[k].offsetWidth / 2 - centro);
      if (d < dist) { dist = d; melhor = k; }
    }
    if (trilho.scrollLeft > 0 && trilho.scrollLeft + trilho.clientWidth >= trilho.scrollWidth - 4) melhor = fs.length - 1;
    $("varal-pos").textContent = (melhor + 1) + " de " + total;
  }
  trilho.addEventListener("scroll", posicao, { passive: true });
  posicao();
  contaAlbum();

  /* ---------- 3. COLAR ---------- */
  var joia = $("joia"), vistosP = 0, atualP = null;
  // onde cada pingente pende na corrente, em % da caixa
  var LUGARES = [[10.5, 18], [25, 43], [41, 60], [59, 60], [75, 43], [89.5, 18]];
  C.pingentes.forEach(function (p, i) {
    var b = el("button", "pingente");
    b.type = "button";
    b.setAttribute("aria-label", p.titulo);
    b.style.setProperty("--x", LUGARES[i][0] + "%");
    b.style.setProperty("--y", LUGARES[i][1] + "%");
    var disco = el("span");
    disco.appendChild(icone("i-" + p.icone, 40, 40));
    b.appendChild(disco);
    b.addEventListener("click", function () {
      if (atualP) atualP.classList.remove("atual");
      atualP = b;
      if (!b.classList.contains("visto")) vistosP++;
      b.classList.remove("balanca"); void b.offsetWidth;
      b.classList.add("visto", "atual", "balanca");
      vibra(12);
      tilinta(i);
      $("pl-titulo").textContent = p.titulo;
      digita($("pl-texto"), p.texto);
      contaJoia();
    });
    joia.appendChild(b);
  });
  function contaJoia() {
    var n = C.pingentes.length, ok = vistosP === n;
    $("conta-joia").textContent = ok ? "Colar completo." : vistosP + " de " + n + " pingentes";
    $("descricao").classList.toggle("completa", ok);
  }
  // som de metal fininho
  function tilinta(i) {
    var a = audioCtx();
    if (!a) return;
    var t = a.currentTime, f = [1318, 1480, 1661, 1760, 1976, 2217][i % 6];
    [1, 2.76, 5.4].forEach(function (m, k) {
      var o = a.createOscillator(), g = a.createGain();
      o.frequency.value = f * m;
      g.gain.setValueAtTime(0.09 / (k + 1), t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7 / (k + 1));
      o.connect(g); g.connect(a.destination);
      o.start(t); o.stop(t + 0.8);
    });
  }
  $("pl-titulo").textContent = C.nome;
  $("pl-texto").textContent = "Toca num pingente.";
  $("descricao").textContent = C.descricao;
  contaJoia();

  /* ---------- 7. CONTADOR ---------- */
  var inicio = new Date(C.conhecemos);
  $("ct-desde").textContent = dataExtenso(inicio);
  var tanque = $("tanque"), modo = 0, seg = C.musica.segundos;
  var MARE = 44714; // de uma mare alta ate a outra: 12h 25min 14s
  var MODOS = [
    function (s) { return [[milhar(Math.floor(s / 86400)), "dias"], [dois(Math.floor(s / 3600) % 24), "horas"], [dois(Math.floor(s / 60) % 60), "minutos"], [dois(s % 60), "segundos"]]; },
    function (s) { var r = s % MARE; return [[milhar(Math.floor(s / MARE)), "marés altas"], [dois(Math.floor(r / 3600)), "horas da atual"], [dois(Math.floor(r / 60) % 60), "minutos"], [dois(r % 60), "segundos"]]; },
    function (s) { var r = s % seg; return [[milhar(Math.floor(s / seg)), "vezes “" + C.musica.titulo + "” sem parar"], [Math.floor(r / 60), "min da atual"], [dois(r % 60), "segundos"]]; }
  ];
  var celulas = [];
  function segundos() { return Math.max(0, Math.floor((Date.now() - inicio.getTime()) / 1000)); }
  function atualiza() {
    var s = segundos();
    MODOS[modo](s).forEach(function (c, i) { if (celulas[i] && celulas[i].textContent !== String(c[0])) celulas[i].textContent = c[0]; });
    // a agua sobe um pouco por segundo e esvazia a cada minuto
    $("tanque-agua").style.transform = "translateY(" + (-(6 + (s % 60) / 59 * 80)).toFixed(1) + "%)";
  }
  function montaTanque() {
    var nums = $("tanque-nums");
    nums.textContent = "";
    celulas = MODOS[modo](segundos()).map(function (c, i) {
      var cel = el("span", "num" + (i === 0 ? " num-grande" + (String(c[0]).length > 5 ? " num-longo" : "") : "")), n = el("b");
      cel.appendChild(n);
      cel.appendChild(el("span", null, c[1]));
      nums.appendChild(cel);
      return n;
    });
    atualiza();
  }
  tanque.addEventListener("click", function () {
    modo = (modo + 1) % MODOS.length;
    tanque.classList.add("trocando");
    vibra(15);
    setTimeout(function () { montaTanque(); tanque.classList.remove("trocando"); }, 180);
  });
  montaTanque();
  setInterval(atualiza, 1000);

  /* ---------- 11. ENCERRAMENTO ---------- */
  $("fim-frase").textContent = C.despedida;
  if (C.assinatura) $("fim-assina").textContent = C.assinatura;
  var boias = [];
  fotos.forEach(function (f, i) {
    [$("fim-fotos"), $("fim-reflexo")].forEach(function (lugar, k) {
      var b = el(k ? "span" : "button", "boia");
      b.style.setProperty("--r", [-5, 3, -2, 4, -3, 6][i % 6] + "deg");
      var img = new Image();
      img.loading = "lazy";
      img.alt = "";
      img.src = f.src;
      b.appendChild(img);
      if (!k) {
        b.type = "button";
        b.setAttribute("aria-label", "Foto: " + f.leg);
        b.addEventListener("click", function () { if (f.vista) abreZoom(f); else revela(i); });
      }
      boias.push([b, f]);
      lugar.appendChild(b);
    });
  });
  function acende() {
    boias.forEach(function (b) { b[0].classList.toggle("vista", b[1].vista); });
    $("fim-conta").textContent = vistas === total ? "Varal completo, " + total + " de " + total + "." : vistas + " de " + total + " fotos. Toca nas que faltam.";
  }
  aoContar.push(acende);
  acende();
  $("fim-topo").addEventListener("click", function () { window.scrollTo({ top: 0, behavior: reduzido ? "auto" : "smooth" }); });

  /* ---------- profundimetro ---------- */
  var secoes = [].slice.call(document.querySelectorAll("main section")), marcado = -1, pedido = false;
  function mede() {
    pedido = false;
    var meio = window.innerHeight / 2, antes = null, m = 0;
    for (var i = 0; i < secoes.length; i++) {
      var r = secoes[i].getBoundingClientRect(), c = (r.top + r.bottom) / 2, f = +secoes[i].dataset.fundo;
      if (c >= meio) { m = antes ? antes.f + (f - antes.f) * (meio - antes.c) / (c - antes.c) : f; break; }
      antes = { c: c, f: f };
      m = f;
    }
    m = Math.round(m);
    if (m === marcado) return;
    marcado = m;
    $("fundo-m").textContent = m;
    $("fundo").classList.toggle("raso", m < 1);
  }
  window.addEventListener("scroll", function () { if (!pedido) { pedido = true; requestAnimationFrame(mede); } }, { passive: true });
  mede();

  window.UTIL = { el: el, icone: icone, dois: dois, dataExtenso: dataExtenso, digita: digita, vibra: vibra, reduzido: reduzido };
})();
