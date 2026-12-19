/* Farm de aura: segurar o dedo no Xandao sem mexer. Mexeu, perdeu. */
(function () {
  var A = window.CONTEUDO.aura, U = window.UTIL, S = window.SOM, $ = U.$, caixa = $("farm"), bt = $("farm-boneco"), T = U.tela($("farm-tela"));
  var segura = false, x0 = 0, y0 = 0, tempo = 0, aura = 0, nivel = 0, recorde = 0, distrai = 0, forca = 0, venceu = false, tomSom = 0;
  function sorteia(l) { return l[Math.floor(Math.random() * l.length)]; }
  function poe(n) { $("farm-num").textContent = Math.floor(n).toLocaleString("pt-BR"); }
  function muda(n) { nivel = n; caixa.dataset.nivel = n; $("farm-nivel").textContent = A.niveis[n][1]; }
  function comeca(x, y) {
    if (segura) return;
    segura = true; x0 = x; y0 = y; tempo = 0; aura = 0; distrai = 1.2; tomSom = 0; muda(0); caixa.classList.add("farmando"); $("farm-msg").textContent = "Isso. Agora não mexe."; U.vibra(20); S.abafa(1200);
  }
  function solta(mexeu) {
    if (!segura) return;
    segura = false; caixa.classList.remove("farmando"); $("farm-distrai").textContent = "";
    var n = Math.floor(aura); recorde = Math.max(recorde, n);
    if (aura >= 1000) { venceu = true; return marca(); }
    $("farm-msg").textContent = n < 8 ? "Segura mais tempo. Aura leva paciência." : mexeu ? sorteia(A.mexeu).replace("{n}", n) : "Soltou com " + n + ". Dá pra mais.";
    if (mexeu && n >= 8) { U.repete(caixa, "caiu"); S.nota(300, 0.5, 0.1, "sawtooth", 0, 60); U.vibra(160); }
    marca();
  }
  function marca() { $("farm-conta").textContent = venceu ? A.ganhou : recorde ? "Seu recorde: " + recorde + " de aura" : ""; }
  U.anima($("farm-tela"), function (dt, t) {
    T.ajusta(); var g = T.g, w = T.w, h = T.h, i; if (!w) return;
    if (segura) {
      tempo += dt; aura = Math.min(1000, tempo * 22 + tempo * tempo * 6.2); poe(aura); distrai -= dt; tomSom -= dt;
      if (nivel + 1 < A.niveis.length && aura >= A.niveis[nivel + 1][0]) { muda(nivel + 1); U.repete(caixa, "subiu"); U.batida(0.8); U.sino(330 + nivel * 66, 0.02); U.vibra([30, 30, 60]); if (nivel === 1) { U.sino(392, 0.16); U.sino(466, 0.3); } }
      if (tomSom <= 0) { tomSom = 0.5; S.nota(55 + nivel * 6, 0.55, 0.12, "sawtooth"); }
      if (distrai <= 0) { distrai = 1.7; var d = $("farm-distrai"); d.textContent = sorteia(A.distrai); d.style.left = 6 + Math.random() * 34 + "%"; d.style.top = 24 + Math.random() * 52 + "%"; U.repete(d, "pula"); }
      if (aura >= 1000) { $("farm-msg").textContent = "SIX SEVENNNNNN. Pode soltar."; U.vibra([80, 40, 80, 40, 240]); [392, 466, 392, 466, 784].forEach(function (f, k) { U.sino(f, k * 0.13); }); solta(false); }
    }
    forca += ((segura ? 0.35 + aura / 1000 * 0.65 : venceu ? 0.6 : 0) - forca) * Math.min(1, dt * 4);
    g.clearRect(0, 0, w, h); if (forca < 0.01) return;
    g.save(); g.translate(w / 2, h * 0.6);
    [["#0b7a46", 1.25, 0.5], ["#5dff9b", 1, -0.8], ["#fff", 0.72, 1.1]].forEach(function (c, k) {
      g.beginPath(); for (i = 0; i <= 60; i++) { var a = i / 60 * Math.PI * 2, pt = i % 2 ? 1 : 0.8, r = (0.24 + 0.13 * Math.sin(a * 5 + t * 3 * c[2] + k)) * pt + 0.16, sobe = Math.max(0, -Math.sin(a)) * 0.22 * (1 + 0.3 * Math.sin(t * 9 + i)); g.lineTo(Math.cos(a) * w * r * c[1] * forca, Math.sin(a) * h * (r + sobe) * 0.9 * c[1] * forca); }
      g.closePath(); g.fillStyle = c[0]; g.globalAlpha = k === 2 ? 0.85 : 1; g.fill();
    });
    g.restore(); g.globalAlpha = 1;
  });
  bt.addEventListener("pointerdown", function (e) { if (e.button) return; comeca(e.clientX, e.clientY); });
  window.addEventListener("pointermove", function (e) { if (segura && Math.hypot(e.clientX - x0, e.clientY - y0) > 16) solta(true); });
  window.addEventListener("pointerup", function () { solta(false); });
  window.addEventListener("pointercancel", function () { solta(true); });
  bt.addEventListener("contextmenu", function (e) { e.preventDefault(); });
  bt.addEventListener("keydown", function (e) { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); comeca(x0, y0); } });
  bt.addEventListener("keyup", function () { solta(false); });
  document.addEventListener("visibilitychange", function () { if (document.hidden) solta(false); });
  marca();
})();
