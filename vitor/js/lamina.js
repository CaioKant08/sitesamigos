/* LABORATORIO: microscopio apontado pro paninho. O botao aumenta a lente; em 400x
   aparecem os bichos (os mesmos do jogo, de jogo/arte.js) e da pra tocar neles. */
(function () {
  var C = window.CONTEUDO, T = C.lamina, U = window.UTIL, S = window.SOM, $ = U.$, A = window.ARTE;
  var cv = $("lam-tela"), c = U.tela(cv), zoom = 0, atual = 0, bichos = [], mortos = 0, gotas = [], TOTAL = 8, AUM = ["1x", "40x", "400x"];
  var q = A.sorteio(99); for (var i = 0; i < TOTAL; i++) bichos.push({ a: q() * 6.28, r: 0.2 + q() * 0.6, v: 0.25 + q() * 0.4, f: q() * 6, vivo: true, t: 0 });
  function pos(b, t, R) { var a = b.a + t * b.v * 0.5, r = b.r * R * (0.82 + Math.sin(t * b.v * 1.7 + b.f) * 0.18); return [Math.cos(a) * r, Math.sin(a) * r]; }
  var tempo = 0;
  U.anima(cv, function (dt, t) {
    c.ajusta(); if (!c.w) return;
    var g = c.g, w = c.w, h = c.h, R = Math.min(w, h) / 2; tempo = t; atual += (zoom - atual) * Math.min(1, dt * 5);
    g.clearRect(0, 0, w, h); g.save(); g.translate(w / 2, h / 2); g.beginPath(); g.arc(0, 0, R, 0, 7); g.clip();
    g.fillStyle = "#e9efe6"; g.fillRect(-R, -R, R * 2, R * 2);
    var e = 1 + atual * atual * 2.1; g.save(); g.scale(e, e); g.rotate(0.14);
    // trama do pano, com as manchas
    for (var i = -14; i <= 14; i++) { var d = i * R / 13; g.fillStyle = i % 2 ? "#c8d8e0" : "#b7cbd6"; g.fillRect(-R * 1.2, d, R * 2.4, R / 17); g.fillStyle = i % 2 ? "rgba(225,235,240,.9)" : "rgba(160,186,200,.55)"; g.fillRect(d, -R * 1.2, R / 22, R * 2.4); }
    [[-0.2, -0.1, 0.3], [0.32, 0.2, 0.22], [0.05, 0.42, 0.16], [-0.45, 0.36, 0.14], [0.3, -0.42, 0.18]].forEach(function (m) { g.fillStyle = "rgba(150,196,58,.62)"; g.beginPath(); for (var k = 0; k <= 22; k++) { var a = k / 22 * 6.283, r = m[2] * R * (1 + Math.sin(a * 5 + m[0] * 9 + t * 0.8) * 0.12); g.lineTo(m[0] * R + Math.cos(a) * r, m[1] * R + Math.sin(a) * r); } g.fill(); g.fillStyle = "rgba(255,255,255,.4)"; g.beginPath(); g.arc((m[0] - 0.06) * R, (m[1] - 0.06) * R, m[2] * R * 0.24, 0, 7); g.fill(); });
    g.restore();
    g.globalAlpha = Math.max(0, Math.min(1, atual - 0.6));
    bichos.forEach(function (b, i) { if (!b.vivo) return; var p = pos(b, t, R); A.germe(g, p[0], p[1], R * 0.1 * Math.max(0.3, atual / 2), t, i); }); g.globalAlpha = 1;
    gotas = gotas.filter(function (p) { p.x += p.vx * dt; p.y += p.vy * dt; g.globalAlpha = Math.max(0, p.t * 2); g.fillStyle = "#8cd02a"; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill(); return (p.t -= dt) > 0; }); g.globalAlpha = 1;
    var s = g.createRadialGradient(0, 0, R * 0.62, 0, 0, R); s.addColorStop(0, "rgba(7,19,31,0)"); s.addColorStop(1, "rgba(7,19,31,.62)"); g.fillStyle = s; g.fillRect(-R, -R, R * 2, R * 2);
    g.strokeStyle = "rgba(7,19,31,.5)"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-R, 0); g.lineTo(R, 0); g.moveTo(0, -R); g.lineTo(0, R); g.stroke(); g.restore();
  });
  function pinta() { $("lam-zoom").textContent = AUM[zoom]; $("lam-mais").textContent = zoom < 2 ? "aumentar a lente" : mortos < TOTAL ? "afastar, por favor" : "mais uma amostra"; }
  $("lam-mais").addEventListener("click", function () {
    S.pancada(0.3, 2000, 0.05, "bandpass"); S.nota(300 + zoom * 120, 0.2, 0.06, "sine", 0, 500 + zoom * 200);
    if (zoom < 2) zoom++; else { zoom = 0; mortos = 0; bichos.forEach(function (b) { b.vivo = true; }); }
    $("lam-texto").textContent = zoom === 2 ? T.meio : T.vazio; pinta();
  });
  cv.addEventListener("click", function (e) {
    if (zoom < 2) { $("lam-mais").click(); return; }
    var r = cv.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2, R = Math.min(r.width, r.height) / 2, b = null, d = 46;
    bichos.forEach(function (o) { if (!o.vivo) return; var p = pos(o, tempo, R), k = Math.hypot(p[0] - x, p[1] - y); if (k < d) { d = k; b = o; } });
    if (!b) return;
    b.vivo = false; mortos++; U.vibra(25); S.pancada(0.5, 900, 0.14); S.nota(420, 0.14, 0.12, "sine", 0, 110);
    for (var i = 0; i < 12; i++) { var a = i / 12 * 6.28; gotas.push({ x: x, y: y, vx: Math.cos(a) * 130, vy: Math.sin(a) * 130, r: 4 + i % 3, t: 0.5 }); }
    $("lam-texto").textContent = mortos === TOTAL ? T.fim : mortos + " de " + TOTAL + " eliminados"; pinta(); if (mortos === TOTAL) U.explorou("lamina");
  });
  $("lam-texto").textContent = T.vazio; pinta();
})();
