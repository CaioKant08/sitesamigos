/* SINAPSE: a cabeca do Vito gira em volta de um neuronio; um toque solta ele em
   linha reta. Tem que cair no proximo antes que o branco (a nevoa) alcance. */
(function () {
  var J = window.CASCA, S = J.SOM, A = window.ARTE, CFG = window.JOGO_CONFIG, $ = J.$, TAU = Math.PI * 2;
  var W = 390, H = 700, E = 1, X0 = 0, IMG = {};
  var CORES = CFG.regioes.map(function (r) { return r.cor; });
  var r = 0, R = CFG.regioes[0], nos = [], germes = [], itens = [], faiscas = [], letreiros = [], acesos = [];
  var v = { no: 0, ang: -2, dir: 1, voa: false, x: 0, y: 0, vx: 0, vy: 0, de: -1, rastro: [] };
  var cam = 0, nevoa = 0, vidas = 3, inv = 0, pano = false, lento = 0, tribal = 0, relogio = 0, parado = 0, combo = 0, sacode = 0, fim = 0, achados = 0, ajuda = false, pontos = 0, tempo = 0, aviso = 0, alinhado = -1, erros = 0;
  var ORBITA = 50, VELOCIDADE = 660;

  /* ---------- fase ---------- */
  function monta(n) {
    r = n; R = CFG.regioes[n];
    var q = A.sorteio(1234 + n * 777), lado = 1, y = 0, t = 0;
    nos = []; germes = []; itens = []; faiscas = []; letreiros = []; acesos = [0];
    for (var i = 0; i <= R.n; i++) {
      var ultimo = i === R.n, x = i === 0 ? 195 : 195 + lado * (34 + q() * 82);
      if (ultimo) x = 195;
      var o = { x: x, x0: x, y: y, r: ultimo ? 60 : 44 - n * 1.5, k: i % 5, giro: q() * TAU, pulso: 0, vive: 1, ultimo: ultimo };
      if (i > 1 && !ultimo && q() < R.movel) { o.movel = 26 + q() * 26; o.fase = q() * TAU; o.ritmo = 0.9 + n * 0.12; }
      else if (i > 1 && !ultimo && q() < R.fragil) o.fragil = true;
      if (n === 2 && !ultimo && i > 0 && i % 2 === 0 && t < CFG.turma.length) { o.rosto = CFG.turma[t++]; o.fragil = false; o.r = 47; }
      nos.push(o);
      if (i > 2 && !ultimo && q() < R.germe && !itensEm(i)) germes.push({ i: i, y: y + 66, amp: 78, ritmo: 1.2 + q() * 0.5 + n * 0.1, fase: q() * TAU, x: 0, morto: 0 });
      lado = q() < 0.82 ? -lado : lado; y -= 132 + q() * 18 + (i + 1 === R.n ? 26 : 0);
    }
    function itensEm(i) { return R.itens[i]; }
    Object.keys(R.itens).forEach(function (k) { itens.push({ i: +k, tipo: R.itens[k], pego: false }); });
    v.no = 0; v.ang = 0.6; v.dir = 1; v.voa = false; v.rastro = []; v.de = -1;
    cam = nos[0].y; nevoa = 330; vidas = 3; inv = 1; pano = false; lento = 0; tribal = 0; parado = 0; combo = 0; fim = 0; achados = 0; alinhado = -1;
    poe(); hud();
  }
  function cartao(n) { J.fase({ cima: CFG.regioes[n].cima, titulo: CFG.regioes[n].nome, texto: CFG.regioes[n].texto, botao: CFG.regioes[n].botao }, function () { diz(CFG.regioes[n].nome); }); }
  function poe() { var n = nos[v.no]; v.x = n.x + Math.cos(v.ang) * (n.r + 18); v.y = n.y + Math.sin(v.ang) * (n.r + 18); }
  function diz(txt) { var f = $("fala"); f.textContent = txt; f.classList.add("on"); aviso = 1.9; }
  function hud() {
    $("h-nome").textContent = R.nome;
    $("h-vidas").innerHTML = ajuda ? "<b>com ajuda</b>" : [0, 1, 2].map(function (i) { return '<svg viewBox="0 0 20 18" class="' + (i < vidas ? "on" : "") + '"><path d="M10 17C2 11 1 8 1 5.5C1 1 7.5 0 10 4.5C12.5 0 19 1 19 5.5C19 8 18 11 10 17Z"/></svg>'; }).join("");
    $("h-barra").style.transform = "scaleX(" + Math.max(0.02, Math.max.apply(null, acesos) / R.n) + ")";
  }
  function brilha(x, y, cor, n, f) { for (var i = 0; i < n; i++) { var a = Math.random() * TAU, s = (0.3 + Math.random()) * (f || 150); faiscas.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0.4 + Math.random() * 0.4, cor: cor, r: 2 + Math.random() * 3 }); } }
  function escreve(x, y, txt, cor) { letreiros.push({ x: Math.max(80, Math.min(310, x)), y: y, txt: txt, cor: cor || "#fff", t: 1.1 }); }

  /* ---------- regras ---------- */
  function salta() {
    if (v.voa || fim) return;
    v.voa = true; v.de = v.no; v.vx = Math.cos(v.ang) * VELOCIDADE; v.vy = Math.sin(v.ang) * VELOCIDADE; v.voo = 0;
    S.nota(260, 0.18, 0.14, { tipo: "sine", ate: 760 }); S.ruido(0.12, 0.08, { filtro: "highpass", corte: 2600 });
    nos[v.de].pulso = 0.6;
  }
  function chega(i) {
    var n = nos[i], novo = acesos.indexOf(i) < 0;
    v.voa = false; v.ang = Math.atan2(v.y - n.y, v.x - n.x); v.dir = v.vx * (v.y - n.y) - v.vy * (v.x - n.x) > 0 ? -1 : 1; v.no = i; parado = 0; n.pulso = 1; n.vive = 1;
    combo = i > v.de ? combo + (i - v.de) : 0; poe(); brilha(v.x, v.y, R.cor, 12);
    var c = ACORDES[Math.floor(passoM / 16) % 4]; S.nota(c[1 + combo % 4] * (combo % 8 > 3 ? 4 : 2), 0.5, 0.16, { tipo: "triangle" });
    if (novo) { acesos.push(i); pontos += 10; if (n.rosto) { achados++; pontos += 20; escreve(n.x, n.y - 64, "lembrou: " + n.rosto[1], "#ffd9ec"); S.melodia([660, 880, 1320], 0.08, 0.1); } else if (combo && combo % 6 === 0) escreve(n.x, n.y - 62, combo + " seguidos", R.cor); }
    hud();
    if (n.ultimo) { fim = 0.01; J.vibra([40, 40, 120]); S.melodia([392, 494, 587, 784, 988, 1175], 0.09, 0.14, "triangle"); brilha(n.x, n.y, "#fff", 40, 320); }
  }
  function perde(porque, txt) {
    if (inv > 0 && porque === 1) return;
    if (porque === 1 && (tribal > 0)) return;
    erros++; combo = 0; sacode = 0.4; J.vibra(120); S.nota(210, 0.4, 0.22, { tipo: "sawtooth", ate: 60 }); S.ruido(0.3, 0.2, { corte: 700 });
    if (!ajuda) vidas--;
    if (vidas <= 0) { hud(); J.perdeu(CFG.derrota[porque]); return; }
    if (txt) escreve(v.x, v.y - 20, txt, "#ffb0a8");
    volta();
  }
  function volta() {
    var k = Math.max(0, v.voa ? v.de : v.no);
    // volta pro neuronio aceso mais alto que ainda esta fora da nevoa
    if (nos[k].y > nevoa - 90) k = Math.max.apply(null, acesos);
    nos[k].vive = 1; v.no = k; v.voa = false; v.ang = Math.PI / 2; parado = 0; inv = 1.6; v.rastro = []; nevoa = Math.max(nevoa, nos[k].y + 260); poe(); hud();
  }
  function pega(it) {
    it.pego = true; pontos += 15; S.melodia([784, 1047, 1319], 0.06, 0.12); brilha(it.x, it.y, "#ffffff", 14); diz(CFG.itens[it.tipo]);
    if (it.tipo === "livro") nevoa += 110;
    if (it.tipo === "paninho") pano = true;
    if (it.tipo === "violao") lento = 6;
    if (it.tipo === "tribal") { tribal = 7; sacode = 0.3; S.nota(70, 0.5, 0.5, { tipo: "sine", ate: 45 }); }
  }
  function passo(dt) {
    tempo += dt; relogio += dt;
    if (aviso > 0 && (aviso -= dt) <= 0) $("fala").classList.remove("on");
    musica();
    var m = lento > 0 ? 0.55 : 1;
    lento = Math.max(0, lento - dt); tribal = Math.max(0, tribal - dt); inv = Math.max(0, inv - dt); sacode = Math.max(0, sacode - dt);
    nos.forEach(function (n) { if (n.movel) n.x = n.x0 + Math.sin(relogio * n.ritmo + n.fase) * n.movel * (195 < n.x0 ? -1 : 1); n.pulso = Math.max(0, n.pulso - dt * 1.6); });
    germes.forEach(function (b) { var a = nos[b.i - 1], c = nos[b.i]; b.x = (a.x + c.x) / 2 + Math.sin(relogio * b.ritmo * m + b.fase) * b.amp; });
    faiscas = faiscas.filter(function (f) { f.x += f.vx * dt; f.y += f.vy * dt; f.vx *= 0.94; f.vy *= 0.94; return (f.t -= dt) > 0; });
    letreiros = letreiros.filter(function (l) { l.y -= 26 * dt; return (l.t -= dt) > 0; });
    if (fim) {
      fim += dt; v.ang += dt * 9; poe();
      if (Math.random() < 0.4) brilha(nos[v.no].x, nos[v.no].y, CORES[Math.floor(Math.random() * 4)], 3, 260);
      if (fim > 1.7) { if (r + 1 < CFG.regioes.length) { monta(r + 1); cartao(r); } else J.venceu(Math.max(100, pontos - erros * 10), CFG.vitoria); }
      return;
    }
    if (!v.voa) {
      var n = nos[v.no];
      v.ang += v.dir * R.gira * (ajuda ? 0.78 : 1) * m * dt; poe(); parado += dt;
      if (n.fragil && !n.rosto) { n.vive = Math.max(0, 1 - parado / (ajuda ? 8 : 5)); if (n.vive <= 0) { escreve(n.x, n.y - 40, "esqueceu você", "#ffb0a8"); n.vive = 1; v.de = v.no; v.no = Math.max(0, v.no); perde(0); if (J.estado() !== "jogando") return; } }
      alinhado = mira();
    } else {
      alinhado = -1; v.voo += dt; v.x += v.vx * dt; v.y += v.vy * dt;
      for (var i = 0; i < nos.length && v.voa; i++) {
        if (i === v.de) continue;
        var o = nos[i], d = Math.hypot(o.x - v.x, o.y - v.y);
        if (d < o.r + (tribal > 0 ? 46 : 25)) chega(i);
      }
      if (v.voa && (v.voo > 0.62 || v.x < -20 || v.x > 410)) { perde(0, "passou"); if (J.estado() !== "jogando") return; }
    }
    if (tribal > 0 && Math.random() < 0.6) faiscas.push({ x: v.x, y: v.y, vx: (Math.random() - 0.5) * 60, vy: 60 + Math.random() * 60, t: 0.4, cor: Math.random() < 0.5 ? "#ff5a1a" : "#ffd24d", r: 5 });
    itens.forEach(function (it) {
      if (it.pego) return;
      var a = nos[it.i - 1], b = nos[it.i]; it.x = (a.x + b.x) / 2; it.y = (a.y + b.y) / 2;
      if (Math.hypot(it.x - v.x, it.y - v.y) < 34) pega(it);
    });
    germes.forEach(function (b) {
      if (b.morto || J.estado() !== "jogando") return;
      if (Math.hypot(b.x - v.x, b.y - v.y) < 30) {
        if (tribal > 0 || pano) { b.morto = 1; brilha(b.x, b.y, "#b7f04a", 22, 220); S.ruido(0.2, 0.25, { corte: 1800, ate: 200 }); escreve(b.x, b.y, tribal > 0 ? "amassado" : "o paninho venceu", "#d9ff9a"); if (tribal <= 0) { pano = false; inv = 0.8; } pontos += 25; }
        else if (inv <= 0) perde(1);
      }
    });
    if (J.estado() !== "jogando") return;
    var base = nos[v.no].y;
    nevoa -= R.nevoa * (ajuda ? 0.5 : 1) * (lento > 0 ? 0 : 1) * dt * (1 + Math.max(0, nevoa - base - 300) / 120);
    if (v.y > nevoa - 6) { nevoa = base + 300; perde(2, "deu branco"); if (J.estado() !== "jogando") return; }
    cam += ((v.voa ? (nos[v.de].y + v.y) / 2 : base) - cam) * Math.min(1, dt * 5);
    v.rastro.push([v.x, v.y]); if (v.rastro.length > (v.voa ? 16 : 10)) v.rastro.shift();
  }
  // qual neuronio sera atingido se ele soltar agora
  function mira() {
    var dx = Math.cos(v.ang), dy = Math.sin(v.ang), melhor = -1, dist = 1e9;
    nos.forEach(function (o, i) {
      if (i === v.no) return;
      var ox = o.x - v.x, oy = o.y - v.y, p = ox * dx + oy * dy; if (p < 0 || p > VELOCIDADE * 0.6 + o.r) return;
      var l = Math.abs(ox * dy - oy * dx); if (l < o.r + (tribal > 0 ? 42 : 20) && p < dist) { dist = p; melhor = i; }
    });
    return melhor;
  }

  /* ---------- musica: bossa gerada na hora ---------- */
  var ACORDES = [[110, 220, 261.63, 329.63, 493.88], [146.83, 220, 261.63, 369.99, 493.88], [98, 196, 246.94, 293.66, 440], [130.81, 196, 246.94, 329.63, 392]];
  var passoM = 0, proximo = 0, BATE = { 0: 1, 3: 1, 6: 1, 10: 1, 13: 1 }, BAIXO = { 0: 1, 6: 0.75, 8: 1.5, 14: 1 };
  function musica() {
    var c = S.ctx(); if (!c || S.mudo()) return;
    if (proximo < c.currentTime) proximo = c.currentTime + 0.05;
    while (proximo < c.currentTime + 0.14) {
      var k = passoM % 16, a = ACORDES[Math.floor(passoM / 16) % 4], dur = lento > 0 ? 0.17 : 0.135 - r * 0.005;
      if (BATE[k]) [1, 2, 3].forEach(function (i, n) { S.nota(a[i], 0.32, 0.055, { em: proximo + n * 0.012, tipo: "triangle", corte: 1900 }); });
      if (BAIXO[k]) S.nota(a[0] * (BAIXO[k] === 1.5 ? 0.75 : 1), 0.36, 0.17, { em: proximo, tipo: "sine" });
      if (k % 2 === 0 && r > 0) S.ruido(0.04, k % 4 === 2 ? 0.05 : 0.025, { em: proximo, filtro: "highpass", corte: 6500 });
      if (tribal > 0 && (k % 4 === 0 || k % 8 === 3 || k % 8 === 6)) S.nota(k % 8 === 0 ? 92 : 130, 0.2, 0.42, { em: proximo, tipo: "sine", ate: 55 });
      proximo += dur; passoM++;
    }
  }

  /* ---------- desenho ---------- */
  function desenha(g, w, h, t, estado) {
    if (estado === "inicio" || estado === "venceu") return capa(g, w, h, t, estado === "venceu");
    g.save();
    var d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, R.fundo[1]); d.addColorStop(1, R.fundo[0]); g.fillStyle = d; g.fillRect(0, 0, w, h);
    if (sacode > 0) g.translate((Math.random() - 0.5) * sacode * 18, (Math.random() - 0.5) * sacode * 18);
    g.translate(X0, 0); g.scale(E, E);
    var topo = cam - H * 0.64, esq = -X0 / E, larg = w / E;
    var tec = A.tecido(R.cor), dy = ((-topo * 0.45) % 512 + 512) % 512;
    for (var tx = Math.floor(esq / 512) * 512; tx < esq + larg; tx += 512) for (var ty = dy - 512; ty < H; ty += 512) g.drawImage(tec, tx, ty);
    g.translate(0, -topo);
    // axonios
    g.lineCap = "round";
    for (var i = 1; i < nos.length; i++) {
      var a = nos[i - 1], b = nos[i], on = acesos.indexOf(i) >= 0;
      if (b.y > topo + H + 60 || a.y < topo - 60) continue;
      g.beginPath(); g.moveTo(a.x, a.y); g.quadraticCurveTo((a.x + b.x) / 2 + (i % 2 ? 26 : -26), (a.y + b.y) / 2, b.x, b.y);
      if (on) { g.globalAlpha = 0.35; g.lineWidth = 11; g.strokeStyle = R.cor; g.stroke(); g.globalAlpha = 1; g.lineWidth = 3.5; g.strokeStyle = "#fff"; g.stroke(); }
      else { g.globalAlpha = 0.34; g.lineWidth = 3; g.strokeStyle = R.cor; g.setLineDash([2, 10]); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; }
      if (on) { var p = (t * 0.8 + i * 0.3) % 1, q = 1 - p, mx = (a.x + b.x) / 2 + (i % 2 ? 26 : -26), my = (a.y + b.y) / 2; g.fillStyle = "#fff"; g.beginPath(); g.arc(q * q * a.x + 2 * q * p * mx + p * p * b.x, q * q * a.y + 2 * q * p * my + p * p * b.y, 5, 0, TAU); g.fill(); }
    }
    nos.forEach(function (n, i) { if (n.y > topo - 130 && n.y < topo + H + 130) no(g, n, i, t); });
    itens.forEach(function (it) { if (!it.pego && it.y > topo - 40 && it.y < topo + H + 40) A.item(g, it.tipo, it.x, it.y, t + it.i); });
    germes.forEach(function (b, i) { if (!b.morto && b.y > topo - 40 && b.y < topo + H + 40) A.germe(g, b.x, b.y, 15, t, i); });
    faiscas.forEach(function (f) { g.globalAlpha = Math.min(1, f.t * 2.5); g.fillStyle = f.cor; g.beginPath(); g.arc(f.x, f.y, f.r, 0, TAU); g.fill(); }); g.globalAlpha = 1;
    vito(g, t);
    g.textAlign = "center"; g.font = "700 17px " + FONTE; g.lineJoin = "round";
    letreiros.forEach(function (l) { g.globalAlpha = Math.min(1, l.t * 2); g.lineWidth = 5; g.strokeStyle = "rgba(4,8,30,.85)"; g.strokeText(l.txt, l.x, l.y); g.fillStyle = l.cor; g.fillText(l.txt, l.x, l.y); }); g.globalAlpha = 1;
    g.restore();
    g.save(); g.scale(E, E); A.nevoa(g, nevoa - topo, w / E, H, t); g.restore();
    A.cerebro(g, 12, 12, 74, CORES, r, r, t);
  }
  var FONTE = '"Optima","Candara","Roboto","Segoe UI",sans-serif';
  function no(g, n, i, t) {
    var on = acesos.indexOf(i) >= 0, esc = (n.r / 47) * (1 + n.pulso * 0.16 + Math.sin(t * 2 + i) * 0.015) * (n.fragil ? 0.6 + n.vive * 0.4 : 1), s = A.neuronio(R.cor, R.cor2, n.k);
    g.save(); g.translate(n.x, n.y);
    if (alinhado === i) { g.globalAlpha = 0.3; g.fillStyle = "#fff"; g.beginPath(); g.arc(0, 0, n.r + 20 + Math.sin(t * 14) * 3, 0, TAU); g.fill(); g.globalAlpha = 1; }
    g.save(); g.rotate(n.giro + Math.sin(t * 0.7 + i) * 0.08); g.globalAlpha = on || alinhado === i ? 1 : 0.62; g.scale(esc, esc); g.drawImage(s, -180, -180); g.restore();
    if (n.fragil) { g.lineWidth = 4; g.strokeStyle = n.vive < 0.4 ? "#ff6b5e" : "rgba(255,255,255,.85)"; g.setLineDash(i === v.no ? [] : [5, 7]); g.beginPath(); g.arc(0, 0, n.r - 6, -Math.PI / 2, -Math.PI / 2 + TAU * n.vive); g.stroke(); g.setLineDash([]); }
    if (n.rosto) { g.globalAlpha = on ? 1 : 0.55; g.fillStyle = "#fff0f7"; g.beginPath(); g.arc(0, 0, 37, 0, TAU); g.fill(); var im = IMG["cab-" + n.rosto[0]]; if (im && im.width) { var hh = 58, ww = hh * im.width / im.height; g.drawImage(im, -ww / 2, -hh / 2 - 1, ww, hh); } g.globalAlpha = 1; }
    if (n.ultimo) { g.lineWidth = 5; g.strokeStyle = "#fff"; g.setLineDash([12, 10]); g.lineDashOffset = -t * 30; g.beginPath(); g.arc(0, 0, n.r + 14, 0, TAU); g.stroke(); g.setLineDash([]); }
    g.restore();
  }
  function vito(g, t) {
    if (!v.voa && !fim) {
      g.strokeStyle = alinhado >= 0 ? "#fff" : "rgba(255,255,255,.45)"; g.lineWidth = 4; g.setLineDash([2, 11]); g.beginPath(); g.moveTo(v.x + Math.cos(v.ang) * 26, v.y + Math.sin(v.ang) * 26); var l = alinhado >= 0 ? Math.hypot(nos[alinhado].x - v.x, nos[alinhado].y - v.y) - nos[alinhado].r : 74; g.lineTo(v.x + Math.cos(v.ang) * l, v.y + Math.sin(v.ang) * l); g.stroke(); g.setLineDash([]);
    }
    v.rastro.forEach(function (p, i) { g.globalAlpha = i / v.rastro.length * 0.5; g.fillStyle = tribal > 0 ? "#ff7a1a" : R.cor; g.beginPath(); g.arc(p[0], p[1], 4 + i * 0.9, 0, TAU); g.fill(); }); g.globalAlpha = 1;
    if (inv > 0 && Math.floor(t * 12) % 2 && !fim) return;
    g.save(); g.translate(v.x, v.y);
    var gr = g.createRadialGradient(0, 0, 8, 0, 0, 40); gr.addColorStop(0, tribal > 0 ? "rgba(255,140,30,.95)" : "rgba(255,255,255,.85)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 40, 0, TAU); g.fill();
    if (v.voa) { var a = Math.atan2(v.vy, v.vx) + Math.PI / 2; g.rotate(a); g.scale(0.9, 1.12); } else g.rotate(Math.sin(t * 5) * 0.08);
    var im = IMG["cab-vitor"], hh = tribal > 0 ? 64 : 50; if (im && im.width) { var ww = hh * im.width / im.height; g.imageSmoothingEnabled = true; g.drawImage(im, -ww / 2, -hh / 2, ww, hh); }
    g.restore();
    if (pano) { g.save(); g.translate(v.x, v.y); g.rotate(t * 2); g.strokeStyle = "#e6f2f8"; g.lineWidth = 5; g.beginPath(); for (var i = 0; i <= 30; i++) { var q = i / 30 * TAU, rr = 33 + Math.sin(q * 7 + t * 4) * 3; g.lineTo(Math.cos(q) * rr, Math.sin(q) * rr); } g.stroke(); g.fillStyle = "#9fce3a"; for (i = 0; i < 4; i++) { g.beginPath(); g.arc(Math.cos(i * 1.57) * 33, Math.sin(i * 1.57) * 33, 4, 0, TAU); g.fill(); } g.restore(); }
  }
  // tela inicial e de vitoria: o cerebro inteiro com o Vito na frente
  function capa(g, w, h, t, ganhou) {
    var d = g.createRadialGradient(w / 2, h * 0.45, 20, w / 2, h * 0.45, Math.max(w, h) * 0.75); d.addColorStop(0, "#123a52"); d.addColorStop(1, "#040a1c"); g.fillStyle = d; g.fillRect(0, 0, w, h);
    var tec = A.tecido("#7cc7ff"); for (var x = 0; x < w; x += 512) for (var y = -512 + (t * 14) % 512; y < h; y += 512) g.drawImage(tec, x, y);
    var l = Math.min(w * 0.9, h * 0.56, 430), cy = h * (ganhou ? 0.33 : 0.5), n = ganhou ? 4 : Math.floor(t * 0.9) % 6;
    A.cerebro(g, w / 2 - l / 2, cy - l * 0.43, l, CORES, n, n, t);
    for (var i = 0; i < (ganhou ? 26 : 12); i++) { var a = i * 2.4 + t * 0.5, rr = l * (0.44 + (i % 4) * 0.05); g.globalAlpha = 0.5 + Math.sin(t * 4 + i) * 0.4; g.fillStyle = CORES[i % 4]; g.beginPath(); g.arc(w / 2 + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.86, 3 + i % 3, 0, TAU); g.fill(); } g.globalAlpha = 1;
    var im = IMG["cab-vitor"]; if (!im || !im.width) return;
    var hh = l * (ganhou ? 0.44 : 0.3), ww = hh * im.width / im.height, px = w / 2, py = cy - l * 0.06;
    if (!ganhou) { px += Math.cos(t * 1.5) * l * 0.36; py = cy + Math.sin(t * 1.5) * l * 0.4; }
    var gr = g.createRadialGradient(px, py, hh * 0.2, px, py, hh); gr.addColorStop(0, "rgba(255,255,255,.75)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.beginPath(); g.arc(px, py, hh, 0, TAU); g.fill();
    g.drawImage(im, px - ww / 2, py - hh / 2, ww, hh);
  }

  $("logo").innerHTML = window.OPTO("SINAPSE", 0.8); $("branco").innerHTML = window.OPTO("DEU", 0.8) + window.OPTO("BRANCO", 0.8); $("v-titulo").innerHTML = window.OPTO("ACENDEU", 0.8);
  J.imagens(["cab-vitor"].concat(CFG.turma.map(function (a) { return "cab-" + a[0]; }))).then(function (o) { IMG = o; });
  J.liga({
    mede: function (w, h) { E = Math.min(w / 390, h / 600); H = h / E; X0 = (w - 390 * E) / 2; },
    comeca: function (a) { ajuda = a; pontos = 0; tempo = 0; erros = 0; monta(0); cartao(0); },
    repete: function (a) { ajuda = a; monta(r); J.mostra("jogando"); diz(a ? "Com ajuda: sem limite de vidas" : R.nome); },
    passo: passo, desenha: desenha,
    toque: function (tipo) { if (tipo === "desce") salta(); }
  });
  window.TESTE = {
    ver: function () { return { regiao: r, no: v.no, voa: v.voa, vidas: vidas, alinhado: alinhado, germes: germes, nos: nos, v: v, nevoa: nevoa, tempo: tempo, erros: erros, fim: fim, tribal: tribal, pano: pano, gira: R.gira }; },
    salta: salta, regiao: function (n) { monta(n); J.mostra("jogando"); }
  };
})();
