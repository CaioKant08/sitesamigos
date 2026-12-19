/* BICHOS: fabrica de brainrot original. Cada criatura e uma cabeca + um corpo + um pe,
   tudo desenhado aqui. O jogo usa pros rivais e o site usa no laboratorio.
   BICHOS.desenha(g, {c, b, p}, x, y, escala, t, pulo): x,y = chao entre os pes. */
window.BICHOS = (function () {
  var TAU = Math.PI * 2, PRETO = "#0b0a0c", P = {};
  function traco(g, d, cor, larg) { var p = P[d] || (P[d] = new Path2D(d)); if (cor) { g.fillStyle = cor; g.fill(p); } if (larg !== 0) { g.lineWidth = larg || 5; g.strokeStyle = PRETO; g.stroke(p); } }
  function bola(g, x, y, rx, ry, cor, larg) { g.beginPath(); g.ellipse(x, y, rx, ry == null ? rx : ry, 0, 0, TAU); if (cor) { g.fillStyle = cor; g.fill(); } if (larg !== 0) { g.lineWidth = larg || 5; g.strokeStyle = PRETO; g.stroke(); } }
  function olhos(g, x, y, r, t, sono) {
    var pisca = Math.sin(t * 1.3) > 0.97;
    [-1, 1].forEach(function (s) {
      bola(g, x * s, y, r, pisca ? 2 : r, "#fff", 4); if (pisca) return;
      bola(g, x * s + Math.sin(t * 2) * r * 0.25, y + r * 0.1, r * 0.46, null, PRETO, 0); bola(g, x * s + r * 0.2, y - r * 0.2, r * 0.15, null, "#fff", 0);
      if (sono) { g.save(); g.beginPath(); g.ellipse(x * s, y, r + 1, r + 1, 0, 0, TAU); g.clip(); g.fillStyle = sono; g.fillRect(x * s - r - 2, y - r - 2, r * 2 + 4, r * 1.05); g.restore(); g.lineWidth = 4; g.beginPath(); g.moveTo(x * s - r, y); g.lineTo(x * s + r, y); g.stroke(); }
    });
  }
  function oculos(g, y) { traco(g, "M-46 " + (y - 12) + "H46L42 " + (y + 12) + "Q24 " + (y + 22) + " 8 " + (y + 4) + "H-8Q-24 " + (y + 22) + " -42 " + (y + 12) + "Z", PRETO, 3); g.strokeStyle = "#fff"; g.lineWidth = 4; g.beginPath(); g.moveTo(-34, y - 4); g.lineTo(-24, y + 6); g.moveTo(18, y - 4); g.lineTo(28, y + 6); g.stroke(); }

  // cabecas: centro em 0,0 e pescoco perto de y=56
  var CABECAS = [
    { nome: "Privadini", f: function (g, t) {
      traco(g, "M-44 -78H44V-8H-44Z", "#dfe7ee"); traco(g, "M-52 -90H52V-74H-52Z", "#f4f8fb"); bola(g, 30, -62, 6, null, "#9aa7b2", 3);
      bola(g, 0, -18, 50, 40, "#fff"); olhos(g, 19, -24, 14, t); traco(g, "M-16 4Q0 " + (14 + Math.sin(t * 6) * 4).toFixed(0) + " 16 4", null, 5);
      traco(g, "M-58 24Q-50 62 -22 66H22Q50 62 58 24Z", "#eef3f7"); bola(g, 0, 24, 60, 15, "#fff"); bola(g, 0, 24, 44, 8, "#2fb5c9", 3);
    } },
    { nome: "Capivarello", f: function (g, t) {
      bola(g, -44, -44, 14, null, "#7a4a24"); bola(g, 44, -44, 14, null, "#7a4a24"); traco(g, "M-52 -30Q-46 -62 0 -62Q46 -62 52 -30V26Q52 62 0 62Q-52 62 -52 26Z", "#a56a38");
      olhos(g, 27, -24, 11, t, "#8a5428"); traco(g, "M-36 4Q-34 -8 0 -8Q34 -8 36 4V34Q34 54 0 54Q-34 54 -36 34Z", "#8a5428", 4); bola(g, -12, 8, 5, 7, PRETO, 0); bola(g, 12, 8, 5, 7, PRETO, 0); traco(g, "M0 20V34M-16 40Q0 30 16 40", null, 4);
      bola(g, 0, -76 + Math.sin(t * 5) * 2, 16, null, "#ff9a1f", 4); traco(g, "M0 -92Q12 -104 18 -92Q8 -86 0 -92Z", "#1f9a4c", 3);
    } },
    { nome: "Jacarelli", f: function (g, t) {
      var a = Math.abs(Math.sin(t * 4)) * 10; bola(g, -28, -50, 20, null, "#2f8f46"); bola(g, 28, -50, 20, null, "#2f8f46"); olhos(g, 28, -52, 12, t);
      g.save(); g.translate(0, a); traco(g, "M-40 20H40L34 58Q0 72 -34 58Z", "#1f6b33"); g.fillStyle = "#e8526a"; g.fillRect(-28, 24, 56, 16); g.restore();
      traco(g, "M-52 -38Q0 -54 52 -38L44 24Q0 34 -44 24Z", "#37a653"); traco(g, "M-40 25L-33 40L-26 27L-19 42L-12 29L-5 43L2 29L9 43L16 29L23 42L30 27L37 40L40 25Z", "#fff", 3); bola(g, -14, 2, 5, 4, PRETO, 0); bola(g, 14, 2, 5, 4, PRETO, 0); bola(g, -26, -18, 4, null, "#1f6b33", 0); bola(g, 22, -14, 5, null, "#1f6b33", 0);
    } },
    { nome: "Urubuzzo", f: function (g, t) {
      traco(g, "M-60 62L-50 30L-36 44L-26 22L-10 40L0 20L10 40L26 22L36 44L50 30L60 62Z", "#1c1a20"); traco(g, "M-20 34Q-30 -10 -34 -34Q-30 -70 0 -70Q30 -70 34 -34Q30 -10 20 34Z", "#b5424e");
      traco(g, "M-10 -70Q-4 -90 6 -84Q2 -76 10 -70Z", "#1c1a20", 3); olhos(g, 17, -36, 12, t, "#8f2c38"); traco(g, "M-14 -18Q0 -28 14 -18Q16 6 2 " + (20 + Math.abs(Math.sin(t * 5)) * 4).toFixed(0) + "Q-2 4 -14 -2Z", "#e9d9b0", 4);
    } },
    { nome: "Abacaxitto", f: function (g, t) {
      ["M0 -44Q-40 -60 -46 -92Q-18 -84 -6 -56Z", "M0 -44Q40 -60 46 -92Q18 -84 6 -56Z", "M0 -46Q-18 -80 0 -108Q18 -80 0 -46Z"].forEach(function (d) { traco(g, d, "#1f9a4c", 4); });
      traco(g, "M0 -52Q50 -50 50 6Q48 62 0 62Q-48 62 -50 6Q-50 -50 0 -52Z", "#ffc22e"); g.save(); g.lineWidth = 3; g.globalAlpha = 0.35; g.beginPath(); for (var i = -3; i <= 3; i++) { g.moveTo(i * 20 - 30, -44); g.lineTo(i * 20 + 30, 56); g.moveTo(i * 20 + 30, -44); g.lineTo(i * 20 - 30, 56); } var c = new Path2D("M0 -50Q48 -48 48 6Q46 60 0 60Q-46 60 -48 6Q-48 -48 0 -50Z"); g.clip(c); g.stroke(); g.restore(); oculos(g, -10); traco(g, "M-18 28Q4 " + (44 + Math.sin(t * 6) * 4).toFixed(0) + " 22 24", null, 5);
    } },
    { nome: "Cafezzino", f: function (g, t) {
      g.strokeStyle = "#cfc7bd"; g.lineWidth = 6; [-16, 14].forEach(function (x, i) { g.beginPath(); for (var y = 0; y < 34; y += 4) g.lineTo(x + Math.sin(y * 0.2 + t * 5 + i) * 6, -58 - y); g.stroke(); });
      traco(g, "M46 -20Q82 -22 76 12Q70 38 38 32", null, 17); g.strokeStyle = "#f7f1e6"; g.lineWidth = 8; g.stroke(P["M46 -20Q82 -22 76 12Q70 38 38 32"]);
      traco(g, "M-52 -46H52Q52 60 18 62H-18Q-52 60 -52 -46Z", "#f7f1e6"); bola(g, 0, -46, 53, 13, "#f7f1e6"); bola(g, 0, -45, 42, 8, "#4a2512", 3); olhos(g, 20, -6, 14, t); traco(g, "M-14 24Q0 " + (38 + Math.sin(t * 6) * 4).toFixed(0) + " 14 24Z", "#e8526a", 4);
    } }
  ];
  // corpos: centro em 0,0, de y=-52 a y=52
  var CORPOS = [
    { nome: "Tenissoni", f: function (g) { traco(g, "M-74 34V-30Q-60 -46 -44 -34Q-30 -8 0 -12Q18 8 52 12Q78 18 78 36Z", "#f5f5f7"); traco(g, "M-80 32H82Q84 52 66 52H-70Q-82 52 -80 32Z", "#7d1230"); traco(g, "M-40 22L-14 -8L2 -4L-16 24Z", "#0c7a45", 4); traco(g, "M4 -10L20 -18M18 -2L34 -10M32 6L46 -2", null, 6); } },
    { nome: "Pneumatico", f: function (g, t) { g.save(); g.rotate(t * 1.2); bola(g, 0, 0, 54, null, "#2b2a30"); for (var i = 0; i < 12; i++) { g.rotate(TAU / 12); g.fillStyle = "#55535e"; g.fillRect(-5, -54, 10, 13); } bola(g, 0, 0, 31, null, "#d7dce2"); for (i = 0; i < 5; i++) { g.rotate(TAU / 5); bola(g, 0, -18, 6, null, "#2b2a30", 0); } bola(g, 0, 0, 8, null, "#7d1230", 3); g.restore(); } },
    { nome: "Televisore", f: function (g, t) { traco(g, "M-6 -50L-34 -78M6 -50L30 -80", null, 6); traco(g, "M-66 -50H66V46H-66Z", "#9c5a2b"); g.fillStyle = "#101418"; g.fillRect(-56, -40, 84, 76); for (var i = 0; i < 26; i++) { g.fillStyle = i % 3 ? "#e8ecef" : "#58616a"; g.fillRect(-54 + (i * 37 + Math.floor(t * 12) * 13) % 78, -38 + (i * 23 + Math.floor(t * 12) * 7) % 70, 10, 3); } g.lineWidth = 4; g.strokeRect(-56, -40, 84, 76); bola(g, 47, -22, 10, null, "#f0d9a8", 4); bola(g, 47, 6, 10, null, "#f0d9a8", 4); traco(g, "M-44 46V54M44 46V54", null, 10); } },
    { nome: "Rubronegrini", f: function (g) { traco(g, "M-40 -50L-82 -22L-68 8L-48 -6V50H48V-6L68 8L82 -22L40 -50Q0 -34 -40 -50Z", "#c8102e"); g.save(); g.clip(P["M-40 -50L-82 -22L-68 8L-48 -6V50H48V-6L68 8L82 -22L40 -50Q0 -34 -40 -50Z"]); g.fillStyle = "#141216"; [-46, -10, 26].forEach(function (y) { g.fillRect(-90, y, 180, 18); }); g.restore(); traco(g, "M-40 -50L-82 -22L-68 8L-48 -6V50H48V-6L68 8L82 -22L40 -50Q0 -34 -40 -50Z", null, 5); } },
    { nome: "Panini", f: function (g) { traco(g, "M-66 18H66V30Q60 52 0 52Q-60 52 -66 30Z", "#d9933f"); traco(g, "M-72 4Q-54 22 -36 8Q-18 24 0 8Q18 24 36 8Q54 22 72 4V-6H-72Z", "#4caf50", 4); traco(g, "M-68 -12H68V4H-68Z", "#6b3417", 4); traco(g, "M-68 -12L-20 -12L-34 8Z", "#ffd23a", 3); traco(g, "M-66 -14Q-64 -54 0 -54Q64 -54 66 -14Z", "#e5a24c"); [[-34, -34], [-8, -42], [20, -36], [42, -26], [-48, -22]].forEach(function (p) { bola(g, p[0], p[1], 4, 2.5, "#fff2cf", 0); }); } },
    { nome: "Boladini", f: function (g, t) { g.save(); g.rotate(Math.sin(t * 2) * 0.3); bola(g, 0, 0, 54, null, "#fff"); traco(g, "M0 -20L19 -6L12 16H-12L-19 -6Z", PRETO, 3); traco(g, "M0 -20V-40M19 -6L40 -16M12 16L26 36M-12 16L-26 36M-19 -6L-40 -16", null, 4); ["M-16 -52L0 -40L16 -52Z", "M40 -16L52 -14L48 -28Z", "M26 36L24 48L38 38Z", "M-26 36L-24 48L-38 38Z", "M-40 -16L-52 -14L-48 -28Z"].forEach(function (d) { traco(g, d, PRETO, 3); }); g.restore(); } }
  ];
  // pes: quadril em y=0, chao em y=62
  function dois(g, t, f) { [-1, 1].forEach(function (s) { g.save(); g.translate(26 * s, -Math.max(0, Math.sin(t * 8 + (s > 0 ? Math.PI : 0))) * 9); g.scale(s, 1); f(s); g.restore(); }); }
  var PES = [
    { nome: "Galinazzi", f: function (g, t) { dois(g, t, function () { traco(g, "M0 -6V48M0 46L22 58M0 46L4 62M0 46L-16 58", null, 15); g.strokeStyle = "#ffb01f"; g.lineWidth = 7; g.stroke(P["M0 -6V48M0 46L22 58M0 46L4 62M0 46L-16 58"]); }); } },
    { nome: "Chuteirini", f: function (g, t) { dois(g, t, function () { traco(g, "M-9 -8H9V22H-9Z", "#c98a5e", 4); traco(g, "M-11 14H11V44H-11Z", "#0c7a45", 4); g.fillStyle = "#fff"; g.fillRect(-9, 20, 18, 6); traco(g, "M-13 40H11Q32 44 34 58H-13Z", "#1a1a1f", 4); g.fillStyle = "#e9ff3b"; g.fillRect(-11, 56, 8, 6); g.fillRect(4, 56, 8, 6); g.fillRect(20, 56, 8, 6); }); } },
    { nome: "Rodini", f: function (g, t) { traco(g, "M-20 -6V26M20 -6V26", null, 12); traco(g, "M-74 18Q-62 34 -46 32H46Q62 34 74 18L78 26Q66 44 48 42H-48Q-66 44 -78 26Z", "#7d1230"); [-42, 42].forEach(function (x) { bola(g, x, 51, 11, null, "#e9ff3b", 4); g.save(); g.translate(x, 51); g.rotate(t * 8); g.fillStyle = PRETO; g.fillRect(-2, -8, 4, 16); g.restore(); }); } },
    { nome: "Tentacolo", f: function (g, t) { [-46, -24, 0, 24, 46].forEach(function (x, i) { var d = Math.sin(t * 6 + i) * 10; g.lineCap = "round"; g.beginPath(); g.moveTo(x * 0.6, -6); g.quadraticCurveTo(x - d, 28, x + d, 56); g.lineWidth = 21; g.strokeStyle = PRETO; g.stroke(); g.lineWidth = 12; g.strokeStyle = "#c04ad0"; g.stroke(); bola(g, x * 0.8 - d * 0.4, 26, 3, null, "#f3c6ff", 0); bola(g, x + d * 0.5, 46, 3, null, "#f3c6ff", 0); }); } },
    { nome: "Chinelatto", f: function (g, t) { dois(g, t, function () { traco(g, "M-9 -8H9V46H-9Z", "#a9683f", 4); traco(g, "M-12 42H8Q28 44 32 54H-12Z", "#a9683f", 4); traco(g, "M-16 54H36V62H-16Z", "#1f6fd0", 4); traco(g, "M4 42Q16 44 20 54", null, 6); }); } },
    { nome: "Patolino", f: function (g, t) { dois(g, t, function () { traco(g, "M-6 -8H6V46H-6Z", "#ff8a1f", 4); traco(g, "M-8 44Q20 42 36 62H24L18 56L10 62L4 56L-10 62Z", "#ff8a1f", 4); }); } }
  ];
  function desenha(g, q, x, y, e, t, pulo) {
    var b = Math.sin(t * 8); pulo = pulo || 0;
    g.save(); g.translate(x, y); g.scale(e, e); g.lineJoin = "round"; g.lineCap = "round";
    g.globalAlpha = 0.4; bola(g, 0, 2, 74 - pulo, 12, PRETO, 0); g.globalAlpha = 1; g.translate(0, -62 - pulo);
    g.save(); PES[q.p].f(g, t); g.restore();
    g.save(); g.translate(Math.sin(t * 4) * 5, -44 + b * 3); g.rotate(Math.sin(t * 4) * 0.07); g.scale(1 + b * 0.025, 1 - b * 0.035); CORPOS[q.b].f(g, t); g.restore();
    g.save(); g.translate(Math.sin(t * 4 + 0.5) * 11, -146 + b * 5); g.rotate(Math.sin(t * 4 + 0.9) * 0.14); CABECAS[q.c].f(g, t); g.restore();
    g.restore();
  }
  function nome(q) { return CABECAS[q.c].nome + " " + CORPOS[q.b].nome + " " + PES[q.p].nome; }
  return { desenha: desenha, nome: nome, partes: [CABECAS, CORPOS, PES], total: CABECAS.length * CORPOS.length * PES.length };
})();
