/* CARTA FINAL (mensagem na garrafa): trancada ate vencer o jogo, se houver jogo.
   Quando libera, a rolha pula, o papel sai e o video aparece. */
(function () {
  var C = window.CONTEUDO, P = window.PONTE, U = window.UTIL;
  var $ = function (id) { return document.getElementById(id); };
  var garrafa = $("garrafa"), status = $("carta-status"), acao = $("carta-acao"), caixa = $("carta-video");

  function liberada() { return !P.existe || P.venceu(); }

  function monta() {
    if (caixa.children.length) return;
    function emTexto() {
      caixa.textContent = "";
      caixa.classList.add("so-texto");
      caixa.appendChild(U.el("p", "carta-texto", C.cartaTexto));
    }
    if (!C.cartaVideo) return emTexto();
    var v = document.createElement("video");
    v.preload = "none";
    v.controls = true;
    v.setAttribute("playsinline", "");
    if (C.cartaCapa) v.poster = C.cartaCapa;
    v.addEventListener("play", function () { window.SOM.pausar(); });
    v.addEventListener("error", emTexto);
    v.src = C.cartaVideo;
    caixa.appendChild(v);
  }

  function estado() {
    var ok = liberada(), aberta = garrafa.classList.contains("abrindo");
    garrafa.classList.toggle("trancada", !ok);
    acao.hidden = aberta;
    if (!aberta) {
      status.textContent = ok ? (P.existe ? "A carta é sua." : "") : C.jogo.premio;
      acao.textContent = "";
      acao.appendChild(U.el("span", null, ok ? "tirar a rolha" : "ir pro jogo"));
    }
    $("jogo-premio").textContent = !P.existe ? "O jogo ainda tá sendo feito. Por enquanto a garrafa tá liberada."
      : ok ? "A garrafa tá destravada." : C.jogo.premio;
  }

  function clique() {
    if (!liberada()) { P.abrir(); return; }
    if (garrafa.classList.contains("abrindo")) return;
    monta();
    garrafa.classList.remove("destravou");
    garrafa.classList.add("abrindo");
    U.vibra(40);
    estado();
    status.textContent = "";
    setTimeout(function () {
      garrafa.classList.add("aberta");
      caixa.hidden = false;
      void caixa.offsetWidth;
      caixa.classList.add("visivel");
      caixa.scrollIntoView({ behavior: U.reduzido ? "auto" : "smooth", block: "center" });
    }, U.reduzido ? 0 : 1800);
  }
  garrafa.addEventListener("click", clique);
  acao.addEventListener("click", clique);

  var jogar = $("jg-abrir");
  if (!P.existe) { $("jogo").dataset.caio = "O jogo ainda tá chegando. Passa pra garrafa."; jogar.disabled = true; jogar.firstElementChild.textContent = "em breve"; }
  else jogar.addEventListener("click", P.abrir);

  P.aoVencer(function (primeira) {
    estado();
    if (primeira) garrafa.classList.add("destravou");
  });
  estado();
})();
