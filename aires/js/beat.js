/* BEAT DO FUNDO DO MAR
   Mesa de batida com 4 bichos e 8 tempos. Os sons sao gerados na hora (Web Audio).
   As bolinhas douradas mostram a levada escolhida; completar faz o cardume passar. */
(function () {
  var U = window.UTIL, $ = function (id) { return document.getElementById(id); };
  var BICHOS = [
    { id: "aguaviva", nome: "água-viva", cor: "#8fe0dc" },
    { id: "caranguejo", nome: "caranguejo", cor: "#f0755a" },
    { id: "polvo", nome: "polvo", cor: "#d08ac0" },
    { id: "baleia", nome: "baleia", cor: "#7fc0ea" }
  ];
  // tempos (0 a 7) de cada bicho em cada levada. bpm e gingado mudam junto
  var LEVADAS = [
    { nome: "boom bap", bpm: 88, ginga: 0.16, notas: [[0, 3, 6], [0, 1, 2, 3, 4, 5, 6, 7], [2, 6], [0, 4, 5]] },
    { nome: "trap", bpm: 72, ginga: 0, notas: [[0, 2, 5], [0, 1, 2, 3, 5, 6, 7], [4], [0, 3, 7]] }
  ];
  var MELODIA = [69, 72, 76, 74, 72, 67, 64, 67];
  var N = 8, ligadas = BICHOS.map(function () { return []; });
  var levada = 0, tocando = false, passo = 0, proximo = 0, relogio = 0, musicaTocava = false, feitas = {}, fila = [];
  var palco = $("palco"), play = $("beat-play"), msg = $("beat-msg"), figuras = [], celulas = [], saida = null, ruido = null;

  /* ---------- sons ---------- */
  function destino(a) {
    if (!saida) { saida = a.createDynamicsCompressor(); saida.connect(a.destination); }
    return saida;
  }
  function chiado(a, t, dur, vol, filtro, freq) {
    if (!ruido) {
      ruido = a.createBuffer(1, a.sampleRate * 0.5, a.sampleRate);
      var d = ruido.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    var s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = ruido; f.type = filtro; f.frequency.value = freq;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(destino(a));
    s.start(t); s.stop(t + dur + 0.02);
  }
  function tom(a, t, tipo, de, ate, queda, dur, vol) {
    var o = a.createOscillator(), g = a.createGain();
    o.type = tipo;
    o.frequency.setValueAtTime(de, t);
    o.frequency.exponentialRampToValueAtTime(ate, t + queda);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(destino(a));
    o.start(t); o.stop(t + dur + 0.02);
  }
  function som(b, t, p) {
    var a = window.SOM.ctx();
    if (!a) return;
    if (b === 0) { // agua-viva: sininho
      var f = 440 * Math.pow(2, (MELODIA[p] - 69) / 12);
      tom(a, t, "sine", f, f, 0.01, 0.7, 0.2);
      tom(a, t, "triangle", f * 2, f * 2, 0.01, 0.28, 0.08);
    }
    if (b === 1) chiado(a, t, 0.055, 0.28, "highpass", 7500); // caranguejo: chimbal
    if (b === 2) { chiado(a, t, 0.19, 0.6, "bandpass", 1900); tom(a, t, "triangle", 230, 150, 0.06, 0.13, 0.4); } // polvo: caixa
    if (b === 3) { tom(a, t, "sine", 165, 47, 0.09, 0.62, 0.95); tom(a, t, "triangle", 110, 55, 0.06, 0.16, 0.28); } // baleia: grave
  }

  /* ---------- palco e grade ---------- */
  function pula(b) {
    var f = figuras[b];
    f.classList.remove("bate"); void f.offsetWidth; f.classList.add("bate");
  }
  BICHOS.forEach(function (b, i) {
    var f = U.el("button", "bicho");
    f.type = "button";
    f.appendChild(U.icone("b-" + b.id, 128, 84));
    f.appendChild(document.createTextNode(b.nome));
    f.setAttribute("aria-label", "Ouvir " + b.nome);
    f.addEventListener("click", function () {
      var a = window.SOM.ctx();
      if (a) som(i, a.currentTime + 0.01, 2);
      pula(i);
    });
    palco.appendChild(f);
    figuras.push(f);
  });
  for (var k = 0; k < 9; k++) {
    var peixe = U.icone("b-peixe", 40, 22);
    peixe.style.left = (k * 23) + "px";
    peixe.style.top = ((k * 37) % 50) + "px";
    $("cardume").appendChild(peixe);
  }

  function liga(b, p, sim) {
    ligadas[b][p] = sim;
    celulas[b][p].classList.toggle("ligada", sim);
    celulas[b][p].setAttribute("aria-pressed", sim ? "true" : "false");
  }
  var pintando = null; // { valor, ult }: arrastar pro lado pinta varios tempos
  BICHOS.forEach(function (b, i) {
    var linha = U.el("div", "linha-grade");
    linha.style.setProperty("--cor", b.cor);
    linha.appendChild(U.icone("b-" + b.id, 128, 84));
    celulas.push([]);
    for (var p = 0; p < N; p++) (function (p) {
      var c = U.el("button", "cel");
      c.type = "button";
      c.setAttribute("aria-label", b.nome + ", tempo " + (p + 1));
      c.dataset.b = i;
      c.dataset.p = p;
      c.addEventListener("click", function (e) {
        if (e.detail === 0 || !pintando) troca(i, p); // teclado ou toque simples
        pintando = null;
      });
      linha.appendChild(c);
      celulas[i].push(c);
    })(p);
    linha.addEventListener("pointermove", function (e) {
      if (!e.buttons) return;
      var alvo = document.elementFromPoint(e.clientX, e.clientY);
      if (!alvo || !alvo.classList.contains("cel") || +alvo.dataset.b !== i) return;
      var p = +alvo.dataset.p;
      if (!linha._de && linha._de !== 0) return;
      if (p === linha._de && !pintando) return;
      if (!pintando) pintando = { valor: !ligadas[i][linha._de], ult: linha._de };
      // preenche tudo entre o ultimo ponto e este, pra dedo rapido nao pular tempo
      for (var q = Math.min(p, pintando.ult); q <= Math.max(p, pintando.ult); q++) {
        if (!!ligadas[i][q] !== pintando.valor) poe(i, q, pintando.valor);
      }
      pintando.ult = p;
    });
    linha.addEventListener("pointerdown", function (e) {
      pintando = null;
      linha._de = e.target.dataset.p != null ? +e.target.dataset.p : null;
      // no toque, o navegador prende o dedo na primeira celula; solta pra poder arrastar
      if (e.target.hasPointerCapture && e.target.hasPointerCapture(e.pointerId)) e.target.releasePointerCapture(e.pointerId);
    });
    $("grade").appendChild(linha);
  });
  function poe(b, p, sim) { liga(b, p, sim); U.vibra(8); confere(); }
  function troca(b, p) {
    var sim = !ligadas[b][p];
    poe(b, p, sim);
    if (sim && !tocando) {
      var a = window.SOM.ctx();
      if (a) som(b, a.currentTime + 0.01, p);
      pula(b);
    }
  }

  /* ---------- levadas ---------- */
  var botoes = LEVADAS.map(function (l, i) {
    var b = U.el("button", "estilo", l.nome);
    b.type = "button";
    b.addEventListener("click", function () { escolhe(i); });
    $("estilos").appendChild(b);
    return b;
  });
  function escolhe(i) {
    levada = i;
    botoes.forEach(function (b, k) { b.setAttribute("aria-pressed", k === i ? "true" : "false"); });
    celulas.forEach(function (linha, b) {
      linha.forEach(function (c, p) { c.classList.toggle("alvo", LEVADAS[i].notas[b].indexOf(p) >= 0); });
    });
    confere();
  }
  function confere() {
    var l = LEVADAS[levada], faltam = 0;
    l.notas.forEach(function (ps, b) { ps.forEach(function (p) { if (!ligadas[b][p]) faltam++; }); });
    if (faltam) {
      msg.textContent = "As bolinhas mostram a levada de " + l.nome + ". Faltam " + faltam + ". Ou inventa a sua.";
      return;
    }
    msg.textContent = l.nome + " montado. " + (tocando ? "Os bichos aprovaram." : "Aperta o play.");
    if (tocando && !feitas[levada]) {
      feitas[levada] = true;
      botoes[levada].classList.add("feito");
      palco.classList.remove("festa"); void palco.offsetWidth; palco.classList.add("festa");
      U.vibra([40, 60, 40]);
    }
  }

  /* ---------- toque ---------- */
  function agenda() {
    var a = window.SOM.ctx();
    if (!a) return;
    var l = LEVADAS[levada], meio = 30 / l.bpm; // duracao de meio tempo
    while (proximo < a.currentTime + 0.14) {
      var t = proximo + (passo % 2 ? l.ginga * meio : 0);
      for (var b = 0; b < BICHOS.length; b++) if (ligadas[b][passo]) som(b, t, passo);
      fila.push([t, passo]);
      proximo += meio;
      passo = (passo + 1) % N;
    }
  }
  function desenha() {
    if (!tocando) return;
    var a = window.SOM.ctx();
    while (fila.length && fila[0][0] <= a.currentTime) {
      var p = fila.shift()[1];
      celulas.forEach(function (linha, b) {
        linha.forEach(function (c, i) { c.classList.toggle("agora", i === p); });
        if (ligadas[b][p]) pula(b);
      });
    }
    requestAnimationFrame(desenha);
  }
  function comeca() {
    var a = window.SOM.ctx();
    if (!a || tocando) return;
    musicaTocava = window.SOM.tocando();
    window.SOM.pausar();
    tocando = true;
    passo = 0;
    fila = [];
    proximo = a.currentTime + 0.08;
    play.firstElementChild.textContent = "parar";
    agenda();
    relogio = setInterval(agenda, 30);
    requestAnimationFrame(desenha);
    confere();
  }
  function para(volta) {
    if (!tocando) return;
    tocando = false;
    clearInterval(relogio);
    play.firstElementChild.textContent = "play";
    celulas.forEach(function (l) { l.forEach(function (c) { c.classList.remove("agora"); }); });
    if (volta && musicaTocava) window.SOM.tocar();
    confere();
  }
  play.addEventListener("click", function () { if (tocando) para(true); else comeca(); });
  $("beat-limpa").addEventListener("click", function () {
    for (var b = 0; b < BICHOS.length; b++) for (var p = 0; p < N; p++) liga(b, p, false);
    confere();
  });

  // para sozinho quando ela sai da secao, abre o jogo, da play num video ou religa a musica
  if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { if (!e[0].isIntersecting) para(true); }).observe($("beat"));
  window.SOM.aoTocar(function () { para(false); });
  document.addEventListener("visibilitychange", function () { if (document.hidden) para(true); });
  document.addEventListener("play", function (e) { if (e.target.tagName === "VIDEO") para(false); }, true);

  // ja comeca com a baleia marcando, pra ter som no primeiro play
  liga(3, 0, true);
  liga(3, 4, true);
  escolhe(0);
})();
