/* MAQUINA DO TEMPO (o drive-in)
   A hora vem do servidor (cofre.js), entao mudar a data do celular nao adianta.
   Antes da data: so a contagem; o telao chia e responde.
   Depois da data: o projetor liga, o cofre desembaralha o video e ele toca.
   Teste no computador: ?agora=2027-12-19 no fim do endereco (servidor local). */
(function () {
  var C = window.CONTEUDO, U = window.UTIL, S = window.SOM;
  var $ = function (id) { return document.getElementById(id); };
  var liberacao = new Date(C.liberacao), conhecemos = new Date(C.conhecemos);
  var agora = function () { return Date.now(); };
  var sincronizado = false;
  var estado = "esperando"; // esperando | liberado | abrindo | sem-video | tocando
  var telao = $("telao"), msg = $("maquina-msg");
  $("placa-data").textContent = U.dataExtenso(liberacao);

  function falta(ms) {
    var dias = Math.ceil(ms / 86400000);
    if (dias >= 360) { var anos = Math.round(dias / 365); return "daqui a " + (anos <= 1 ? "1 ano" : anos + " anos"); }
    if (dias >= 45) return "daqui a " + Math.round(dias / 30.4) + " meses";
    if (dias > 1) return "daqui a " + dias + " dias";
    return "é amanhã";
  }
  function mostra(aviso, grande, unidade, relogio) {
    $("tela-aviso").textContent = aviso;
    $("tela-dias").textContent = grande;
    $("tela-unidade").textContent = unidade;
    $("tela-relogio").textContent = relogio;
  }

  function tick() {
    var t = agora();
    var pct = Math.max(0, Math.min(1, (t - conhecemos) / (liberacao - conhecemos)));
    $("cm-barra").style.transform = "scaleX(" + pct.toFixed(4) + ")";
    $("cm-pct").textContent = Math.floor(pct * 100) + "%";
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
    telao.classList.add("liberado");
    $("drivein").dataset.caio = "É hoje. Toca no telão.";
    $("placa-rotulo").textContent = "estreou em";
    $("placa-falta").textContent = "em cartaz";
    mostra("sessão", "hoje", "toca no telão", "");
    msg.textContent = "Chegou o dia. O projetor tá ligado.";
  }
  function semVideo(texto) {
    estado = "sem-video";
    telao.classList.remove("chiando");
    mostra("intervalo", "...", "toca pra tentar de novo", "");
    msg.textContent = texto;
  }
  function abre() {
    estado = "abrindo";
    telao.classList.remove("liberado");
    telao.classList.add("chiando");
    msg.textContent = "Botando o rolo no projetor. Pode levar alguns segundos.";
    // contagem de cinema enquanto baixa
    var n = 3, conta = setInterval(function () { if (estado !== "abrindo") return clearInterval(conta); n = n > 1 ? n - 1 : 3; mostra("", n, "carregando o rolo", ""); S.nota(1000, 0.07, 0.04, "sine"); }, 900);
    mostra("", n, "carregando o rolo", "");
    window.COFRE.abrir(C.videoMaquina, C.chaveMaquina).then(function (url) {
      var caixa = $("maquina-video");
      caixa.textContent = "";
      var v = document.createElement("video");
      v.setAttribute("playsinline", "");
      v.controls = true;
      v.addEventListener("play", function () { S.pausar(); });
      v.src = url;
      caixa.appendChild(v);
      caixa.hidden = false;
      telao.classList.remove("chiando");
      telao.classList.add("aceso");
      estado = "tocando";
      mostra("agora", "▶", "tá passando aqui embaixo", "");
      msg.textContent = "";
      S.pausar();
      var p = v.play();
      if (p && p.catch) p.catch(function () {});
      setTimeout(function () { caixa.scrollIntoView({ behavior: U.reduzido ? "auto" : "smooth", block: "center" }); }, 200);
    }, function (e) {
      semVideo(e.semVideo ? "A mensagem ainda será publicada. Tenta de novo mais tarde." : "Não carregou. Confere a internet e tenta de novo.");
    });
  }

  var recusas = [
    "Ainda não, {a}. Bilheteria fechada.",
    "Faltam {d} dias. Tenta não esquecer.",
    "Se perder a data, tá escrito na placa ali em cima.",
    "Cantar pro telão não adianta.",
    "Nem falando em inglês."
  ], n = 0;
  telao.addEventListener("click", function () {
    if (estado === "esperando") {
      telao.classList.remove("pisca"); void telao.offsetWidth; telao.classList.add("pisca");
      S.nota(120, 0.3, 0.07, "sawtooth", 0, 60);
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
