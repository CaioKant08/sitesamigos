/* CARTA FINAL: trancada ate vencer o jogo. O visual le data-estado em #carta:
   trancada | liberada | abrindo | aberta. Textos em conteudo.js, campo "carta". */
(function () {
  var C = window.CONTEUDO, T = C.carta, P = window.PONTE, U = window.UTIL, S = window.SOM, $ = U.$, el = U.el;
  var secao = $("carta"), cena = $("carta-cena"), status = $("carta-status"), acao = $("carta-acao"), caixa = $("carta-video"), abriu = false;
  function liberada() { return !P.existe || P.venceu(); }
  function emTexto() { caixa.textContent = ""; caixa.classList.add("so-texto"); caixa.appendChild(el("p", "carta-texto", C.cartaTexto)); }
  function monta() {
    if (caixa.children.length) return;
    if (!C.cartaVideo) return emTexto();
    var v = document.createElement("video");
    v.preload = "none"; v.controls = true; v.setAttribute("playsinline", "");
    if (C.cartaCapa) v.poster = C.cartaCapa;
    v.addEventListener("play", function () { S.pausar(); });
    v.addEventListener("error", emTexto);
    v.src = C.cartaVideo; caixa.appendChild(v);
  }
  function estado() {
    var ok = liberada();
    if (!abriu) {
      secao.dataset.estado = ok ? "liberada" : "trancada";
      status.textContent = ok ? T.liberada : T.trancada;
      acao.textContent = ok ? T.abrir : T.irJogo;
    }
    $("jogo-premio").textContent = !P.existe ? "O seu jogo ainda está sendo feito. Por enquanto a carta está liberada." : ok ? T.venceu : C.jogo.premio;
  }
  function abre() {
    if (abriu) return;
    if (!liberada()) { U.repete(cena, "treme"); U.vibra(50); S.pancada(0.4, 500, 0.15); status.textContent = T.recusa; return; }
    abriu = true; secao.dataset.estado = "abrindo"; acao.hidden = true; status.textContent = ""; U.vibra([40, 60, 120]);
    if (U.somCarta) U.somCarta();
    monta();
    setTimeout(function () {
      secao.dataset.estado = "aberta"; caixa.hidden = false; void caixa.offsetWidth; caixa.classList.add("visivel"); U.rola(caixa);
    }, U.reduzido ? 100 : T.demora);
  }
  cena.addEventListener("click", abre);
  acao.addEventListener("click", function () { if (liberada()) abre(); else P.abrir(); });
  var jogar = $("jg-abrir");
  if (!P.existe) { jogar.disabled = true; jogar.textContent = "em breve"; } else jogar.addEventListener("click", P.abrir);
  P.aoVencer(function (primeira) { estado(); if (primeira) secao.classList.add("chama"); document.dispatchEvent(new CustomEvent("explorou", { detail: "jogo" })); });
  estado();
})();
