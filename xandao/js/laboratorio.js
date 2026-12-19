/* Laboratorio de brainrot: junta cabeca, corpo e pe (jogo/bichos.js) e inventa o nome. */
(function () {
  var U = window.UTIL, S = window.SOM, B = window.BICHOS, $ = U.$;
  var q = { c: 4, b: 4, p: 5 }, cria = 0, rolando = 0, vistos = {}, cv = $("lab-tela"), T = U.tela(cv), tam = { c: B.partes[0].length, b: B.partes[1].length, p: B.partes[2].length };
  function mostra() {
    vistos[q.c + "" + q.b + q.p] = 1;
    var n = Object.keys(vistos).length;
    $("lab-nome").textContent = B.nome(q); $("lab-num").textContent = "cobaia " + String(1 + q.c * tam.b * tam.p + q.b * tam.p + q.p).padStart(3, "0");
    $("lab-conta").textContent = n + (n === 1 ? " brainrot criado" : " brainrots criados") + ". Existem " + B.total + ".";
  }
  function outro(k) { q[k] = (q[k] + 1 + Math.floor(Math.random() * (tam[k] - 1))) % tam[k]; }
  function mistura(quais) {
    if (rolando > 0) return;
    S.abafa(1600); rolando = U.reduzido ? 0.05 : 0.75; cria = 0;
    for (var i = 0; i < 7; i++) S.nota(220 + (i * 137) % 500, 0.06, 0.06, "square", i * 0.1);
    S.nota(130, 0.4, 0.2, "sawtooth", 0.75, 60); U.sino(523, 0.78); U.vibra([20, 60, 20, 60, 90]);
    $("lab").classList.add("rolando"); mistura.quais = quais;
  }
  U.anima(cv, function (dt, t) {
    T.ajusta(); var g = T.g, w = T.w, h = T.h; if (!w) return;
    if (rolando > 0) { rolando -= dt; if (Math.floor((rolando + dt) * 14) !== Math.floor(rolando * 14) || rolando <= 0) mistura.quais.forEach(outro); if (rolando <= 0) { $("lab").classList.remove("rolando"); mostra(); } } else cria += dt;
    g.clearRect(0, 0, w, h);
    g.save(); g.translate(w / 2, h * 0.52); g.rotate(t * 0.25); for (var i = 0; i < 16; i++) { g.rotate(Math.PI / 8); g.fillStyle = i % 2 ? "rgba(11,10,12,.13)" : "rgba(255,255,255,.35)"; g.beginPath(); g.moveTo(0, 0); g.lineTo(-w * 0.2, -w); g.lineTo(w * 0.2, -w); g.fill(); } g.restore();
    var pop = cria < 0.3 ? 1 + Math.sin(cria / 0.3 * Math.PI) * 0.18 : 1;
    B.desenha(g, q, w / 2, h - 16, Math.min(h / 315, w / 250) * (rolando > 0 ? 0.95 : pop), t, rolando > 0 ? Math.random() * 8 : 0);
  });
  $("lab-gera").addEventListener("click", function () { mistura(["c", "b", "p"]); });
  [].forEach.call(document.querySelectorAll("[data-rolo]"), function (b) { b.addEventListener("click", function () { mistura([b.dataset.rolo]); }); });
  // a voz do proprio celular le o nome em italiano
  if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) $("lab-fala").hidden = true;
  else $("lab-fala").addEventListener("click", function () {
    var f = new SpeechSynthesisUtterance(B.nome(q)), voz = speechSynthesis.getVoices().filter(function (v) { return /^it/i.test(v.lang); })[0];
    f.lang = "it-IT"; if (voz) f.voice = voz; f.rate = 0.95; f.pitch = 0.8; S.abafa(3600); speechSynthesis.cancel(); speechSynthesis.speak(f);
  });
  mostra();
})();
