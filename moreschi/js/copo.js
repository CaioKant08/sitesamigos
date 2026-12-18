/* O drinque Moreschi: cada ingrediente (um pedaco da ficha) vira uma camada do copo. */
(function () {
  var C = window.CONTEUDO, U = window.UTIL, S = window.SOM, $ = U.$, el = U.el;
  var copo = $("copo"), fala = $("bar-fala"), servidos = 0, NS = "http://www.w3.org/2000/svg";
  var alt = 206 / C.receita.length, botoes = [];
  fala.textContent = "O copo tá vazio. Começa por onde quiser.";
  copo.disabled = true;

  function serve(ing, b) {
    fala.textContent = ing.texto;
    if (b.classList.contains("servido") || copo.classList.contains("virando")) return;
    b.classList.add("servido");
    var r = document.createElementNS(NS, "rect"), topo = 238 - alt * servidos;
    servidos++;
    r.setAttribute("x", 8); r.setAttribute("width", 114); r.setAttribute("fill", ing.cor);
    r.setAttribute("y", topo - alt); r.setAttribute("height", alt + 1);
    r.style.y = topo + "px"; r.style.height = "0px";
    $("copo-camadas").appendChild(r);
    r.getBoundingClientRect();
    r.style.y = topo - alt + "px"; r.style.height = alt + 1 + "px";
    // gluglu
    for (var i = 0; i < 4; i++) S.nota(230 + servidos * 28 + i * 42, 0.09, 0.07, "sine", i * 0.09, 330 + servidos * 28 + i * 42);
    if (servidos === C.receita.length) {
      copo.disabled = false;
      copo.classList.add("cheio");
      copo.setAttribute("aria-label", "Virar o copo");
      fala.textContent = ing.texto + " Agora toca no copo e vira.";
    }
  }
  C.receita.forEach(function (ing) {
    var b = el("button", null, ing.nome);
    b.type = "button";
    b.style.setProperty("--cor", ing.cor);
    b.addEventListener("click", function () { serve(ing, b); });
    $("ingredientes").appendChild(b);
    botoes.push(b);
  });
  copo.addEventListener("click", function () {
    if (!copo.classList.contains("cheio")) return;
    copo.classList.remove("cheio");
    copo.classList.add("virando");
    copo.disabled = true;
    [0, 0.25, 0.5, 0.75].forEach(function (t) { S.nota(190, 0.14, 0.12, "sine", 0.3 + t, 110); });
    setTimeout(function () {
      [].forEach.call($("copo-camadas").children, function (r) { r.style.y = "240px"; r.style.height = "0px"; });
    }, U.reduzido ? 0 : 450);
    setTimeout(function () {
      copo.classList.remove("virando");
      $("copo-camadas").textContent = "";
      servidos = 0;
      botoes.forEach(function (b) { b.classList.remove("servido"); });
      fala.textContent = C.receitaPronta;
      S.martelo(0.6);
    }, U.reduzido ? 60 : 1500);
  });
})();
