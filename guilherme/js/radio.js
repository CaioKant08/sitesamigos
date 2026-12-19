/* RADIO: arrastar o ponteiro. Longe da estacao, chiado; em cima dela, o chiado
   some e a curiosidade e digitada no visor. */
(function () {
  var C = window.CONTEUDO, U = window.UTIL, S = window.SOM, $ = U.$, el = U.el;
  var dial = $("mostrador"), ponteiro = $("ponteiro"), pos = 0, atual = -1, achadas = {}, teclas = [], luzes = [], digita = 0, chiado = null, cala = 0;
  [["88", 0.02], ["92", 0.25], ["96", 0.4], ["100", 0.6], ["104", 0.78], ["108", 0.97]].forEach(function (m) { var s = el("span", null, m[0]); s.style.left = m[1] * 100 + "%"; $("marcas").appendChild(s); });
  C.estacoes.forEach(function (e, i) {
    var l = el("i"); l.style.left = e[0] * 100 + "%"; $("marcas").appendChild(l); luzes.push(l);
    var b = el("button", null, i + 1); b.type = "button"; b.disabled = true; b.setAttribute("aria-label", "Estação " + e[2]); b.addEventListener("click", function () { vai(e[0], true); }); $("r-teclas").appendChild(b); teclas.push(b);
  });
  function ligaChiado() {
    if (chiado) return;
    var a = S.ctx(); if (!a) return;
    var s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = S.chiado(); s.loop = true; f.type = "bandpass"; f.frequency.value = 2400; f.Q.value = 0.5; g.gain.value = 0;
    s.connect(f); f.connect(g); g.connect(a.destination); s.start(); chiado = { g: g, f: f };
  }
  function volume(v) { if (chiado) chiado.g.gain.setTargetAtTime(v, S.ctx().currentTime, 0.04); }
  function escreve(texto) {
    clearInterval(digita);
    var alvo = $("r-texto"), n = 0;
    if (U.reduzido) { alvo.textContent = texto; return; }
    alvo.textContent = "";
    digita = setInterval(function () { n += 2; alvo.textContent = texto.slice(0, n); if (n >= texto.length) clearInterval(digita); }, 28);
  }
  function conta() {
    var n = Object.keys(achadas).length, t = C.estacoes.length;
    $("r-conta").textContent = n === t ? "Todas as " + t + " sintonizadas. Cabeça cheia, como sempre." : n + " de " + t + " estações encontradas";
    if (n === t) U.explorou("radio");
  }
  function vai(p, solto) {
    pos = Math.max(0, Math.min(1, p));
    var perto = 0, d = 9;
    C.estacoes.forEach(function (e, i) { var x = Math.abs(e[0] - pos); if (x < d) { d = x; perto = i; } });
    var trava = d < 0.022;
    if (trava && solto) pos = C.estacoes[perto][0];
    ponteiro.style.transform = "translateX(" + pos * (dial.clientWidth - 44) + "px)";
    dial.setAttribute("aria-valuenow", Math.round(pos * 100));
    var forca = trava ? 5 : Math.max(0, Math.round(4 * (1 - d / 0.08)));
    [].forEach.call($("r-sinal").children, function (u, i) { u.classList.toggle("on", i < forca); });
    $("r-freq").textContent = trava ? C.estacoes[perto][1] : (87.5 + pos * 20.3).toFixed(1).replace(".", ",");
    if (chiado) { chiado.f.frequency.value = 1500 + pos * 2500; volume(trava ? 0 : solto ? 0 : 0.05 + Math.min(0.07, d)); }
    if (!trava) { if (atual >= 0) { clearInterval(digita); $("r-texto").textContent = ""; } atual = -1; $("r-nome").textContent = "sem sinal"; }
    else if (atual !== perto) {
      atual = perto; var e = C.estacoes[perto];
      $("r-nome").textContent = e[2]; achadas[perto] = 1; teclas[perto].disabled = false; luzes[perto].classList.add("achada"); U.vibra(20);
      [0, 4, 7, 12].forEach(function (s, i) { S.nota(330 * Math.pow(2, (s + perto) / 12), 0.2, 0.05, "square", i * 0.08); });
      escreve(e[3]); conta();
    }
    teclas.forEach(function (b, i) { b.classList.toggle("ativa", i === atual); });
  }
  function ponto(e) { var r = dial.getBoundingClientRect(); return (e.clientX - r.left - 22) / (r.width - 44); }
  var pegou = false;
  dial.addEventListener("pointerdown", function (e) { pegou = true; dial.setPointerCapture(e.pointerId); ligaChiado(); S.abafa(6000); vai(ponto(e)); });
  dial.addEventListener("pointermove", function (e) { if (pegou) { S.abafa(5000); vai(ponto(e)); } });
  ["pointerup", "pointercancel"].forEach(function (n) { dial.addEventListener(n, function () { if (!pegou) return; pegou = false; clearTimeout(cala); vai(pos, true); }); });
  dial.addEventListener("keydown", function (e) { var d = { ArrowRight: 0.015, ArrowUp: 0.015, ArrowLeft: -0.015, ArrowDown: -0.015 }[e.key]; if (d) { e.preventDefault(); vai(pos + d); } });
  window.addEventListener("resize", function () { vai(pos, true); });
  $("r-texto").textContent = "Arrasta o ponteiro vermelho.";
  conta(); vai(0, true);
})();
