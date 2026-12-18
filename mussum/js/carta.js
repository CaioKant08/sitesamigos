/* CARTA FINAL (faixa bonus): trancada ate vencer o jogo, se houver jogo.
   Quando libera, o disco sai do envelope e o video aparece. */
(function () {
  var C = window.CONTEUDO, P = window.PONTE, U = window.UTIL;
  var $ = function (id) { return document.getElementById(id); };
  var envelope = $("envelope"), status = $("carta-status"), acao = $("carta-acao"), caixa = $("carta-video");
  $("cr-para").textContent = C.apelido;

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
    var ok = liberada(), aberta = envelope.classList.contains("abrindo");
    envelope.classList.toggle("trancado", !ok);
    $("env-txt").textContent = ok ? "abrir" : "trancada";
    acao.hidden = aberta;
    if (!aberta) {
      status.textContent = ok ? (P.existe ? "Venceu. A carta é sua." : "") : C.jogo.premio;
      acao.textContent = "";
      acao.appendChild(U.el("span", null, ok ? "abrir a carta" : "ir pro jogo"));
    }
    $("jogo-premio").textContent = !P.existe ? "O jogo ainda tá sendo feito. Por enquanto a carta tá liberada."
      : ok ? "Você venceu. A carta tá destravada." : C.jogo.premio;
  }

  function clique() {
    if (!liberada()) { P.abrir(); return; }
    if (envelope.classList.contains("abrindo")) return;
    monta();
    envelope.classList.add("abrindo");
    estado();
    status.textContent = "";
    setTimeout(function () {
      envelope.classList.add("aberto");
      caixa.hidden = false;
      void caixa.offsetWidth;
      caixa.classList.add("visivel");
      caixa.scrollIntoView({ behavior: U.reduzido ? "auto" : "smooth", block: "center" });
    }, U.reduzido ? 0 : 1500);
  }
  $("env-papel").addEventListener("click", clique);
  acao.addEventListener("click", clique);

  var jogar = $("jg-abrir");
  if (!P.existe) { jogar.disabled = true; jogar.firstElementChild.textContent = "em breve"; }
  else jogar.addEventListener("click", P.abrir);

  P.aoVencer(function (primeira) {
    estado();
    if (primeira) envelope.classList.add("destravou");
  });
  estado();
})();
