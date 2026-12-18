/* PICO SUBMERSO
   Skate desenhado em 3D num canvas. Deslizar o dedo manda a manobra.
   As 5 diferentes na mesma linha (sem deixar o tempo acabar) = shape dourado. */
(function () {
  var C = window.CONTEUDO, U = window.UTIL, $ = function (id) { return document.getElementById(id); };
  var tela = $("pista"), caixa = tela.parentNode, g = tela.getContext("2d");
  var PI2 = Math.PI * 2, TEMPO = 2000, CHAVE = "sitesamigos-" + C.chave + "-shape";
  // giro = em volta do comprimento do shape; volta = em volta da vertical
  var MANOBRAS = [
    { nome: "ollie", seta: "↑", giro: 0, volta: 0, dur: 620 },
    { nome: "kickflip", seta: "←", giro: 1, volta: 0, dur: 720 },
    { nome: "heelflip", seta: "→", giro: -1, volta: 0, dur: 720 },
    { nome: "shove-it", seta: "↓", giro: 0, volta: 0.5, dur: 680 },
    { nome: "360 flip", seta: "↗", giro: 1, volta: 1, dur: 860 }
  ];
  var larg = 0, alt = 0, atual = null, fila = null, combo = 0, linha = {}, limite = 0, recorde = 0, bolhas = [], visivel = false, rodando = false, tremor = 0;
  var ouro = false;
  try { ouro = localStorage.getItem(CHAVE) === "1"; } catch (e) {}

  /* ---------- som ---------- */
  function baque(freq, vol, dur, quando) {
    var a = window.SOM.ctx();
    if (!a) return;
    var t = a.currentTime + (quando || 0), o = a.createOscillator(), v = a.createGain();
    o.type = "triangle";
    o.frequency.setValueAtTime(freq, t);
    o.frequency.exponentialRampToValueAtTime(freq * 0.45, t + dur);
    v.gain.setValueAtTime(vol, t);
    v.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(v); v.connect(a.destination);
    o.start(t); o.stop(t + dur + 0.02);
  }

  /* ---------- desenho ---------- */
  // shape: tiras ao longo do comprimento, com as pontas levantadas
  var TIRAS = 26, MEIO = 112;
  function forma(x) {
    var m = Math.abs(x);
    return {
      y: m > 72 ? -Math.pow((m - 72) / 40, 1.5) * 19 : 0,
      w: m > 84 ? 29 * Math.sqrt(Math.max(0.02, 1 - Math.pow((m - 84) / 28.2, 2))) : 29
    };
  }
  function projeta(p, e) {
    // giro (eixo x), bico (eixo z), volta (eixo y), depois a camera olhando de cima
    var y = p[1] * e.cg - p[2] * e.sg, z = p[1] * e.sg + p[2] * e.cg, x = p[0];
    var x1 = x * e.cb - y * e.sb, y1 = x * e.sb + y * e.cb;
    var x2 = x1 * e.cv + z * e.sv, z2 = -x1 * e.sv + z * e.cv;
    y1 -= e.h;
    var y3 = y1 * e.cc + z2 * e.sc, z3 = -y1 * e.sc + z2 * e.cc;
    var k = e.esc * 760 / (760 - z3);
    return [larg / 2 + x2 * k, alt * 0.79 + y3 * k, z3, k];
  }
  function poli(ps, cor) {
    g.beginPath();
    g.moveTo(ps[0][0], ps[0][1]);
    for (var i = 1; i < ps.length; i++) g.lineTo(ps[i][0], ps[i][1]);
    g.closePath();
    g.fillStyle = cor;
    g.fill();
    g.strokeStyle = cor;
    g.lineWidth = 0.8;
    g.stroke();
  }
  function rodas(e) {
    [-60, 60].forEach(function (x) {
      var a = projeta([x, 13, -21], e), b = projeta([x, 13, 21], e);
      g.lineCap = "butt";
      g.strokeStyle = "#c9d4de";
      g.lineWidth = 6 * a[3];
      g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
      // a roda de tras primeiro
      (a[2] < b[2] ? [-1, 1] : [1, -1]).forEach(function (lado) {
        var p = projeta([x, 13, lado * 17], e), q = projeta([x, 13, lado * 31], e);
        var dx = q[0] - p[0], dy = q[1] - p[1], comp = Math.hypot(dx, dy) / (14 * q[3]);
        var raio = 9.5 * q[3], fino = Math.sqrt(Math.max(0.02, 1 - Math.min(1, comp * comp))), ang = Math.atan2(dy, dx);
        var perto = q[2] > p[2] ? q : p, longe = perto === q ? p : q;
        g.fillStyle = "#c8322b";
        g.beginPath(); g.ellipse(longe[0], longe[1], raio * fino, raio, ang, 0, PI2); g.fill();
        g.strokeStyle = "#c8322b";
        g.lineWidth = raio * 2;
        g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke();
        g.fillStyle = "#e55a4c";
        g.beginPath(); g.ellipse(perto[0], perto[1], raio * fino, raio, ang, 0, PI2); g.fill();
        g.fillStyle = "#f8ecd0";
        g.beginPath(); g.ellipse(perto[0], perto[1], raio * fino * 0.4, raio * 0.4, ang, 0, PI2); g.fill();
      });
    });
  }
  function shape(e) {
    var pecas = [], i;
    for (i = 0; i < TIRAS; i++) {
      var x0 = -MEIO + i * 2 * MEIO / TIRAS, x1 = x0 + 2 * MEIO / TIRAS, f0 = forma(x0), f1 = forma(x1);
      var ps = [[x0, f0.y, -f0.w], [x1, f1.y, -f1.w], [x1, f1.y, f1.w], [x0, f0.y, f0.w]].map(function (p) { return projeta(p, e); });
      var area = 0;
      for (var k = 0; k < 4; k++) { var a = ps[k], b = ps[(k + 1) % 4]; area += a[0] * b[1] - b[0] * a[1]; }
      pecas.push({ ps: ps, cima: area > 0, z: (ps[0][2] + ps[2][2]) / 2, x0: x0, x1: x1, f0: f0, f1: f1 });
    }
    pecas.sort(function (a, b) { return a.z - b.z; });
    // lateral de madeira: o mesmo contorno, um pouco mais embaixo
    pecas.forEach(function (t) {
      var base = [[t.x0, t.f0.y + 5, -t.f0.w], [t.x1, t.f1.y + 5, -t.f1.w], [t.x1, t.f1.y + 5, t.f1.w], [t.x0, t.f0.y + 5, t.f0.w]].map(function (p) { return projeta(p, e); });
      if (t.cima) poli(base, ouro ? "#b27d22" : "#b98a55");
      else t.base = base;
      if (!t.cima) poli(t.ps, ouro ? "#b27d22" : "#b98a55");
    });
    pecas.forEach(function (t) {
      if (t.cima) { poli(t.ps, ouro ? "#f3c15a" : "#141d2b"); return; }
      // desenho de onda na parte de baixo
      function corte(x, w) { return Math.max(-w, Math.min(w, Math.sin(x / 19) * 9)); }
      var c0 = corte(t.x0, t.f0.w), c1 = corte(t.x1, t.f1.w), y0 = t.f0.y + 5, y1 = t.f1.y + 5;
      function faixa(a0, a1, b0, b1, cor) {
        function lim(v, w) { return Math.max(-w, Math.min(w, v)); }
        poli([[t.x0, y0, lim(a0, t.f0.w)], [t.x1, y1, lim(a1, t.f1.w)], [t.x1, y1, lim(b1, t.f1.w)], [t.x0, y0, lim(b0, t.f0.w)]].map(function (p) { return projeta(p, e); }), cor);
      }
      faixa(-40, -40, c0, c1, ouro ? "#ffe3a3" : "#f8ecd0");
      faixa(c0, c1, c0 + 8, c1 + 8, ouro ? "#fff6df" : "#f3c15a");
      faixa(c0 + 8, c1 + 8, 40, 40, ouro ? "#e0a93f" : "#1c7b92");
    });
    // parafusos na lixa
    if (pecas[TIRAS >> 1].cima) {
      g.fillStyle = ouro ? "#8a5d14" : "#c9d4de";
      [-68, -52, 52, 68].forEach(function (x) { [-8, 8].forEach(function (z) { var p = projeta([x, 0, z], e); g.beginPath(); g.arc(p[0], p[1], 1.7 * p[3], 0, PI2); g.fill(); }); });
    }
    return pecas[TIRAS >> 1].cima;
  }

  function quadro(agora) {
    if (!visivel) { rodando = false; return; }
    var h = 0, giro = 0, volta = 0, bico = 0, p = 0;
    if (atual) {
      p = Math.min(1, (agora - atual.t) / atual.m.dur);
      var s = p < 0.12 ? 0 : p > 0.86 ? 1 : (p - 0.12) / 0.74; // gira so no ar
      s = s * s * (3 - 2 * s);
      h = 4 * p * (1 - p) * 92;
      giro = atual.m.giro * PI2 * s;
      volta = atual.m.volta * PI2 * s;
      bico = -0.62 * Math.sin(Math.PI * Math.min(1, p * 2.1)) * (1 - p);
    }
    g.clearRect(0, 0, larg, alt);
    // sombra
    g.fillStyle = "rgba(60, 38, 10, " + (0.34 - h / 520) + ")";
    g.beginPath();
    g.ellipse(larg / 2, alt * 0.875, (larg / 300) * (112 - h * 0.35), 13 - h * 0.05, 0, 0, PI2);
    g.fill();

    var e = { h: h + 20, esc: Math.min(1.25, larg / 300), cg: Math.cos(giro), sg: Math.sin(giro), cb: Math.cos(bico), sb: Math.sin(bico), cv: Math.cos(volta + 0.22), sv: Math.sin(volta + 0.22), cc: Math.cos(0.42), sc: Math.sin(0.42) };
    tremor *= 0.86;
    g.save();
    g.translate(0, tremor * 5);
    // vendo a lixa, as rodas ficam atras; vendo o desenho, ficam na frente
    var q = [[-30, 0, -20], [30, 0, -20], [30, 0, 20]].map(function (c) { return projeta(c, e); });
    var deCima = (q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[2][0] - q[0][0]) * (q[1][1] - q[0][1]) > 0;
    if (deCima) { rodas(e); shape(e); } else { shape(e); rodas(e); }
    g.restore();

    // bolhas da aterrissagem
    g.strokeStyle = "rgba(230, 250, 250, .85)";
    g.lineWidth = 2;
    bolhas = bolhas.filter(function (b) { return agora < b.fim; });
    bolhas.forEach(function (b) {
      var f = (b.fim - agora) / 900;
      g.globalAlpha = f;
      g.beginPath(); g.arc(b.x + b.vx * (1 - f), b.y - (1 - f) * b.vy, b.r, 0, PI2); g.stroke();
    });
    g.globalAlpha = 1;

    if (atual && p >= 1) aterrissa(agora);
    if (!atual && combo) {
      var resto = (limite - agora) / TEMPO;
      $("combo-tempo").style.transform = "scaleX(" + Math.max(0, resto).toFixed(3) + ")";
      if (resto <= 0) acabou();
    }
    requestAnimationFrame(quadro);
  }

  /* ---------- manobras ---------- */
  var botoes = MANOBRAS.map(function (m) {
    var b = U.el("button");
    b.type = "button";
    b.appendChild(U.el("i", null, m.seta));
    b.appendChild(document.createTextNode(m.nome));
    b.addEventListener("click", function () { manda(m); });
    $("manobras").appendChild(b);
    return b;
  });
  function manda(m) {
    if (atual) { fila = m; return; }
    atual = { m: m, t: performance.now() };
    $("manobra").textContent = m.nome;
    baque(310, 0.5, 0.07);
    U.vibra(12);
  }
  function aterrissa(agora) {
    var m = atual.m, i = MANOBRAS.indexOf(m);
    atual = null;
    combo++;
    recorde = Math.max(recorde, combo);
    linha[i] = true;
    botoes[i].classList.add("feita");
    limite = agora + TEMPO;
    tremor = 1;
    $("combo").textContent = combo > 1 ? combo + " seguidas" : "";
    baque(150, 0.6, 0.1);
    baque(190, 0.4, 0.08, 0.035);
    U.vibra(25);
    if (!U.reduzido) for (var k = 0; k < 9; k++) bolhas.push({ x: larg / 2 + (Math.random() - 0.5) * 200, y: alt * 0.84, vx: (Math.random() - 0.5) * 50, vy: 50 + Math.random() * 90, r: 2 + Math.random() * 5, fim: agora + 500 + Math.random() * 400 });
    if (Object.keys(linha).length === MANOBRAS.length && !ouro) {
      ouro = true;
      try { localStorage.setItem(CHAVE, "1"); } catch (e) {}
      fila = null;
      $("manobra").textContent = "shape de ouro!";
      [523, 659, 784, 1047].forEach(function (f, n) { baque(f * 1.5, 0.3, 0.4, n * 0.09); });
      U.vibra([40, 50, 40, 50, 90]);
    }
    if (fila) { var f = fila; fila = null; manda(f); }
  }
  function acabou() {
    $("combo").textContent = "recorde: " + recorde;
    $("manobra").textContent = ouro ? "" : Object.keys(linha).length + " de 5";
    combo = 0;
    linha = {};
    botoes.forEach(function (b) { b.classList.remove("feita"); });
  }

  /* ---------- dedo ---------- */
  var toque = null;
  caixa.addEventListener("pointerdown", function (e) {
    toque = { x: e.clientX, y: e.clientY, id: e.pointerId };
    if (caixa.setPointerCapture) caixa.setPointerCapture(e.pointerId);
  });
  caixa.addEventListener("pointermove", function (e) {
    if (!toque || toque.id !== e.pointerId) return;
    var dx = e.clientX - toque.x, dy = toque.y - e.clientY;
    if (Math.hypot(dx, dy) < 34) return;
    toque = null; // cada deslizada vale uma manobra
    var ang = Math.atan2(dy, dx) * 180 / Math.PI;
    if (ang > 67 && ang < 113) manda(MANOBRAS[0]);
    else if (ang >= 22 && ang <= 158) manda(MANOBRAS[4]);
    else if (ang < -45 && ang > -135) manda(MANOBRAS[3]);
    else manda(MANOBRAS[dx < 0 ? 1 : 2]);
  });
  ["pointerup", "pointercancel"].forEach(function (ev) {
    caixa.addEventListener(ev, function () {
      if (toque && ev === "pointerup" && !atual) $("manobra").textContent = "desliza o dedo";
      toque = null;
    });
  });

  /* ---------- tamanho e visibilidade ---------- */
  function mede() {
    var d = Math.min(2, window.devicePixelRatio || 1);
    larg = caixa.clientWidth;
    alt = caixa.clientHeight;
    tela.width = larg * d;
    tela.height = alt * d;
    g.setTransform(d, 0, 0, d, 0, 0);
  }
  function anda() { if (visivel && !rodando) { rodando = true; requestAnimationFrame(quadro); } }
  mede();
  window.addEventListener("resize", mede);
  if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { visivel = e[0].isIntersecting; anda(); }).observe(caixa);
  else { visivel = true; anda(); }
})();
