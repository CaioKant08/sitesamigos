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
  function dois(n) { return String(n).padStart(2, "0"); }
  var MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  function dataExtenso(d) { return d.getDate() + " de " + MESES[d.getMonth()] + " de " + d.getFullYear(); }
  function milhar(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "."); }
  function vibra(ms) { if (navigator.vibrate) navigator.vibrate(ms); }
  function aoVer(alvo, limite, fn) {
    if (!("IntersectionObserver" in window)) { fn(); return; }
    var o = new IntersectionObserver(function (e) {
      if (e[0].isIntersecting) { o.disconnect(); fn(); }
    }, { threshold: limite });
    o.observe(alvo);
  }
  var reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // texto aparecendo letra por letra
  function digita(alvo, texto, aoFim) {
    var inicio = performance.now(), dur = reduzido ? 1 : Math.max(900, texto.length * 38);
    var ficha = (alvo._digita = {});
    (function quadro() {
      if (alvo._digita !== ficha) return;
      var f = Math.min(1, (performance.now() - inicio) / dur);
      alvo.textContent = texto.slice(0, Math.round(f * texto.length));
      if (f < 1) requestAnimationFrame(quadro);
      else if (aoFim) aoFim();
    })();
    return dur;
  }

  /* ---------- 1. ABERTURA ---------- */
  // letras desenhadas com listras, uma dentro da outra
  var LETRAS = {
    M: [84, "M0 90V21A21 21 0 0 1 42 21V90M42 21A21 21 0 0 1 84 21V90"],
    U: [56, "M0 0V62A28 28 0 0 0 56 62V0"],
    S: [56, "M54 0H22.500A22.500 22.500 0 0 0 22.500 45H33.500A22.500 22.500 0 0 1 33.500 90H2"]
  };
  (function letreiro() {
    var alvo = $("letreiro");
    alvo.setAttribute("aria-label", C.apelido);
    var serve = (C.capa || []).join("").split("").every(function (l) { return LETRAS[l]; });
    if (!C.capa || !serve) { alvo.textContent = C.apelido; return; }
    var T = 26, d = "", larg = 0, y = T / 2;
    C.capa.forEach(function (linha) {
      var x = T / 2;
      linha.split("").forEach(function (l) {
        d += '<path pathLength="1" transform="translate(' + x + " " + y + ')" d="' + LETRAS[l][1] + '"/>';
        x += LETRAS[l][0] + T + 6;
      });
      larg = Math.max(larg, x - T / 2 - 6);
      y += 90 + T + 8;
    });
    var alt = y - T / 2 - 8;
    var camadas = [[26, "#6e1423"], [18, "#d99a1c"], [11, "#f3e8cf"], [4.5, "#1f5a3a"]];
    alvo.innerHTML = '<svg viewBox="0 0 ' + larg + " " + alt + '" aria-hidden="true">' + camadas.map(function (c, i) {
      return '<g fill="none" stroke="' + c[1] + '" stroke-width="' + c[0] + '" style="--c:' + i + '">' + d + "</g>";
    }).join("") + "</svg>";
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
  function tocar() {
    if (!audio.src) audio.src = C.musica.arquivo;
    audio.volume = 1;
    var p = audio.play();
    if (p && p.catch) p.catch(function () { botaoSom.classList.remove("tocando"); });
    botaoSom.classList.add("tocando");
  }
  function pausar() { audio.pause(); botaoSom.classList.remove("tocando"); }
  botaoSom.addEventListener("click", function () {
    if (audio.paused) { tocar(); avisa(nomeMusica); }
    else { pausar(); avisa("música pausada"); }
  });
  // abaixa a musica enquanto um instrumento toca. O iPhone nao deixa mudar o
  // volume pelo site, entao la a musica pausa e volta sozinha.
  var abaixaTempo = 0, pausouPorSom = false;
  function abaixa(ms) {
    if (audio.paused && !pausouPorSom) return;
    audio.volume = 0.15;
    if (audio.volume > 0.5 && !audio.paused) { audio.pause(); pausouPorSom = true; }
    clearTimeout(abaixaTempo);
    abaixaTempo = setTimeout(function () {
      audio.volume = 1;
      if (pausouPorSom) {
        pausouPorSom = false;
        if (botaoSom.classList.contains("tocando")) audio.play().catch(function () {});
      }
    }, ms || 1500);
  }
  window.SOM = {
    tocar: tocar, pausar: pausar, abaixa: abaixa, ctx: audioCtx,
    tocando: function () { return !audio.paused || (pausouPorSom && botaoSom.classList.contains("tocando")); }
  };

  $("ab-entrar").addEventListener("click", function () {
    var ab = $("abertura");
    if (ab.classList.contains("tocando")) return;
    tocar();
    audioCtx();
    ab.classList.add("tocando");
    setTimeout(function () {
      window.scrollTo(0, 0);
      ab.classList.add("saindo");
      botaoSom.hidden = false;
      document.body.classList.remove("trancado");
      document.body.removeAttribute("data-caio-pausa");
      setTimeout(function () { ab.remove(); avisa(nomeMusica); }, reduzido ? 50 : 850);
    }, reduzido ? 100 : 1700);
  });

  /* ---------- 2. CAIXA DE DISCOS ---------- */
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

  var meio = total > 12 ? Math.ceil(total / 2) : total;
  [[0, meio, "lado A"], [meio, total, "lado B"]].forEach(function (lado) {
    if (lado[0] === lado[1]) return;
    var bloco = el("div", "lado");
    var cab = el("div", "lado-cab");
    cab.appendChild(el("b", null, lado[2]));
    var pos = el("span", null, "1/" + (lado[1] - lado[0]));
    cab.appendChild(pos);
    bloco.appendChild(cab);
    var trilho = el("div", "trilho");

    fotos.slice(lado[0], lado[1]).forEach(function (f, k) {
      var i = lado[0] + k;
      var fig = f.fig = el("div", "disco");
      fig.dataset.i = i;
      fig.style.setProperty("--p", (f.w / f.h).toFixed(4));
      fig.appendChild(el("span", "vinil disco-vinil"));

      var vira = el("div", "disco-vira");
      var frente = el("button", "disco-frente");
      frente.type = "button";
      frente.setAttribute("aria-label", "Virar o disco: " + f.leg);
      var img = new Image(f.w, f.h);
      img.loading = "lazy";
      img.decoding = "async";
      img.alt = f.leg;
      img.src = f.src;
      frente.appendChild(img);
      vira.appendChild(frente);

      var verso = el("div", "disco-verso");
      verso.appendChild(el("span", "verso-num", "disco " + (i + 1) + " de " + total));
      verso.appendChild(el("strong", null, f.leg));
      var amplia = el("button", "verso-amplia", "ampliar");
      amplia.type = "button";
      amplia.addEventListener("click", function (e) { e.stopPropagation(); abreZoom(f); });
      verso.appendChild(amplia);
      verso.inert = true;
      vira.appendChild(verso);
      fig.appendChild(vira);
      fig.appendChild(el("p", "disco-leg", f.leg));

      vira.addEventListener("click", function () {
        revela(i);
        var v = fig.classList.toggle("virada");
        verso.inert = !v;
        frente.inert = v;
      });
      trilho.appendChild(fig);
      if (obsFotos) obsFotos.observe(fig);
    });

    trilho.addEventListener("scroll", function () {
      var fs = trilho.children, centro = trilho.scrollLeft + trilho.clientWidth / 2, melhor = 0, dist = 1e9;
      for (var k = 0; k < fs.length; k++) {
        var d = Math.abs(fs[k].offsetLeft + fs[k].offsetWidth / 2 - centro);
        if (d < dist) { dist = d; melhor = k; }
      }
      if (trilho.scrollLeft + trilho.clientWidth >= trilho.scrollWidth - 4) melhor = fs.length - 1;
      pos.textContent = (melhor + 1) + "/" + fs.length;
    }, { passive: true });
    bloco.appendChild(trilho);
    $("lados").appendChild(bloco);
  });
  if (!obsFotos) fotos.forEach(function (f, i) { revela(i); });
  contaAlbum();

  /* ---------- 3. ENCARTE ---------- */
  $("enc-nome").textContent = C.nome + ", o " + C.apelido;
  C.instrumentos.forEach(function (ins) {
    var b = el("button", "inst");
    b.type = "button";
    b.appendChild(el("b", null, ins.nome));
    if (ins.nota) b.appendChild(el("small", null, ins.nota));
    b.addEventListener("click", function () {
      window.INSTRUMENTOS.amostra(ins.som);
      b.classList.remove("vibra"); void b.offsetWidth; b.classList.add("vibra");
    });
    $("enc-inst").appendChild(b);
  });
  C.encarte.forEach(function (l) {
    var d = el("div");
    d.appendChild(el("dt", null, l[0]));
    d.appendChild(el("dd", null, l[1]));
    $("enc-dados").appendChild(d);
  });
  C.notas.forEach(function (n) { $("enc-notas").appendChild(el("p", null, n)); });

  /* ---------- 3b. FAIXAS ---------- */
  var vitrola = $("vitrola"), linhas = [];
  C.faixas.forEach(function (fx, i) {
    var li = el("li", "faixa");
    var b = el("button", "faixa-botao");
    b.type = "button";
    b.setAttribute("aria-expanded", "false");
    b.appendChild(el("span", "faixa-play"));
    b.appendChild(el("b", null, "faixa " + (i + 1)));
    b.appendChild(el("span", "faixa-ano", fx.ano));
    li.appendChild(b);
    var caixa = el("div", "faixa-texto");
    var p = el("p");
    // o texto inteiro reserva o espaco; o que aparece e digitado por cima
    var molde = el("p", "molde", fx.texto);
    molde.setAttribute("aria-hidden", "true");
    caixa.appendChild(molde);
    caixa.appendChild(p);
    li.appendChild(caixa);
    var barra = el("i", "faixa-barra");
    li.appendChild(barra);
    linhas.push(li);

    b.addEventListener("click", function () {
      linhas.forEach(function (o) {
        o.classList.remove("rodando");
        if (o !== li) o.lastChild.style.transition = "none";
      });
      li.classList.add("aberta", "rodando");
      b.setAttribute("aria-expanded", "true");
      vitrola.classList.add("rodando");
      vitrola.style.setProperty("--agulha", (17 + i * 7) + "deg");
      p.textContent = "";
      barra.style.transition = "none";
      barra.style.transform = "scaleX(0)";
      void barra.offsetWidth;
      vibra(20);
      var dur = digita(p, fx.texto, function () {
        if (!li.classList.contains("rodando")) return;
        li.classList.remove("rodando");
        li.classList.add("ouvida");
        vitrola.classList.remove("rodando");
      });
      barra.style.transition = "transform " + dur + "ms linear";
      barra.style.transform = "scaleX(1)";
    });
    $("lista-faixas").appendChild(li);
  });

  /* ---------- 4. CONTADOR ---------- */
  var inicio = new Date(C.conhecemos);
  $("ct-desde").textContent = dataExtenso(inicio);
  var placar = $("placar"), modo = 0, seg = C.musica.segundos;
  var MODOS = [
    function (s) { return [[milhar(Math.floor(s / 86400)), "dias"], [dois(Math.floor(s / 3600) % 24), "horas"], [dois(Math.floor(s / 60) % 60), "minutos"], [dois(s % 60), "segundos"]]; },
    function (s) { return [[milhar(Math.floor(s / 5400)), "partidas de 90 minutos"], [Math.floor(s / 60) % 90, "min da atual"], [dois(s % 60), "segundos"]]; },
    function (s) { return [[milhar(Math.floor(s / seg)), "vezes “" + C.musica.titulo + "” sem parar"], [Math.floor((s % seg) / 60), "min da atual"], [dois((s % seg) % 60), "segundos"]]; }
  ];
  var celulas = [];
  function segundos() { return Math.max(0, Math.floor((Date.now() - inicio.getTime()) / 1000)); }
  function atualiza() {
    MODOS[modo](segundos()).forEach(function (c, i) { if (celulas[i]) celulas[i].textContent = c[0]; });
  }
  function montaPlacar() {
    placar.textContent = "";
    celulas = MODOS[modo](segundos()).map(function (c, i) {
      var cel = el("span", "cel" + (i === 0 ? " cel-grande" : ""));
      var n = el("b");
      cel.appendChild(n);
      cel.appendChild(el("span", null, c[1]));
      placar.appendChild(cel);
      return n;
    });
    atualiza();
  }
  placar.addEventListener("click", function () {
    modo = (modo + 1) % MODOS.length;
    placar.classList.add("trocando");
    vibra(15);
    setTimeout(function () { montaPlacar(); placar.classList.remove("trocando"); }, 180);
  });
  montaPlacar();
  setInterval(atualiza, 1000);

  /* ---------- 8. VITRAL ---------- */
  $("fim-frase").textContent = C.despedida;
  if (C.assinatura) $("fim-assina").textContent = C.assinatura;
  var vitral = $("vitral");
  var vidros = fotos.map(function (f, i) {
    var v = el("button", "vidro");
    v.type = "button";
    v.style.setProperty("--i", i);
    v.setAttribute("aria-label", "Foto: " + f.leg);
    var img = new Image();
    img.loading = "lazy";
    img.alt = "";
    img.src = f.src;
    v.appendChild(img);
    v.addEventListener("click", function () {
      if (!f.vista) revela(i);
      else abreZoom(f);
    });
    vitral.appendChild(v);
    return v;
  });
  function acende() {
    vidros.forEach(function (v, i) { v.classList.toggle("aceso", fotos[i].vista); });
    $("fim-conta").textContent = vistas === total
      ? "vitral completo, " + total + " de " + total
      : vistas + " de " + total + " vidros acesos";
  }
  aoContar.push(acende);
  acende();
  aoVer(vitral, 0.3, function () { vitral.classList.add("aberto"); });
  $("fim-topo").addEventListener("click", function () { window.scrollTo({ top: 0, behavior: reduzido ? "auto" : "smooth" }); });

  window.UTIL = { el: el, dois: dois, dataExtenso: dataExtenso, digita: digita, vibra: vibra, reduzido: reduzido };
})();
