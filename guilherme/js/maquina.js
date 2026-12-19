/* MAQUINA DO TEMPO
   A hora vem do servidor (cofre.js), entao mudar a data do celular nao adianta.
   Antes da data: so a contagem. Depois: o toque desembaralha o video e ele toca.
   Teste no computador: ?agora=2027-12-20 no fim do endereco (servidor local).
   O visual le o atributo data-estado da secao:
   esperando | liberado | abrindo | sem-video | tocando */
(function () {
  var C = window.CONTEUDO, T = C.maquina, U = window.UTIL, S = window.SOM, $ = U.$, secao = $("maquina");
  var liberacao = new Date(C.liberacao), conhecemos = new Date(C.conhecemos);
  var agora = function () { return Date.now(); }, sincronizado = false, estado = "", n = 0;
  var botao = $("maq-toque"), msg = $("maquina-msg");
  function curta(d) { return U.dois(d.getDate()) + "/" + U.dois(d.getMonth() + 1) + "/" + d.getFullYear(); }
  function muda(e) { estado = e; secao.dataset.estado = e; }
  function escreve(cima, num, baixo, relogio) {
    $("maq-cima").textContent = cima; $("maq-num").textContent = num; $("maq-baixo").textContent = baixo; $("maq-relogio").textContent = relogio || "";
    botao.setAttribute("aria-label", [cima, num, baixo].join(" "));
  }
  function falta(ms) {
    var dias = Math.ceil(ms / 86400000);
    if (dias >= 360) { var anos = Math.round(dias / 365); return "daqui a " + (anos <= 1 ? "1 ano" : anos + " anos"); }
    if (dias >= 45) return "daqui a " + Math.round(dias / 30.4) + " meses";
    return dias > 1 ? "daqui a " + dias + " dias" : "é amanhã";
  }
  function tick() {
    var t = agora(), pct = Math.max(0, Math.min(1, (t - conhecemos) / (liberacao - conhecemos)));
    secao.style.setProperty("--pct", pct.toFixed(4));
    $("maq-pct").textContent = Math.floor(pct * 100) + "%";
    if (estado !== "esperando") return;
    var s = Math.max(0, Math.floor((liberacao - t) / 1000));
    if (s === 0) { if (sincronizado) libera(); return; }
    var dias = Math.floor(s / 86400);
    escreve(dias === 1 ? "falta" : "faltam", dias, dias === 1 ? "dia" : "dias", U.dois(Math.floor(s / 3600) % 24) + " h  " + U.dois(Math.floor(s / 60) % 60) + " min  " + U.dois(s % 60) + " s");
    $("maq-falta").textContent = falta(liberacao - t);
  }
  function libera() {
    muda("liberado");
    secao.dataset.caio = "É hoje. Toca ali.";
    $("maq-rotulo").textContent = "Abriu em"; $("maq-falta").textContent = "já pode ver";
    escreve(T.hoje[0], T.hoje[1], T.hoje[2]); msg.textContent = T.liberado;
  }
  function semVideo(texto) { muda("sem-video"); escreve("", "ops", "toca pra tentar de novo"); msg.textContent = texto; }
  function abre() {
    muda("abrindo"); escreve("", "...", T.carregando); msg.textContent = "Carregando o vídeo. Pode levar alguns segundos.";
    S.nota(220, 0.4, 0.08, "triangle", 0, 660);
    window.COFRE.abrir(C.videoMaquina, C.chaveMaquina).then(function (url) {
      var caixa = $("maquina-video"), v = document.createElement("video");
      caixa.textContent = "";
      v.setAttribute("playsinline", ""); v.controls = true;
      v.addEventListener("play", function () { S.pausar(); });
      v.src = url; caixa.appendChild(v); caixa.hidden = false;
      muda("tocando"); escreve(T.hoje[0], T.hoje[1], "passando aqui embaixo"); msg.textContent = "";
      S.pausar();
      var p = v.play(); if (p && p.catch) p.catch(function () {});
      setTimeout(function () { U.rola(caixa); }, 200);
    }, function (e) {
      semVideo(e.semVideo ? "A mensagem ainda será publicada. Tenta de novo mais tarde." : "Não carregou. Confere a internet e tenta de novo.");
    });
  }
  botao.addEventListener("click", function () {
    if (estado === "esperando") {
      var k = n++ % T.recusas.length;
      U.repete(secao, "nega"); U.vibra(50); window.UTIL.recusa(k);
      msg.textContent = T.recusas[k].replace("{a}", C.apelido).replace("{d}", Math.max(1, Math.floor((liberacao - agora()) / 86400000)));
    } else if (estado === "liberado" || estado === "sem-video") abre();
  });
  $("maq-data").textContent = U.dataExtenso(liberacao); $("maq-de").textContent = curta(conhecemos); $("maq-ate").textContent = curta(liberacao);
  if (!window.UTIL.recusa) window.UTIL.recusa = function () { S.nota(150, 0.2, 0.1, "square", 0, 90); };
  muda("esperando"); tick(); setInterval(tick, 1000);
  window.COFRE.sincronizar().then(function (r) { agora = r.agora; sincronizado = true; tick(); });
})();
