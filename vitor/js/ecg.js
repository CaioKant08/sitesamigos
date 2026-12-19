/* Tracado do monitor. ECG.onda(tipo, fase) devolve a altura (-1 a 1) em cada ponto
   do batimento; ECG.liga desenha a linha correndo num canvas. */
window.ECG = (function () {
  var U = window.UTIL;
  function pico(x, c, l, a) { var d = (x - c) / l; return a * Math.exp(-d * d); }
  function coracao(x) { return pico(x, 0.18, 0.03, 0.14) - pico(x, 0.285, 0.008, 0.14) + pico(x, 0.31, 0.011, 1) - pico(x, 0.338, 0.011, 0.3) + pico(x, 0.52, 0.045, 0.26); }
  var ONDAS = {
    nada: function () { return 0; }, coracao: coracao,
    cabeca: function (x) { return Math.sin(x * 40) * 0.3 + Math.sin(x * 97) * 0.22 + Math.sin(x * 171) * 0.14; },
    ouvido: function (x) { return Math.sin(x * 6.283) * 0.5 + Math.sin(x * 12.566) * 0.25; },
    nariz: function (x) { return x < 0.55 ? Math.sin(x * 160) * Math.sin(x / 0.55 * 3.14) * 0.8 : 0; },
    braco: function (x) { return pico(x, 0.1, 0.03, 1) + pico(x, 0.35, 0.03, 0.55) + pico(x, 0.6, 0.03, 0.9) + pico(x, 0.78, 0.02, 0.5); }
  };
  function liga(canvas, op) {
    var c = U.tela(canvas), pts = [], x = 0, fase = 0;
    U.anima(canvas, function (dt) {
      if (c.ajusta()) { pts = []; x = 0; }
      if (!c.w) return;
      var g = c.g, W = c.w, H = c.h, vel = W / 3.2, n = Math.max(1, Math.round(vel * dt)), per = op.periodo();
      for (var i = 0; i < n; i++) {
        fase += 1 / vel / per; if (fase >= 1) { fase -= 1; if (op.bate) op.bate(); }
        pts[Math.floor(x)] = ONDAS[op.tipo()](fase); x = (x + 1) % W;
      }
      g.clearRect(0, 0, W, H);
      g.strokeStyle = op.grade || "rgba(95,240,192,.14)"; g.lineWidth = 1; g.beginPath();
      for (var a = 0.5; a < W; a += 18) { g.moveTo(a, 0); g.lineTo(a, H); } for (a = 0.5; a < H; a += 18) { g.moveTo(0, a); g.lineTo(W, a); } g.stroke();
      g.strokeStyle = op.cor || "#5ff0c0"; g.lineWidth = 3; g.lineJoin = "round"; g.beginPath();
      var solto = true, meio = H * 0.62;
      for (var k = 0; k < W; k++) { var longe = (k - x + W) % W; if (pts[k] == null || longe < 16) { solto = true; continue; } var y = meio - pts[k] * H * 0.46; if (solto) { g.moveTo(k, y); solto = false; } else g.lineTo(k, y); }
      g.stroke(); g.fillStyle = "#fff"; g.beginPath(); g.arc(x, meio - (pts[Math.floor(x) - 1] || 0) * H * 0.46, 4.5, 0, 7); g.fill();
    });
  }
  return { liga: liga };
})();
