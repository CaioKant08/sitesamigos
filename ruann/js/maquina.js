/* MAQUINA DO TEMPO (a placa de acrescimos do quarto arbitro)
   A hora vem do servidor (cofre.js), entao mudar a data do celular nao adianta.
   Antes da data: so a contagem. Depois: a placa mostra HOJE, o toque
   desembaralha o video e ele toca.
   Teste no computador: ?agora=2027-12-19 no fim do endereco (servidor local). */
(function () {
  var C = window.CONTEUDO, U = window.UTIL, S = window.SOM, $ = U.$;
  var liberacao = new Date(C.liberacao), conhecemos = new Date(C.conhecemos);
  var agora = function () { return Date.now(); }, sincronizado = false;
  var estado = "esperando"; // esperando | liberado | abrindo | sem-video | tocando
  var placa = $("placa"), msg = $("maquina-msg");
  function curta(d) { return U.dois(d.getDate()) + "/" + U.dois(d.getMonth() + 1) + "/" + d.getFullYear(); }
  $("maq-data").textContent = U.dataExtenso(liberacao);
  $("maq-de").textContent = curta(conhecemos);
  $("maq-ate").textContent = curta(liberacao);

  // numeros de placa: 7 tracos por digito
  var SEG = { a: "M5 2H35L29 9H11Z", b: "M37 4V33L33 36L30 33V11Z", c: "M37 40V69L30 62V41L33 37Z", d: "M5 72H35L29 64H11Z", e: "M3 40V69L10 62V41L7 37Z", f: "M3 4V33L7 36L10 33V11Z", g: "M11 33H29L32 36.8L29 40.5H11L8 36.8Z" };
  var FORMA = { 0: "abcdef", 1: "bc", 2: "abged", 3: "abgcd", 4: "fgbc", 5: "afgcd", 6: "afgedc", 7: "abc", 8: "abcdefg", 9: "abcdfg", H: "bcefg", O: "abcdef", J: "bcde", E: "adefg", "-": "g" };
  var escrito = "";
  function escreve(t) {
    t = String(t);
    if (t === escrito) return;
    escrito = t;
    $("placa-num").innerHTML = t.split("").map(function (l) {
      return '<svg viewBox="0 0 40 74" aria-hidden="true">' + Object.keys(SEG).map(function (s) {
        return '<path d="' + SEG[s] + '"' + ((FORMA[l] || "").indexOf(s) < 0 ? ' class="off"' : "") + "/>";
      }).join("") + "</svg>";
    }).join("");
  }
  function falta(ms) {
    var dias = Math.ceil(ms / 86400000);
    if (dias >= 360) { var anos = Math.round(dias / 365); return "daqui a " + (anos <= 1 ? "1 ano" : anos + " anos"); }
    if (dias >= 45) return "daqui a " + Math.round(dias / 30.4) + " meses";
    if (dias > 1) return "daqui a " + dias + " dias";
    return "é amanhã";
  }
  function mostra(cima, grande, baixo, relogio) {
    $("placa-cima").textContent = cima;
    escreve(grande);
    $("placa-baixo").textContent = baixo;
    $("placa-relogio").textContent = relogio;
    placa.setAttribute("aria-label", [cima, grande, baixo].join(" "));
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
    placa.classList.add("liberada");
    $("acrescimos").dataset.caio = "É hoje. Toca na placa.";
    $("maq-rotulo").textContent = "Abriu em";
    $("maq-falta").textContent = "já pode ver";
    mostra("é", "HOJE", "toca na placa", "");
    msg.textContent = "O juiz autorizou.";
  }
  function semVideo(texto) {
    estado = "sem-video";
    mostra("parou", "---", "toca pra tentar de novo", "");
    msg.textContent = texto;
  }
  function abre() {
    estado = "abrindo";
    placa.classList.remove("liberada");
    S.apito(0.4);
    msg.textContent = "Carregando o vídeo. Pode levar alguns segundos.";
    var n = 0, gira = setInterval(function () {
      if (estado !== "abrindo") return clearInterval(gira);
      n = (n + 1) % 3;
      mostra("", ["8--", "-8-", "--8"][n], "carregando", "");
    }, 260);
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
      mostra("tá", "HOJE", "passando aqui embaixo", "");
      msg.textContent = "";
      S.pausar();
      var p = v.play();
      if (p && p.catch) p.catch(function () {});
      setTimeout(function () { caixa.scrollIntoView({ behavior: U.reduzido ? "auto" : "smooth", block: "center" }); }, 200);
    }, function (e) {
      semVideo(e.semVideo ? "A mensagem ainda será publicada. Tenta de novo mais tarde." : "Não carregou. Confere a internet e tenta de novo.");
    });
  }

  var recusas = ["Ainda não, {a}. Segue o jogo.", "Faltam {d} dias. Reclamar dá cartão.", "Mais um toque e é amarelo.", "Amarelo.", "Vai tocar viola enquanto isso."], n = 0;
  placa.addEventListener("click", function () {
    if (estado === "esperando") {
      var k = n++ % recusas.length;
      U.repete(placa, "nega");
      S.apito(0.16);
      U.vibra(60);
      placa.classList.toggle("amarelo", k === 3);
      msg.textContent = recusas[k].replace("{a}", C.apelido).replace("{d}", Math.max(1, Math.floor((liberacao - agora()) / 86400000)));
    } else if (estado === "liberado" || estado === "sem-video") abre();
  });

  tick();
  setInterval(tick, 1000);
  window.COFRE.sincronizar().then(function (r) { agora = r.agora; sincronizado = true; tick(); });
})();
