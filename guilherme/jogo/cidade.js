/* A CIDADE: mapa em grade, predios com altura (a parede abre pra fora do centro
   da tela), praia, palmeiras, postes e letreiros. Tudo desenhado no canvas. */
window.CIDADE = (function () {
  var K = window.JOGO_CONFIG.cores;
  var RUA = 92, Q = 226, P = RUA + Q, COL = 7, LIN = 8;
  var LARG = COL * P + RUA, ALT = LIN * P + RUA, PRAIA = 250;
  var semente = 77;
  function sorte() { semente = (Math.imul(semente, 1664525) + 1013904223) >>> 0; return semente / 4294967296; }
  function um(l) { return l[Math.floor(sorte() * l.length)]; }
  // 1 predio grande, 2 dois predios com beco, 4 quatro casas, p praca, c campo, e escola, h hotel com piscina, s estacionamento
  var MAPA = ["2p14h2h", "14s2e1h", "c2141ph", "41h2s4h", "2p4c12h", "1s21p4h", "42h14sh", "p12p21h"];
  var CORES = ["#ff9db5", "#9be3d3", "#ffdf94", "#f9a27c", "#a5d5f2", "#f7c6d9", "#d9c0ee", "#fff0da"];
  var NEON = ["HOTEL", "SUCO", "RAP 98", "GOL", "24 H", "PASTEL", "LAN", "SURF", "CINE", "FICHAS"];
  var quadras = [], palmeiras = [], postes = [];

  function predio(q, x, y, w, h, alt, cor, tipo) {
    q.predios.push({ x: q.x + x, y: q.y + y, w: w, h: h, alt: alt, cor: cor || um(CORES), tipo: tipo || "", neon: sorte() < 0.55 ? um(NEON) : "", s: Math.floor(sorte() * 1e6), img: null });
  }
  for (var r = 0; r < LIN; r++) for (var c = 0; c < COL; c++) {
    var q = { c: c, r: r, x: RUA + c * P, y: RUA + r * P, t: MAPA[r][c], predios: [] };
    if (q.t === "1") predio(q, 16, 16, 194, 194, 0.2 + sorte() * 0.22);
    if (q.t === "2") {
      if (sorte() < 0.5) { predio(q, 14, 14, 76, 198, 0.12 + sorte() * 0.25); predio(q, 136, 14, 76, 198, 0.12 + sorte() * 0.25); }
      else { predio(q, 14, 14, 198, 76, 0.12 + sorte() * 0.25); predio(q, 14, 136, 198, 76, 0.12 + sorte() * 0.25); }
    }
    if (q.t === "4") [[14, 14], [134, 14], [14, 134], [134, 134]].forEach(function (p) { predio(q, p[0], p[1], 78, 78, 0.07 + sorte() * 0.14); });
    if (q.t === "h") predio(q, 14, 14, 198, 84, 0.22 + sorte() * 0.16, null, "hotel");
    if (q.t === "e") predio(q, 18, 16, 190, 92, 0.12, "#f7fbf2", "escola");
    var plantas = { p: [[30, 30], [196, 30], [30, 196], [196, 196], [113, 36], [36, 113], [190, 113], [113, 190]], h: [[22, 206], [204, 206], [204, 118]], e: [[24, 204], [202, 204]] }[q.t] || [];
    if (q.t === "p") predio(q, 92, 92, 42, 42, 0.08, "#fff0da", "coreto");
    plantas.forEach(function (p) { palmeiras.push({ x: q.x + p[0], y: q.y + p[1], s: sorte() * 6 }); });
    postes.push([q.x + 5, q.y - 4], [q.x + Q - 5, q.y + Q + 4]);
    quadras.push(q);
  }
  for (var k = 0; k < 26; k++) palmeiras.push({ x: LARG + 22 + (k % 2) * 34, y: 60 + k * 100, s: k });
  var farol = { x: LARG + 132, y: ALT * 0.5 };

  function quadraEm(x, y) {
    var c = Math.floor((x - RUA) / P), r = Math.floor((y - RUA) / P);
    return c < 0 || r < 0 || c >= COL || r >= LIN ? null : quadras[r * COL + c];
  }
  // empurra um circulo pra fora dos predios e das bordas; devolve a forca da batida
  function segura(o, raio) {
    var bateu = 0, nx = 0, ny = 0;
    function empurra(px, py) {
      o.x += px; o.y += py;
      var n = Math.hypot(px, py) || 1; nx = px / n; ny = py / n;
      var f = -(o.vx * nx + o.vy * ny);
      if (f > 0) { bateu = Math.max(bateu, f); o.vx += nx * f * 1.25; o.vy += ny * f * 1.25; }
    }
    for (var dx = -1; dx <= 1; dx += 2) for (var dy = -1; dy <= 1; dy += 2) {
      var q = quadraEm(o.x + dx * raio, o.y + dy * raio);
      if (!q) continue;
      q.predios.forEach(function (b) {
        var cx = Math.max(b.x, Math.min(o.x, b.x + b.w)), cy = Math.max(b.y, Math.min(o.y, b.y + b.h)), ex = o.x - cx, ey = o.y - cy, d = Math.hypot(ex, ey);
        if (d >= raio) return;
        if (d > 0.01) { empurra(ex / d * (raio - d), ey / d * (raio - d)); return; }
        var l = [o.x - b.x, b.x + b.w - o.x, o.y - b.y, b.y + b.h - o.y], m = l.indexOf(Math.min.apply(0, l));
        empurra(m === 0 ? -l[0] - raio : m === 1 ? l[1] + raio : 0, m === 2 ? -l[2] - raio : m === 3 ? l[3] + raio : 0);
      });
    }
    if (o.x < raio + 4) empurra(raio + 4 - o.x, 0);
    if (o.y < raio + 4) empurra(0, raio + 4 - o.y);
    if (o.y > ALT - raio - 4) empurra(0, ALT - raio - 4 - o.y);
    if (o.x > LARG + PRAIA - 60) empurra(LARG + PRAIA - 60 - o.x, 0);
    return bateu ? { f: bateu, nx: nx, ny: ny } : null;
  }
  function livre(ax, ay, bx, by) {
    var n = Math.ceil(Math.hypot(bx - ax, by - ay) / 18);
    for (var i = 1; i < n; i++) {
      var x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n, q = quadraEm(x, y);
      if (q && q.predios.some(function (b) { return x > b.x - 12 && x < b.x + b.w + 12 && y > b.y - 12 && y < b.y + b.h + 12; })) return false;
    }
    return true;
  }
  function no(i, j) { return { i: i, j: j, x: i * P + RUA / 2, y: j * P + RUA / 2 }; }

  /* ---------- desenho ---------- */
  function ret(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(x, y, w, h); }
  function bola(g, x, y, r, c) { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  function escura(cor, f) { var n = parseInt(cor.slice(1), 16); return "rgb(" + [n >> 16, n >> 8 & 255, n & 255].map(function (v) { return Math.round(v * f); }) + ")"; }
  function telhado(b) {
    var cv = document.createElement("canvas"), g = cv.getContext("2d"), w = b.w, h = b.h, s0 = semente;
    semente = b.s; cv.width = w * 2; cv.height = h * 2; g.scale(2, 2);
    ret(g, 0, 0, w, h, b.cor); ret(g, 0, 0, w, 5, "rgba(255,255,255,.65)"); ret(g, 0, 0, 5, h, "rgba(255,255,255,.4)");
    ret(g, w - 5, 0, 5, h, "rgba(40,20,70,.25)"); ret(g, 0, h - 5, w, 5, "rgba(40,20,70,.3)"); ret(g, 9, 9, w - 18, h - 18, "rgba(40,20,70,.1)");
    g.textAlign = "center"; g.textBaseline = "middle";
    if (b.tipo === "escola") {
      ret(g, 9, 9, w - 18, 10, "#3fae49"); ret(g, 9, h - 19, w - 18, 10, "#3fae49");
      g.fillStyle = "#2c7a35"; g.font = "700 30px Arial"; g.fillText("ESCOLA", w / 2, h / 2 + 1);
    } else if (b.tipo === "coreto") {
      g.fillStyle = "#ff8a5c"; g.beginPath(); g.moveTo(0, 0); g.lineTo(w / 2, h / 2); g.lineTo(w, 0); g.fill();
      g.beginPath(); g.moveTo(0, h); g.lineTo(w / 2, h / 2); g.lineTo(w, h); g.fill();
    } else {
      if (sorte() < 0.6) for (var i = 0; i < 3; i++) ret(g, 12 + i * 6, 12, 3, h - 24, ["#ff4f8b", "#fff3df", "#18a7a5"][i]);
      for (var n = 0; n < 1 + w * h / 9000; n++) {
        var x = 34 + sorte() * Math.max(1, w - 70), y = 14 + sorte() * Math.max(1, h - 44), t = sorte();
        if (t < 0.45) { ret(g, x + 3, y + 3, 18, 14, "rgba(40,20,70,.35)"); ret(g, x, y, 18, 14, "#dfe6ea"); bola(g, x + 9, y + 7, 5, "#8a93a5"); ret(g, x + 4, y + 6.4, 10, 1.4, "#dfe6ea"); }
        else if (t < 0.7) { bola(g, x + 13, y + 13, 10, "rgba(40,20,70,.35)"); bola(g, x + 10, y + 10, 10, "#b5653f"); bola(g, x + 9, y + 9, 6, "#d98a58"); }
        else { ret(g, x, y, 24, 16, "#274a7a"); ret(g, x + 1, y + 1, 10.5, 14, "#4f86c6"); ret(g, x + 12.5, y + 1, 10.5, 14, "#4f86c6"); }
      }
      if (b.neon && w > 70) {
        var ly = h > 100 ? h * 0.8 : h / 2;
        g.font = "700 " + Math.min(26, w / b.neon.length * 1.2) + "px Arial"; g.lineWidth = 5; g.strokeStyle = "#1b1233";
        g.strokeText(b.neon, w / 2 + 6, ly); g.fillStyle = "#ffd35c"; g.fillText(b.neon, w / 2 + 6, ly);
      }
    }
    semente = s0;
    return cv;
  }
  function pilula(g, x, y, w, h, r, c) { g.fillStyle = c; g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); g.fill(); }
  function quadra(g, q, t) {
    var x, i, X = q.x, Y = q.y;
    ret(g, X - 7, Y - 7, Q + 14, Q + 14, "#c9a596"); ret(g, X - 5, Y - 5, Q + 10, Q + 10, K.calcada);
    g.strokeStyle = "rgba(150,100,90,.28)"; g.lineWidth = 1; g.beginPath();
    for (i = 0; i <= Q; i += 28.25) { g.moveTo(X + i, Y - 5); g.lineTo(X + i, Y + Q + 5); g.moveTo(X - 5, Y + i); g.lineTo(X + Q + 5, Y + i); }
    g.stroke();
    if (q.t === "p") {
      ret(g, X + 8, Y + 8, Q - 16, Q - 16, "#6dbb63"); g.strokeStyle = "#f0d7a8"; g.lineWidth = 16; g.beginPath();
      g.moveTo(X + 8, Y + 8); g.lineTo(X + Q - 8, Y + Q - 8); g.moveTo(X + Q - 8, Y + 8); g.lineTo(X + 8, Y + Q - 8); g.stroke();
    }
    if (q.t === "s") {
      ret(g, X + 8, Y + 8, Q - 16, Q - 16, "#5a5370"); g.strokeStyle = "#f3ead8"; g.lineWidth = 2; g.beginPath();
      for (i = 0; i <= 6; i++) { x = X + 20 + i * 31; g.moveTo(x, Y + 12); g.lineTo(x, Y + 64); g.moveTo(x, Y + Q - 12); g.lineTo(x, Y + Q - 64); }
      g.stroke();
    }
    if (q.t === "c") {
      ret(g, X + 6, Y + 6, Q - 12, Q - 12, "#16120f");
      for (i = 0; i < 4; i++) { ret(g, X + 6, Y + 6 + i * 7, Q - 12, 3.5, "#d31f2b"); ret(g, X + 6, Y + Q - 10 - i * 7, Q - 12, 3.5, "#d31f2b"); }
      for (i = 0; i < 6; i++) ret(g, X + 14 + i * 33, Y + 38, 33, Q - 76, i % 2 ? "#4fae55" : "#45a04c");
      g.strokeStyle = "#f7f6ee"; g.lineWidth = 2.5; g.strokeRect(X + 20, Y + 44, Q - 40, Q - 88);
      g.beginPath(); g.moveTo(X + Q / 2, Y + 44); g.lineTo(X + Q / 2, Y + Q - 44); g.stroke();
      g.beginPath(); g.arc(X + Q / 2, Y + Q / 2, 22, 0, 7); g.stroke();
      g.strokeRect(X + 20, Y + Q / 2 - 26, 22, 52); g.strokeRect(X + Q - 42, Y + Q / 2 - 26, 22, 52);
    }
    if (q.t === "h") {
      ret(g, X + 12, Y + 108, Q - 24, 106, "#f6e6c9"); pilula(g, X + 42, Y + 126, 130, 70, 32, "#fff"); pilula(g, X + 47, Y + 131, 120, 60, 27, "#39c4d6");
      g.strokeStyle = "rgba(255,255,255,.7)"; g.lineWidth = 2;
      for (i = 0; i < 3; i++) { g.beginPath(); for (var a = 0; a <= 60; a += 6) g.lineTo(X + 72 + a + i * 6, Y + 146 + i * 14 + Math.sin(a / 9 + t * 2 + i) * 2.5); g.stroke(); }
    }
    if (q.t === "e") {
      ret(g, X + 18, Y + 118, 190, 94, "#3d74b8"); g.strokeStyle = "#fff"; g.lineWidth = 2; g.strokeRect(X + 26, Y + 125, 174, 80);
      g.beginPath(); g.moveTo(X + 113, Y + 125); g.lineTo(X + 113, Y + 205); g.stroke(); g.beginPath(); g.arc(X + 113, Y + 165, 14, 0, 7); g.stroke();
    }
  }
  function chao(g, v, t) {
    var i, j, x, y;
    ret(g, v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0, K.mar);
    g.strokeStyle = "rgba(255,255,255,.35)"; g.lineWidth = 2;
    for (y = Math.floor(v.y0 / 46) * 46; y < v.y1; y += 46) for (x = Math.floor(v.x0 / 90) * 90; x < v.x1; x += 90) {
      if (x > -60 && x < LARG + PRAIA - 40 && y > -20 && y < ALT + 10) continue;
      var d = Math.sin(t + x * 0.3 + y) * 6;
      g.beginPath(); g.moveTo(x + d, y); g.quadraticCurveTo(x + 11 + d, y - 6, x + 22 + d, y); g.quadraticCurveTo(x + 33 + d, y + 6, x + 44 + d, y); g.stroke();
    }
    var b = LARG + PRAIA - 26 + Math.sin(t * 0.8) * 7;
    ret(g, LARG, -14, b - LARG + 9, ALT + 28, "#e9fbf6"); ret(g, LARG, -14, b - LARG, ALT + 28, "#dcbf88"); ret(g, LARG, -14, b - LARG - 14, ALT + 28, K.areia);
    ret(g, -14, -14, LARG + 14, ALT + 28, "#f3e4d2"); ret(g, 0, 0, LARG, ALT, K.asfalto);
    g.strokeStyle = K.faixa; g.lineWidth = 3; g.setLineDash([22, 20]); g.beginPath();
    for (i = 0; i <= COL; i++) { var cx = i * P + RUA / 2; if (cx > v.x0 - 5 && cx < v.x1 + 5) for (j = 0; j < LIN; j++) { g.moveTo(cx, RUA + j * P + 24); g.lineTo(cx, RUA + j * P + Q - 20); } }
    for (j = 0; j <= LIN; j++) { var cy = j * P + RUA / 2; if (cy > v.y0 - 5 && cy < v.y1 + 5) for (i = 0; i < COL; i++) { g.moveTo(RUA + i * P + 24, cy); g.lineTo(RUA + i * P + Q - 20, cy); } }
    g.stroke(); g.setLineDash([]);
    quadras.forEach(function (q) {
      if (q.x > v.x1 + 100 || q.x + Q < v.x0 - 100 || q.y > v.y1 + 100 || q.y + Q < v.y0 - 100) return;
      g.fillStyle = "rgba(255,243,223,.75)";
      for (var k = 0; k < 6; k++) { g.fillRect(q.x + 2, q.y - RUA + 14 + k * 11.5, 15, 6); g.fillRect(q.x - RUA + 14 + k * 11.5, q.y + 2, 6, 15); }
      quadra(g, q, t);
    });
    for (var n = Math.max(0, Math.floor((v.y0 - 80) / 120)); n < v.y1 / 120 && n * 120 < ALT - 60; n++) {
      if (v.x1 < LARG + 90 || Math.abs(n * 120 + 70 - farol.y) < 110) continue;
      var gx = LARG + 118 + (n * 37) % 50, gy = n * 120 + 70;
      ret(g, gx + 16, gy - 5, 10, 24, n % 2 ? "#ff4f8b" : "#18a7a5"); bola(g, gx + 5, gy + 6, 17, "rgba(90,50,60,.25)");
      for (var s = 0; s < 8; s++) { g.fillStyle = s % 2 ? "#fff3df" : ["#ff4f8b", "#ffd35c", "#18a7a5"][n % 3]; g.beginPath(); g.moveTo(gx, gy); g.arc(gx, gy, 17, s * Math.PI / 4, (s + 1) * Math.PI / 4); g.fill(); }
    }
  }

  function palmeira(g, p, cam, t) {
    var hx = p.x + (p.x - cam.x) * 0.16, hy = p.y + (p.y - cam.y) * 0.16;
    g.fillStyle = "rgba(40,20,60,.22)"; g.beginPath(); g.ellipse(p.x + 10, p.y + 10, 22, 17, 0, 0, 7); g.fill();
    g.strokeStyle = "#9a6a45"; g.lineWidth = 5; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(hx, hy); g.stroke();
    g.lineCap = "round"; g.lineWidth = 6;
    for (var i = 0; i < 8; i++) {
      var a = i * 0.785 + p.s + Math.sin(t + p.s) * 0.06;
      g.strokeStyle = i % 2 ? "#2f8f5b" : "#49b26b"; g.beginPath(); g.moveTo(hx, hy);
      g.quadraticCurveTo(hx + Math.cos(a) * 16, hy + Math.sin(a) * 16 - 4, hx + Math.cos(a) * 25, hy + Math.sin(a) * 25 + 3); g.stroke();
    }
    g.lineCap = "butt";
  }
  function predio3d(g, b, cam, noite) {
    var e = b.alt, x0 = b.x, x1 = b.x + b.w, y0 = b.y, y1 = b.y + b.h;
    function X(x, k) { return x + (x - cam.x) * (k === undefined ? e : k); }
    function Y(y, k) { return y + (y - cam.y) * (k === undefined ? e : k); }
    function parede(ax, ay, bx, by, f) {
      g.fillStyle = escura(b.cor, f); g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.lineTo(X(bx), Y(by)); g.lineTo(X(ax), Y(ay)); g.fill();
      var n = Math.max(2, Math.round(Math.hypot(bx - ax, by - ay) / 24)), an = Math.max(1, Math.round(e * 10));
      for (var i = 0; i < n; i++) for (var j = 0; j < an; j++) {
        var u = (i + 0.25) / n, w = (i + 0.75) / n, h1 = (j + 0.3) / an * e, h2 = (j + 0.75) / an * e;
        var px = ax + (bx - ax) * u, py = ay + (by - ay) * u, qx = ax + (bx - ax) * w, qy = ay + (by - ay) * w;
        g.fillStyle = noite && (i * 7 + j * 5 + b.s) % 3 ? "#ffd98a" : "rgba(40,30,80,.5)";
        g.beginPath(); g.moveTo(X(px, h1), Y(py, h1)); g.lineTo(X(qx, h1), Y(qy, h1)); g.lineTo(X(qx, h2), Y(qy, h2)); g.lineTo(X(px, h2), Y(py, h2)); g.fill();
      }
    }
    if (cam.y > y1) parede(x0, y1, x1, y1, 0.78);
    if (cam.y < y0) parede(x0, y0, x1, y0, 0.62);
    if (cam.x > x1) parede(x1, y0, x1, y1, 0.7);
    if (cam.x < x0) parede(x0, y0, x0, y1, 0.86);
    if (!b.img) b.img = telhado(b);
    g.drawImage(b.img, X(x0), Y(y0), X(x1) - X(x0), Y(y1) - Y(y0));
  }
  function altos(g, cam, v, t, noite) {
    var lista = [];
    function poe(x, y, fn) { lista.push({ d: Math.hypot(x - cam.x, y - cam.y), f: fn }); }
    quadras.forEach(function (q) {
      if (q.x > v.x1 + 160 || q.x + Q < v.x0 - 160 || q.y > v.y1 + 160 || q.y + Q < v.y0 - 160) return;
      q.predios.forEach(function (b) { poe(b.x + b.w / 2, b.y + b.h / 2, function () { predio3d(g, b, cam, noite); }); });
    });
    palmeiras.forEach(function (p) { if (p.x > v.x0 - 50 && p.x < v.x1 + 50 && p.y > v.y0 - 50 && p.y < v.y1 + 50) poe(p.x, p.y, function () { palmeira(g, p, cam, t); }); });
    if (farol.x < v.x1 + 120) poe(farol.x, farol.y, function () {
      for (var n = 0; n < 9; n++) { var k = n * 0.07; bola(g, farol.x + (farol.x - cam.x) * k, farol.y + (farol.y - cam.y) * k, 30 - n * 1.9, n > 7 ? "#ffd35c" : n % 2 ? "#fff3df" : "#e2304f"); }
    });
    lista.sort(function (a, b) { return b.d - a.d; }).forEach(function (o) { o.f(); });
  }
  function escola() { var q = quadras.filter(function (x) { return x.t === "e"; })[0]; return { x: q.x + Q / 2, y: q.y + Q + RUA / 2 }; }

  return { RUA: RUA, Q: Q, P: P, COL: COL, LIN: LIN, LARG: LARG, ALT: ALT, PRAIA: PRAIA, quadras: quadras, postes: postes, farol: farol,
    segura: segura, livre: livre, no: no, chao: chao, altos: altos, escola: escola };
})();
