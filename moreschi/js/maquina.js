/* MAQUINA DO TEMPO (audiencia marcada, com senha de cartorio)
   A hora vem do servidor (cofre.js), entao mudar a data do celular nao adianta.
   Antes da data: so a contagem. Depois: o painel chama a senha dela, o toque
   desembaralha o video e ele toca.
   Teste no computador: ?agora=2027-12-19 no fim do endereco (servidor local). */
(function () {
  var C = window.CONTEUDO, U = window.UTIL, S = window.SOM, $ = U.$;
  var liberacao = new Date(C.liberacao), conhecemos = new Date(C.conhecemos);
  var agora = function () { return Date.now(); }, sincronizado = false;
  var estado = "esperando"; // esperando | liberado | abrindo | sem-video | tocando
  var painel = $("painel"), msg = $("maq-msg"), puxa = $("senha-puxa");
  function curta(d) { return U.dois(d.getDate()) + "/" + U.dois(d.getMonth() + 1) + "/" + d.getFullYear(); }
  $("maq-data").textContent = U.dataExtenso(liberacao);
  $("maq-de").textContent = curta(conhecemos);
  $("maq-ate").textContent = curta(liberacao);

  function falta(ms) {
    var dias = Math.ceil(ms / 86400000);
    if (dias >= 360) { var anos = Math.round(dias / 365); return "daqui a " + (anos <= 1 ? "1 ano" : anos + " anos"); }
    if (dias >= 45) return "daqui a " + Math.round(dias / 30.4) + " meses";
    if (dias > 1) return "daqui a " + dias + " dias";
    return "é amanhã";
  }
  function mostra(cima, grande, baixo, relogio) {
    $("pn-cima").textContent = cima;
    $("pn-num").textContent = grande;
    $("pn-baixo").textContent = baixo;
    $("pn-relogio").textContent = relogio;
  }
  function tick() {
    var t = agora(), pct = Math.max(0, Math.min(1, (t - conhecemos) / (liberacao - conhecemos)));
    $("maq-barra").style.transform = "scaleX(" + pct.toFixed(4) + ")";
    $("maq-pct").textContent = Math.floor(pct * 100) + "%";
    if (estado !== "esperando") return;
    var s = Math.max(0, Math.floor((liberacao - t) / 1000));
    if (s === 0) { if (sincronizado) libera(); return; }
    var dias = Math.floor(s / 86400);
    mostra(dias === 1 ? "falta" : "faltam", dias, dias === 1 ? "dia" : "dias",
      U.dois(Math.floor(s / 3600) % 24) + " h  " + U.dois(Math.floor(s / 60) % 60) + " min  " + U.dois(s % 60) + " s");
    $("maq-falta").textContent = falta(liberacao - t);
  }
  function libera() {
    estado = "liberado";
    painel.classList.add("liberado");
    puxa.textContent = "entrar na audiência";
    $("maquina").dataset.caio = "Chamaram a sua senha. Toca.";
    $("maq-rotulo").textContent = "Abriu em";
    $("maq-falta").textContent = "já pode ver";
    mostra("a audiência é", "HOJE", "é a sua vez", "");
  }
  function semVideo(texto) {
    estado = "sem-video";
    painel.classList.remove("carregando");
    mostra("a sessão", "PAROU", "toca pra tentar de novo", "");
    puxa.textContent = "tentar de novo";
    puxa.hidden = false;
    msg.textContent = texto;
  }
  function abre() {
    estado = "abrindo";
    painel.classList.remove("liberado");
    painel.classList.add("carregando");
    puxa.hidden = true;
    S.martelo(1);
    mostra("todos", "DE PÉ", "carregando o vídeo", "");
    msg.textContent = "Pode levar alguns segundos.";
    window.COFRE.abrir(C.videoMaquina, C.chaveMaquina).then(function (url) {
      var caixa = $("maquina-video"), v = document.createElement("video");
      caixa.textContent = "";
      v.setAttribute("playsinline", "");
      v.controls = true;
      v.addEventListener("play", function () { S.pausar(); });
      v.src = url;
      caixa.appendChild(v);
      caixa.hidden = false;
      estado = "tocando";
      painel.classList.remove("carregando");
      mostra("a audiência é", "HOJE", "passando aqui embaixo", "");
      msg.textContent = "";
      S.pausar();
      var p = v.play();
      if (p && p.catch) p.catch(function () {});
      setTimeout(function () { caixa.scrollIntoView({ behavior: U.reduzido ? "auto" : "smooth", block: "center" }); }, 200);
    }, function (e) {
      semVideo(e.semVideo ? "A mensagem ainda será publicada. Tenta de novo mais tarde." : "Não carregou. Confere a internet e tenta de novo.");
    });
  }

  var recusas = ["Senta e espera ser chamada.", "Furar fila dá processo.", "Nem juíza passa na frente.", "Essa senha é a mesma de antes."], n = 0;
  function toca() {
    if (estado === "liberado" || estado === "sem-video") return abre();
    if (estado !== "esperando") return;
    var dias = Math.max(1, Math.floor((liberacao - agora()) / 86400000));
    U.repete(painel, "nega");
    $("senha-num").textContent = "M" + String(dias).padStart(3, "0");
    $("senha-msg").textContent = (dias === 1 ? "Falta 1 dia. " : "Faltam " + dias + " dias. ") + recusas[n++ % recusas.length];
    document.querySelector(".senha-boca").classList.add("saiu");
    U.repete($("senha"), "imprime");
    for (var i = 0; i < 9; i++) S.ruido(0.14, "bandpass", 2400, 0.05, i * 0.085);
    puxa.textContent = "puxar outra";
  }
  painel.addEventListener("click", toca);
  puxa.addEventListener("click", toca);

  tick();
  setInterval(tick, 1000);
  window.COFRE.sincronizar().then(function (r) { agora = r.agora; sincronizado = true; tick(); });
})();
