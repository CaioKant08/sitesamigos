/* ESTRELOW: CINCO ESTRELAS. Regras: guiar o carro, missoes, policia e transito. */
(function () {
  var F = window.JOGO_CONFIG, K = F.cores, M = window.CIDADE, J = window.CASCA, S = J.SOM, $ = J.$, PI = Math.PI;
  var W = 390, H = 700, Z = 1, img = {}, ajuda = false;
  var carro, viaturas = [], transito = [], fumaca = [], marcas = [], textos = [], alvos = [], bonde = [];
  var missao = 0, etapa = 0, vida = 100, grana = 0, estrelas = 0, tempo = 0, dano = 0, treme = 0, fim = 0, juntou = 0;
  var cam = { x: 0, y: 0 }, dedo = null, perguntas = [], pergunta = null, falaT = 0, batida = 0, nota = 0, sirene = 0, partida = { tempo: 0, erros: 0 };
  var ESTRELA = "M10 1.5l2.6 5.6 6.1.7-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6L1.3 7.8l6.1-.7z";
  var LETRA = "'HelveticaNeue-CondensedBlack', 'Avenir Next Condensed', 'Roboto Condensed', 'Arial Narrow', Arial";
  function limita(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function giroCurto(a) { while (a > PI) a -= 2 * PI; while (a < -PI) a += 2 * PI; return a; }
  function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
  function sorteia(l) { return l[Math.floor(Math.random() * l.length)]; }
  function mistura(l) {
    l = l.slice();
    for (var i = l.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = l[i]; l[i] = l[j]; l[j] = x; }
    return l;
  }

  /* ---------- placar ---------- */
  function hud() {
    $("h-grana").textContent = "$" + Math.round(grana).toLocaleString("pt-BR");
    var h = "";
    for (var i = 4; i >= 0; i--) h += '<svg class="est' + (i < estrelas ? " on" : "") + '" viewBox="0 0 20 20"><path d="' + ESTRELA + '"/></svg>';
    $("h-estrelas").innerHTML = h;
    $("h-vida").style.transform = "scaleX(" + Math.max(0, vida / 100) + ")";
  }
  function alvoTexto(t) { $("h-alvo").textContent = t; }
  function fala(t, s) { $("fala").textContent = t; $("fala").classList.add("on"); falaT = s || 2.6; }
  function calaFala() { $("fala").classList.remove("on"); falaT = 0; }
  function ganha(v, x, y) { grana += v; textos.push({ x: x, y: y, t: "+$" + v, v: 1.2, c: K.menta }); hud(); }
  function procura(n) { estrelas = n; hud(); }

  /* ---------- lugares ---------- */
  function ponto() {
    if (Math.random() < 0.5) return { x: Math.floor(Math.random() * (M.COL + 1)) * M.P + M.RUA / 2, y: M.RUA + Math.floor(Math.random() * M.LIN) * M.P + M.Q / 2 };
    return { x: M.RUA + Math.floor(Math.random() * M.COL) * M.P + M.Q / 2, y: Math.floor(Math.random() * (M.LIN + 1)) * M.P + M.RUA / 2 };
  }
  function longe(de, min, max, outros, sep) {
    var p, n = 0;
    do { p = ponto(); n++; } while (n < 400 && (dist(p, de) < min || dist(p, de) > max || outros.some(function (o) { return dist(o, p) < sep; })));
    return p;
  }

  /* ---------- missoes ---------- */
  function cartao() {
    var m = F.missoes[missao];
    J.fase({ cima: m.cima, titulo: m.titulo, texto: m.texto, botao: m.botao, rosto: "cab-guigay" }, comecaMissao);
  }
  function novoCarro(x, y, a) { return { x: x, y: y, a: a, vx: 0, vy: 0, v: 0 }; }
  function comecaMissao() {
    var e = M.escola();
    carro = missao === 0 ? novoCarro(M.P + 46, M.ALT - 46, -PI / 2) : novoCarro(e.x - 90, e.y, missao === 1 ? PI : 0);
    viaturas = []; transito = []; fumaca = []; marcas = []; textos = []; alvos = []; bonde = []; dedo = null;
    dano = 0; fim = 0; batida = 0; vida = 100; etapa = 0; juntou = 0; estrelas = 0;
    if (missao === 1) perguntas = mistura(F.perguntas).slice(0, F.quantasPerguntas);
    cam.x = carro.x; cam.y = carro.y;
    while (transito.length < 9) transito.push(civil());
    proxima(); hud();
  }
  function proxima() {
    if (missao === 0) {
      if (etapa < 4) {
        var p = longe(carro, 850, 1600, [], 0);
        p.tipo = "gente"; p.quem = F.bonde[etapa]; alvos = [p]; alvoTexto("Busca: " + p.quem.nome);
        if (etapa === 3) procura(1);
      } else { var e = M.escola(); e.tipo = "chegada"; alvos = [e]; alvoTexto("Leva o bonde pra escola"); procura(1); }
    }
    if (missao === 1) {
      pergunta = perguntas[etapa]; alvos = [];
      mistura([pergunta.c].concat(pergunta.e)).forEach(function (t) {
        var p = longe(carro, 620, 1450, alvos, 560);
        p.tipo = "resposta"; p.texto = t; p.certa = t === pergunta.c; alvos.push(p);
      });
      alvoTexto(pergunta.p); procura(Math.max(estrelas, Math.min(2, etapa)));
    }
    if (missao === 2) {
      if (etapa === 0) {
        alvos = [];
        while (alvos.length < 5) { var s = longe(carro, 450, 2600, alvos, 700); s.tipo = "estrela"; alvos.push(s); }
        etapa = 1; procura(1);
      }
      if (juntou >= 5) { alvos = [{ x: M.farol.x - 56, y: M.farol.y, tipo: "chegada" }]; alvoTexto("Foge pro farol!"); }
      else alvoTexto("Estrelas: " + juntou + " de 5");
    }
  }
  function chegou(p) {
    for (var i = 0; i < 16; i++) fumaca.push({ x: p.x, y: p.y, vx: Math.cos(i * 0.4) * 120, vy: Math.sin(i * 0.4) * 120, r: 5, v: 0.6, c: sorteia([K.sol, K.rosa, K.menta]) });
    J.vibra(30);
    if (p.tipo === "gente") {
      bonde.push(p.quem.rosto); fala(p.quem.nome + ": " + p.quem.fala.replace("{a}", F.apelido));
      ganha(500, p.x, p.y); vida = Math.min(100, vida + 15); S.melodia([523, 659, 784], 0.08); etapa++; proxima();
    } else if (p.tipo === "resposta" && p.certa) {
      ganha(1000, p.x, p.y); vida = Math.min(100, vida + 25); S.melodia([523, 659, 784, 1047], 0.08);
      fala("Certo: " + p.texto + "."); etapa++;
      if (etapa >= perguntas.length) return passou();
      proxima();
    } else if (p.tipo === "resposta") {
      partida.erros++; alvos.splice(alvos.indexOf(p), 1); procura(Math.min(4, estrelas + 1));
      S.melodia([220, 175], 0.16, 0.25, "sawtooth"); fala("Errou. Não é " + p.texto + ".");
    } else if (p.tipo === "estrela") {
      juntou++; alvos.splice(alvos.indexOf(p), 1); ganha(1500, p.x, p.y); vida = Math.min(100, vida + 12);
      procura(Math.min(5, juntou + 1)); S.melodia([784, 988, 1175, 1568], 0.06);
      if (juntou === 5) fala("Cinco estrelas. Agora corre!");
      proxima();
    } else { ganha(2000, p.x, p.y); passou(); }
    hud();
  }
  function passou() {
    S.melodia([523, 523, 659, 784, 659, 784, 1047], 0.11, 0.22);
    fim = 0.0001; alvos = []; alvoTexto("Missão cumprida");
  }
  function fechaMissao() {
    fim = 0; calaFala();
    if (missao === 2) { S.melodia([523, 659, 784, 1047, 784, 1047, 1319], 0.13, 0.25); J.venceu(grana); return; }
    missao++; cartao();
  }

  /* ---------- carros ---------- */
  function anda(c, quer, acel, vmax, giro, aderencia, dt) {
    if (quer !== null) {
      var d = giroCurto(quer - c.a), lim = giro * dt * limita(c.v / 90, 0.35, 1);
      c.a += limita(d, -lim, lim);
    }
    c.v += limita(vmax * acel - c.v, -380 * dt, 300 * dt);
    var k = Math.min(1, aderencia * dt);
    c.vx += (Math.cos(c.a) * c.v - c.vx) * k; c.vy += (Math.sin(c.a) * c.v - c.vy) * k;
    c.x += c.vx * dt; c.y += c.vy * dt;
    var b = M.segura(c, 14);
    if (b && b.f > 40) c.v *= 0.55;
    return b;
  }
  function vizinhos(n) {
    var l = [];
    if (n.i > 0) l.push(M.no(n.i - 1, n.j));
    if (n.i < M.COL) l.push(M.no(n.i + 1, n.j));
    if (n.j > 0) l.push(M.no(n.i, n.j - 1));
    if (n.j < M.LIN) l.push(M.no(n.i, n.j + 1));
    return l;
  }
  function semVolta(c) { return vizinhos(c.para).filter(function (n) { return n.i !== c.de.i || n.j !== c.de.j; }); }
  function noPerto(o) { return M.no(limita(Math.round((o.x - 46) / M.P), 0, M.COL), limita(Math.round((o.y - 46) / M.P), 0, M.LIN)); }
  function noForaDaTela(min, max) {
    var n, k = 0;
    do { n = M.no(Math.floor(Math.random() * (M.COL + 1)), Math.floor(Math.random() * (M.LIN + 1))); k++; } while (k < 200 && (dist(n, carro) < min || dist(n, carro) > max));
    return n;
  }
  function civil() {
    var n = noForaDaTela(460, 1500), d = sorteia(vizinhos(n)), c = novoCarro(n.x, n.y, Math.atan2(d.y - n.y, d.x - n.x));
    c.de = n; c.para = d; c.cor = sorteia(["#ffd35c", "#86cdf0", "#fff3df", "#8fe3cd", "#f9a27c", "#c9a6e8"]);
    return c;
  }
  function viatura() {
    var r = Math.hypot(W, H) / 2 / Z + 60, n = noForaDaTela(r, r + 420), c = novoCarro(n.x, n.y, 0);
    c.para = n; c.de = n; c.preso = 0; c.tonta = 0; c.solta = false;
    return c;
  }
  function passoCivil(c, dt) {
    function maoDireita() { var a = Math.atan2(c.para.y - c.de.y, c.para.x - c.de.x); return { x: c.para.x - Math.sin(a) * 20, y: c.para.y + Math.cos(a) * 20 }; }
    var p = maoDireita();
    if (dist(c, p) < 34) { var op = semVolta(c); c.de = c.para; c.para = sorteia(op); p = maoDireita(); }
    var frente = Math.hypot(carro.x - c.x - Math.cos(c.a) * 40, carro.y - c.y - Math.sin(c.a) * 40) < 34;
    anda(c, Math.atan2(p.y - c.y, p.x - c.x), frente ? 0 : 1, 85, 5, 8, dt);
    if (dist(c, carro) > 1500) Object.assign(c, civil());
  }
  function bateNoCivil(c) {
    if (dist(c, carro) >= 29) return;
    var a = Math.atan2(carro.y - c.y, carro.x - c.x), f = Math.hypot(carro.vx - c.vx, carro.vy - c.vy);
    carro.x += Math.cos(a) * 3; carro.y += Math.sin(a) * 3;
    if (f < 70) return;
    carro.vx += Math.cos(a) * f * 0.5; carro.vy += Math.sin(a) * f * 0.5; carro.v *= 0.6; c.vx -= Math.cos(a) * f * 0.6; c.vy -= Math.sin(a) * f * 0.6;
    faisca((c.x + carro.x) / 2, (c.y + carro.y) / 2, 6); S.nota(310, 0.18, 0.12, { tipo: "square" }); S.ruido(0.12, 0.35, { corte: 1100, ate: 200 });
    if (dano <= 0) { dano = 0.5; fere(4); }
  }
  function passoViatura(c, dt) {
    var d = dist(c, carro), alvo, vm = (ajuda ? 138 : 176 + missao * 7) * (d > 420 ? 1.12 : 1);
    if (d < 330 && M.livre(c.x, c.y, carro.x, carro.y)) { alvo = { x: carro.x + carro.vx * 0.22, y: carro.y + carro.vy * 0.22 }; c.solta = true; }
    else {
      if (c.solta) { c.solta = false; c.para = noPerto(c); c.de = c.para; }
      if (dist(c, c.para) < 40) {
        var quer = noPerto({ x: carro.x + carro.vx * 0.6, y: carro.y + carro.vy * 0.6 }), op = semVolta(c);
        op.sort(function (a, b) { return dist(a, quer) - dist(b, quer); }); c.de = c.para; c.para = op[0];
      }
      alvo = c.para;
    }
    anda(c, Math.atan2(alvo.y - c.y, alvo.x - c.x), c.tonta > 0 ? 0.15 : 1, vm, 3.6, 4.5, dt);
    c.tonta -= dt;
    c.preso = Math.hypot(c.vx, c.vy) < 24 ? c.preso + dt : 0;
    if ((c.preso > 2.4 && d > 200) || d > 1150) { Object.assign(c, viatura()); return; }
    if (d < 30 && dano <= 0) {
      var a = Math.atan2(carro.y - c.y, carro.x - c.x);
      dano = 0.8; c.tonta = 0.9; treme = 10; J.vibra(60);
      carro.vx += Math.cos(a) * 170; carro.vy += Math.sin(a) * 170; c.vx -= Math.cos(a) * 150; c.vy -= Math.sin(a) * 150; c.v *= 0.2;
      faisca((c.x + carro.x) / 2, (c.y + carro.y) / 2, 12); S.ruido(0.25, 0.7, { corte: 1600, ate: 120 }); fere(12);
    }
  }
  function faisca(x, y, n) {
    for (var i = 0; i < n; i++) { var a = Math.random() * 7, v = 60 + Math.random() * 160; fumaca.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 2.5, v: 0.4, c: sorteia(["#ffd35c", "#fff", "#ff8a5c"]) }); }
  }
  function fere(n) {
    if (fim) return;
    vida -= ajuda ? n * 0.3 : n;
    if (ajuda) vida = Math.max(8, vida);
    hud();
    if (vida <= 0) { calaFala(); S.melodia([330, 262, 208, 165], 0.2, 0.3, "sawtooth"); S.ruido(0.8, 0.8, { corte: 900, ate: 60 }); J.perdeu(sorteia(F.derrota)); }
  }

  /* ---------- trilha: baixo e arpejo de fim de tarde ---------- */
  var BAIXO = [55, 55, 43.65, 43.65, 65.41, 65.41, 49, 49], ACORDE = [[440, 523, 659], [349, 440, 523], [523, 659, 784], [392, 494, 587]];
  function trilha(dt) {
    batida -= dt;
    if (batida > 0) return;
    batida = Math.max(0, batida + 0.136);
    var n = nota++ % 64, b = BAIXO[Math.floor(n / 8)], ac = ACORDE[Math.floor(n / 16)];
    if (n % 8 === 0) S.nota(120, 0.16, 0.5, { tipo: "sine", ate: 42 });
    if (n % 8 === 4) S.ruido(0.1, 0.22, { filtro: "highpass", corte: 1500 });
    if (n % 2 === 0) S.ruido(0.03, 0.06, { filtro: "highpass", corte: 7000 });
    if (n % 8 !== 0) S.nota(b * (n % 4 === 3 ? 2 : 1), 0.12, 0.2, { tipo: "sawtooth", corte: 500 + missao * 250 });
    if (n % 2 === 0 || missao === 2) S.nota(ac[n % 3] * (n % 6 > 2 ? 2 : 1), 0.11, 0.045, { tipo: "square", corte: 2400 });
  }

  /* ---------- passo ---------- */
  function guia(dt) {
    var quer = null, acel = 0;
    if (dedo && !fim) {
      var dx = dedo.x - dedo.bx, dy = dedo.y - dedo.by, n = Math.hypot(dx, dy);
      if (n > 8) { quer = dedo.quer = Math.atan2(dy, dx); acel = Math.min(1, n / 46); }
      else if (dedo.quer !== null) { quer = dedo.quer; acel = 0.7; }
    }
    var curva = quer !== null && Math.abs(giroCurto(quer - carro.a)) > 0.7;
    var b = anda(carro, quer, acel, carro.x > M.LARG ? 190 : 222, 4.3, curva ? 2.6 : 5.2, dt);
    if (b && b.f > 130) { faisca(carro.x - b.nx * 14, carro.y - b.ny * 14, 7); treme = 5; S.ruido(0.14, 0.4, { corte: 900, ate: 150 }); fere(2.5); }
    var ca = Math.cos(carro.a), sa = Math.sin(carro.a);
    if (Math.abs(ca * carro.vy - sa * carro.vx) > 62) {
      [-7, 7].forEach(function (l) { marcas.push({ x: carro.x - ca * 13 - sa * l, y: carro.y - sa * 13 + ca * l, v: 5 }); });
      if (Math.random() < 0.5) fumaca.push({ x: carro.x - ca * 18, y: carro.y - sa * 18, vx: 0, vy: 0, r: 5, cresce: 16, v: 0.5, c: "rgba(255,243,223,.5)" });
      if (tempo - (carro.chia || 0) > 0.16) { carro.chia = tempo; S.ruido(0.16, 0.05, { filtro: "bandpass", corte: 2300 }); }
    }
    if (vida < 35 && Math.random() < 0.2) fumaca.push({ x: carro.x + ca * 16, y: carro.y + sa * 16, vx: 0, vy: -20, r: 4, cresce: 12, v: 0.7, c: "rgba(40,30,50,.6)" });
  }
  function policia(dt) {
    while (viaturas.length < estrelas) viaturas.push(viatura());
    viaturas.length = Math.min(viaturas.length, estrelas);
    for (var i = 0; i < viaturas.length; i++) {
      var a = viaturas[i];
      passoViatura(a, dt);
      if (J.estado() !== "jogando") return;
      for (var k = 0; k < i; k++) {
        var b = viaturas[k], d = dist(a, b);
        if (d < 32 && d > 0) { var ex = (a.x - b.x) / d, ey = (a.y - b.y) / d; a.x += ex; a.y += ey; b.x -= ex; b.y -= ey; }
      }
    }
    sirene -= dt;
    if (sirene <= 0 && viaturas.some(function (v) { return dist(v, carro) < 330; })) { sirene = 0.36; carro.tom = !carro.tom; S.nota(carro.tom ? 880 : 660, 0.34, 0.035); }
  }
  function passo(dt) {
    tempo += dt; partida.tempo += dt; trilha(dt);
    if (falaT > 0 && (falaT -= dt) <= 0) calaFala();
    if (fim && (fim += dt) > 1.5) { fechaMissao(); return; }
    dano -= dt; treme = Math.max(0, treme - dt * 30);
    guia(dt);
    if (J.estado() !== "jogando") return;
    if (marcas.length > 260) marcas.splice(0, marcas.length - 260);
    marcas = marcas.filter(function (m) { return (m.v -= dt) > 0; });
    fumaca = fumaca.filter(function (f) { f.x += f.vx * dt; f.y += f.vy * dt; f.vx *= 0.94; f.vy *= 0.94; f.r += (f.cresce || 0) * dt; return (f.v -= dt) > 0; });
    textos = textos.filter(function (f) { f.y -= 34 * dt; return (f.v -= dt) > 0; });
    for (var i = 0; i < transito.length; i++) { passoCivil(transito[i], dt); bateNoCivil(transito[i]); if (J.estado() !== "jogando") return; }
    if (!fim) {
      policia(dt);
      if (J.estado() !== "jogando") return;
      for (var q = 0; q < alvos.length; q++) if (dist(alvos[q], carro) < 46) { chegou(alvos[q]); break; }
    }
    var k = Math.min(1, 4 * dt);
    cam.x += (carro.x + carro.vx * 0.42 - cam.x) * k; cam.y += (carro.y + carro.vy * 0.42 - cam.y) * k;
  }

  /* ---------- desenho ---------- */
  function caixa(g, x, y, w, h, r, c) { g.fillStyle = c; g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); g.fill(); }
  function bola(g, x, y, r, c) { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  function rosto(g, nome, x, y, alt) { var i = img["cab-" + nome]; if (i && i.width) { var l = alt * i.width / i.height; g.drawImage(i, x - l / 2, y - alt / 2, l, alt); } }
  function escreve(g, t, x, y, tam, cor) { g.font = "700 " + tam + "px " + LETRA; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = cor; g.fillText(t, x, y); }
  function lataria(g, cor, escuro) {
    caixa(g, -22, -10, 46, 24, 6, "rgba(30,15,50,.3)"); g.fillStyle = "#1b1233";
    [[-15, -13], [9, -13], [-15, 9], [9, 9]].forEach(function (p) { g.fillRect(p[0], p[1], 9, 4); });
    caixa(g, -23, -12, 46, 24, 7, escuro); caixa(g, -22, -11, 44, 22, 6, cor);
  }
  var BANCOS = [[3, -5], [3, 6], [-8, -6], [-8, 6], [-17, 0]];
  function desenhaCarro(g, c, tipo) {
    g.save(); g.translate(c.x, c.y); g.rotate(c.a);
    if (tipo === "eu") {
      lataria(g, K.rosa, "#8d1a4a"); g.fillStyle = "#fff3df"; g.fillRect(-21, -2.5, 10, 5); g.fillRect(12, -2.5, 10, 5);
      caixa(g, -13, -9, 24, 18, 4, "#4a1533"); caixa(g, 8, -9, 5, 18, 2, "#bfeaf5");
      g.fillStyle = "#ffd35c"; g.fillRect(20, -10, 3, 5); g.fillRect(20, 5, 3, 5); g.fillStyle = "#ff3434"; g.fillRect(-23, -10, 2, 5); g.fillRect(-23, 5, 2, 5);
      g.restore();
      var ca = Math.cos(c.a), sa = Math.sin(c.a);
      ["guigay"].concat(bonde).map(function (n, i) { var p = BANCOS[i]; return { n: n, x: c.x + ca * p[0] - sa * p[1], y: c.y + sa * p[0] + ca * p[1] }; })
        .sort(function (a, b) { return a.y - b.y; }).forEach(function (p) { rosto(g, p.n, p.x, p.y - 7, p.n === "guigay" ? 27 : 23); });
      return;
    }
    if (tipo === "policia") {
      var p = Math.floor(tempo * 7) % 2;
      lataria(g, "#f4f4f8", "#1b1233"); caixa(g, -8, -11, 19, 22, 2, "#23233a"); caixa(g, -6, -9, 12, 18, 3, "#f4f4f8"); caixa(g, 7, -8, 5, 16, 2, "#9fd8ee");
      g.fillStyle = p ? "#ff2f4e" : "#5b1222"; g.fillRect(-2, -8, 5, 8); g.fillStyle = p ? "#14306b" : "#3f8cff"; g.fillRect(-2, 0, 5, 8);
    } else { lataria(g, c.cor, "#1b1233"); caixa(g, -10, -9, 19, 18, 4, "rgba(27,18,51,.75)"); caixa(g, -7, -8, 11, 16, 3, c.cor); }
    g.fillStyle = "#fff3b8"; g.fillRect(20, -9, 3, 5); g.fillRect(20, 4, 3, 5);
    g.restore();
  }
  function estrelaEm(g, x, y, r, cor, gira) {
    g.save(); g.translate(x, y); g.scale(Math.cos(gira) || 0.01, 1); g.beginPath();
    for (var i = 0; i < 10; i++) { var a = -PI / 2 + i * PI / 5, q = i % 2 ? r * 0.45 : r; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); }
    g.closePath(); g.fillStyle = cor; g.strokeStyle = K.noite; g.lineWidth = 4; g.stroke(); g.fill(); g.restore();
  }
  function corAlvo(p) { return p.tipo === "resposta" ? K.menta : p.tipo === "estrela" ? K.sol : K.rosa; }
  function desenhaAlvo(g, p) {
    g.strokeStyle = g.fillStyle = corAlvo(p); g.lineWidth = 5; g.globalAlpha = 0.9;
    g.beginPath(); g.arc(p.x, p.y, 38 * (1 + Math.sin(tempo * 4) * 0.08), 0, 7); g.stroke(); g.globalAlpha = 0.28; g.fill(); g.globalAlpha = 1;
    if (p.tipo === "estrela") estrelaEm(g, p.x, p.y - 8 + Math.sin(tempo * 3) * 4, 22, K.sol, tempo * 2.4);
    if (p.tipo === "gente") rosto(g, p.quem.rosto, p.x, p.y - 6 - Math.abs(Math.sin(tempo * 5)) * 7, 48);
  }
  function placa(g, p) { // por cima dos predios, pra ler sempre
    g.font = "700 22px " + LETRA;
    var w = g.measureText(p.texto).width + 24;
    g.fillStyle = K.noite; g.fillRect(p.x - w / 2 - 3, p.y - 66, w + 6, 36); g.fillStyle = K.menta; g.fillRect(p.x - w / 2, p.y - 63, w, 30);
    escreve(g, p.texto, p.x, p.y - 47, 22, K.noite);
  }
  function setas(g) {
    var topo = 150, base = H - 112;
    alvos.forEach(function (p) {
      var sx = (p.x - cam.x) * Z + W / 2, sy = (p.y - cam.y) * Z + H / 2;
      if (sx > 26 && sx < W - 26 && sy > topo - 20 && sy < base + 20) return;
      var a = Math.atan2(p.y - carro.y, p.x - carro.x), ex = limita(sx, 34, W - 34), ey = limita(sy, topo, base);
      g.save(); g.translate(ex, ey); g.rotate(a);
      g.fillStyle = K.noite; g.beginPath(); g.moveTo(30, 0); g.lineTo(4, -20); g.lineTo(4, 20); g.fill();
      g.fillStyle = corAlvo(p); g.beginPath(); g.moveTo(26, 0); g.lineTo(10, -13); g.lineTo(10, 13); g.fill(); g.restore();
      bola(g, ex, ey, 18, K.noite);
      if (p.tipo === "gente") rosto(g, p.quem.rosto, ex, ey, 30);
      else if (p.tipo === "estrela") estrelaEm(g, ex, ey, 11, K.sol, 0);
      else bola(g, ex, ey, 10, corAlvo(p));
      var t = p.texto || Math.round(dist(p, carro) / 10) + " m", tam = p.texto ? 18 : 15;
      g.font = "700 " + tam + "px " + LETRA;
      var w = g.measureText(t).width + 12, tx = limita(ex, w / 2 + 4, W - w / 2 - 4), ty = ey + (ey > H / 2 ? -34 : 34);
      g.fillStyle = K.noite; g.fillRect(tx - w / 2, ty - 12, w, 24); escreve(g, t, tx, ty, tam, K.creme);
    });
  }
  function radar(g) {
    var r = Math.min(52, W * 0.135), x = r + 12, y = r + 12, e = r / 620;
    g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = "#2a2145"; g.fill(); g.clip(); g.translate(x, y); g.scale(e, e); g.translate(-carro.x, -carro.y);
    g.fillStyle = K.mar; g.fillRect(-900, -900, M.LARG + 2400, M.ALT + 1800); g.fillStyle = K.areia; g.fillRect(M.LARG, 0, M.PRAIA, M.ALT);
    g.fillStyle = "#857a9e"; g.fillRect(0, 0, M.LARG, M.ALT);
    M.quadras.forEach(function (q) { g.fillStyle = q.t === "p" ? "#4f8f56" : q.t === "c" ? "#a02530" : "#3a3058"; g.fillRect(q.x, q.y, M.Q, M.Q); });
    g.restore();
    function marca(p, c, t) { var dx = (p.x - carro.x) * e, dy = (p.y - carro.y) * e, n = Math.hypot(dx, dy), m = Math.min(1, (r - 5) / (n || 1)); bola(g, x + dx * m, y + dy * m, t, c); }
    alvos.forEach(function (p) { marca(p, corAlvo(p), 5); });
    viaturas.forEach(function (v) { marca(v, Math.floor(tempo * 6) % 2 ? "#ff2f4e" : "#3f8cff", 3.5); });
    g.save(); g.translate(x, y); g.rotate(carro.a); g.fillStyle = "#fff"; g.beginPath(); g.moveTo(7, 0); g.lineTo(-5, -5); g.lineTo(-5, 5); g.fill(); g.restore();
    g.strokeStyle = K.creme; g.lineWidth = 3; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke();
  }
  function luz(g, x, y, r, c) { var l = g.createRadialGradient(x, y, 0, x, y, r); l.addColorStop(0, c); l.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = l; g.fillRect(x - r, y - r, r * 2, r * 2); }
  function noite(g, v) {
    g.globalCompositeOperation = "multiply"; g.fillStyle = "#7d6cc0"; g.fillRect(v.x0 - 20, v.y0 - 20, v.x1 - v.x0 + 40, v.y1 - v.y0 + 40);
    g.globalCompositeOperation = "lighter";
    function naTela(x, y) { return x > v.x0 - 80 && x < v.x1 + 80 && y > v.y0 - 80 && y < v.y1 + 80; }
    M.postes.forEach(function (p) { if (naTela(p[0], p[1])) luz(g, p[0], p[1], 62, "rgba(255,170,90,.42)"); });
    [carro].concat(transito, viaturas).forEach(function (c) { if (naTela(c.x, c.y)) luz(g, c.x + Math.cos(c.a) * 62, c.y + Math.sin(c.a) * 62, 62, "rgba(255,240,180,.36)"); });
    viaturas.forEach(function (c) { if (naTela(c.x, c.y)) luz(g, c.x, c.y, 70, Math.floor(tempo * 7) % 2 ? "rgba(255,40,70,.5)" : "rgba(60,130,255,.5)"); });
    alvos.forEach(function (p) { if (naTela(p.x, p.y)) luz(g, p.x, p.y, 80, p.tipo === "estrela" ? "rgba(255,210,90,.45)" : "rgba(255,80,140,.45)"); });
    if (juntou >= 5) {
      g.save(); g.translate(M.farol.x, M.farol.y); g.rotate(tempo * 0.9); g.fillStyle = "rgba(255,240,170,.22)";
      [1, -1].forEach(function (s) { g.beginPath(); g.moveTo(0, 0); g.lineTo(620 * s, -90); g.lineTo(620 * s, 90); g.fill(); });
      g.restore();
    }
    g.globalCompositeOperation = "source-over";
  }
  function desenhaCidade(g, t) {
    var v = { x0: cam.x - W / 2 / Z, x1: cam.x + W / 2 / Z, y0: cam.y - H / 2 / Z, y1: cam.y + H / 2 / Z };
    g.save(); g.translate(W / 2 + (Math.random() - 0.5) * treme, H / 2 + (Math.random() - 0.5) * treme); g.scale(Z, Z); g.translate(-cam.x, -cam.y);
    M.chao(g, v, t);
    g.fillStyle = "rgba(27,18,51,.4)"; marcas.forEach(function (m) { g.globalAlpha = Math.min(1, m.v / 3); g.fillRect(m.x - 2, m.y - 2, 4, 4); }); g.globalAlpha = 1;
    alvos.forEach(function (p) { desenhaAlvo(g, p); });
    transito.forEach(function (c) { desenhaCarro(g, c, "civil"); }); viaturas.forEach(function (c) { desenhaCarro(g, c, "policia"); });
    desenhaCarro(g, carro, "eu");
    fumaca.forEach(function (f) { g.globalAlpha = Math.min(1, f.v * 2); bola(g, f.x, f.y, f.r, f.c); }); g.globalAlpha = 1;
    M.altos(g, cam, v, t, missao === 2);
    if (missao === 1) { g.globalCompositeOperation = "multiply"; g.fillStyle = "#ffcfb0"; g.fillRect(v.x0 - 20, v.y0 - 20, v.x1 - v.x0 + 40, v.y1 - v.y0 + 40); g.globalCompositeOperation = "source-over"; }
    if (missao === 2) noite(g, v);
    alvos.forEach(function (p) { if (p.texto) placa(g, p); });
    textos.forEach(function (f) { g.globalAlpha = Math.min(1, f.v * 2); escreve(g, f.t, f.x + 2, f.y - 32, 28, K.noite); escreve(g, f.t, f.x, f.y - 34, 28, f.c); }); g.globalAlpha = 1;
    g.restore();
  }

  /* ---------- capa: por do sol com faixas, orla, palmeiras e o carro ---------- */
  var PREDIOS = [[0, 70, 92, "#7a2a72"], [64, 54, 130, "#5f2168"], [112, 86, 74, "#8a3278"], [196, 60, 112, "#5f2168"], [250, 100, 64, "#7a2a72"], [350, 58, 146, "#5f2168"], [402, 90, 84, "#8a3278"], [488, 72, 104, "#7a2a72"]];
  function carroDeLado(g, t, y) {
    var s = Math.min(1.25, W / 330, H / 520);
    g.save(); g.translate(W * 0.5, y + Math.sin(t * 16) * 0.8); g.scale(s, s);
    bola(g, 0, 0, 0.1, K.noite); g.fillStyle = K.noite; g.beginPath(); g.ellipse(0, 24, 118, 7, 0, 0, 7); g.fill();
    rosto(g, "caio", -46, -45, 44); rosto(g, "guigay", -6, -48, 48);
    g.fillStyle = K.rosa; g.beginPath(); g.moveTo(-112, -8); g.lineTo(-108, -28); g.lineTo(28, -28); g.lineTo(104, -18); g.quadraticCurveTo(114, -14, 112, 8); g.lineTo(-112, 8); g.fill();
    g.fillStyle = "#c9326d"; g.fillRect(-112, 2, 224, 6); g.fillStyle = K.creme; g.fillRect(-110, -10, 220, 4);
    g.strokeStyle = K.creme; g.lineWidth = 4; g.beginPath(); g.moveTo(28, -28); g.lineTo(15, -56); g.stroke();
    g.fillStyle = "#ffe27a"; g.fillRect(104, -14, 8, 9); g.fillStyle = "#ff3434"; g.fillRect(-113, -16, 6, 10);
    [-66, 66].forEach(function (x) {
      bola(g, x, 8, 18, K.noite); bola(g, x, 8, 10, K.creme); g.strokeStyle = K.noite; g.lineWidth = 2;
      for (var k = 0; k < 3; k++) { var a = t * 12 + k * 1.047; g.beginPath(); g.moveTo(x - Math.cos(a) * 9, 8 - Math.sin(a) * 9); g.lineTo(x + Math.cos(a) * 9, 8 + Math.sin(a) * 9); g.stroke(); }
    });
    g.restore();
  }
  function capa(g, t) {
    var hz = H * 0.6, i, c = g.createLinearGradient(0, 0, 0, hz), R = Math.min(W * 0.36, H * 0.2), sy = hz - R * 0.5, rua = hz + (H - hz) * 0.2;
    c.addColorStop(0, "#2b1a5c"); c.addColorStop(0.35, "#c23a86"); c.addColorStop(0.7, "#ff7a6b"); c.addColorStop(1, "#ffcf7a"); g.fillStyle = c; g.fillRect(0, 0, W, hz);
    g.save(); g.beginPath(); g.arc(W / 2, sy, R, 0, 7); g.clip(); g.fillStyle = "#ffe27a"; g.fillRect(0, sy - R, W, R * 2); g.fillStyle = "#ff7a6b";
    for (i = 0; i < 7; i++) g.fillRect(0, sy - R * 0.15 + i * R * 0.2 + t * 6 % (R * 0.2), W, 2 + i * 1.5);
    g.restore();
    g.fillStyle = K.mar; g.fillRect(0, hz, W, H); g.fillStyle = "rgba(255,226,122,.6)";
    for (i = 0; i < 9; i++) { var lw = R * (1.5 - i * 0.07) * (0.7 + 0.3 * Math.sin(t * 2 + i * 1.7)); g.fillRect(W / 2 - lw / 2, hz + 6 + i * 8, lw, 3); }
    for (var rep = 0; rep < 2 + W / 560; rep++) PREDIOS.forEach(function (b) {
      var x = rep * 560 + b[0] - t * 8 % 560;
      if (x > W || x + b[1] < 0) return;
      g.fillStyle = b[3]; g.fillRect(x, hz - b[2], b[1], b[2]); g.fillRect(x + b[1] / 2 - 6, hz - b[2] - 14, 12, 14); g.fillStyle = "#ffcf7a";
      for (var a = 0; a < b[2] / 18 - 1; a++) for (var k = 0; k < b[1] / 16 - 1; k++) if ((a * 5 + k * 3 + b[0]) % 4) g.fillRect(x + 8 + k * 16, hz - b[2] + 10 + a * 18, 7, 8);
    });
    g.fillStyle = K.calcada; g.fillRect(0, rua - 12, W, 12); g.fillStyle = "#3a2f55"; g.fillRect(0, rua, W, H); g.fillStyle = K.faixa;
    for (i = -1; i < W / 70 + 1; i++) g.fillRect(i * 70 - t * 210 % 70, rua + 66, 38, 5);
    g.lineCap = "round";
    for (i = 0; i < 4; i++) {
      var x = ((i * 190 - t * 120) % 760 + 760) % 760 - 100, hh = Math.min(190, H * 0.27), f, an;
      g.strokeStyle = K.noite; g.lineWidth = 9; g.beginPath(); g.moveTo(x, rua); g.quadraticCurveTo(x + 18, rua - hh / 2, x + 10, rua - hh); g.stroke();
      for (f = 0; f < 7; f++) { an = PI + f * PI / 6 + Math.sin(t * 1.4 + i) * 0.05; g.lineWidth = 8; g.beginPath(); g.moveTo(x + 10, rua - hh); g.quadraticCurveTo(x + 10 + Math.cos(an) * 34, rua - hh + Math.sin(an) * 34 - 10, x + 10 + Math.cos(an) * 62, rua - hh + Math.sin(an) * 34 + 26); g.stroke(); }
    }
    g.lineCap = "butt";
    carroDeLado(g, t, rua + 30);
  }
  function desenha(g, w, h, t, estado) {
    if (estado === "inicio" || estado === "venceu" || !carro) return capa(g, t);
    desenhaCidade(g, t);
    if (estado !== "jogando") return;
    setas(g); radar(g);
    g.lineWidth = 3;
    if (dedo) {
      var dx = dedo.x - dedo.bx, dy = dedo.y - dedo.by, n = Math.hypot(dx, dy) || 1, m = Math.min(46, n);
      g.strokeStyle = "rgba(255,243,223,.55)"; g.beginPath(); g.arc(dedo.bx, dedo.by, 46, 0, 7); g.stroke(); bola(g, dedo.bx + dx / n * m, dedo.by + dy / n * m, 20, "rgba(255,79,139,.85)");
    } else if (missao === 0 && etapa === 0 && tempo < 8) {
      g.strokeStyle = "rgba(255,243,223,.7)"; g.beginPath(); g.arc(W / 2, H * 0.74, 46, 0, 7); g.stroke(); bola(g, W / 2 + Math.cos(t * 1.6) * 34, H * 0.74 + Math.sin(t * 1.6) * 34, 18, K.rosa);
    }
  }

  $("logo").innerHTML = window.LETREIRO("GUIGERMES");
  $("v-estrelas").innerHTML = new Array(6).join('<svg viewBox="0 0 20 20"><path d="' + ESTRELA + '" fill="#ffd35c" stroke="#1b1233"/></svg>');
  $("venceu-texto").textContent = F.vitoria;
  J.imagens(["cab-guigay"].concat(F.bonde.map(function (b) { return "cab-" + b.rosto; }))).then(function (o) {
    img = o;
    J.liga({
      mede: function (w, h) { W = w; H = h; Z = limita(Math.min(w / 390, h / 600), 0.72, 1.35); },
      comeca: function (a) { ajuda = a; missao = 0; grana = 0; tempo = 0; partida = { tempo: 0, erros: 0 }; cartao(); },
      repete: function (a) { ajuda = a; J.mostra("jogando"); comecaMissao(); },
      passo: passo, desenha: desenha,
      toque: function (tipo, x, y, id) {
        if (tipo === "desce" && !dedo) { dedo = { id: id, bx: x, by: y, x: x, y: y, quer: null }; return; }
        if (!dedo || dedo.id !== id) return;
        if (tipo === "sobe") { dedo = null; return; }
        dedo.x = x; dedo.y = y;
        var dx = x - dedo.bx, dy = y - dedo.by, n = Math.hypot(dx, dy);
        if (n > 70) { dedo.bx += dx / n * (n - 70); dedo.by += dy / n * (n - 70); }
      }
    });
  });

  // so para testar no computador
  window.TESTE = {
    ver: function () { return { missao: missao, etapa: etapa, vida: vida, grana: grana, estrelas: estrelas, juntou: juntou, alvos: alvos, carro: carro, tempo: partida.tempo, erros: partida.erros, viaturas: viaturas }; },
    dirige: function (x, y) { dedo = { id: 1, bx: 0, by: 0, x: x, y: y, quer: null }; },
    solta: function () { dedo = null; },
    missao: function (n) { missao = n; J.mostra("jogando"); comecaMissao(); }
  };
})();
