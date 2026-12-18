/* CARTA FINAL: trancada ate vencer o jogo (se houver jogo).
   Quando libera, o envelope abre com animacao e a carta (video) aparece. */
(function () {
  var C = window.CONTEUDO;
  var P = window.PONTE;
  var $ = function (id) { return document.getElementById(id); };
  var el = window.UTIL.el;

  var envelope = $("envelope"), status = $("carta-status"), acao = $("carta-acao");
  var premio = $("jogo-premio");
  $("cr-para").textContent = C.apelido;

  function liberada() { return !P.existe || P.venceu(); }

  function montaCarta() {
    var caixa = $("carta-video");
    if (caixa.children.length) return;
    function emTexto() {
      caixa.textContent = "";
      caixa.classList.add("so-texto");
      caixa.appendChild(el("div", "carta-texto", C.cartaTexto));
    }
    if (!C.cartaVideo) return emTexto();
    var v = document.createElement("video");
    v.src = C.cartaVideo;
    if (C.cartaCapa) v.poster = C.cartaCapa;
    v.controls = true;
    v.preload = "none";
    v.setAttribute("playsinline", "");
    v.addEventListener("play", function () { if (window.SOM) window.SOM.pausar(); });
    v.addEventListener("error", emTexto);
    caixa.appendChild(v);
  }

  function estado() {
    envelope.classList.toggle("trancado", !liberada());
    acao.hidden = false;
    if (envelope.classList.contains("aberto")) {
      status.textContent = "";
      acao.hidden = true;
    } else if (liberada()) {
      $("lacre-txt").textContent = "abrir";
      status.textContent = P.existe ? "Zerou. A carta é sua." : "Pode abrir.";
      acao.innerHTML = "<span>abrir a carta</span><small>toca no lacre ou aqui</small>";
    } else {
      $("lacre-txt").textContent = "H";
      status.textContent = C.jogo.premio;
      acao.innerHTML = "<span>ir pro jogo</span><small>a carta abre quando você zerar</small>";
    }
    if (premio) {
      premio.textContent = !P.existe ? "O jogo ainda tá sendo feito. Por enquanto a carta tá liberada." : P.venceu()
        ? "Você zerou. A carta tá destravada."
        : C.jogo.premio;
    }
  }

  function abre() {
    if (!liberada() || envelope.classList.contains("abrindo")) return;
    montaCarta();
    envelope.classList.add("abrindo");
    window.EFEITOS.faiscas($("env-lacre"), 20);
    acao.hidden = true;
    status.textContent = "";
    setTimeout(function () {
      envelope.classList.add("aberto");
      estado();
    }, 1500);
  }

  function clique() {
    if (liberada()) abre();
    else P.abrir();
  }
  $("env-lacre").addEventListener("click", clique);
  acao.addEventListener("click", clique);

  var botaoJogo = $("jg-abrir");
  if (!P.existe) {
    botaoJogo.disabled = true;
    botaoJogo.innerHTML = "<span>em breve</span><small>o jogo ainda tá sendo feito</small>";
  } else {
    botaoJogo.addEventListener("click", P.abrir);
    $("jg-capa").addEventListener("click", P.abrir);
  }

  P.aoVencer(function (primeira) {
    estado();
    if (primeira) { envelope.classList.add("destravou"); levaPraCarta = true; }
    venceuEm = Date.now();
  });

  // venceu e fechou o jogo: a pagina desce sozinha ate a carta
  var levaPraCarta = false, venceuEm = 0, jogando = false;
  new MutationObserver(function () {
    var agora = document.documentElement.classList.contains("jogo-aberto");
    if (jogando && !agora && (levaPraCarta || Date.now() - venceuEm < 800)) {
      levaPraCarta = false;
      setTimeout(function () { $("carta").scrollIntoView({ behavior: "smooth", block: "start" }); }, 250);
    }
    jogando = agora;
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

  estado();
})();
