/* As tres memorias: bequer que transborda, ponteiro do tempo e detector de mentiras. */
(function () {
  var C = window.CONTEUDO, U = window.UTIL, S = window.SOM, $ = U.$;
  function mostra(id, texto) { var p = $(id); if (p.textContent) return; p.textContent = texto; void p.offsetWidth; p.classList.add("visivel"); }

  /* feira de ciencias */
  var doses = 0, bq = $("bequer");
  bq.addEventListener("click", function () {
    if (doses < 4) doses++;
    U.repete(bq, "mexe");
    $("bq-liquido").style.transform = "translateY(" + -26 * doses + "px)";
    for (var i = 0; i < 5; i++) S.nota(300 + Math.random() * 500, 0.07, 0.06, "sine", i * 0.06, 900);
    U.vibra(15);
    if (doses === 4) {
      bq.classList.add("ferveu");
      S.ruido(0.3, "highpass", 2500, 0.6);
      $("bq-dica").textContent = "";
      mostra("bq-texto", C.feira);
    } else $("bq-dica").textContent = ["", "Mais um pouco.", "Tá subindo.", "Vai transbordar."][doses];
  });

  /* teorias: passado, presente, futuro */
  var faixa = $("tp-faixa"), parte = -1, vistos = {};
  function tempo() {
    var v = +faixa.value, p = Math.round(v);
    $("tp-ponteiro").style.transform = "rotate(" + (v * 90 - 90) + "deg)";
    if (p === parte) return;
    if (parte >= 0) S.nota(330 + p * 110, 0.1, 0.07);
    parte = p;
    vistos[p] = 1;
    $("tp-palavra").firstElementChild.textContent = C.teorias.partes[p][0];
    window.CARTAZ.estica($("tp-palavra"));
    $("tp-frase").textContent = C.teorias.partes[p][1];
    if (Object.keys(vistos).length === 3) { $("tp-dica").textContent = ""; mostra("tp-texto", C.teorias.texto); }
  }
  faixa.addEventListener("input", tempo);
  faixa.addEventListener("change", function () { faixa.value = Math.round(+faixa.value); tempo(); });
  tempo();

  /* detector de mentiras: a maquina acredita em tudo que ela fala */
  var T = U.tela($("pl-tela")), pontos = [], nivel = 0, segura = false, travado = false, n = 0, frases = C.mitomania.frases, fase = 0, bip = 0, acabou = false;
  var sensor = $("pl-sensor"), botao = $("pl-botao");
  function frase() { acabou = false; $("pl-frase").textContent = "“" + frases[n] + "”"; botao.textContent = "segura o dedo e mente"; }
  function aceita() {
    segura = false; travado = true;
    S.nota(660, 0.12, 0.1, "square"); S.nota(990, 0.3, 0.1, "square", 0.13);
    U.vibra([30, 40, 30]);
    botao.textContent = "verdade";
    n++;
    setTimeout(function () {
      nivel = 0; travado = false;
      if (n < frases.length) { $("pl-dica").textContent = n + " de " + frases.length + ". Ele acreditou."; frase(); return; }
      n = 0; acabou = true;
      $("pl-frase").textContent = "Passou em todas.";
      botao.textContent = "mentir de novo";
      $("pl-dica").textContent = "";
      mostra("pl-texto", C.mitomania.texto);
    }, 1000);
  }
  function aperta() { if (travado) return; if (acabou) frase(); segura = true; S.ctx(); }
  function solta() { if (!segura) return; segura = false; if (nivel > 0.1) $("pl-dica").textContent = "Soltou cedo. Quem treme se entrega."; }
  sensor.addEventListener("pointerdown", function (e) { sensor.setPointerCapture(e.pointerId); aperta(); });
  sensor.addEventListener("pointerup", solta);
  sensor.addEventListener("pointercancel", solta);
  sensor.addEventListener("contextmenu", function (e) { e.preventDefault(); });
  sensor.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); if (!e.repeat) aperta(); } });
  sensor.addEventListener("keyup", solta);
  frase();
  var antes = 0;
  U.anima($("pl-tela"), function (dt) {
    // tempo de verdade: num celular lento segurar o dedo nao pode demorar mais
    var agora = performance.now(), real = Math.min(0.5, (agora - antes) / 1000);
    antes = agora;
    if (T.ajusta()) pontos = [];
    if (segura) {
      nivel = Math.min(1, nivel + real / 1.5);
      bip += real;
      if (bip > 0.2) { bip = 0; S.nota(420 + nivel * 300, 0.05, 0.05, "square"); }
      if (nivel === 1) aceita();
    } else if (!travado) nivel = Math.max(0, nivel - real * 2);
    $("pl-nivel").style.transform = "scaleX(" + nivel.toFixed(3) + ")";
    var g = T.g, meio = T.h / 2, forca = travado ? 0.04 : 0.05 + nivel * 0.9;
    fase += dt * 130;
    while (fase > 2) { fase -= 2; pontos.push((Math.random() * 2 - 1) * forca * meio * 0.9); }
    while (pontos.length > T.w / 2) pontos.shift();
    g.clearRect(0, 0, T.w, T.h);
    g.strokeStyle = "#ffc9de"; g.lineWidth = 1; g.beginPath();
    for (var y = 16; y < T.h; y += 16) { g.moveTo(0, y); g.lineTo(T.w, y); }
    g.stroke();
    g.strokeStyle = "#150b10"; g.lineWidth = 2.4; g.lineJoin = "round"; g.beginPath();
    pontos.forEach(function (p, i) { var x = T.w - (pontos.length - i) * 2; if (i) g.lineTo(x, meio + p); else g.moveTo(x, meio + p); });
    g.stroke();
  });
})();
