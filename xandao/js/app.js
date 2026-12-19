/* Abertura, album, contador, capa do jogo, bandeirao e encerramento. */
(function () {
  var C = window.CONTEUDO, U = window.UTIL, S = window.SOM, $ = U.$, el = U.el;
  // a batida curta que aparece no site todo
  function batida(v) { S.nota(150, 0.22, 0.4 * (v || 1), "sine", 0, 42); S.pancada(0.2 * (v || 1), 1700, 0.12, "bandpass"); }
  function sino(f, atraso) { S.nota(f, 0.16, 0.06, "square", atraso); S.nota(f * 1.504, 0.11, 0.035, "square", atraso); }
  window.UTIL.batida = batida; window.UTIL.sino = sino;

  /* ---------- 1. abertura ---------- */
  $("ab-entrar").addEventListener("click", function () {
    if ($("abertura").dataset.saindo) return;
    batida(1); sino(392, 0.1); sino(466, 0.24); sino(392, 0.38); U.vibra([60, 60, 60, 60, 140]);
    $("abertura").classList.add("bateu");
    U.entra(760, 500);
  });

  /* ---------- 2. album ---------- */
  var mini = C.fotos.map(function (f, i) {
    var b = el("button"), img = el("img");
    b.type = "button"; b.setAttribute("aria-label", "Ampliar: " + f[1]); img.src = "fotos/" + f[0]; img.alt = ""; img.loading = "lazy";
    b.appendChild(img); b.addEventListener("click", function () { U.zoom(i, b); }); $("fim-fotos").appendChild(b);
    return b;
  });
  U.album({
    verso: function (i, f, n) { return [el("b", null, "edit " + (i + 1) + " de " + n), el("p", null, f[1])]; },
    vira: function () { batida(0.6); },
    revela: function () { batida(0.5); },
    conta: function (n, total, vistas) {
      $("album-conta").textContent = n === total ? "Todos os " + total + " edits liberados" : n + " de " + total + " edits liberados";
      $("fim-conta").textContent = n === total ? total + " fotos, todas em cor." : n + " de " + total + " fotos em cor. O resto tá lá no começo.";
      mini.forEach(function (m, i) { m.classList.toggle("apagada", !vistas[i]); });
    }
  });

  /* ---------- 6. fita ---------- */
  U.contador(function (k) { S.pancada(0.2, 2600, 0.06); S.pancada(0.2, 1400, 0.08, "bandpass", 0.09); sino(330 + k * 30, 0.12); });

  /* ---------- 8. capa do jogo ---------- */
  var cv = $("jg-capa"), T = U.tela(cv), xan = new Image(); xan.src = "img/xandao.webp";
  var SEIS = new Path2D("M1 0H5V2H2V3H4L5 4V7L4 8H1L0 7V1ZM2 5V6H3V5Z"), SETE = new Path2D("M0 0H5V2L3 8H.9L2.9 2H0Z");
  U.anima(cv, function (dt, t) {
    T.ajusta(); var g = T.g, w = T.w, h = T.h, e = w / 320, bt = t * 1.9, p = 1 - bt % 1; if (!w) return;
    g.fillStyle = "#8d1237"; g.fillRect(0, 0, w, h);
    g.save(); g.translate(w / 2, h * 0.56); for (var i = 0; i < 18; i++) { g.rotate(Math.PI / 9); g.fillStyle = i % 2 ? "#0b7a46" : "rgba(255,255,255," + (0.06 + p * 0.14) + ")"; g.beginPath(); g.moveTo(0, 0); g.lineTo(-95 * e, -520 * e); g.lineTo(95 * e, -520 * e); g.fill(); } g.restore();
    [SEIS, SETE].forEach(function (d, k) { var a = 128 * e, y = h * 0.16 + Math.sin(t * 5 + k * Math.PI) * 8 * e; g.save(); g.translate(k ? w - a * 0.66 - 14 * e : 14 * e, y); g.scale(a / 8, a / 8); g.lineJoin = "miter"; g.lineWidth = 1; g.strokeStyle = "#0b0a0c"; g.stroke(d); g.fillStyle = "#fff"; g.fill(d, "evenodd"); g.restore(); });
    [[0, 0, 0], [3, 3, 1], [1, 1, 1], [2, 2, 4]].forEach(function (q, k) { window.BICHOS.desenha(g, { c: q[0], b: q[1], p: q[2] }, w * [0.13, 0.36, 0.66, 0.88][k], h * (k % 3 ? 0.72 : 0.94), e * (k % 3 ? 0.44 : 0.54), bt * 0.785 + k * 0.3, Math.abs(Math.sin(bt * Math.PI + k)) * 10); });
    if (xan.width) { var ah = h * 0.74, aw = ah * xan.width / xan.height; g.save(); g.translate(w / 2, h * 0.98); g.rotate(Math.sin(bt * Math.PI) * 0.05); g.drawImage(xan, -aw / 2, -ah + Math.abs(Math.sin(bt * Math.PI)) * 4, aw, ah); g.restore(); }
  });

  /* ---------- 9. torcida em volta do bandeirao ---------- */
  var pontos = "", CORES = ["#8d1237", "#f3efe6", "#0b7a46", "#c98a5e", "#7a4a2c"];
  for (var y = 0; y < 13; y++) for (var x = 0; x < 15; x++) pontos += '<circle cx="' + (x * 22.5 + (y % 2) * 11) + '" cy="' + (12 + y * 23) + '" r="8" fill="' + CORES[(x * 7 + y * 3 + x * y) % 5] + '"/>';
  $("ba-torcida").innerHTML = pontos;
  U.recusa = function () { S.nota(150, 0.12, 0.16, "square", 0, 110); S.nota(150, 0.12, 0.16, "square", 0.16, 110); };
  U.somCarta = function () { for (var i = 0; i < 6; i++) S.nota(82, 0.26, 0.3, "sine", i * 0.24, 50); S.pancada(0.12, 700, 1.8, "bandpass", 0.2); [294, 370, 440, 587].forEach(function (f, i) { S.nota(f, 1.1, 0.06, "triangle", 0.9 + i * 0.16); }); };

  /* ---------- 10. fim ---------- */
  $("fim-67").addEventListener("click", function () { U.repete($("fim-67"), "pula"); sino(392, 0); sino(466, 0.16); U.vibra([30, 60, 30]); });
  $("fim-frase").textContent = C.despedida;
  if (C.assinatura) $("fim-assina").textContent = C.assinatura;
  $("fim-topo").addEventListener("click", function () { window.scrollTo({ top: 0, behavior: U.reduzido ? "auto" : "smooth" }); });
})();
