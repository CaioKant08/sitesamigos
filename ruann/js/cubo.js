/* CUBO MAGICO 3D, desenhado num canvas.
   Arrastar numa peca gira a camada; arrastar fora do cubo gira o cubo inteiro.
   O cronometro comeca no primeiro giro depois de embaralhar e para quando resolve. */
(function () {
  var U = window.UTIL, S = window.SOM, $ = U.$;
  var cv = $("cubo-tela"), T = U.tela(cv), g = T.g;
  var CORES = { "0,1,0": "#f7f6ee", "0,-1,0": "#f7c325", "1,0,0": "#c4161c", "-1,0,0": "#f07c1d", "0,0,1": "#35b04f", "0,0,-1": "#1f55b5" };
  var D = 8.5; // distancia da camera, em pecas
  var pecas = [], vista, giro = null, fila = [], faces = [], pedido = 0;
  var fase = "livre"; // livre | embaralhando | pronto | valendo
  var inicio = 0, giros = 0, historico = [], relogio = 0;

  function monta() {
    pecas = [];
    for (var x = -1; x < 2; x++) for (var y = -1; y < 2; y++) for (var z = -1; z < 2; z++) {
      if (!x && !y && !z) continue;
      var p = [x, y, z];
      pecas.push({ p: p, f: Object.keys(CORES).map(function (k) {
        var n = k.split(",").map(Number), fora = n[0] * p[0] + n[1] * p[1] + n[2] * p[2] === 1;
        return { n: n, c: fora ? CORES[k] : null };
      }) });
    }
  }
  function roda(v, eixo, a) {
    var c = Math.cos(a), s = Math.sin(a), i = (eixo + 1) % 3, j = (eixo + 2) % 3, r = v.slice();
    r[i] = v[i] * c - v[j] * s;
    r[j] = v[i] * s + v[j] * c;
    return r;
  }
  function inteiro(v) { return v.map(function (n) { return Math.round(n) || 0; }); }
  function naVista(v) { return vista.map(function (l) { return l[0] * v[0] + l[1] * v[1] + l[2] * v[2]; }); }
  // gira a vista em torno dos eixos da tela
  function orbita(dx, dy) {
    var cols = [0, 1, 2].map(function (k) { return roda(roda([vista[0][k], vista[1][k], vista[2][k]], 1, dx), 0, dy); });
    vista = [0, 1, 2].map(function (l) { return [cols[0][l], cols[1][l], cols[2][l]]; });
  }
  function projeta(v) {
    var q = naVista(v), k = D / (D - q[2]) * T.w * 0.175;
    return [T.w / 2 + q[0] * k, T.h / 2 - q[1] * k];
  }

  // mesma cor, mais escura conforme a face foge do sol
  function sombreia(cor, k) {
    return "rgb(" + [1, 3, 5].map(function (i) { return Math.min(255, Math.round(parseInt(cor.substr(i, 2), 16) * k)); }).join() + ")";
  }
  function desenha() {
    g.clearRect(0, 0, T.w, T.h);
    faces = [];
    // sombra na grama
    g.fillStyle = "rgba(8,30,10,.34)";
    g.beginPath(); g.ellipse(T.w / 2, T.h * 0.9, T.w * 0.3, T.h * 0.06, 0, 0, 7); g.fill();
    var cam = [0, 1, 2].map(function (k) { return vista[2][k] * D; });
    var eixo = giro ? giro.eixo : 0, camadas = [-1, 0, 1].sort(function (a, b) { return Math.abs(b - cam[eixo]) - Math.abs(a - cam[eixo]); });
    camadas.forEach(function (k) {
      var ang = giro && giro.camada === k ? giro.ang : 0;
      var gr = function (v) { return ang ? roda(v, eixo, ang) : v; };
      pecas.filter(function (p) { return p.p[eixo] === k; }).map(function (p) {
        var c = gr(p.p);
        return { p: p, d: Math.hypot(c[0] - cam[0], c[1] - cam[1], c[2] - cam[2]) };
      }).sort(function (a, b) { return b.d - a.d; }).forEach(function (o) {
        o.p.f.forEach(function (f) {
          var n = gr(f.n), centro = gr(o.p.p.map(function (v, i) { return v + f.n[i] / 2; }));
          if (n[0] * (cam[0] - centro[0]) + n[1] * (cam[1] - centro[1]) + n[2] * (cam[2] - centro[2]) <= 0) return;
          var a = f.n[0] ? 1 : 0, b = f.n[2] ? 1 : 2;
          function quadro(t) {
            return [[-t, -t], [t, -t], [t, t], [-t, t]].map(function (q) {
              var v = o.p.p.map(function (x, i) { return x + f.n[i] / 2; });
              v[a] += q[0]; v[b] += q[1];
              return projeta(gr(v));
            });
          }
          function pinta(pts, cor, borda) {
            g.beginPath();
            pts.forEach(function (q, i) { if (i) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); });
            g.closePath();
            g.fillStyle = g.strokeStyle = cor; g.lineWidth = borda; g.lineJoin = "round";
            g.fill(); g.stroke();
          }
          var fora = quadro(0.5);
          pinta(fora, "#16120f", 1);
          if (!f.c) return;
          var dentro = quadro(0.37);
          var luz = naVista(n);
          pinta(dentro, sombreia(f.c, 0.8 + 0.22 * Math.max(0, 0.25 * luz[0] + 0.75 * luz[1] + 0.6 * luz[2])), T.w * 0.018);
          faces.push({ pts: fora, p: o.p.p, n: f.n });
        });
      });
    });
  }
  function pede() { if (!pedido) pedido = requestAnimationFrame(passo); }
  function passo(t) {
    pedido = 0;
    T.ajusta();
    if (giro && giro.alvo != null) {
      var f = Math.min(1, (t - giro.t0) / giro.dur);
      if (f < 0) f = 0;
      giro.ang = giro.de + (giro.alvo - giro.de) * (1 - Math.pow(1 - f, 3));
      if (f >= 1) conclui();
      pede();
    }
    if (!giro && fila.length) { var m = fila.shift(); comeca(m[0], m[1], 0, m[2] * Math.PI / 2, m[3], m[4]); pede(); }
    if (T.w) desenha();
  }
  function comeca(eixo, camada, de, alvo, dur, tipo) {
    giro = { eixo: eixo, camada: camada, ang: de, de: de, alvo: alvo, t0: performance.now(), dur: U.reduzido ? 1 : dur, tipo: tipo };
  }
  function conclui() {
    var q = Math.round(giro.alvo / (Math.PI / 2)), m = giro;
    giro = null;
    if (q) {
      pecas.forEach(function (p) {
        if (p.p[m.eixo] !== m.camada) return;
        p.p = inteiro(roda(p.p, m.eixo, q * Math.PI / 2));
        p.f.forEach(function (f) { f.n = inteiro(roda(f.n, m.eixo, q * Math.PI / 2)); });
      });
      S.pancada(0.22, 2600, 0.05);
    }
    if (m.tipo === "embaralha") { if (!fila.length) pronto(); return; }
    if (!q) return;
    if (m.tipo === "dedo") historico.push([m.eixo, m.camada, -q]);
    if (fase === "pronto") { fase = "valendo"; inicio = performance.now(); giros = 0; relogio = setInterval(mostra, 100); }
    if (fase === "valendo") { giros++; if (resolvido()) venceu(); }
    $("cubo-desfaz").disabled = !historico.length;
  }
  function resolvido() {
    var cor = {};
    return pecas.every(function (p) { return p.f.every(function (f) {
      if (!f.c) return true;
      var k = f.n.join();
      return (cor[k] = cor[k] || f.c) === f.c;
    }); });
  }
  function tempo(ms) { var d = Math.floor(ms / 100); return Math.floor(d / 600) + ":" + U.dois(Math.floor(d / 10) % 60) + "," + d % 10; }
  function mostra() { $("cubo-tempo").textContent = tempo(performance.now() - inicio); }

  var leve = false;
  function embaralha(n) {
    if (fase === "embaralhando" || giro) return;
    clearInterval(relogio);
    monta(); // sempre embaralha a partir do cubo pronto
    fase = "embaralhando"; historico = []; leve = n < 10;
    $("cubo-desfaz").disabled = true;
    $("cubo-tempo").textContent = "0:00,0";
    $("cubo-msg").textContent = "Embaralhando...";
    var antes = -1;
    for (var i = 0; i < n; i++) {
      var e; do { e = Math.floor(Math.random() * 3); } while (e === antes);
      antes = e;
      fila.push([e, Math.random() < 0.5 ? -1 : 1, Math.random() < 0.5 ? -1 : 1, leve ? 260 : 85, "embaralha"]);
    }
    pede();
  }
  function pronto() {
    fase = "pronto";
    $("cubo-msg").textContent = "Pode olhar à vontade. O tempo só corre no primeiro giro.";
  }
  function mostraRecorde() {
    var r = U.le("cubo");
    $("cubo-recorde").textContent = r ? "Seu recorde: " + tempo(r) : "Seu recorde: ainda nenhum";
  }
  function venceu() {
    var ms = performance.now() - inicio, r = U.le("cubo");
    clearInterval(relogio);
    fase = "livre"; historico = [];
    $("cubo-tempo").textContent = tempo(ms);
    var fala = "Resolvido com " + giros + (giros === 1 ? " giro." : " giros.");
    if (leve) fala += " Agora embaralha de verdade.";
    else if (!r || ms < r) { U.guarda("cubo", ms); fala += " Recorde novo!"; }
    else fala += " O recorde ainda é " + tempo(r) + ".";
    $("cubo-msg").textContent = fala;
    mostraRecorde();
    U.repete($("cubo-tempo"), "venceu");
    [523, 659, 784, 1047].forEach(function (f, i) { S.nota(f, 0.3, 0.07, "triangle", i * 0.11); });
    U.vibra([40, 40, 120]);
  }

  /* ---- dedo ---- */
  var toque = null;
  function dentro(p, x, y) {
    for (var i = 0, j = 3, d = false; i < 4; j = i++)
      if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) d = !d;
    return d;
  }
  function pos(e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * T.w / r.width, (e.clientY - r.top) * T.h / r.height]; }
  cv.addEventListener("pointerdown", function (e) {
    if (toque || !T.w) return;
    var q = pos(e), alvo = null;
    faces.forEach(function (f) { if (dentro(f.pts, q[0], q[1])) alvo = f; });
    if (alvo && (giro || fase === "embaralhando")) return;
    toque = { id: e.pointerId, x: q[0], y: q[1], ux: q[0], uy: q[1], alvo: alvo, m: null };
    cv.setPointerCapture(e.pointerId);
  });
  cv.addEventListener("pointermove", function (e) {
    if (!toque || e.pointerId !== toque.id) return;
    var q = pos(e), dx = q[0] - toque.x, dy = q[1] - toque.y;
    if (!toque.alvo) {
      orbita((q[0] - toque.ux) * 0.011, (q[1] - toque.uy) * 0.011);
      toque.ux = q[0]; toque.uy = q[1];
      return pede();
    }
    if (!toque.m) {
      if (Math.hypot(dx, dy) < 9) return;
      // qual eixo leva a peca na direcao do dedo?
      var n = toque.alvo.n, melhor = 0;
      [0, 1, 2].forEach(function (a) {
        if (n[a]) return;
        var v = naVista(inteiro(roda(n, a, Math.PI / 2))), t = Math.hypot(v[0], v[1]) || 1;
        var ponto = (dx * v[0] - dy * v[1]) / t;
        if (Math.abs(ponto) > melhor) { melhor = Math.abs(ponto); toque.m = { eixo: a, vx: v[0] / t, vy: -v[1] / t, raio: Math.max(0.45, t) * T.w * 0.29 }; }
      });
      if (!toque.m) return;
      giro = { eixo: toque.m.eixo, camada: toque.alvo.p[toque.m.eixo], ang: 0, alvo: null };
    }
    giro.ang = Math.max(-3.2, Math.min(3.2, (dx * toque.m.vx + dy * toque.m.vy) / toque.m.raio));
    pede();
  });
  function solta(e) {
    if (!toque || e.pointerId !== toque.id) return;
    if (toque.m && giro) {
      var q = Math.PI / 2, a = giro.ang, n = Math.round(a / q);
      if (!n && Math.abs(a) > 0.3) n = a > 0 ? 1 : -1;
      comeca(giro.eixo, giro.camada, a, n * q, 130, "dedo");
      pede();
    }
    toque = null;
  }
  cv.addEventListener("pointerup", solta);
  cv.addEventListener("pointercancel", solta);

  $("cubo-embaralha").addEventListener("click", function () { embaralha(22); });
  $("cubo-leve").addEventListener("click", function () { embaralha(3); });
  $("cubo-desfaz").addEventListener("click", function () {
    if (giro || fila.length || !historico.length) return;
    var m = historico.pop();
    fila.push([m[0], m[1], m[2], 160, "desfaz"]);
    pede();
  });

  monta();
  vista = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  orbita(Math.PI - 0.62, 0.5); // comeca com azul e laranja de frente: o verde some na grama
  mostraRecorde();
  if (window.ResizeObserver) new ResizeObserver(pede).observe(cv);
  pede();
  window.CUBO = { resolvido: resolvido, estado: function () { return { fase: fase, giros: giros, girando: !!giro || !!fila.length, faces: faces, historico: historico.length }; } };
})();
