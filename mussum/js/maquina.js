/* MAQUINA DO TEMPO (o disco lacrado)
   A hora vem do servidor (cofre.js), entao mudar a data do celular nao adianta.
   Antes da data: so a contagem; o lacre treme e responde.
   Depois da data: o lacre sai, o cofre desembaralha o video e ele toca.
   Teste no computador: ?agora=2027-12-18 no fim do endereco (servidor local). */
(function () {
  var C = window.CONTEUDO, U = window.UTIL;
  var $ = function (id) { return document.getElementById(id); };
  var liberacao = new Date(C.liberacao), conhecemos = new Date(C.conhecemos);
  var agora = function () { return Date.now(); };
  var sincronizado = false;
  var estado = "esperando"; // esperando | liberado | abrindo | sem-video | tocando
  var disco = $("lacrado"), lacre = $("lacre"), msg = $("maquina-msg");
  $("placa-data").textContent = U.dataExtenso(liberacao);

  function falta(ms) {
    var dias = Math.ceil(ms / 86400000);
    if (dias >= 360) { var anos = Math.round(dias / 365); return "daqui a " + (anos <= 1 ? "1 ano" : anos + " anos"); }
    if (dias >= 45) return "daqui a " + Math.round(dias / 30.4) + " meses";
    if (dias > 1) return "daqui a " + dias + " dias";
    return "é amanhã";
  }
  function mostra(aviso, grande, unidade, relogio) {
    $("lac-aviso").textContent = aviso;
    $("lac-dias").textContent = grande;
    $("lac-unidade").textContent = unidade;
    $("lac-relogio").textContent = relogio;
  }

  function tick() {
    var t = agora();
    var pct = Math.max(0, Math.min(1, (t - conhecemos) / (liberacao - conhecemos)));
    $("rb-barra").style.transform = "scaleX(" + pct.toFixed(4) + ")";
    $("rb-pct").textContent = Math.floor(pct * 100) + "%";
    if (estado !== "esperando") return;
    var s = Math.max(0, Math.floor((liberacao - t) / 1000));
    if (s === 0) { if (sincronizado) libera(); return; }
    var dias = Math.floor(s / 86400);
    mostra(dias === 1 ? "falta" : "faltam", dias, dias === 1 ? "dia" : "dias",
      U.dois(Math.floor(s / 3600) % 24) + "h " + U.dois(Math.floor(s / 60) % 60) + "m " + U.dois(s % 60) + "s");
    $("placa-falta").textContent = falta(liberacao - t);
  }

  function libera() {
    estado = "liberado";
    disco.classList.add("liberado");
    $("lacre-txt").textContent = "abrir";
    $("placa-rotulo").textContent = "abriu em";
    $("placa-falta").textContent = "já pode ouvir";
    mostra("chegou", "♪", "o dia", "toca no lacre");
    msg.textContent = "Saiu. Tira o lacre.";
  }
  function semVideo() {
    estado = "sem-video";
    disco.classList.remove("abrindo");
    $("lacre-txt").textContent = "de novo";
    mostra("ainda não", "…", "quase", "");
    msg.textContent = "A mensagem ainda será publicada. Tenta de novo mais tarde.";
  }
  function abre() {
    estado = "abrindo";
    disco.classList.add("abrindo");
    mostra("abrindo", "…", "limpando a agulha", "pode levar alguns segundos");
    msg.textContent = "Carregando a mensagem...";
    window.COFRE.abrir(C.videoMaquina, C.chaveMaquina).then(function (url) {
      var caixa = $("maquina-video");
      caixa.textContent = "";
      var v = document.createElement("video");
      v.setAttribute("playsinline", "");
      v.controls = true;
      v.addEventListener("play", function () { window.SOM.pausar(); });
      v.src = url;
      caixa.appendChild(v);
      caixa.hidden = false;
      disco.classList.remove("abrindo");
      disco.classList.add("aberto");
      estado = "tocando";
      mostra("tocando", "▶", "a mensagem", "logo aqui embaixo");
      msg.textContent = "";
      window.SOM.pausar();
      var p = v.play();
      if (p && p.catch) p.catch(function () {});
      setTimeout(function () { caixa.scrollIntoView({ behavior: U.reduzido ? "auto" : "smooth", block: "center" }); }, 200);
    }, function (e) {
      semVideo();
      if (!e.semVideo) msg.textContent = "Não carregou. Confere a internet e tenta de novo.";
    });
  }

  var recusas = [
    "Ainda não, {a}.",
    "Faltam {d} dias. Segura aí.",
    "Nem mentindo a data abre.",
    "Nem o tio do submundo tem a chave.",
    "Vai treinar trompete enquanto isso."
  ], n = 0;
  lacre.addEventListener("click", function () {
    if (estado === "esperando") {
      disco.classList.remove("treme"); void disco.offsetWidth; disco.classList.add("treme");
      U.vibra(70);
      msg.textContent = recusas[n++ % recusas.length].replace("{a}", C.apelido)
        .replace("{d}", Math.max(1, Math.floor((liberacao - agora()) / 86400000)));
    } else if (estado === "liberado" || estado === "sem-video") abre();
  });

  tick();
  setInterval(tick, 1000);
  window.COFRE.sincronizar().then(function (r) {
    agora = r.agora;
    sincronizado = true;
    tick();
  });
})();
