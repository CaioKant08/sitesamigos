/* AUSCULTA: arrastar o estetoscopio pelo corpo. Cada ponto tem um som gerado na hora
   e um tracado proprio na tirinha de papel embaixo. */
(function () {
  var C = window.CONTEUDO, U = window.UTIL, S = window.SOM, $ = U.$;
  var palco = $("esc-corpo"), campana = $("esc-campana"), tubo = $("esc-tubo"), pontos = C.ausculta, marcas = [], ouvidos = {}, atual = null, x = 0, y = 0, pegou = false, k = 0, parar = 0;
  var LARG = 189, ALT = 330;
  pontos.forEach(function (p) {
    var i = document.createElement("i"); i.className = "esc-ponto"; i.style.left = p.x / LARG * 100 + "%"; i.style.top = p.y / ALT * 100 + "%"; palco.appendChild(i); marcas.push(i);
  });
  function poe(nx, ny) {
    var w = palco.clientWidth, h = palco.clientHeight;
    x = Math.max(0, Math.min(w, nx)); y = Math.max(0, Math.min(h, ny));
    campana.style.transform = "translate(" + x + "px," + y + "px)";
    var bx = w * 0.98, by = h + 14; // o fio sai de baixo, do lado direito
    tubo.setAttribute("viewBox", "0 0 " + w + " " + h);
    tubo.firstElementChild.setAttribute("d", "M" + x + " " + (y + 16) + "C" + (x + 10) + " " + (y + 110) + " " + (bx - 30) + " " + (by - 170) + " " + bx + " " + by);
    tubo.lastElementChild.setAttribute("d", tubo.firstElementChild.getAttribute("d"));
  }
  var SONS = {
    coracao: function () { S.nota(62, 0.16, 0.5, "sine", 0, 40); S.nota(54, 0.2, 0.36, "sine", 0.26, 36); },
    cabeca: function () { S.pancada(0.16, 2600, 0.3, "bandpass"); S.pancada(0.08, 4200, 0.12, "highpass", 0.28); if (k % 2) S.nota(1400 + Math.random() * 900, 0.04, 0.03, "square", 0.5); },
    ouvido: function () { var a = [[220, 261.6, 329.6], [220, 261.6, 370], [196, 247, 293.7], [196, 247, 329.6]][k % 4]; [0, 0.4, 0.8, 1.34].forEach(function (t) { a.forEach(function (f) { S.nota(f, 0.4, 0.05, "triangle", t); }); }); S.nota(a[0] / 2, 0.5, 0.16, "sine", 0); S.nota(a[0] / 2, 0.4, 0.12, "sine", 0.8); },
    nariz: function () { S.pancada(0.55, 260 + Math.random() * 160, 0.55, "bandpass"); S.nota(95, 0.5, 0.12, "sawtooth", 0, 62); },
    braco: function () { [[0, 92, 0.5], [0.25, 130, 0.3], [0.5, 92, 0.45], [0.7, 130, 0.28]].forEach(function (b) { S.nota(b[1], 0.2, b[2], "sine", b[0], 46); }); }
  };
  var PERIODO = { coracao: 0.9, cabeca: 1.1, ouvido: 1.6, nariz: 1.5, braco: 1 };
  function ouve() {
    var perto = null, d = 999, raio = palco.clientWidth * 0.1;
    pontos.forEach(function (p) { var q = Math.hypot(p.x / LARG * palco.clientWidth - x, p.y / ALT * palco.clientHeight - y); if (q < raio && q < d) { d = q; perto = p; } });
    if (perto === atual) return;
    atual = perto; k = 0;
    marcas.forEach(function (m, i) { m.classList.toggle("on", pontos[i] === atual); if (pontos[i] === atual) m.classList.add("feito"); });
    if (!atual) { $("esc-nome").textContent = "Procurando"; $("esc-texto").textContent = "Encosta em algum ponto do corpo."; return; }
    $("esc-nome").textContent = atual.nome; $("esc-texto").textContent = atual.texto; U.vibra(25); toca();
    ouvidos[atual.id] = 1; conta();
  }
  function conta() {
    var n = Object.keys(ouvidos).length, t = pontos.length;
    $("esc-conta").textContent = n === t ? C.auscultaCompleta : n + " de " + t + " pontos escutados";
    if (n === t) U.explorou("escuta");
  }
  // o som continua um pouco depois de soltar e para sozinho
  function toca() { if (!atual || !(pegou || parar > 0)) return; S.abafa(1900); SONS[atual.id](); k++; }
  window.ECG.liga($("esc-ecg"), {
    cor: "#d8352a", grade: "rgba(216,53,42,.16)", tipo: function () { return atual ? atual.id : "nada"; }, periodo: function () { return atual ? PERIODO[atual.id] : 1; },
    bate: function () { if (!pegou && parar > 0) parar--; toca(); if (atual) U.repete(campana, "pulsa"); }
  });
  function move(e) { var r = palco.getBoundingClientRect(); poe(e.clientX - r.left, e.clientY - r.top); ouve(); }
  campana.addEventListener("pointerdown", function (e) { e.preventDefault(); pegou = true; parar = 3; try { campana.setPointerCapture(e.pointerId); } catch (x) {} S.ctx(); $("esc-dica").hidden = true; });
  campana.addEventListener("pointermove", function (e) { if (pegou) move(e); });
  ["pointerup", "pointercancel"].forEach(function (n) { campana.addEventListener(n, function () { pegou = false; parar = 3; }); });
  // tocar direto num ponto tambem leva a campana pra la
  palco.addEventListener("click", function (e) { if (e.target.closest("#esc-campana")) return; parar = 3; $("esc-dica").hidden = true; move(e); });
  campana.addEventListener("keydown", function (e) { var d = { ArrowLeft: [-14, 0], ArrowRight: [14, 0], ArrowUp: [0, -14], ArrowDown: [0, 14] }[e.key]; if (d) { e.preventDefault(); parar = 3; poe(x + d[0], y + d[1]); ouve(); } });
  function inicio() { poe(palco.clientWidth * 0.5, palco.clientHeight * 0.8); }
  window.addEventListener("resize", inicio); U.aoEntrar(inicio); inicio(); conta();
})();
