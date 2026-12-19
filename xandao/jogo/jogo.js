/* DUELO DE PHONK: duas pistas, 6 na esquerda e 7 na direita. As notas descem na
   batida da musica, que e gerada aqui na hora. Acertar puxa a aura pro Xandao. */
(function () {
  var J = window.CASCA, S = J.SOM, B = window.BICHOS, CFG = window.JOGO_CONFIG, $ = J.$, K = CFG.cores, TAU = Math.PI * 2;
  var SEIS = new Path2D("M1 0H5V2H2V3H4L5 4V7L4 8H1L0 7V1ZM2 5V6H3V5Z"), SETE = new Path2D("M0 0H5V2L3 8H.9L2.9 2H0Z");
  var W = 390, H = 620, E = 1, LW = 390, IMG = {};
  var r = 0, D = CFG.duelos[0], notas = [], musicaT = 0, fimT = 0, aura = 50, combo = 0, maior = 0, pontos = 0, soma = 0, erros = 0, perfeitas = 0, ajuda = false;
  var dedos = {}, aperta = [0, 0], brilho = [0, 0], danca = 0, lado = 1, textos = [], pedacos = [], golpe = 0, erroT = 0, sete = 0, passoS = null, base = null, saindo = 0, tempo = 0, frase = 0;

  /* ---------- partitura ---------- */
  var MODELOS = [
    ["6...7...6...7...", "6...6...7...7...", "6.......7...6...", "7...6...D......."],
    ["6.7.6...7.6.7...", "6...7.7.6...7.7.", "D...6...D...7...", "6-----..7-----..", "7.6.7...D......."],
    ["6..7..6.7..6..7.", "6.6.7...7.7.6...", "D..6..7.D..7..6.", "6.7.6.7.D.......", "6----.7.7----.6."],
    ["6.7.6.7.6..7....", "D..D..6.7.6.D...", "6..7..6..7..6.7.", "7.6.7.6.D...D...", "6----.7.7----.6.", "6.6.7.7.6.7.D..."]
  ];
  function partitura(n) {
    var sx = 60 / D.bpm / 4, s = 500 + n * 97, q = function () { s = (s * 16807) % 2147483647; return s / 2147483647; }, M = MODELOS[n], lista = [], ant = -1;
    for (var c = 0; c < D.compassos; c++) {
      var i = c % 4 === 3 ? M.length - 1 : Math.floor(q() * (c < 4 ? Math.min(3, M.length) : M.length)), m, vira = q() < 0.5;
      if (i === ant && c % 4 !== 3) i = (i + 1) % M.length; ant = i; m = M[i];
      if (c % 8 === 7) m = n ? "6.7.6.7.D...D..." : "6...7...D...D...";
      for (var k = 0; k < 16; k++) {
        var ch = m[k], t = (c * 16 + k) * sx, d = 0; if (ch === "." || ch === "-") continue;
        while (m[k + 1 + d] === "-") d++;
        if (ch === "D") { lista.push({ p: 0, t: t, d: 0, par: 1 }, { p: 1, t: t, d: 0, par: 1 }); continue; }
        lista.push({ p: (ch === "6") !== vira ? 0 : 1, t: t, d: d * sx });
      }
    }
    return lista;
  }
  function comeca(n) {
    r = n; D = CFG.duelos[n]; notas = partitura(n); fimT = D.compassos * 240 / D.bpm + 0.6; musicaT = -4 * 60 / D.bpm - 0.4; aura = 50; combo = 0; dedos = {}; aperta = [0, 0];
    textos = []; pedacos = []; golpe = 0; erroT = 0; sete = 0; passoS = null; base = null; saindo = 0;
  }
  function cartao(n) { var d = CFG.duelos[n]; J.fase({ cima: d.cima, titulo: d.nome, texto: d.texto, botao: d.botao }, function () { base = null; }); }

  /* ---------- acerto e erro ---------- */
  function janela() { return ajuda ? [0.1, 0.2] : [0.065, 0.14]; }
  function diz(txt, cor, y, tam) { textos.push({ txt: txt, cor: cor || "#fff", y: y || 300, t: 0.8, tam: tam || 30 }); if (textos.length > 4) textos.shift(); }
  function estoura(p, cor) { for (var i = 0; i < 9; i++) { var a = -Math.PI * Math.random(); pedacos.push({ x: padX(p), y: H - 78, vx: Math.cos(a) * 220 * Math.random(), vy: Math.sin(a) * 320, t: 0.5, cor: cor, n: i % 2 }); } }
  function bate(p) {
    brilho[p] = 1; danca = 1; lado = p ? 1 : -1;
    var jan = janela(), melhor = null, d = 9;
    notas.forEach(function (n) { if (n.p !== p || n.ok || n.foi) return; var x = Math.abs(n.t - musicaT); if (x < d) { d = x; melhor = n; } });
    if (!melhor || d > jan[1]) { S.ruido(0.03, 0.05, { filtro: "highpass", corte: 3000 }); return; }
    melhor.ok = true; combo++; maior = Math.max(maior, combo); soma++;
    var pf = d <= jan[0]; if (pf) perfeitas++;
    pontos += pf ? 67 : 30; aura = Math.min(100, aura + (pf ? D.ganha : D.ganha * 0.6)); estoura(p, pf ? K.neon : "#fff");
    if (melhor.d) melhor.presa = true;
    S.ruido(0.05, 0.12, { filtro: "bandpass", corte: pf ? 2400 : 1500 });
    if (combo === 67) { sete = 2.6; J.vibra([60, 40, 60, 40, 160]); S.melodia([330, 392, 330, 392, 330, 392, 660], 0.09, 0.16); }
    else if (combo % 20 === 0) diz(combo + " seguidas", K.neon, 250, 34);
    else if (pf) diz("+67", K.neon, 330); else diz("boa", "#fff", 330, 24);
  }
  function solta(p) { notas.forEach(function (n) { if (n.p === p && n.presa) { n.presa = false; n.foi = true; } }); }
  function erra(n) {
    n.foi = true; erros++; combo = 0; erroT = 0.35; aura -= D.perde * (ajuda ? 0.6 : 1); if (ajuda) aura = Math.max(12, aura); diz("passou", "#ff6b7d", 330, 24);
    S.nota(120, 0.16, 0.14, { tipo: "square", ate: 70 });
    if (aura <= 0) { aura = 0; J.vibra(200); J.perdeu(D.nome.split(" ")[0] + " farmou aura em cima de você."); }
  }
  function passo(dt) {
    tempo += dt; musicaT += dt;
    var c = S.ctx();
    if (c && c.state === "running" && !window.SEM_AUDIO) { // SEM_AUDIO: so nos testes acelerados
      var lat = Math.min(0.12, c.outputLatency || 0);
      if (base == null) base = c.currentTime - musicaT; else { var dif = c.currentTime - lat - base - musicaT; if (Math.abs(dif) > 0.2) base = c.currentTime - lat - musicaT; else musicaT += dif * 0.08; }
      toca(c);
    }
    danca = Math.max(0, danca - dt * 3.4); brilho[0] = Math.max(0, brilho[0] - dt * 5); brilho[1] = Math.max(0, brilho[1] - dt * 5); golpe = Math.max(0, golpe - dt); erroT = Math.max(0, erroT - dt); sete = Math.max(0, sete - dt);
    textos = textos.filter(function (x) { x.y -= 40 * dt; return (x.t -= dt) > 0; });
    pedacos = pedacos.filter(function (f) { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 700 * dt; return (f.t -= dt) > 0; });
    for (var i = 0; i < notas.length; i++) {
      var n = notas[i];
      if (n.presa) { aura = Math.min(100, aura + D.ganha * 1.6 * dt); pontos += 60 * dt; if (Math.random() < 0.4) estoura(n.p, K.neon); if (musicaT >= n.t + n.d) { n.presa = false; n.foi = true; diz("farmou", K.neon, 330, 28); } }
      else if (!n.ok && !n.foi && musicaT > n.t + janela()[1]) { erra(n); if (J.estado() !== "jogando") return; }
    }
    if (musicaT > fimT && !saindo) {
      saindo = 0.01;
      if (aura < 50 && !ajuda) { J.perdeu("Acabou a música e " + D.nome.split(" ")[0] + " tinha mais aura."); return; }
      S.melodia([392, 392, 587, 784, 988], 0.09, 0.2); J.vibra([40, 40, 120]); golpe = 2; diz("AURA", K.neon, 300, 64);
    }
    if (saindo && (saindo += dt) > 2) { if (r + 1 < CFG.duelos.length) { comeca(r + 1); cartao(r); } else J.venceu(pontos, CFG.vitoria.replace("{n}", maior)); }
  }

  /* ---------- phonk gerado na hora ---------- */
  var RIFFS = [
    { raiz: 49, sino: [0, 0, 3, 0, 0, 7, 0, 3, 0, 0, 5, 0, 3, 0, 2, 0], onde: "x..x..x.x..x..x.", bumbo: "x.....x...x.....", baixo: [0, 0, -4, -2] },
    { raiz: 46.2, sino: [12, 0, 10, 12, 0, 7, 0, 5, 7, 0, 3, 5, 0, 3, 2, 0], onde: "x.xx.x.xx.xx.xx.", bumbo: "x..x..x...x..x..", baixo: [0, 3, -2, -4] },
    { raiz: 43.65, sino: [0, 12, 0, 7, 0, 8, 7, 0, 0, 12, 0, 7, 0, 5, 3, 2], onde: "xx.x.xx.xx.x.xxx", bumbo: "x..x..x.x..x..x.", baixo: [0, 0, 1, -2] },
    { raiz: 41.2, sino: [7, 0, 7, 8, 0, 7, 12, 0, 7, 0, 5, 7, 0, 3, 5, 3], onde: "x.xxx.x.xx.xx.xx", bumbo: "x..x.x..x..x..x.", baixo: [0, -4, 3, 1] }
  ];
  function sino(f, v, t) { S.nota(f, 0.16, v, { tipo: "square", em: t, corte: 3200 }); S.nota(f * 1.504, 0.11, v * 0.6, { tipo: "square", em: t, corte: 4200 }); }
  function toca(c) {
    var sx = 60 / D.bpm / 4, M = RIFFS[r], ate = c.currentTime + 0.13;
    while (true) {
      if (passoS == null) passoS = Math.ceil(musicaT / sx) - 1;
      var k = passoS + 1, t = base + k * sx;
      if (t > ate) break;
      passoS = k; if (t < c.currentTime - 0.05 || k * sx > fimT - 0.5) { if (k * sx > fimT) break; continue; }
      t = Math.max(t, c.currentTime);
      if (k < 0) { if (k % 4 === 0) sino((-k / 4) % 2 ? 660 : 523, 0.13, t); continue; }
      var i = k % 16, comp = Math.floor(k / 16), raiz = M.raiz * Math.pow(2, M.baixo[Math.floor(comp / 2) % 4] / 12), quebra = comp % 8 === 7 && i >= 8;
      if (M.bumbo[i] === "x" && !quebra) { S.nota(150, 0.22, 0.62, { tipo: "sine", em: t, ate: 42 }); S.nota(raiz, 0.34, 0.3, { tipo: "sawtooth", em: t, corte: 210, ate: raiz * 0.94 }); S.nota(raiz, 0.36, 0.34, { tipo: "sine", em: t }); }
      if (i === 4 || i === 12) { S.ruido(0.13, 0.26, { filtro: "bandpass", corte: 1700, em: t }); S.ruido(0.07, 0.14, { filtro: "highpass", corte: 4200, em: t }); }
      if (i % 2 === 0 || (r > 1 && i % 4 === 3)) S.ruido(0.035, i % 4 === 2 ? 0.085 : 0.045, { filtro: "highpass", corte: 7200, em: t });
      if (M.onde[i] === "x" && (comp > 0 || i % 4 === 0)) sino(M.raiz * 8 * Math.pow(2, M.sino[i] / 12), 0.085, t);
    }
  }

  /* ---------- desenho ---------- */
  function padX(p) { return LW / 2 + (p ? 1 : -1) * Math.min(96, LW * 0.245); }
  function numero(g, qual, x, y, h, cor, borda) { g.save(); g.translate(x - h * 0.3125, y - h / 2); g.scale(h / 8, h / 8); if (borda) { g.lineWidth = borda * 8 / h; g.strokeStyle = K.preto; g.lineJoin = "round"; g.stroke(qual ? SETE : SEIS); } g.fillStyle = cor; g.fill(qual ? SETE : SEIS, "evenodd"); g.restore(); }
  var ponto = null;
  function reticula(g) { if (!ponto) { var c = document.createElement("canvas"); c.width = c.height = 10; var q = c.getContext("2d"); q.fillStyle = "#000"; q.beginPath(); q.arc(5, 5, 2.4, 0, TAU); q.fill(); ponto = g.createPattern(c, "repeat"); } return ponto; }
  function palco(g, t, bt) {
    var y0 = H * 0.5, p = 1 - (bt % 1);
    g.fillStyle = D.ceu; g.fillRect(0, 0, LW, y0 + 10);
    g.save(); g.translate(LW / 2, y0 * 0.62); for (var i = 0; i < 18; i++) { g.rotate(TAU / 18); g.fillStyle = i % 2 ? "rgba(255,255,255," + (0.07 + p * 0.1) + ")" : "rgba(0,0,0,.16)"; g.beginPath(); g.moveTo(0, 0); g.lineTo(-74, -520); g.lineTo(74, -520); g.fill(); } g.restore();
    g.globalAlpha = 0.3; g.fillStyle = reticula(g); g.fillRect(0, 0, LW, y0); g.globalAlpha = 1;
    // paredao de som
    [-1, 1].forEach(function (s) { var x = s < 0 ? -6 : LW - 60; for (var k = 0; k < 3; k++) { var y = y0 - 62 * (k + 1); g.fillStyle = K.preto; g.fillRect(x, y, 66, 60); g.fillStyle = "#3a363d"; g.beginPath(); g.arc(x + 33, y + 30, 23 + p * 3, 0, TAU); g.fill(); g.fillStyle = "#0b0a0c"; g.beginPath(); g.arc(x + 33, y + 30, 13 + p * 4, 0, TAU); g.fill(); g.fillStyle = k % 2 ? K.grena : K.verde; g.beginPath(); g.arc(x + 33, y + 30, 6 + p * 3, 0, TAU); g.fill(); } });
    g.fillStyle = K.preto; g.fillRect(0, y0 - 4, LW, 8);
  }
  // o Xandao: o sprite inteiro, cortado em perna, tronco e cabeca pra poder dancar
  function xandao(g, x, y, alt, t, bt) {
    var im = IMG["corpo-xandao"]; if (!im || !im.width) return;
    var e = alt / im.height, w = im.width * e, sx = im.width, b = Math.abs(Math.sin(bt * Math.PI)), l = lado * danca, q = Math.sin(bt * Math.PI) * 0.6, cai = erroT > 0 ? Math.sin(t * 50) * 4 : 0;
    function fatia(y1, y2, dx, dy, rot, piv) { g.save(); g.translate(x + dx + cai, y + dy - (im.height - piv) * e); g.rotate(rot); g.drawImage(im, 0, y1, sx, y2 - y1, -w / 2, (y1 - piv) * e, w, (y2 - y1) * e); g.restore(); }
    if (combo >= 15 || sete > 0) { g.save(); g.translate(x, y - alt * 0.5); for (var i = 0; i < 12; i++) { var a = i / 12 * TAU + t * 1.5, rr = alt * (0.5 + 0.1 * Math.sin(t * 9 + i * 2)); g.fillStyle = i % 2 ? K.neon : K.verde; g.globalAlpha = 0.34; g.beginPath(); g.moveTo(Math.cos(a - 0.24) * alt * 0.3, Math.sin(a - 0.24) * alt * 0.42); g.lineTo(Math.cos(a) * rr * 0.86, Math.sin(a) * rr * 1.16); g.lineTo(Math.cos(a + 0.24) * alt * 0.3, Math.sin(a + 0.24) * alt * 0.42); g.fill(); } g.restore(); g.globalAlpha = 1; }
    g.globalAlpha = 0.45; g.fillStyle = "#000"; g.beginPath(); g.ellipse(x, y, w * 0.5, 8, 0, 0, TAU); g.fill(); g.globalAlpha = 1;
    fatia(338, im.height, 0, 0, 0, im.height); fatia(104, 346, l * 8 + q * 5, b * 5, l * 0.1 + q * 0.05, 342); fatia(0, 122, l * 18 + q * 9, b * 7 + 2, l * 0.2 - q * 0.08, 116);
    // maos do six seven, subindo e descendo
    [0, 1].forEach(function (p) { var s = p ? 1 : -1, sobe = aperta[p] || brilho[p] > 0 ? -34 : Math.sin(bt * Math.PI + p * Math.PI) * 10, hx = x + s * w * 0.66, hy = y - alt * 0.5 + sobe; mao(g, hx, hy, s, alt / 230); if (brilho[p] > 0.2) numero(g, p, hx, hy - 34 * alt / 230, 34, K.neon, 8); });
  }
  // luva de desenho animado, palma pra cima
  var LUVA = new Path2D("M-30 -2Q-34 -18 -24 -21Q-15 -21 -15 -8L-2 -9L2 -10Q4 -20 12 -18L12 -10L16 -10Q20 -18 27 -14L24 -5L29 -5Q37 -10 41 -3Q38 13 20 19Q-2 27 -22 20Q-32 14 -30 -2Z"), DOBRA = new Path2D("M-12 4Q4 11 20 3M-20 20L-25 31M8 22L9 33");
  function mao(g, x, y, s, e) { g.save(); g.translate(x, y); g.scale(s * e * 0.95, e * 0.95); g.lineWidth = 6; g.lineJoin = g.lineCap = "round"; g.strokeStyle = K.preto; g.fillStyle = "#fff"; g.stroke(LUVA); g.fill(LUVA); g.lineWidth = 3; g.stroke(DOBRA); g.restore(); }
  function desenha(g, w, h, t, estado) {
    g.save(); g.scale(E, E);
    if (estado === "inicio" || estado === "venceu") { capa(g, t, estado === "venceu"); g.restore(); return; }
    var bt = musicaT * D.bpm / 60, jog = estado === "jogando" || estado === "pausa" || estado === "perdeu", y0 = H * 0.5, alt = Math.min(228, y0 * 0.68);
    if (!jog) bt = t * 1.8;
    if (erroT > 0) g.translate((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8);
    palco(g, t, bt);
    var eb = alt / 285; B.desenha(g, D.bicho, LW * 0.28, y0 - 6 + (golpe > 0 ? (2 - golpe) * 60 : 0), eb, golpe > 0 ? 0 : bt * 0.785, golpe > 0 ? 0 : Math.abs(Math.sin(bt * Math.PI)) * 12);
    xandao(g, LW * 0.69, y0 - 4, alt, t, bt);
    plateia(g, t, bt, y0);
    pista(g, bt, y0);
    placar(g, t);
    pedacos.forEach(function (f) { g.globalAlpha = Math.min(1, f.t * 3); numero(g, f.n, f.x, f.y, 15, f.cor, 0); }); g.globalAlpha = 1;
    g.textAlign = "center"; textos.forEach(function (x) { g.save(); g.globalAlpha = Math.min(1, x.t * 3); g.translate(LW / 2, x.y / 620 * H); g.scale(1, 1.45); g.font = "900 " + x.tam + "px " + F; g.lineWidth = 8; g.lineJoin = "round"; g.strokeStyle = K.preto; g.strokeText(x.txt, 0, 0); g.fillStyle = x.cor; g.fillText(x.txt, 0, 0); g.restore(); });
    if (jog && musicaT < 0 && musicaT > -4 * 60 / D.bpm) { var c = Math.floor(bt + 4); numero(g, c % 2, LW / 2, H * 0.6, 150 - ((bt + 4) % 1) * 40, "#fff", 22); }
    if (sete > 0) { g.globalAlpha = Math.min(1, sete); g.fillStyle = Math.floor(t * 10) % 2 ? K.grena : K.verde; g.fillRect(0, H * 0.3, LW, H * 0.36); numero(g, 0, LW / 2 - 76, H * 0.45 + Math.sin(t * 12) * 18, 170, "#fff", 18); numero(g, 1, LW / 2 + 76, H * 0.45 - Math.sin(t * 12) * 18, 170, "#fff", 18); g.font = "900 26px " + F; g.fillStyle = "#fff"; g.fillText("SIX SEVENNNNNN", LW / 2, H * 0.64); g.globalAlpha = 1; }
    g.restore();
  }
  var F = '"Arial Black","Roboto Black","Roboto","Helvetica Neue",Impact,sans-serif';
  function plateia(g, t, bt, y0) {
    var l = CFG.plateia, n = l.length, v = LW / n;
    l.forEach(function (nome, i) { var im = IMG["cab-" + nome]; if (!im || !im.width) return; var hh = 50, ww = hh * im.width / im.height, y = y0 + 20 - Math.abs(Math.sin(bt * Math.PI + i * 0.9)) * (combo >= 10 ? 15 : 6); g.drawImage(im, v * (i + 0.5) - ww / 2, y - hh / 2, ww, hh); });
  }
  function pista(g, bt, y0) {
    var topo = y0 + 34, fundo = H, cx = LW / 2, la = 46, lb = Math.min(196, LW * 0.5), yp = H - 78;
    g.fillStyle = K.preto; g.fillRect(0, topo, LW, H - topo);
    g.beginPath(); g.moveTo(cx - la, topo); g.lineTo(cx + la, topo); g.lineTo(cx + lb, fundo); g.lineTo(cx - lb, fundo); g.closePath(); g.save(); g.clip(); g.fillStyle = K.grena; g.fillRect(0, topo, cx, H); g.fillStyle = K.verde; g.fillRect(cx, topo, cx, H);
    [0, 1].forEach(function (p) { if (brilho[p] > 0 || aperta[p]) { g.globalAlpha = aperta[p] ? 0.35 : brilho[p] * 0.35; g.fillStyle = "#fff"; g.fillRect(p ? cx : 0, topo, cx, H); g.globalAlpha = 1; } });
    for (var k = 0; k < 8; k++) { var u = prof(((k + (bt % 1)) / 8)); g.fillStyle = "rgba(255,255,255,.2)"; g.fillRect(0, topo + (fundo - topo) * u, LW, 1 + u * 5); }
    g.restore(); g.strokeStyle = "#fff"; g.lineWidth = 4; g.beginPath(); g.moveTo(cx - la, topo); g.lineTo(cx - lb, fundo); g.moveTo(cx + la, topo); g.lineTo(cx + lb, fundo); g.moveTo(cx, topo); g.lineTo(cx, fundo); g.stroke();
    var uPad = (yp - topo) / (fundo - topo);
    function lugar(dt) { var z = 1 - dt / D.vem, u = prof(Math.max(0, z)) * uPad; if (z > 1) u = uPad * (1 + (z - 1) * 1.6); return { y: topo + (fundo - topo) * u, u: u }; }
    function xis(p, u) { return cx + (p ? 1 : -1) * (la + (lb - la) * u) * 0.5; }
    // alvos
    [0, 1].forEach(function (p) { var a = aperta[p] || brilho[p] > 0; g.lineWidth = 6; g.strokeStyle = "#fff"; g.fillStyle = a ? "#fff" : "rgba(0,0,0,.55)"; g.beginPath(); g.ellipse(xis(p, uPad), yp, 47 - (a ? 4 : 0), 34 - (a ? 3 : 0), 0, 0, TAU); g.fill(); g.stroke(); numero(g, p, xis(p, uPad), yp, 42, a ? K.preto : "#fff", 0); });
    for (var i = notas.length - 1; i >= 0; i--) {
      var n = notas[i], dt = n.t - musicaT; if (dt > D.vem || n.foi && !n.presa || n.ok && !n.presa || dt < -0.4 && !n.presa) continue;
      var a = lugar(n.presa ? 0 : dt), x = xis(n.p, a.u), e = 0.28 + 0.72 * Math.min(1.2, a.u / uPad);
      if (n.d) { var b = lugar(Math.min(D.vem, n.t + n.d - musicaT)), x2 = xis(n.p, b.u), e2 = 0.28 + 0.72 * b.u / uPad; g.fillStyle = n.presa ? K.neon : "rgba(255,255,255,.75)"; g.beginPath(); g.moveTo(x - 24 * e, a.y); g.lineTo(x + 24 * e, a.y); g.lineTo(x2 + 24 * e2, b.y); g.lineTo(x2 - 24 * e2, b.y); g.fill(); }
      if (n.par) { g.strokeStyle = "#fff"; g.lineWidth = 8 * e; g.beginPath(); g.moveTo(x, a.y); g.lineTo(cx, a.y); g.stroke(); }
      g.fillStyle = "#fff"; g.strokeStyle = K.preto; g.lineWidth = 5 * e; g.beginPath(); g.ellipse(x, a.y, 43 * e, 31 * e, 0, 0, TAU); g.fill(); g.stroke(); numero(g, n.p, x, a.y, 42 * e, n.p ? K.verde : K.grena, 0);
    }
  }
  function prof(z) { return z * z * 0.72 + z * 0.28; }
  function placar(g, t) {
    var x = 14, y = 14, w = Math.min(LW - 128, 300), h = 24; g.fillStyle = K.preto; g.fillRect(x - 4, y - 4, w + 8, h + 8); g.fillStyle = "#57525c"; g.fillRect(x, y, w, h); g.fillStyle = aura >= 50 ? K.neon : "#ffd23a"; var aw = w * aura / 100; g.fillRect(x + w - aw, y, aw, h); g.fillStyle = "#fff"; g.fillRect(x + w / 2 - 1.5, y - 4, 3, h + 8);
    g.font = "900 14px " + F; g.textAlign = "right"; g.fillStyle = K.preto; if (aura > 24) g.fillText("sua aura", x + w - 8, y + 17);
    g.textAlign = "left"; g.lineWidth = 5; g.lineJoin = "round"; g.strokeStyle = K.preto; g.fillStyle = "#fff"; g.font = "900 19px " + F; var s = Math.round(pontos).toLocaleString("pt-BR") + " de aura"; g.strokeText(s, x, y + 52); g.fillText(s, x, y + 52); if (combo > 2) { s = "combo " + combo; g.strokeText(s, x, y + 76); g.fillStyle = combo >= 15 ? K.neon : "#fff"; g.fillText(s, x, y + 76); }
  }
  function capa(g, t, ganhou) {
    g.fillStyle = K.grena; g.fillRect(0, 0, LW, H); var bt = t * 1.9, p = 1 - bt % 1;
    g.save(); g.translate(LW / 2, H * 0.52); for (var i = 0; i < 20; i++) { g.rotate(TAU / 20); g.fillStyle = i % 2 ? K.verde : "#fff"; g.globalAlpha = i % 2 ? 1 : 0.12 + p * 0.12; g.beginPath(); g.moveTo(0, 0); g.lineTo(-95, -900); g.lineTo(95, -900); g.fill(); } g.restore(); g.globalAlpha = 0.28; g.fillStyle = reticula(g); g.fillRect(0, 0, LW, H); g.globalAlpha = 1;
    var b = Math.sin(t * 5) * H * 0.022, hh = Math.min(H * 0.4, LW * 0.62), y = H * (ganhou ? 0.3 : 0.46); numero(g, 0, LW / 2 - LW * 0.27, y + b, hh, "#fff", 22); numero(g, 1, LW / 2 + LW * 0.27, y - b, hh, "#fff", 22);
    danca = Math.abs(Math.sin(bt * Math.PI)); lado = Math.floor(bt) % 2 ? 1 : -1; brilho = [0, 0]; combo = ganhou ? 20 : 0; erroT = 0;
    if (ganhou) CFG.duelos.forEach(function (d, i) { B.desenha(g, d.bicho, LW * (0.14 + i * 0.24), H * 0.55, 0.3, bt * 0.785, 0); });
    xandao(g, LW / 2, H * (ganhou ? 0.585 : 0.83), Math.min(H * (ganhou ? 0.42 : 0.56), 380), t, bt);
  }

  /* ---------- entrada ---------- */
  function desce(p) { aperta[p]++; bate(p); }
  function sobe(p) { aperta[p] = Math.max(0, aperta[p] - 1); if (!aperta[p]) solta(p); }
  var tecla = { ArrowLeft: 0, ArrowRight: 1, 6: 0, 7: 1 }, baixas = {};
  window.addEventListener("keydown", function (e) { var p = tecla[e.key]; if (p == null || baixas[e.key] || J.estado() !== "jogando") return; baixas[e.key] = 1; desce(p); });
  window.addEventListener("keyup", function (e) { var p = tecla[e.key]; if (p == null || !baixas[e.key]) return; baixas[e.key] = 0; sobe(p); });
  J.imagens(["corpo-xandao"].concat(CFG.plateia.map(function (n) { return "cab-" + n; }))).then(function (o) { IMG = o; });
  J.liga({
    mede: function (w, h) { E = Math.min(w / 390, h / 600); H = h / E; LW = w / E; W = w; },
    comeca: function (a) { ajuda = a; pontos = 0; soma = 0; erros = 0; perfeitas = 0; maior = 0; tempo = 0; comeca(0); cartao(0); },
    repete: function (a) { ajuda = a; comeca(r); J.mostra("jogando"); },
    passo: passo, desenha: desenha,
    toque: function (tipo, x, y, id) {
      if (tipo === "desce") { var p = x < W / 2 ? 0 : 1; dedos[id] = p; desce(p); }
      else if (tipo === "sobe" && dedos[id] != null) { sobe(dedos[id]); delete dedos[id]; }
    }
  });

  window.TESTE = {
    ver: function () { return { duelo: r, t: musicaT, notas: notas, aura: aura, combo: combo, maior: maior, erros: erros, tempo: tempo, pontos: pontos, fim: fimT }; },
    desce: desce, sobe: sobe, duelo: function (n) { comeca(n); J.mostra("jogando"); }
  };
})();
