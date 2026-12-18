/* VIOLA CAIPIRA: 10 cordas em 5 pares, afinacao cebolao em Re.
   Cordas soltas ja dao o acorde de Re; a pestana na casa 5 da Sol e na 7 da La.
   O som e gerado na hora (corda dedilhada), sem arquivo de audio. */
(function () {
  var U = window.UTIL, S = window.SOM, $ = U.$, el = U.el;
  var cv = $("viola-tela"), T = U.tela(cv), g = T.g;
  // cada par: frequencia das duas cordas (as tres primeiras em oitava)
  var PARES = [[110, 220], [146.83, 293.66], [185, 369.99], [220, 220], [293.66, 293.66]];
  var ACORDES = [{ nome: "Ré", fala: "solta", casa: 0 }, { nome: "Sol", fala: "casa 5", casa: 5 }, { nome: "Lá", fala: "casa 7", casa: 7 }];
  var MODAO = [0, 0, 1, 0, 2, 2, 1, 0];
  var atual = 0, passoModao = 0, pestana = 0, vibra = [0, 0, 0, 0, 0], rodando = false, antes = 0, fim = false;
  var xs = [], topo = 0;

  /* ---- som ---- */
  var cache = {};
  function corda(a, f) {
    var k = f.toFixed(1);
    if (cache[k]) return cache[k];
    var sr = a.sampleRate, n = Math.floor(sr * 2.4), per = Math.round(sr / f), b = a.createBuffer(1, n, sr), y = b.getChannelData(0), ant = 0;
    for (var i = 0; i < per; i++) { ant = ant * 0.25 + (Math.random() * 2 - 1) * 0.75; y[i] = ant; }
    var perda = 0.498 + Math.min(0.0012, f / 350000);
    for (i = per; i < n; i++) y[i] = perda * (y[i - per] + y[i - per + 1]);
    for (i = 0; i < 2000; i++) y[n - 1 - i] *= i / 2000;
    return (cache[k] = { b: b, f: sr / (per + 0.5) });
  }
  function dedilha(base, f, vol, atraso) {
    var a = S.ctx();
    if (!a) return;
    var c = corda(a, base), s = a.createBufferSource(), v = a.createGain();
    s.buffer = c.b; s.playbackRate.value = f / c.f; v.gain.value = vol;
    s.connect(v); v.connect(a.destination); s.start(a.currentTime + (atraso || 0));
  }
  function tocaPar(i) {
    var k = Math.pow(2, ACORDES[atual].casa / 12);
    dedilha(PARES[i][0], PARES[i][0] * k, 0.26);
    dedilha(PARES[i][1], PARES[i][1] * k * 1.0025, 0.2, 0.014); // a segunda corda do par, um tico desafinada
    vibra[i] = 1;
    S.abafa();
    liga();
  }
  // fecho do modao: duas vozes em terca, como dupla caipira
  function dupla() {
    var L = [[0, 12, 9], [0.22, 11, 7], [0.44, 9, 5], [0.88, 7, 4], [1.1, 5, 2], [1.32, 4, 0], [1.76, 2, -1], [2.2, 0, -5]];
    L.forEach(function (n) {
      dedilha(293.66, 293.66 * Math.pow(2, n[1] / 12), 0.28, n[0]);
      dedilha(220, 293.66 * Math.pow(2, n[2] / 12), 0.24, n[0] + 0.012);
      setTimeout(function () { vibra[3] = vibra[4] = 0.8; liga(); }, n[0] * 1000);
    });
  }

  /* ---- desenho ---- */
  function desenha(t) {
    var w = T.w, h = T.h, cx = w / 2, boca = h * 0.69, r = Math.min(w * 0.31, h * 0.24);
    topo = h * 0.36;
    g.fillStyle = "#c98a45"; g.fillRect(0, 0, w, h);
    // veios da madeira
    g.strokeStyle = "rgba(110,58,20,.2)"; g.lineWidth = 1.2;
    for (var i = 0; i < 26; i++) { var vx = (i + 0.5) / 26 * w; g.beginPath(); g.moveTo(vx, 0); g.bezierCurveTo(vx + Math.sin(i * 2.1) * 7, h * 0.3, vx - Math.cos(i * 1.7) * 7, h * 0.7, vx + Math.sin(i) * 4, h); g.stroke(); }
    // roseta e boca
    [["#4a220c", r * 1.24], ["#f7f6ee", r * 1.17], ["#c4161c", r * 1.12], ["#16120f", r * 1.04], ["#f7c325", r * 0.99], ["#1c0c05", r * 0.94]].forEach(function (a) { g.fillStyle = a[0]; g.beginPath(); g.arc(cx, boca, a[1], 0, 7); g.fill(); });
    g.save(); g.translate(cx, boca); g.fillStyle = "#f7f6ee";
    for (i = 0; i < 28; i++) { g.rotate(Math.PI / 14); g.fillRect(-2, -r * 1.105, 4, r * 0.045); }
    g.restore();
    // braco com as casas
    var bl = w * 0.19, bw = w * 0.62;
    g.fillStyle = "#2c160b"; g.fillRect(bl, 0, bw, topo);
    g.fillStyle = "#4a220c"; g.fillRect(bl, topo, bw, 5);
    function yCasa(c) { return topo * (Math.pow(2, 0) - Math.pow(2, -c / 12)) / (1 - Math.pow(2, -9 / 12)); }
    g.fillStyle = "#d9c27a";
    for (i = 1; i < 9; i++) g.fillRect(bl, yCasa(i) - 1, bw, 2.5);
    g.fillStyle = "rgba(247,246,238,.8)";
    [3, 5, 7].forEach(function (c) { g.beginPath(); g.arc(cx + bw * 0.1, (yCasa(c) + yCasa(c - 1)) / 2, 4, 0, 7); g.fill(); });
    // pestana
    if (pestana > 0.3) {
      var yp = (yCasa(pestana) + yCasa(Math.max(0, pestana - 1))) / 2;
      g.strokeStyle = "rgba(196,22,28,.92)"; g.lineWidth = 13; g.lineCap = "round";
      g.beginPath(); g.moveTo(bl + 9, yp); g.lineTo(bl + bw - 9, yp); g.stroke();
    }
    // cordas
    xs = PARES.map(function (p, k) { return bl + bw * (0.1 + k * 0.2); });
    xs.forEach(function (x, k) {
      [-4, 4].forEach(function (lado, j) {
        var am = vibra[k] * 4 * Math.sin(t * (70 + k * 9) + j);
        g.strokeStyle = j && k > 2 ? "#e9e6da" : k < 3 && !j ? "#e0b667" : "#e9e6da";
        g.lineWidth = j ? 1.3 : 2.5 - k * 0.3;
        g.beginPath(); g.moveTo(x + lado, 0); g.lineTo(x + lado, topo * 0.5);
        g.quadraticCurveTo(x + lado + am * 2, (topo * 0.5 + h) / 2, x + lado, h); g.stroke();
      });
    });
  }
  function liga() { if (!rodando) { rodando = true; antes = performance.now(); requestAnimationFrame(quadro); } }
  function quadro(t) {
    var dt = Math.min(0.05, Math.max(0, (t - antes) / 1000)), vivo = false, alvo = ACORDES[atual].casa;
    antes = t;
    T.ajusta();
    for (var i = 0; i < 5; i++) { vibra[i] *= Math.pow(0.12, dt); if (vibra[i] > 0.02) vivo = true; else vibra[i] = 0; }
    pestana += (alvo - pestana) * (U.reduzido ? 1 : Math.min(1, dt * 14));
    if (Math.abs(alvo - pestana) > 0.02) vivo = true; else pestana = alvo;
    if (T.w) desenha(t / 1000);
    if (vivo) requestAnimationFrame(quadro); else rodando = false;
  }

  /* ---- acordes e modao guiado ---- */
  var botoes = ACORDES.map(function (a, i) {
    var b = el("button", "acorde");
    b.type = "button";
    b.appendChild(el("b", null, a.nome)); b.appendChild(el("span", null, a.fala));
    b.addEventListener("click", function () { atual = i; mostra(); liga(); S.ctx(); });
    $("acordes").appendChild(b);
    return b;
  });
  var bolinhas = MODAO.map(function (m) { var s = el("span", null, ACORDES[m].nome); $("modao").appendChild(s); return s; });
  function mostra() {
    botoes.forEach(function (b, i) {
      b.classList.toggle("ativo", i === atual);
      b.setAttribute("aria-pressed", i === atual);
      b.classList.toggle("chama", !fim && MODAO[passoModao] === i && i !== atual);
    });
    bolinhas.forEach(function (b, i) { b.className = fim || i < passoModao ? "feito" : i === passoModao ? "agora" : ""; });
    if (fim) return;
    var quer = ACORDES[MODAO[passoModao]].nome;
    $("viola-msg").textContent = MODAO[passoModao] === atual ? "Agora passa o dedo nas cordas, de lado." : "Troca pra " + quer + " e passa o dedo.";
  }
  function batida() {
    if (fim) { fim = false; passoModao = 0; return mostra(); }
    if (MODAO[passoModao] !== atual) return mostra();
    passoModao++;
    if (passoModao < MODAO.length) return mostra();
    fim = true;
    mostra();
    $("viola-msg").textContent = "Modão fechado, violeiro. Escuta a dupla.";
    setTimeout(dupla, 900);
  }

  /* ---- dedo ---- */
  var ux = null, passou = {};
  function x(e) { var r = cv.getBoundingClientRect(); return (e.clientX - r.left) * T.w / r.width; }
  cv.addEventListener("pointerdown", function (e) {
    ux = x(e); passou = {};
    S.ctx();
    cv.setPointerCapture(e.pointerId);
    xs.forEach(function (c, i) { if (Math.abs(c - ux) < 15) { tocaPar(i); passou[i] = 1; } });
  });
  cv.addEventListener("pointermove", function (e) {
    if (ux === null) return;
    var n = x(e), a = Math.min(ux, n), b = Math.max(ux, n), ordem = n > ux ? [0, 1, 2, 3, 4] : [4, 3, 2, 1, 0], k = 0;
    ordem.forEach(function (i) {
      if (xs[i] > a && xs[i] <= b) { setTimeout(function () { tocaPar(i); }, k++ * 16); passou[i] = 1; }
    });
    ux = n;
  });
  function solta() { if (ux === null) return; ux = null; if (Object.keys(passou).length >= 4) batida(); }
  cv.addEventListener("pointerup", solta);
  cv.addEventListener("pointercancel", solta);

  mostra();
  if (window.ResizeObserver) new ResizeObserver(liga).observe(cv);
  liga();
})();
