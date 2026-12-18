/* MAQUINA DO TEMPO (ritual selado)
   A hora vem do servidor (cofre.js), entao mudar a data do celular nao adianta.
   Antes da data: so a contagem; o selo treme e responde com humor.
   Depois da data: toque no selo -> o cofre desembaralha o video e ele toca.
   Teste no computador: ?agora=2027-12-17 no fim do endereco (servidor local). */
(function () {
  var C = window.CONTEUDO;
  var $ = function (id) { return document.getElementById(id); };
  var U = window.UTIL;

  var liberacao = new Date(C.liberacao);
  var conhecemos = new Date(C.conhecemos);
  var agora = function () { return Date.now(); };
  var sincronizado = false;
  var estado = "esperando"; // esperando | liberado | invocando | sem-video | tocando

  var ritual = $("ritual"), selo = $("selo"), msg = $("maquina-msg");
  $("placa-data").textContent = U.dataExtenso(liberacao);

  function falta(ms) {
    var dias = Math.ceil(ms / 86400000);
    if (dias >= 360) { var anos = Math.round(dias / 365); return "daqui a " + (anos <= 1 ? "1 ano" : anos + " anos"); }
    if (dias >= 45) return "daqui a " + Math.round(dias / 30.4) + " meses";
    if (dias > 1) return "daqui a " + dias + " dias";
    return "é amanhã";
  }

  function tick() {
    var t = agora();
    var pct = Math.max(0, Math.min(1, (t - conhecemos) / (liberacao - conhecemos)));
    $("rb-barra").style.width = (pct * 100).toFixed(2) + "%";
    $("rb-pct").textContent = (pct * 100).toFixed(1) + "%";
    $("anel-prog").style.strokeDashoffset = (100 - pct * 100).toFixed(2);

    if (estado !== "esperando") return;
    var s = Math.max(0, Math.floor((liberacao - t) / 1000));
    if (s === 0) { if (sincronizado) libera(); return; }
    var dias = Math.floor(s / 86400);
    $("rt-dias").textContent = dias;
    $("rt-unidade").textContent = dias === 1 ? "dia" : "dias";
    $("rt-relogio").textContent = U.dois(Math.floor(s / 3600) % 24) + "h " + U.dois(Math.floor(s / 60) % 60) + "m " + U.dois(s % 60) + "s";
    $("placa-falta").textContent = falta(liberacao - t);
  }

  function libera() {
    estado = "liberado";
    ritual.classList.add("liberado");
    selo.classList.add("liberado");
    $("selo-txt").textContent = "quebrar";
    $("placa-rotulo").textContent = "abriu em";
    $("placa-falta").textContent = "chegou a hora";
    $("rt-aviso").textContent = "chegou a hora";
    $("rt-dias").textContent = "✦";
    $("rt-unidade").textContent = "quebra o selo";
    $("rt-relogio").textContent = "toque no selo aqui embaixo";
    msg.textContent = "Chegou o dia. Quebra o selo.";
  }

  function semVideo() {
    estado = "sem-video";
    ritual.classList.remove("invocando");
    selo.classList.remove("quebrando");
    $("rt-aviso").textContent = "ainda vazio";
    $("rt-dias").textContent = "…";
    $("rt-unidade").textContent = "em breve";
    $("rt-relogio").textContent = "a mensagem ainda será publicada";
    msg.textContent = "O vídeo ainda não subiu. Volta mais tarde e tenta de novo.";
  }

  function invoca() {
    estado = "invocando";
    ritual.classList.add("invocando");
    selo.classList.add("quebrando");
    window.EFEITOS.faiscas(selo, 22);
    $("rt-aviso").textContent = "invocando";
    $("rt-dias").textContent = "…";
    $("rt-unidade").textContent = "lendo o arquivo";
    $("rt-relogio").textContent = "pode levar alguns segundos";
    msg.textContent = "Invocando a mensagem...";
    window.COFRE.abrir(C.videoMaquina, C.chaveMaquina).then(function (url) {
      var caixa = $("ritual-video");
      caixa.textContent = "";
      var v = document.createElement("video");
      v.setAttribute("playsinline", "");
      v.controls = true;
      v.src = url;
      v.addEventListener("play", function () { if (window.SOM) window.SOM.pausar(); });
      caixa.appendChild(v);
      caixa.hidden = false;
      ritual.classList.remove("invocando");
      ritual.classList.add("aberto");
      estado = "tocando";
      $("rt-aviso").textContent = "aberto";
      $("rt-dias").textContent = "▶";
      $("rt-unidade").textContent = "a mensagem";
      $("rt-relogio").textContent = "logo aqui embaixo";
      msg.textContent = "";
      if (window.SOM) window.SOM.pausar();
      var p = v.play();
      if (p && p.catch) p.catch(function () {});
      setTimeout(function () { caixa.scrollIntoView({ behavior: "smooth", block: "center" }); }, 200);
    }, function () { semVideo(); });
  }

  var recusas = [
    "Ainda não, {a}.",
    "Faltam {d} dias, segura a ansiedade.",
    "Não adianta, só abre no dia.",
    "Vai rolar um d20 enquanto isso.",
    "Nem com 20 natural isso abre antes.",
    "Pensa nas consequências. Ah é, você não pensa."
  ];
  var nRecusa = 0;

  selo.addEventListener("click", function () {
    if (estado === "esperando") {
      selo.classList.remove("treme"); void selo.offsetWidth; selo.classList.add("treme");
      ritual.classList.remove("pulso"); void ritual.offsetWidth; ritual.classList.add("pulso");
      if (navigator.vibrate) navigator.vibrate(80);
      var dias = Math.ceil((liberacao - agora()) / 86400000);
      msg.textContent = recusas[nRecusa++ % recusas.length].replace("{a}", C.apelido).replace("{d}", dias);
      return;
    }
    if (estado === "liberado" || estado === "sem-video") invoca();
  });

  tick();
  setInterval(tick, 1000);
  window.COFRE.sincronizar().then(function (r) {
    agora = r.agora;
    sincronizado = true;
    tick();
    if (agora() >= liberacao.getTime()) libera();
  });
})();
