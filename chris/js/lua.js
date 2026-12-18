/* CANTA ATE A LUA: o dedo no ceu e a voz. Mais alto, mais agudo.
   Seguir as linhas de estrelas faz a moto subir. Nao da pra perder:
   a musica repete ate ele chegar. Melodia e voz geradas na hora. */
(function () {
  var U = window.UTIL, S = window.SOM;
  var $ = function (id) { return document.getElementById(id); };
  var cv = $("ceu"), T = U.tela(cv), botao = $("cantar"), texto = $("lua-texto"), caixa = cv.parentNode;
  var NOTAS = [220, 261.63, 293.66, 329.63, 392, 440, 523.25, 587.33];
  // [altura 0 a 7, duracao em tempos]
  var MELODIA = [[3, 2], [4, 1], [5, 3], [4, 1], [2, 2], [1, 3], [2, 1], [4, 2], [6, 3], [5, 1], [3, 2], [4, 4], [6, 1], [7, 3], [5, 4]];
  var BAIXO = [110, 146.83, 98, 130.81]; // Am, Dm, G, C
  var TEMPO = 0.58, PX = 66, FOLGA = 0.5, KM = 384400;
  var barras = [], total = 0, cantaveis = 0;
  MELODIA.forEach(function (m) { barras.push({ i: total, d: m[1], n: m[0] }); total += m[1] + FOLGA; cantaveis += m[1]; });
  var META = cantaveis * 0.62;

  var estado = "parado", pos = 0, batida = -1, feito = 0, dedo = null, alvoY = 0, y = 0, voz = null, tocava = false, chegada = 0, acertando = false, poeira = [];
  var estrelas = [];
  for (var i = 0; i < 70; i++) estrelas.push([Math.random(), Math.random(), 0.6 + Math.random() * 1.5, Math.random() * 6]);
  var moto = window.MOTO.imagem();

  function yDe(n) { return T.h * 0.84 - n / 7 * T.h * 0.56; }
  function notaDe(yy) { return Math.max(0, Math.min(7, (T.h * 0.84 - yy) / (T.h * 0.56) * 7)); }

  /* voz: dois formantes de "aaa" com vibrato */
  function ligaVoz() {
    var a = S.ctx();
    if (!a || voz) return;
    var o = a.createOscillator(), v = a.createOscillator(), vg = a.createGain(), g = a.createGain(), soma = a.createGain();
    o.type = "sawtooth"; o.frequency.value = 330;
    v.frequency.value = 5.4; vg.gain.value = 5; v.connect(vg); vg.connect(o.frequency);
    [[780, 7, 0.9], [1180, 9, 0.5], [2600, 10, 0.16]].forEach(function (f) {
      var b = a.createBiquadFilter(), k = a.createGain();
      b.type = "bandpass"; b.frequency.value = f[0]; b.Q.value = f[1]; k.gain.value = f[2];
      o.connect(b); b.connect(k); k.connect(soma);
    });
    g.gain.value = 0;
    soma.connect(g); g.connect(a.destination);
    o.start(); v.start();
    voz = { o: o, v: v, g: g, a: a };
  }
  function desligaVoz() {
    if (!voz) return;
    var v = voz; voz = null;
    v.g.gain.setTargetAtTime(0, v.a.currentTime, 0.05);
    v.o.stop(v.a.currentTime + 0.4); v.v.stop(v.a.currentTime + 0.4);
  }

  function comeca() {
    tocava = S.tocando();
    S.pausar();
    ligaVoz();
    estado = "cantando"; pos = -3; batida = -4; feito = 0; dedo = null; poeira = [];
    alvoY = y = yDe(3);
    caixa.classList.add("cantando");
    caixa.classList.remove("na-lua");
    botao.hidden = true;
    texto.textContent = "Segura o dedo na altura da linha.";
  }
  function para(devolve) {
    desligaVoz();
    caixa.classList.remove("cantando");
    dedo = null;
    if (devolve && tocava && !S.tocando()) S.tocar();
  }
  function chega() {
    estado = "chegou"; chegada = 0;
    caixa.classList.add("na-lua");
    para(false);
    [262, 330, 392, 523, 659, 784].forEach(function (f, i) { S.nota(f, 0.9, 0.06, "triangle", i * 0.11); });
    U.vibra([40, 60, 40, 60, 200]);
    U.digita(texto, "Chegou. 384.400 km no gogó.");
    setTimeout(function () {
      botao.textContent = "cantar de novo"; botao.hidden = false;
      if (tocava && !S.tocando()) S.tocar();
    }, 2600);
  }
  botao.addEventListener("click", comeca);
  // se a musica do site voltar ou ele sair da secao, o canto para
  S.aoTocar(function () { if (estado === "cantando") desiste(); });
  function desiste() { para(true); estado = "parado"; botao.textContent = "cantar"; botao.hidden = false; texto.textContent = "Parou no meio do caminho. Quer tentar de novo?"; }
  new IntersectionObserver(function (es) { if (!es[0].isIntersecting && estado === "cantando") desiste(); }).observe(cv);
  document.addEventListener("visibilitychange", function () { if (document.hidden && estado === "cantando") desiste(); });

  function poe(e) { alvoY = Math.max(yDe(7.4), Math.min(yDe(-0.4), e.clientY - cv.getBoundingClientRect().top)); }
  cv.addEventListener("pointerdown", function (e) {
    if (estado !== "cantando") return;
    try { cv.setPointerCapture(e.pointerId); } catch (x) {}
    dedo = e.pointerId; poe(e); S.ctx();
  });
  cv.addEventListener("pointermove", function (e) { if (dedo === e.pointerId) poe(e); });
  ["pointerup", "pointercancel"].forEach(function (n) { cv.addEventListener(n, function (e) { if (dedo === e.pointerId) dedo = null; }); });

  function lua(g, x, yy, r) {
    g.fillStyle = "#f4e4bf"; g.beginPath(); g.arc(x, yy, r, 0, 7); g.fill();
    g.fillStyle = "#dcc793";
    [[-0.35, -0.3, 0.2], [0.3, -0.42, 0.12], [0.1, 0.12, 0.26], [-0.45, 0.35, 0.13], [0.5, 0.3, 0.16], [-0.05, -0.68, 0.1]].forEach(function (c) {
      g.beginPath(); g.arc(x + c[0] * r, yy + c[1] * r, c[2] * r, 0, 7); g.fill();
    });
  }

  U.anima(cv, function (dt, t) {
    if (T.ajusta() && estado !== "cantando") y = alvoY = yDe(1);
    var g = T.g, w = T.w, h = T.h, px = w * 0.3, f = Math.min(1, feito / META);

    if (estado === "cantando") {
      pos += dt / TEMPO;
      var b = Math.floor(pos);
      if (b !== batida) {
        batida = b;
        if (b >= 0) { S.nota(BAIXO[Math.floor(b / 4) % 4] * (b % 4 === 2 ? 1.5 : 1), 0.5, 0.11, "triangle"); if (b % 2) S.nota(5200, 0.04, 0.012, "square"); }
        else S.nota(880, 0.06, 0.04, "square");
      }
      y += (alvoY - y) * Math.min(1, dt * 14);
      var p = pos % total, dentro = null;
      if (pos >= 0) barras.forEach(function (k) { if (p >= k.i && p < k.i + k.d) dentro = k; });
      acertando = !!(dedo !== null && dentro && Math.abs(yDe(dentro.n) - y) < T.h * 0.062);
      if (acertando) {
        feito += dt / TEMPO;
        if (Math.random() < 0.5) poeira.push([px - 50, y + 18, 0]);
      }
      if (voz) {
        var n = notaDe(y), perto = Math.round(n), afina = perto + (n - perto) * 0.35, base = Math.floor(afina), hz = NOTAS[base] * Math.pow((NOTAS[Math.min(7, base + 1)]) / NOTAS[base], afina - base);
        voz.o.frequency.setTargetAtTime(hz, voz.a.currentTime, 0.035);
        voz.g.gain.setTargetAtTime(dedo !== null ? (acertando ? 0.5 : 0.28) : 0, voz.a.currentTime, 0.04);
      }
      if (f >= 1) chega();
    }
    if (estado === "chegou") chegada += dt;

    /* ceu */
    g.fillStyle = "#0a1430"; g.fillRect(0, 0, w, h);
    estrelas.forEach(function (s) {
      var yy = (s[1] * h + f * 160) % h, xx = (s[0] * w - (estado === "cantando" ? pos * 6 : 0) % w + w) % w;
      g.globalAlpha = 0.45 + 0.5 * Math.abs(Math.sin(t * 0.8 + s[3]));
      g.fillStyle = "#fff6df"; g.fillRect(xx, yy, s[2], s[2]);
    });
    g.globalAlpha = 1;

    /* a lua cresce conforme ele sobe; na chegada vira o chao */
    var q = estado === "chegou" ? Math.min(1, chegada / 1.6) : 0;
    q = q * q * (3 - 2 * q);
    var r = 24 + f * 58, lx = w * 0.76, ly = h * 0.2 + f * 18;
    r += (w * 0.9 - r) * q; lx += (w * 0.5 - lx) * q; ly += (h * 0.72 + w * 0.9 - ly) * q;
    g.globalAlpha = 0.14; g.fillStyle = "#f4e4bf"; g.beginPath(); g.arc(lx, ly, r * 1.25, 0, 7); g.fill(); g.globalAlpha = 1;
    lua(g, lx, ly, r);

    /* a terra vai ficando pra baixo */
    var solo = h - 30 + f * 130;
    if (solo < h + 20) {
      g.fillStyle = "#1d3577"; g.beginPath(); g.moveTo(0, solo); g.quadraticCurveTo(w / 2, solo - 34, w, solo); g.lineTo(w, h + 60); g.lineTo(0, h + 60); g.fill();
    }

    if (estado === "cantando") {
      /* linhas da musica */
      for (var volta = 0; volta < 2; volta++) barras.forEach(function (k) {
        var ini = k.i + (Math.floor(Math.max(0, pos) / total) + volta) * total, x0 = px + (ini - pos) * PX, x1 = x0 + k.d * PX, yy = yDe(k.n);
        if (x1 < -10 || x0 > w + 10) return;
        var aceso = acertando && x0 <= px && x1 >= px;
        g.lineCap = "round"; g.lineWidth = 15; g.strokeStyle = aceso ? "#ffd865" : "#3c5db0";
        g.beginPath(); g.moveTo(x0 + 8, yy); g.lineTo(Math.max(x0 + 8.1, x1 - 8), yy); g.stroke();
        g.lineWidth = 2.5; g.strokeStyle = aceso ? "#c2302b" : "#fff6df"; g.setLineDash([2, 9]);
        g.beginPath(); g.moveTo(x0 + 8, yy); g.lineTo(x1 - 8, yy); g.stroke(); g.setLineDash([]);
      });
      poeira = poeira.filter(function (p) { p[2] += dt; p[0] -= 90 * dt; return p[2] < 0.8; });
      poeira.forEach(function (p) { g.globalAlpha = 1 - p[2] / 0.8; g.fillStyle = "#ffd865"; g.beginPath(); g.arc(p[0], p[1] + Math.sin(p[2] * 9) * 5, 3.5, 0, 7); g.fill(); });
      g.globalAlpha = 1;
      /* altura */
      g.fillStyle = "#fff6df"; g.font = "700 19px Georgia, serif"; g.textAlign = "left";
      g.fillText(String(Math.round(f * KM)).replace(/\B(?=(\d{3})+(?!\d))/g, ".") + " km", 14, 28);
      g.fillStyle = "#26386f"; g.fillRect(14, 38, 110, 6); g.fillStyle = "#ffd865"; g.fillRect(14, 38, 110 * f, 6);
    }

    /* moto */
    if (moto.complete && moto.naturalWidth) {
      var mx = px, my = y + 6, gira = 0;
      if (estado === "parado") { my = h - 66; mx = w * 0.26; }
      if (estado === "cantando") gira = Math.max(-0.35, Math.min(0.35, (alvoY - y) * 0.012)) - 0.06;
      if (estado === "chegou") { mx = px + (w * 0.5 - px) * q; my = y + (h * 0.72 - 32 - y) * q - Math.sin(q * Math.PI) * 60; gira = -Math.sin(q * Math.PI) * 0.4; }
      g.save(); g.translate(mx, my); g.rotate(gira);
      if (estado === "cantando") { g.globalAlpha = 0.18; g.fillStyle = "#ffe9a3"; g.beginPath(); g.moveTo(30, -10); g.lineTo(150, -34); g.lineTo(150, 22); g.fill(); g.globalAlpha = 1; }
      g.drawImage(moto, -58, -42, 116, 77);
      g.restore();
      if (estado === "cantando" && dedo !== null) {
        g.strokeStyle = acertando ? "#ffd865" : "#9cc9d3"; g.lineWidth = 2.5;
        [0, 1, 2].forEach(function (k) { var rr = 8 + ((t * 26 + k * 9) % 27); g.globalAlpha = 1 - rr / 36; g.beginPath(); g.arc(mx + 22, my - 34, rr, -1.1, 0.3); g.stroke(); });
        g.globalAlpha = 1;
      }
    }
  });
  texto.textContent = "São 384.400 km daqui até lá.";
})();
