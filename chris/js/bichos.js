/* MATO ALTO: o desenho feito no papel vira um bicho.
   O formato do traco decide os olhos, o peso, o nome e o grito.
   Os bichos ficam guardados no celular e reaparecem no encerramento. */
(function () {
  var U = window.UTIL, S = window.SOM;
  var $ = function (id) { return document.getElementById(id); };
  var MAX = 5, TINTA = "#101f4a";
  var TIPOS = [
    { cor: "#c2302b", tipo: "fogo", onda: "sawtooth", nomes: ["Bras", "Fagul", "Torr", "Tost"] },
    { cor: "#2f6fc0", tipo: "água", onda: "sine", nomes: ["Marol", "Ping", "Poç", "Enxurr"] },
    { cor: "#e0a41c", tipo: "elétrico", onda: "square", nomes: ["Zun", "Curt", "Tomad", "Pilh"] },
    { cor: "#3f8f58", tipo: "planta", onda: "triangle", nomes: ["Folh", "Musg", "Ram", "Capinz"] },
    { cor: "#7a4fa0", tipo: "fantasma", onda: "triangle", nomes: ["Sust", "Breu", "Fum", "Vult"] }
  ];
  var FINS = ["uxo", "ildo", "arão", "ossauro", "elho", "onildo", "ito", "udo"];
  var GOLPES = ["Rabisco", "Riscada", "Borrão", "Ponta Quebrada", "Rascunho", "Passar a Limpo"];
  var cor = 0, tracos = [], atual = null, bichos = [];

  /* ---------- do traco ao bicho ---------- */
  // faixas de x dentro do desenho numa altura y (regra par-impar)
  function cortes(pts, y) {
    var xs = [];
    for (var i = 0; i < pts.length; i++) {
      var a = pts[i], b = pts[(i + 1) % pts.length];
      if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
    }
    return xs.sort(function (p, q) { return p - q; });
  }
  function comprimento(p) { for (var i = 1, n = 0; i < p.length; i++) n += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return n; }

  function cria(d) {
    var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, soma = 0;
    d.s.forEach(function (t) { t.forEach(function (p) {
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); soma += p[0] * 3 + p[1] * 7;
    }); });
    var w = Math.max(14, x1 - x0), h = Math.max(14, y1 - y0), e = Math.min(84 / w, 74 / h, 1.1);
    var s = d.s.map(function (t) { return t.map(function (p) { return [(p[0] - (x0 + x1) / 2) * e, (p[1] - y1) * e]; }); });
    var tam = s.map(comprimento), corpo = s[tam.indexOf(Math.max.apply(null, tam))];
    var caminhos = s.map(function (t) {
      var c = new Path2D();
      c.moveTo(t[0][0], t[0][1]);
      for (var i = 1; i < t.length; i++) c.lineTo(t[i][0], t[i][1]);
      if (t.length === 1) c.lineTo(t[0][0] + 0.1, t[0][1]);
      var f = t[t.length - 1], perto = Math.hypot(f[0] - t[0][0], f[1] - t[0][1]) < comprimento(t) * 0.35;
      return { c: c, cheio: t === corpo || perto };
    });
    // olhos: a faixa mais larga na parte de cima do corpo
    var cy0 = Math.min.apply(null, corpo.map(function (p) { return p[1]; })), cy1 = Math.max.apply(null, corpo.map(function (p) { return p[1]; }));
    var melhor = null;
    [0.3, 0.38, 0.46, 0.55].forEach(function (k) {
      var y = cy0 + (cy1 - cy0) * k, xs = cortes(corpo, y);
      for (var i = 0; i + 1 < xs.length; i += 2) {
        var larg = xs[i + 1] - xs[i];
        if (!melhor || larg > melhor.l * 1.25) melhor = { x: (xs[i] + xs[i + 1]) / 2, y: y, l: larg };
      }
    });
    if (!melhor || melhor.l < 10) { var m = corpo[Math.floor(corpo.length / 2)]; melhor = { x: m[0], y: m[1], l: 22 }; }
    soma = Math.floor(Math.abs(soma));
    var T = TIPOS[d.c] || TIPOS[0];
    return {
      d: d, t: T, caminhos: caminhos, olho: melhor, w: w * e, h: h * e,
      nome: T.nomes[soma % T.nomes.length] + FINS[Math.floor(soma / 5) % FINS.length],
      peso: Math.max(1, Math.round(w * h / 900)),
      golpe: GOLPES[(d.s.length + soma) % GOLPES.length],
      x: 0, dir: 1, v: 16 + soma % 16, y: 0, vy: 0, fase: soma % 7, espera: 0, rindo: 0
    };
  }

  // o grito segue o sobe e desce do traco
  function grita(b) {
    var todos = [].concat.apply([], b.d.s), n = 9, a = S.ctx();
    if (!a) return;
    var t = a.currentTime, o = a.createOscillator(), g = a.createGain(), f = a.createBiquadFilter(), dur = 0.35 + Math.min(0.4, b.d.s.length * 0.07);
    o.type = b.t.onda;
    var grave = Math.max(0.5, 1.5 - b.peso / 90);
    for (var i = 0; i <= n; i++) {
      var p = todos[Math.floor(i / n * (todos.length - 1))];
      o.frequency.linearRampToValueAtTime((880 - p[1] * 2.2) * grave + (i % 2) * 50, t + 0.01 + i / n * dur);
    }
    f.type = "lowpass"; f.frequency.value = 2400;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(b.t.onda === "sine" ? 0.22 : 0.1, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.08);
    o.connect(f); f.connect(g); g.connect(a.destination);
    o.start(t); o.stop(t + dur + 0.1);
  }

  function desenha(g, b, x, chao, t) {
    var anda = b.espera <= 0 ? Math.sin(t * b.v * 0.55 + b.fase) : 0, pulo = b.y, amassa = b.y < -1 ? 1.06 : 1 + Math.sin(t * 5 + b.fase) * 0.02;
    g.save();
    g.translate(x, chao + pulo);
    g.lineCap = "round"; g.lineJoin = "round";
    // pernas
    var p = Math.max(6, Math.min(b.w * 0.22, 15));
    g.strokeStyle = TINTA; g.lineWidth = 5;
    [-1, 1].forEach(function (k) {
      g.beginPath(); g.moveTo(k * p, -14); g.lineTo(k * p + anda * k * 5, -2); g.lineTo(k * p + anda * k * 5 + b.dir * 5, -2); g.stroke();
    });
    g.translate(0, -11 - Math.abs(anda) * 2);
    g.scale(1 / amassa, amassa);
    b.caminhos.forEach(function (c) { if (c.cheio) { g.fillStyle = "#fff6df"; g.fill(c.c); g.globalAlpha = 0.5; g.fillStyle = b.t.cor; g.fill(c.c); g.globalAlpha = 1; } });
    b.caminhos.forEach(function (c) { g.strokeStyle = b.t.cor; g.lineWidth = 5; g.stroke(c.c); });
    // rosto
    var o = b.olho, r = Math.max(4.5, Math.min(8, o.l * 0.14)), s = Math.max(r + 1, Math.min(13, o.l * 0.2)), pisca = (t * 0.6 + b.fase) % 3 < 0.07;
    [-1, 1].forEach(function (k) {
      g.beginPath(); g.ellipse(o.x + k * s, o.y, r, pisca ? 1 : r * 1.1, 0, 0, 7);
      g.fillStyle = "#fff"; g.fill(); g.strokeStyle = TINTA; g.lineWidth = 2; g.stroke();
      if (!pisca) { g.beginPath(); g.arc(o.x + k * s + b.dir * r * 0.3, o.y + 0.5, r * 0.5, 0, 7); g.fillStyle = TINTA; g.fill(); }
    });
    g.beginPath();
    if (b.rindo > 0) { g.ellipse(o.x, o.y + r * 2, 4.5, 5.5, 0, 0, 7); g.fillStyle = TINTA; g.fill(); }
    else { g.arc(o.x, o.y + r * 1.35, 3.5, 0.2, 2.9); g.strokeStyle = TINTA; g.lineWidth = 2; g.stroke(); }
    g.restore();
  }
  function fisica(b, dt) {
    b.vy += 900 * dt; b.y += b.vy * dt;
    if (b.y > 0) { b.y = 0; b.vy = 0; }
    if (b.rindo > 0) b.rindo -= dt;
  }

  /* ---------- o campo ---------- */
  var campo = $("campo"), T = U.tela(campo), tras = [], frente = [];
  function planta() {
    if (!T.ajusta()) return;
    function fila(n, alt) {
      var l = [];
      for (var i = 0; i < n; i++) l.push({ x: (i + Math.random()) * T.w / n, h: alt * (0.65 + Math.random() * 0.5), c: i % 3, f: Math.random() * 6 });
      return l;
    }
    tras = fila(Math.round(T.w / 5), 66);
    frente = fila(Math.round(T.w / 4.5), 34);
  }
  function capim(g, l, chao, cores, t) {
    cores.forEach(function (c, k) {
      g.fillStyle = c; g.beginPath();
      l.forEach(function (f) {
        if (f.c !== k) return;
        var torto = U.reduzido ? 3 : Math.sin(t * 1.4 + f.f + f.x * 0.02) * 5;
        bichos.forEach(function (b) { var d = f.x - b.x; if (Math.abs(d) < 34) torto += (d < 0 ? -1 : 1) * (34 - Math.abs(d)) * 0.45; });
        g.moveTo(f.x - 4, chao); g.quadraticCurveTo(f.x - 1, chao - f.h * 0.6, f.x + torto, chao - f.h); g.quadraticCurveTo(f.x + 3, chao - f.h * 0.5, f.x + 4, chao);
      });
      g.fill();
    });
  }
  U.anima(campo, function (dt, t) {
    planta();
    var g = T.g, chao = T.h - 26;
    g.fillStyle = "#9cc9d3"; g.fillRect(0, 0, T.w, T.h);
    g.fillStyle = "#fff6df"; g.beginPath(); g.arc(T.w * 0.82, 44, 20, 0, 7); g.fill();
    g.fillStyle = "#6fae84"; g.beginPath(); g.moveTo(0, T.h * 0.58); g.bezierCurveTo(T.w * 0.3, T.h * 0.36, T.w * 0.6, T.h * 0.7, T.w, T.h * 0.46); g.lineTo(T.w, T.h); g.lineTo(0, T.h); g.fill();
    capim(g, tras, chao + 4, ["#3f7d58", "#4c9467", "#377050"], t);
    bichos.forEach(function (b) {
      fisica(b, dt);
      if (b.espera > 0) b.espera -= dt;
      else if (!U.reduzido) {
        b.x += b.dir * b.v * dt;
        if (b.x > T.w - b.w / 2 - 6) b.dir = -1;
        if (b.x < b.w / 2 + 6) b.dir = 1;
        if (Math.random() < dt * 0.25) { b.espera = 0.6 + Math.random() * 1.4; if (Math.random() < 0.5) b.dir = -b.dir; }
      }
      b.x = Math.max(b.w / 2, Math.min(T.w - b.w / 2, b.x));
      desenha(g, b, b.x, chao, t);
    });
    capim(g, frente, T.h + 2, ["#2c6247", "#357553", "#245039"], t);
  });
  campo.addEventListener("click", function (e) {
    var r = campo.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, achou = null;
    bichos.forEach(function (b) { if (Math.abs(x - b.x) < b.w / 2 + 12 && y > T.h - 26 - b.h - 30) achou = b; });
    if (!achou) return;
    achou.vy = -300; achou.rindo = 0.6; achou.espera = 0.8;
    grita(achou); U.vibra(20); apresenta(achou);
  });

  function apresenta(b) {
    U.digita($("bicho-texto"), b.nome + ", tipo " + b.t.tipo + ". Pesa " + b.peso + " kg e o golpe dele é " + b.golpe + ".");
  }
  function conta() {
    var n = bichos.length;
    $("mato-conta").textContent = n === 0 ? "Solta 3 bichos pra fechar seu time." : n < 3 ? n + " de 3 bichos no time." : n < MAX ? "Time fechado. Eles vão te esperar no fim da estrada." : "Mato lotado. O próximo entra no lugar do mais antigo.";
  }
  function grava() { U.guarda("bichos", bichos.map(function (b) { return b.d; })); }

  /* ---------- o papel ---------- */
  var papel = $("papel"), P = U.tela(papel), dica = $("papel-dica");
  function pinta() {
    var g = P.g, e = P.w / 300;
    g.clearRect(0, 0, P.w, P.h);
    g.lineCap = "round"; g.lineJoin = "round"; g.lineWidth = 5; g.strokeStyle = TIPOS[cor].cor;
    tracos.forEach(function (t) {
      g.beginPath(); g.moveTo(t[0][0] * e, t[0][1] * e);
      t.forEach(function (p) { g.lineTo(p[0] * e + 0.1, p[1] * e); });
      g.stroke();
    });
    var tem = tracos.some(function (t) { return comprimento(t) > 25; });
    $("soltar").disabled = !tem;
    dica.hidden = tracos.length > 0;
  }
  function ponto(e) {
    var r = papel.getBoundingClientRect(), k = 300 / r.width;
    return [Math.round((e.clientX - r.left) * k), Math.round((e.clientY - r.top) * k)];
  }
  papel.addEventListener("pointerdown", function (e) {
    if (atual) return;
    try { papel.setPointerCapture(e.pointerId); } catch (x) {}
    atual = { id: e.pointerId, t: [ponto(e)] };
    tracos.push(atual.t);
    pinta();
  });
  papel.addEventListener("pointermove", function (e) {
    if (!atual || e.pointerId !== atual.id) return;
    var p = ponto(e), u = atual.t[atual.t.length - 1];
    p[0] = Math.max(2, Math.min(298, p[0])); p[1] = Math.max(2, Math.min(P.h / P.w * 300 - 2, p[1]));
    if (Math.hypot(p[0] - u[0], p[1] - u[1]) < 4) return;
    atual.t.push(p);
    pinta();
  });
  ["pointerup", "pointercancel"].forEach(function (n) { papel.addEventListener(n, function (e) { if (atual && e.pointerId === atual.id) atual = null; }); });
  TIPOS.forEach(function (t, i) {
    var b = U.el("button", "cor" + (i === 0 ? " escolhida" : ""));
    b.type = "button";
    b.style.setProperty("--c", t.cor);
    b.setAttribute("aria-label", "Lápis tipo " + t.tipo);
    b.appendChild(U.el("i"));
    b.appendChild(U.el("span", null, t.tipo));
    b.addEventListener("click", function () {
      cor = i;
      [].forEach.call($("lapis").children, function (x) { x.classList.toggle("escolhida", x === b); });
      pinta();
    });
    $("lapis").appendChild(b);
  });
  $("apagar").addEventListener("click", function () { tracos = []; pinta(); });
  $("soltar").addEventListener("click", function () {
    var b = cria({ c: cor, s: tracos.filter(function (t) { return t.length > 1 || tracos.length > 1; }) });
    if (bichos.length >= MAX) bichos.shift();
    planta();
    b.x = T.w * (0.25 + Math.random() * 0.5); b.vy = -430; b.y = 30; b.rindo = 0.9; b.espera = 1.2;
    bichos.push(b);
    tracos = []; pinta();
    grita(b); U.vibra([20, 40, 60]);
    apresenta(b); conta(); grava();
    var r = campo.getBoundingClientRect();
    if (r.top < 8) window.scrollTo({ top: window.scrollY + r.top - 70, behavior: U.reduzido ? "auto" : "smooth" });
  });

  function arruma() { if (P.ajusta()) pinta(); }
  window.addEventListener("resize", arruma);
  arruma(); pinta();
  planta();
  (U.le("bichos") || []).slice(-MAX).forEach(function (d, i) {
    try { var b = cria(d); b.x = 60 + i * 60; b.espera = i * 0.4; bichos.push(b); } catch (e) {}
  });
  $("bicho-texto").textContent = bichos.length ? "Eles continuam aqui. Toca num deles." : "Por enquanto só tem capim.";
  conta();

  /* ---------- encerramento: a moto na frente e os bichos atras ---------- */
  var desfile = $("desfile"), D = U.tela(desfile), moto = window.MOTO.imagem(), anda = 0;
  U.anima(desfile, function (dt, t) {
    D.ajusta();
    var g = D.g, chao = D.h - 34, fila = 210 + bichos.length * 92, volta = D.w + fila;
    if (!U.reduzido) anda = (anda + dt * 58) % volta;
    else anda = D.w * 0.7;
    g.clearRect(0, 0, D.w, D.h);
    g.fillStyle = "#2b3a68"; g.fillRect(0, D.h - 42, D.w, 42);
    g.fillStyle = "#efb737";
    for (var x = -60 - (U.reduzido ? 0 : 0); x < D.w; x += 60) g.fillRect(x + 14, D.h - 23, 32, 5);
    if (moto.complete && moto.naturalWidth) g.drawImage(moto, anda - 130, chao - 80 + Math.sin(t * 14) * 0.8, 130, 86);
    bichos.forEach(function (b, i) { b.dir = 1; desenha(g, b, anda - 185 - i * 92, chao + 4, t); });
  });
})();
