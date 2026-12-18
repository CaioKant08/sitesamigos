/* MEMORIAS: a cortina do Tada, o podio censurado e o vidro molhado. */
(function () {
  var C = window.CONTEUDO.memorias, U = window.UTIL, S = window.SOM;
  var $ = function (id) { return document.getElementById(id); };

  /* cortina */
  var teatro = $("teatro"), vezes = 0;
  teatro.addEventListener("click", function () {
    var abriu = teatro.classList.toggle("aberta");
    if (!abriu) { S.nota(300, 0.25, 0.05, "triangle", 0, 140); return; }
    vezes++;
    [[392, 0, 0.12], [392, 0.13, 0.12], [523, 0.26, 0.7], [659, 0.26, 0.7], [784, 0.26, 0.7]].forEach(function (n) { S.nota(n[0], n[2], 0.05, "sawtooth", n[1]); });
    U.vibra([30, 60, 120]);
    U.digita($("tada-texto"), C.tada + (vezes > 1 ? " (" + vezes + "ª vez)" : ""));
  });

  /* podio: cada toque levanta um pouco a tarja e ela cai de novo */
  $("rank-texto").textContent = C.ranking;
  var respostas = ["Nem aqui.", "Quase. Não.", "Quem sabe, sabe.", "Pode tocar até amanhã.", "Essa folha sumiu, e dessa vez foi de propósito."], n = 0;
  [].forEach.call(document.querySelectorAll("#podio button"), function (b) {
    b.addEventListener("click", function () {
      b.classList.remove("tenta"); void b.offsetWidth; b.classList.add("tenta");
      S.nota(190, 0.16, 0.06, "square"); S.nota(140, 0.3, 0.06, "square", 0.17);
      U.vibra(60);
      $("rank-nota").textContent = respostas[n++ % respostas.length];
    });
  });

  /* vidro */
  var caixa = $("janela"), cv = $("vidro"), t = U.tela(cv), g = t.g, limpo = false, antes = null, passos = 0;
  $("carimbo").textContent = C.carimbo;
  function embaca() {
    if (limpo || !t.ajusta()) return;
    g.globalCompositeOperation = "source-over";
    g.fillStyle = "#7f93b4"; g.fillRect(0, 0, t.w, t.h);
    for (var i = 0; i < 260; i++) {
      var x = Math.random() * t.w, y = Math.random() * t.h, r = 1 + Math.random() * 4;
      g.fillStyle = Math.random() < 0.5 ? "rgba(255,255,255,.35)" : "rgba(16,31,74,.22)";
      g.beginPath(); g.ellipse(x, y, r, r * 1.5, 0, 0, 7); g.fill();
      if (r > 4) g.fillRect(x - 1, y - r * 6, 2, r * 6);
    }
  }
  function abre() {
    limpo = true;
    caixa.classList.add("limpa");
    U.digita($("chuva-texto"), C.chuva);
    $("chuva-nota").textContent = "";
    [523, 659, 784, 1047].forEach(function (f, i) { S.nota(f, 0.5, 0.05, "triangle", i * 0.1); });
    setTimeout(function () { U.vibra(80); S.nota(90, 0.18, 0.25, "sine", 0, 45); }, U.reduzido ? 0 : 750);
  }
  function confere() {
    var d = g.getImageData(0, 0, cv.width, cv.height).data, vazio = 0, tudo = 0;
    for (var i = 3; i < d.length; i += 4 * 97) { tudo++; if (d[i] < 60) vazio++; }
    if (vazio / tudo > 0.5) abre();
  }
  function passa(e) {
    if (limpo || (e.pointerType === "mouse" && !e.buttons)) { antes = null; return; }
    var r = cv.getBoundingClientRect(), p = [e.clientX - r.left, e.clientY - r.top], de = antes || p;
    g.globalCompositeOperation = "destination-out";
    g.lineWidth = 58; g.lineCap = "round";
    g.beginPath(); g.moveTo(de[0], de[1]); g.lineTo(p[0] + 0.1, p[1]); g.stroke();
    antes = p;
    if (++passos % 10 === 0) confere();
  }
  cv.addEventListener("pointerdown", function (e) { antes = null; passa(e); });
  cv.addEventListener("pointermove", passa);
  ["pointerup", "pointercancel", "pointerleave"].forEach(function (ev) { cv.addEventListener(ev, function () { antes = null; if (!limpo && passos) confere(); }); });
  embaca();
  window.addEventListener("resize", embaca);
  for (var i = 0; i < 26; i++) {
    var gota = U.el("i");
    gota.style.cssText = "left:" + (i * 3.8 + Math.random() * 3) + "%;animation-delay:-" + Math.random().toFixed(2) + "s;animation-duration:" + (0.55 + Math.random() * 0.4).toFixed(2) + "s";
    $("chuva").appendChild(gota);
  }
})();
