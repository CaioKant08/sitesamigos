/* CARTA FINAL (a caixa de correio): trancada ate vencer o jogo, se houver jogo.
   Quando libera, a bandeirinha sobe. O toque abre a porta, o envelope sai e o
   video aparece. */
(function () {
  var C = window.CONTEUDO, P = window.PONTE, U = window.UTIL, S = window.SOM;
  var $ = function (id) { return document.getElementById(id); };
  var caixaCorreio = $("correio"), status = $("carta-status"), acao = $("carta-acao"), caixa = $("carta-video");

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
    v.addEventListener("play", function () { S.pausar(); });
    v.addEventListener("error", emTexto);
    v.src = C.cartaVideo;
    caixa.appendChild(v);
  }

  function estado() {
    var ok = liberada(), aberta = caixaCorreio.classList.contains("abrindo");
    caixaCorreio.classList.toggle("levantada", ok);
    acao.hidden = aberta;
    if (!aberta) {
      status.textContent = ok ? "A bandeirinha subiu. Tem carta pra você." : C.jogo.premio;
      acao.textContent = ok ? "abrir a caixa" : "ir pro jogo";
    }
    $("jogo-premio").textContent = !P.existe ? "O jogo ainda tá sendo feito. Por enquanto a carta tá liberada."
      : ok ? "Você já venceu. A carta tá na caixa de correio." : "O time é a turma. " + C.jogo.premio;
  }

  function clique() {
    if (!liberada()) {
      caixaCorreio.classList.remove("treme"); void caixaCorreio.offsetWidth; caixaCorreio.classList.add("treme");
      P.abrir();
      return;
    }
    if (caixaCorreio.classList.contains("abrindo")) return;
    monta();
    caixaCorreio.classList.remove("pulsa");
    caixaCorreio.classList.add("abrindo");
    S.nota(220, 0.35, 0.06, "sawtooth", 0, 420);
    U.vibra(40);
    estado();
    status.textContent = "";
    setTimeout(function () {
      caixa.hidden = false;
      void caixa.offsetWidth;
      caixa.classList.add("visivel");
      caixa.scrollIntoView({ behavior: U.reduzido ? "auto" : "smooth", block: "center" });
    }, U.reduzido ? 0 : 1900);
  }
  caixaCorreio.addEventListener("click", clique);
  acao.addEventListener("click", clique);

  var jogar = $("jg-abrir");
  if (!P.existe) { $("jogo").dataset.caio = "O jogo ainda tá chegando. Segue viagem."; jogar.disabled = true; jogar.textContent = "em breve"; }
  else jogar.addEventListener("click", P.abrir);

  P.aoVencer(function (primeira) {
    estado();
    if (primeira) caixaCorreio.classList.add("pulsa");
  });
  estado();
})();
