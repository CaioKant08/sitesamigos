/* MAQUINA DO TEMPO (o bau do fundo)
   A hora vem do servidor (cofre.js), entao mudar a data do celular nao adianta.
   Antes da data: so a contagem; o bau treme, solta bolha e responde.
   Depois da data: o cadeado cai, o cofre desembaralha o video e ele toca.
   Teste no computador: ?agora=2027-12-18 no fim do endereco (servidor local). */
(function () {
  var C = window.CONTEUDO, U = window.UTIL;
  var $ = function (id) { return document.getElementById(id); };
  var liberacao = new Date(C.liberacao), conhecemos = new Date(C.conhecemos);
  var agora = function () { return Date.now(); };
  var sincronizado = false;
  var estado = "esperando"; // esperando | liberado | abrindo | sem-video | tocando
  var bau = $("bau"), msg = $("maquina-msg");
  $("placa-data").textContent = U.dataExtenso(liberacao);

  function falta(ms) {
    var dias = Math.ceil(ms / 86400000);
    if (dias >= 360) { var anos = Math.round(dias / 365); return "daqui a " + (anos <= 1 ? "1 ano" : anos + " anos"); }
    if (dias >= 45) return "daqui a " + Math.round(dias / 30.4) + " meses";
    if (dias > 1) return "daqui a " + dias + " dias";
    return "é amanhã";
  }
  function mostra(aviso, grande, unidade, relogio) {
    $("bau-aviso").textContent = aviso;
    $("bau-dias").textContent = grande;
    $("bau-unidade").textContent = unidade;
    $("bau-relogio").textContent = relogio;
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

  function solta(n) {
    if (U.reduzido) return;
    for (var i = 0; i < n; i++) {
      var b = U.el("i", "bolha"), tam = 6 + Math.random() * 18;
      b.style.cssText = "width:" + tam + "px;height:" + tam + "px;left:" + ((Math.random() - 0.5) * 190) + "px;animation-delay:" + (Math.random() * 0.35) + "s;--dx:" + ((Math.random() - 0.5) * 70) + "px";
      b.addEventListener("animationend", function () { this.remove(); });
      $("bau-bolhas").appendChild(b);
    }
  }

  function libera() {
    estado = "liberado";
    bau.classList.add("liberado");
    $("maquina").dataset.caio = "Chegou o dia. Toca no baú.";
    $("placa-rotulo").textContent = "abriu em";
    $("placa-falta").textContent = "já pode abrir";
    mostra("chegou", "0", "dias", "toca no baú");
    msg.textContent = "O cadeado soltou. Abre.";
  }
  function semVideo(texto) {
    estado = "sem-video";
    bau.classList.remove("abrindo");
    mostra("ainda não", "0", "dias", "toca no baú pra tentar de novo");
    msg.textContent = texto;
  }
  function abre() {
    estado = "abrindo";
    bau.classList.remove("liberado");
    bau.classList.add("abrindo");
    solta(16);
    msg.textContent = "Trazendo a mensagem lá do fundo. Pode levar alguns segundos.";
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
      bau.classList.remove("abrindo");
      bau.classList.add("aberto");
      estado = "tocando";
      msg.textContent = "";
      $("bau-relogio").textContent = "a mensagem tá logo aqui embaixo";
      window.SOM.pausar();
      var p = v.play();
      if (p && p.catch) p.catch(function () {});
      setTimeout(function () { caixa.scrollIntoView({ behavior: U.reduzido ? "auto" : "smooth", block: "center" }); }, 200);
    }, function (e) {
      semVideo(e.semVideo ? "A mensagem ainda será publicada. Tenta de novo mais tarde." : "Não carregou. Confere a internet e tenta de novo.");
    });
  }

  var recusas = [
    "Ainda não, {a}.",
    "Faltam {d} dias. Segura a respiração.",
    "Falar que é minha irmã gêmea não funciona aqui.",
    "Nem a baleia conseguiu abrir.",
    "Vai mandar um kickflip enquanto isso."
  ], n = 0;
  bau.addEventListener("click", function () {
    if (estado === "esperando") {
      bau.classList.remove("treme"); void bau.offsetWidth; bau.classList.add("treme");
      solta(7);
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
