/* MPC de funk: nove sons gerados na hora. Seguindo os 8 botoes que acendem,
   o paredao escreve o apelido e a base entra sozinha. */
(function () {
  var U = window.UTIL, S = window.SOM, $ = U.$, el = U.el;
  // cada som recebe o atraso em segundos (0 = agora)
  var SONS = {
    bumbo: ["bumbo", function (t) { S.nota(150, 0.34, 0.75, "sine", t, 43); S.ruido(0.2, "lowpass", 900, 0.03, t); }],
    tomg: ["tambor", function (t) { S.nota(165, 0.24, 0.5, "sine", t, 96); S.ruido(0.14, "bandpass", 500, 0.05, t); }],
    toma: ["atabaque", function (t) { S.nota(330, 0.16, 0.42, "sine", t, 205); S.ruido(0.14, "bandpass", 1100, 0.04, t); }],
    caixa: ["caixa", function (t) { S.ruido(0.65, "highpass", 1300, 0.2, t); S.nota(210, 0.12, 0.25, "triangle", t, 150); }],
    palma: ["palma", function (t) { [0, 0.012, 0.026].forEach(function (d) { S.ruido(0.7, "bandpass", 1500, 0.13, t + d); }); }],
    chimbal: ["chimbal", function (t) { S.ruido(0.28, "highpass", 7500, 0.06, t); }],
    grave: ["grave", function (t) { S.nota(62, 0.85, 0.7, "sine", t, 41); S.nota(124, 0.4, 0.14, "triangle", t, 82); }],
    corneta: ["corneta", function (t) { [0, 0.17, 0.34].forEach(function (d, i) { [466, 587, 698].forEach(function (f) { S.nota(f, i === 2 ? 0.6 : 0.13, 0.05, "sawtooth", t + d, f * 0.97); }); }); }],
    martelo: ["martelo", function (t) { S.martelo(1, t); }]
  };
  var SEQ = ["bumbo", "toma", "toma", "bumbo", "tomg", "caixa", "palma", "martelo"], passo = 0, pads = {};
  var paredao = $("mpc-paredao"), caixas = window.PAREDAO(paredao), dica = $("mpc-dica");

  function mira() {
    Object.keys(pads).forEach(function (k) { pads[k].classList.toggle("alvo", k === SEQ[passo]); });
  }
  function toca(k) {
    S.abafa();
    SONS[k][1](0);
    U.vibra(12);
    var b = pads[k];
    b.classList.add("toque");
    setTimeout(function () { b.classList.remove("toque"); }, 110);
    if (passo >= SEQ.length) { U.repete(caixas[Math.floor(Math.random() * caixas.length)], "bate"); return; }
    if (k !== SEQ[passo]) return;
    caixas[passo].classList.add("acesa");
    U.repete(caixas[passo], "bate");
    passo++;
    mira();
    if (passo === SEQ.length) {
      dica.textContent = "Paredão aceso. Agora a base é sua, toca por cima.";
      $("mpc").dataset.caio = "Toca por cima da base.";
      liga();
    }
  }
  Object.keys(SONS).forEach(function (k) {
    var b = el("button", null, SONS[k][0]);
    b.type = "button";
    b.addEventListener("pointerdown", function () { toca(k); });
    b.addEventListener("click", function (e) { if (e.detail === 0) toca(k); }); // teclado
    b.addEventListener("contextmenu", function (e) { e.preventDefault(); });
    $("pads").appendChild(b);
    pads[k] = b;
  });
  dica.textContent = "Segue o botão que acende. São oito batidas pra ligar o paredão.";
  mira();

  /* base: 16 tempos a 130 bpm, agendados um pouco antes da hora */
  var BASE = { bumbo: [0, 8, 10], toma: [3, 6, 11], tomg: [14], caixa: [4, 12], chimbal: [0, 2, 4, 6, 8, 10, 12, 14] };
  var relogio = 0, proximo = 0, tempo = 0, tocava = false, D = 60 / 130 / 4, botao = $("mpc-base");
  function liga() {
    var a = S.ctx();
    if (relogio || !a) return;
    // "tocando" no botao vale tambem quando a MPC pausou a musica por um instante
    tocava = S.tocando() || $("som").classList.contains("tocando");
    S.pausar();
    tempo = 0; proximo = a.currentTime + 0.08;
    relogio = setInterval(function () {
      if (a.currentTime > proximo + 0.3) proximo = a.currentTime + 0.05; // voltou de segundo plano
      while (proximo < a.currentTime + 0.14) {
        var t = Math.max(0, proximo - a.currentTime);
        for (var k in BASE) if (BASE[k].indexOf(tempo) >= 0) SONS[k][1](t);
        tempo = (tempo + 1) % 16;
        proximo += D;
      }
    }, 40);
    paredao.classList.add("batendo");
    botao.textContent = "parar a base";
  }
  function desliga(volta) {
    if (!relogio) return;
    clearInterval(relogio); relogio = 0;
    paredao.classList.remove("batendo");
    botao.textContent = "soltar a base";
    if (volta && tocava) S.tocar();
  }
  botao.addEventListener("click", function () { if (relogio) desliga(true); else liga(); });
  // saiu da secao, saiu do navegador, abriu o jogo ou ligou a musica: a base para
  new IntersectionObserver(function (es) { if (!es[es.length - 1].isIntersecting) desliga(true); }).observe($("mpc"));
  document.addEventListener("visibilitychange", function () { if (document.hidden) desliga(false); });
  new MutationObserver(function () { if (document.documentElement.classList.contains("jogo-aberto")) desliga(false); }).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  $("musica").addEventListener("play", function () { desliga(false); });
})();
