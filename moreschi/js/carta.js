/* CARTA FINAL: envelope com lacre. Com jogo e sem vitoria, o lacre nao cede e
   manda pro jogo. Liberada, o lacre quebra, a aba abre e o video aparece. */
(function () {
  var C = window.CONTEUDO, P = window.PONTE, U = window.UTIL, S = window.SOM, $ = U.$, el = U.el;
  var env = $("envelope"), status = $("carta-status"), acao = $("carta-acao"), caixa = $("carta-video"), aberta = false;
  function liberada() { return !P.existe || P.venceu(); }
  function emTexto() {
    caixa.textContent = "";
    caixa.classList.add("so-texto");
    caixa.appendChild(el("p", "carta-texto", C.cartaTexto));
  }
  function monta() {
    if (!C.cartaVideo) return emTexto();
    var v = document.createElement("video");
    v.preload = "none"; v.controls = true;
    v.setAttribute("playsinline", "");
    if (C.cartaCapa) v.poster = C.cartaCapa;
    v.addEventListener("play", function () { S.pausar(); });
    v.addEventListener("error", emTexto);
    v.src = C.cartaVideo;
    caixa.appendChild(v);
  }
  function estado() {
    var ok = liberada();
    if (!aberta) {
      status.textContent = ok ? "Toca no lacre quando quiser ouvir." : C.jogo.premio;
      acao.textContent = ok ? "abrir" : "ir pro jogo";
      env.setAttribute("aria-label", ok ? "Abrir a carta" : "Carta lacrada");
    }
    $("jogo-premio").textContent = !P.existe ? "O seu jogo ainda tá sendo feito. Por enquanto a carta tá liberada."
      : ok ? "Você já venceu. A sentença tá liberada." : C.jogo.premio;
  }
  function abre() {
    if (aberta) return;
    if (!liberada()) { S.martelo(0.4); status.textContent = "Ainda lacrada. " + C.jogo.premio; return; }
    aberta = true;
    S.martelo(0.5);
    U.vibra(30);
    env.classList.remove("chama");
    env.classList.add("aberto");
    acao.hidden = true;
    status.textContent = "";
    monta();
    setTimeout(function () {
      caixa.hidden = false;
      void caixa.offsetWidth;
      caixa.classList.add("visivel");
      caixa.scrollIntoView({ behavior: U.reduzido ? "auto" : "smooth", block: "center" });
    }, U.reduzido ? 0 : 1500);
  }
  env.addEventListener("click", abre);
  acao.addEventListener("click", function () { if (liberada()) abre(); else P.abrir(); });

  var jogar = $("jg-abrir");
  var cartaz = $("jg-cartaz");
  if (!P.existe) { cartaz.hidden = true; $("jogo").dataset.caio = "O jogo ainda tá chegando. Pode descer."; $("jogo-cima").textContent = "Vem aí"; window.CARTAZ.estica($("jogo-cima").parentNode); jogar.disabled = true; jogar.textContent = "em breve"; }
  else { jogar.addEventListener("click", P.abrir); cartaz.addEventListener("click", P.abrir); }

  P.aoVencer(function (primeira) { estado(); if (primeira) env.classList.add("chama"); });
  estado();
})();
