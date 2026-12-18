/* CARTA FINAL: um penalti. Com jogo e sem vitoria, o goleiro defende e manda
   pro jogo. Liberada, a bola entra, derruba o envelope da gaveta e a carta abre. */
(function () {
  var C = window.CONTEUDO, P = window.PONTE, U = window.UTIL, S = window.SOM, $ = U.$, el = U.el;
  var cena = $("penalti"), bola = $("pen-bola"), status = $("carta-status"), acao = $("carta-acao"), caixa = $("carta-video");
  var chutou = false, voando = false;

  function liberada() { return !P.existe || P.venceu(); }
  function emTexto() {
    caixa.textContent = "";
    caixa.classList.add("so-texto");
    caixa.appendChild(el("p", "carta-texto", C.cartaTexto));
  }
  function monta() {
    if (caixa.children.length) return;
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
    var ok = liberada();
    cena.classList.toggle("com-goleiro", !ok);
    acao.hidden = chutou;
    if (!chutou) {
      status.textContent = ok ? "O gol tá aberto. Chuta a bola pra cima." : C.jogo.premio;
      acao.textContent = ok ? "chutar" : "ir pro jogo";
    }
    $("jogo-premio").textContent = !P.existe ? "O seu jogo ainda tá sendo feito. Por enquanto a carta tá liberada."
      : ok ? "Você já venceu. O goleiro saiu da frente da carta." : C.jogo.premio;
  }

  // dx: para que lado o dedo foi (-1 a 1)
  function chuta(dx) {
    if (voando || chutou) return;
    voando = true;
    var ok = liberada(), w = cena.clientWidth / 340, h = cena.clientHeight / 310;
    var x = (ok ? Math.max(-96, Math.min(84, dx * 120)) : 0) * w, y = (ok ? -160 : -140) * h;
    S.pancada(0.9, 420, 0.16);
    U.vibra(30);
    bola.animate([
      { transform: "translate(0,0) scale(1) rotate(0deg)" },
      { transform: "translate(" + x * 0.6 + "px," + y * 0.95 + "px) scale(.62) rotate(380deg)", offset: 0.6 },
      { transform: "translate(" + x + "px," + y + "px) scale(.5) rotate(600deg)" }
    ], { duration: U.reduzido ? 1 : 480, easing: "ease-out", fill: "forwards" }).onfinish = function () {
      if (ok) gol(x, y, h); else defendeu(x, y);
    };
  }
  function gol(x, y, h) {
    chutou = true;
    cena.classList.add("gol");
    S.pancada(0.5, 1500, 0.35);
    S.apito(0.8, 0.15);
    U.vibra([60, 40, 160]);
    bola.animate([
      { transform: "translate(" + x + "px," + y + "px) scale(.5) rotate(600deg)", easing: "ease-in" },
      { transform: "translate(" + x * 0.92 + "px," + -72 * h + "px) scale(.5) rotate(640deg)", easing: "ease-out" },
      { transform: "translate(" + x * 0.9 + "px," + -84 * h + "px) scale(.5) rotate(660deg)", easing: "ease-in" },
      { transform: "translate(" + x * 0.86 + "px," + -72 * h + "px) scale(.5) rotate(700deg)" }
    ], { duration: U.reduzido ? 1 : 800, delay: U.reduzido ? 0 : 160, fill: "forwards" });
    monta();
    estado();
    status.textContent = "Golaço. Caiu uma carta da gaveta.";
    setTimeout(function () { cena.classList.add("abre"); }, U.reduzido ? 0 : 1500);
    setTimeout(function () {
      caixa.hidden = false;
      void caixa.offsetWidth;
      caixa.classList.add("visivel");
      status.textContent = "";
      caixa.scrollIntoView({ behavior: U.reduzido ? "auto" : "smooth", block: "center" });
    }, U.reduzido ? 0 : 2700);
  }
  function defendeu(x, y) {
    U.repete(cena, "defesa");
    S.pancada(0.6, 700, 0.12);
    bola.animate([
      { transform: "translate(" + x + "px," + y + "px) scale(.5)" },
      { transform: "translate(0,0) scale(1)" }
    ], { duration: U.reduzido ? 1 : 520, easing: "ease-out", fill: "forwards" }).onfinish = function () {
      voando = false;
      status.textContent = "Defendeu. " + C.jogo.premio;
    };
  }

  var de = null;
  bola.addEventListener("pointerdown", function (e) { de = [e.clientX, e.clientY]; bola.setPointerCapture(e.pointerId); });
  bola.addEventListener("pointerup", function (e) {
    if (!de) return;
    var dx = e.clientX - de[0], dy = e.clientY - de[1];
    de = null;
    chuta(Math.abs(dy) > 12 ? Math.max(-1, Math.min(1, dx / Math.abs(dy))) : 0.4);
  });
  bola.addEventListener("pointercancel", function () { de = null; });
  bola.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); chuta(0.4); } });
  acao.addEventListener("click", function () { if (liberada()) chuta(0.4); else P.abrir(); });

  var jogar = $("jg-abrir");
  if (!P.existe) { $("jogo").dataset.caio = "O jogo ainda tá chegando. Pode descer."; jogar.disabled = true; jogar.textContent = "em breve"; }
  else jogar.addEventListener("click", P.abrir);

  P.aoVencer(function (primeira) { estado(); if (primeira) cena.classList.add("chama"); });
  estado();
})();
