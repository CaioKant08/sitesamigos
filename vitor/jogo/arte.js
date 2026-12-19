/* Desenhos do jogo: neuronios em fluorescencia, cerebro, germes, itens e a nevoa. */
(function () {
  var TAU = Math.PI * 2;
  function sorteio(s) { return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  function folha(w, h) { var c = document.createElement("canvas"); c.width = w; c.height = h; return c; }

  // um neuronio pronto, desenhado uma vez e reaproveitado como carimbo
  var cofre = {};
  function neuronio(cor, cor2, k) {
    var chave = cor + k;
    if (cofre[chave]) return cofre[chave];
    var c = folha(360, 360), g = c.getContext("2d"), r = sorteio(77 + k * 991), braco = 6 + k % 3;
    g.translate(180, 180); g.lineCap = "round";
    function galho(x, y, a, comp, gr, n) {
      var x2 = x + Math.cos(a) * comp, y2 = y + Math.sin(a) * comp, d = (r() - 0.5) * 22;
      g.lineWidth = gr; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo((x + x2) / 2 + Math.cos(a + 1.57) * d, (y + y2) / 2 + Math.sin(a + 1.57) * d, x2, y2); g.stroke();
      if (n > 0) { galho(x2, y2, a + 0.25 + r() * 0.5, comp * 0.7, gr * 0.58, n - 1); galho(x2, y2, a - 0.25 - r() * 0.5, comp * 0.66, gr * 0.5, n - 1); }
      else { g.beginPath(); g.arc(x2, y2, 2.6, 0, TAU); g.fill(); }
    }
    g.shadowColor = cor; g.shadowBlur = 16; g.strokeStyle = cor2; g.fillStyle = cor;
    for (var i = 0; i < braco; i++) galho(0, 0, i / braco * TAU + r() * 0.4, 48 + r() * 14, 10, 2);
    g.shadowBlur = 30;
    g.fillStyle = cor; g.beginPath();
    for (var j = 0; j <= 40; j++) { var a = j / 40 * TAU, R = 47 + Math.sin(a * braco + k) * 5; g.lineTo(Math.cos(a) * R, Math.sin(a) * R); }
    g.fill(); g.shadowBlur = 0;
    var d = g.createRadialGradient(-14, -16, 4, 0, 0, 50);
    d.addColorStop(0, "rgba(255,255,255,.85)"); d.addColorStop(0.35, "rgba(255,255,255,.12)"); d.addColorStop(1, "rgba(0,0,20,.42)");
    g.fillStyle = d; g.beginPath(); g.arc(0, 0, 47, 0, TAU); g.fill();
    g.fillStyle = "rgba(5,10,40,.55)"; g.beginPath(); g.arc(4, 4, 17, 0, TAU); g.fill();
    g.fillStyle = cor; g.beginPath(); g.arc(8, 1, 6, 0, TAU); g.fill();
    return (cofre[chave] = c);
  }
  // tecido do fundo: uma folha que se repete, com galhos bem apagados
  function tecido(cor) {
    if (cofre["t" + cor]) return cofre["t" + cor];
    var c = folha(512, 512), g = c.getContext("2d"), r = sorteio(4242);
    g.strokeStyle = cor; g.fillStyle = cor; g.lineCap = "round";
    for (var i = 0; i < 16; i++) {
      var x = r() * 512, y = r() * 512;
      [-512, 0, 512].forEach(function (dx) { [-512, 0, 512].forEach(function (dy) {
        var q = sorteio(900 + i * 37); g.globalAlpha = 0.07 + (i % 4) * 0.035;
        for (var b = 0; b < 5; b++) { var a = b / 5 * TAU + q() * 2, l = 50 + q() * 80; g.lineWidth = 1.5 + q() * 3; g.beginPath(); g.moveTo(x + dx, y + dy); g.quadraticCurveTo(x + dx + Math.cos(a + 0.5) * l * 0.5, y + dy + Math.sin(a + 0.5) * l * 0.5, x + dx + Math.cos(a) * l, y + dy + Math.sin(a) * l); g.stroke(); }
        g.beginPath(); g.arc(x + dx, y + dy, 5 + (i % 3) * 4, 0, TAU); g.fill();
      }); });
    }
    return (cofre["t" + cor] = c);
  }

  /* cerebro de perfil, numa caixa de 200 x 172 */
  var P = {
    cortex: "M30 96C10 84 10 56 30 44C34 22 62 10 84 16C102 2 136 4 148 20C172 22 190 44 184 66C194 84 184 106 164 110C150 122 122 122 108 114C90 126 62 124 52 112C40 112 32 106 30 96Z",
    cerebelo: "M118 124C132 113 164 112 173 122C177 140 160 153 144 151C126 150 113 139 118 124Z",
    tronco: "M94 116C102 122 110 121 117 125C116 138 118 153 126 168L108 171C99 155 94 136 94 116Z",
    hipocampo: "M78 84C92 68 122 70 131 85C136 98 122 107 111 99C116 92 109 86 102 90C96 98 84 97 78 84Z",
    sulcos: "M44 50C58 46 62 58 54 66M72 24C68 38 82 42 92 36M104 12C100 26 112 34 122 28M140 24C134 38 146 48 158 42M172 56C160 56 154 66 162 74M34 78C46 74 54 82 48 92M62 108C62 98 72 94 82 98M148 108C142 100 150 92 160 94M66 58C76 54 88 58 88 66M108 46C118 44 128 50 124 60M142 62C136 70 142 80 150 78",
    folhas: "M122 130C138 124 156 124 172 128M120 137C138 132 158 133 172 137M126 145C142 141 156 142 164 144"
  };
  var C2 = {}; Object.keys(P).forEach(function (k) { C2[k] = new Path2D(P[k]); });
  var ORDEM = ["tronco", "cerebelo", "hipocampo", "cortex"];
  // acesas: quantas regioes ja acenderam; pulsa: a regiao atual (ou -1)
  function cerebro(g, x, y, larg, cores, acesas, pulsa, t) {
    g.save(); g.translate(x, y); g.scale(larg / 200, larg / 200); g.lineJoin = "round";
    [3, 1, 0, 2].forEach(function (i) {
      var k = ORDEM[i], on = i < acesas, agora = i === pulsa;
      g.globalAlpha = on ? 1 : agora ? 0.55 + Math.sin(t * 5) * 0.35 : i === 2 ? 0.5 : 0.28;
      g.fillStyle = on || agora ? cores[i] : "#8fa6c4"; g.fill(C2[k]);
      g.globalAlpha = 1; g.lineWidth = 3.5; g.strokeStyle = "#050b22"; g.stroke(C2[k]);
      if (i === 3) { g.lineWidth = 3; g.globalAlpha = 0.55; g.lineCap = "round"; g.stroke(C2.sulcos); g.globalAlpha = 1; }
      if (i === 1) { g.lineWidth = 2.4; g.globalAlpha = 0.55; g.stroke(C2.folhas); g.globalAlpha = 1; }
    });
    g.restore();
  }

  function germe(g, x, y, r, t, k) {
    g.save(); g.translate(x, y); g.rotate(Math.sin(t * 2 + k) * 0.4);
    g.strokeStyle = "#8cd02a"; g.fillStyle = "#8cd02a"; g.lineWidth = 3; g.lineCap = "round";
    for (var i = 0; i < 9; i++) { var a = i / 9 * TAU, l = r + 6 + Math.sin(t * 9 + i * 2) * 2; g.beginPath(); g.moveTo(Math.cos(a) * r * 0.7, Math.sin(a) * r * 0.7); g.lineTo(Math.cos(a) * l, Math.sin(a) * l); g.stroke(); g.beginPath(); g.arc(Math.cos(a) * l, Math.sin(a) * l, 3, 0, TAU); g.fill(); }
    g.fillStyle = "#b7f04a"; g.strokeStyle = "#1d3a06"; g.lineWidth = 2.5; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.stroke();
    g.fillStyle = "#fff"; g.beginPath(); g.arc(-r * 0.36, -r * 0.1, r * 0.3, 0, TAU); g.arc(r * 0.36, -r * 0.1, r * 0.3, 0, TAU); g.fill();
    g.fillStyle = "#1d3a06"; g.beginPath(); g.arc(-r * 0.3, -r * 0.05, r * 0.14, 0, TAU); g.arc(r * 0.3, -r * 0.05, r * 0.14, 0, TAU); g.fill();
    g.beginPath(); g.moveTo(-r * 0.62, -r * 0.52); g.lineTo(-r * 0.14, -r * 0.34); g.moveTo(r * 0.62, -r * 0.52); g.lineTo(r * 0.14, -r * 0.34); g.stroke();
    g.beginPath(); g.arc(0, r * 0.62, r * 0.26, Math.PI, TAU); g.stroke();
    g.restore();
  }
  function item(g, tipo, x, y, t) {
    g.save(); g.translate(x, y + Math.sin(t * 3) * 3); g.lineJoin = "round"; g.lineWidth = 2.5; g.strokeStyle = "#0a1030";
    g.globalAlpha = 0.35 + Math.sin(t * 4) * 0.12; g.fillStyle = tipo === "tribal" ? "#ff7a1a" : "#fff"; g.beginPath(); g.arc(0, 0, 23, 0, TAU); g.fill(); g.globalAlpha = 1;
    if (tipo === "livro") {
      g.fillStyle = "#d8352a"; g.beginPath(); g.moveTo(-16, -9); g.lineTo(0, -5); g.lineTo(16, -9); g.lineTo(16, 10); g.lineTo(0, 14); g.lineTo(-16, 10); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = "#fff8e2"; g.beginPath(); g.moveTo(-13, -12); g.quadraticCurveTo(-5, -13, 0, -8); g.quadraticCurveTo(5, -13, 13, -12); g.lineTo(13, 6); g.quadraticCurveTo(5, 5, 0, 10); g.quadraticCurveTo(-5, 5, -13, 6); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(0, -8); g.lineTo(0, 10); g.stroke();
    } else if (tipo === "paninho") {
      g.fillStyle = "#d9e6ee"; g.beginPath(); g.moveTo(-15, -11); g.quadraticCurveTo(-4, -16, 4, -11); g.quadraticCurveTo(12, -14, 16, -8); g.quadraticCurveTo(12, 2, 16, 9); g.quadraticCurveTo(6, 8, 2, 14); g.quadraticCurveTo(-4, 8, -13, 12); g.quadraticCurveTo(-11, 0, -15, -11); g.fill(); g.stroke();
      g.fillStyle = "#9fce3a"; [[-5, -2, 4.5], [5, 3, 3.6], [3, -6, 2.6]].forEach(function (m) { g.beginPath(); g.arc(m[0], m[1], m[2], 0, TAU); g.fill(); });
    } else if (tipo === "violao") {
      g.rotate(-0.6); g.fillStyle = "#c9762c"; g.beginPath(); g.arc(0, 8, 10, 0, TAU); g.arc(0, -3, 7, 0, TAU); g.fill(); g.beginPath(); g.ellipse(0, 4, 10.5, 14, 0, 0, TAU); g.stroke(); g.fillStyle = "#0a1030"; g.beginPath(); g.arc(0, 4, 3.6, 0, TAU); g.fill(); g.fillRect(-2, -22, 4, 20); g.fillRect(-4, -26, 8, 6);
    } else {
      g.fillStyle = "#ff5a1a"; g.beginPath(); g.moveTo(0, -19); g.quadraticCurveTo(15, -6, 12, 6); g.quadraticCurveTo(8, 16, 0, 16); g.quadraticCurveTo(-8, 16, -12, 6); g.quadraticCurveTo(-13, -1, -6, -6); g.quadraticCurveTo(-4, -2, -2, -2); g.quadraticCurveTo(-5, -11, 0, -19); g.fill(); g.stroke();
      g.fillStyle = "#ffd24d"; g.beginPath(); g.moveTo(1, -4); g.quadraticCurveTo(9, 6, 1, 13); g.quadraticCurveTo(-8, 8, 1, -4); g.fill();
    }
    g.restore();
  }
  // o "branco": nevoa clara que sobe de baixo
  function nevoa(g, y, w, h, t) {
    [[0.35, -26, 1.1, 34], [0.6, -10, 1.7, 26], [1, 10, 2.3, 20]].forEach(function (c, i) {
      g.globalAlpha = c[0]; g.fillStyle = i === 2 ? "#f4f7fb" : "#dfe8f4"; g.beginPath(); g.moveTo(-10, h + 10);
      for (var x = -10; x <= w + 20; x += 15) g.lineTo(x, y + c[1] + Math.sin(x * 0.021 * c[2] + t * (1.1 + i * 0.5)) * c[3] * 0.5 + Math.sin(x * 0.047 + t * 1.7 + i) * 7);
      g.lineTo(w + 20, h + 10); g.fill();
    });
    g.globalAlpha = 1;
  }
  window.ARTE = { neuronio: neuronio, tecido: tecido, cerebro: cerebro, germe: germe, item: item, nevoa: nevoa, sorteio: sorteio, caminhos: P };
})();
