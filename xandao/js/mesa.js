/* Mesa de som: cada canal e um traco dele e uma camada do beat, gerado na hora. */
(function () {
  var C = window.CONTEUDO, U = window.UTIL, S = window.SOM, $ = U.$, el = U.el;
  var BPM = 112, SX = 60 / BPM / 4, volume = C.canais.map(function () { return 0; }), cheios = {}, luzes = [];
  var tocando = false, relogio = 0, proximo = 0, passo = 0, parou = false;
  var SINO = [0, -1, 3, -1, 0, -1, -1, 7, 0, -1, 5, -1, 3, -1, 2, -1], BIPE = [12, -1, -1, 15, -1, 12, -1, -1, 19, -1, 17, -1, 15, -1, -1, 12];
  function tom(n, base) { return (base || 392) * Math.pow(2, n / 12); }
  var CAMADAS = {
    bumbo: function (i, v, t) { if (i === 0 || i === 6 || i === 10) { S.nota(150, 0.24, 0.5 * v, "sine", t, 42); return 1; } },
    baixo: function (i, v, t, c) { var r = 49 * Math.pow(2, [0, 0, -4, -2][c % 4] / 12); if (i === 0 || i === 6 || i === 10 || i === 14) { S.nota(r, 0.34, 0.26 * v, "sawtooth", t, r * 0.92); S.nota(r * 2, 0.2, 0.08 * v, "triangle", t); return 1; } },
    palma: function (i, v, t) { if (i === 4 || i === 12) { S.pancada(0.34 * v, 1700, 0.13, "bandpass", t); S.pancada(0.2 * v, 4200, 0.07, "highpass", t); return 1; } },
    sino: function (i, v, t) { if (SINO[i] >= 0) { S.nota(tom(SINO[i]), 0.15, 0.075 * v, "square", t); S.nota(tom(SINO[i]) * 1.504, 0.1, 0.045 * v, "square", t); return 1; } },
    agua: function (i, v, t) { if (i === 2 || i === 7 || i === 11 || i === 15) { S.nota(190 + i * 14, 0.11, 0.16 * v, "sine", t, 620 + i * 20); return 1; } },
    bipe: function (i, v, t) { if (BIPE[i] >= 0) { S.nota(tom(BIPE[i]), 0.07, 0.05 * v, "square", t); return 1; } },
    voz: function (i, v, t, c) { if (c % 2 && (i === 8 || i === 12)) { S.nota(i === 8 ? 440 : 523, i === 8 ? 0.16 : 0.36, 0.09 * v, "sawtooth", t, i === 8 ? 466 : 392); return 1; } if (i % 2 === 0) { S.pancada(0.06 * v, 7200, 0.035, "highpass", t); return 1; } }
  };
  function agenda() {
    var a = S.ctx(); if (!a || a.state !== "running") return;
    if (proximo < a.currentTime) proximo = a.currentTime + 0.04;
    while (proximo < a.currentTime + 0.22) {
      var i = passo % 16, c = Math.floor(passo / 16), t = proximo - a.currentTime;
      C.canais.forEach(function (x, k) { if (volume[k] > 0.04 && CAMADAS[x[1]](i, volume[k], t, c)) setTimeout(function () { U.repete(luzes[k], "pisca"); }, t * 1000); });
      passo++; proximo += SX;
    }
  }
  function liga() { if (tocando) return; tocando = true; parou = S.tocando(); if (parou) S.pausar(); S.ctx(); passo = 0; proximo = 0; relogio = setInterval(agenda, 70); botao(); }
  function desliga() { if (!tocando) return; tocando = false; clearInterval(relogio); if (parou) S.tocar(); botao(); }
  function botao() { $("mesa-toca").textContent = tocando ? "parar" : "tocar"; $("mesa-toca").setAttribute("aria-pressed", tocando); $("mesa").classList.toggle("tocando", tocando); }
  function conta() { var n = Object.keys(cheios).length, t = C.canais.length; $("mesa-conta").textContent = n === t ? C.mesaCompleta : n + " de " + t + " canais no talo"; }

  C.canais.forEach(function (x, k) {
    var l = el("label", "canal"), r = el("input"), s = el("span", null, x[0]), luz = el("i");
    r.type = "range"; r.min = 0; r.max = 100; r.value = 0; l.appendChild(luz); l.appendChild(s); l.appendChild(r); $("canais").appendChild(l); luzes.push(luz);
    r.addEventListener("input", function () {
      var v = r.value / 100; volume[k] = v; l.style.setProperty("--v", v);
      if (v > 0.04) liga();
      if (v > 0.3) $("mesa-texto").textContent = x[2];
      if (v >= 0.9 && !cheios[k]) { cheios[k] = 1; l.classList.add("cheio"); U.vibra(30); conta(); if (Object.keys(cheios).length === C.canais.length) U.vibra([60, 40, 60, 40, 160]); }
    });
  });
  $("mesa-toca").addEventListener("click", function () {
    if (tocando) return desliga();
    if (!volume.some(function (v) { return v > 0.04; })) { $("mesa-texto").textContent = "Tá tudo no zero. Sobe um canal primeiro."; return; }
    liga();
  });
  // saiu da secao, abriu o jogo ou trocou de app: o beat para e a musica volta
  new IntersectionObserver(function (es) { if (!es[es.length - 1].isIntersecting) desliga(); }).observe($("mesa"));
  new MutationObserver(function () { if (document.documentElement.classList.contains("jogo-aberto")) { parou = false; desliga(); } }).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  document.addEventListener("visibilitychange", function () { if (document.hidden && tocando) { parou = false; desliga(); } });
  $("som").addEventListener("click", function () { if (tocando) { parou = false; desliga(); } });
  conta();
})();
