/* MAQUINA DO TEMPO
   Antes da data: so contagem regressiva. O caminho do video nem e montado.
   Depois da data: toque na fita -> a pagina procura videos/maquina-do-tempo.mp4.
   Se existir, toca na TV. Se nao, mostra "a mensagem ainda sera publicada".

   Para testar sem esperar: abra o site com ?agora=2027-12-16 no fim do endereco. */
(function () {
  var C = window.CONTEUDO;
  var $ = function (id) { return document.getElementById(id); };
  var dataBR = window.UTIL.dataBR;

  var liberacao = new Date(C.liberacao);
  var conhecemos = new Date(C.conhecemos);

  // relogio "de mentira" so para teste (?agora=AAAA-MM-DD)
  var desvio = 0;
  var simulado = new URLSearchParams(location.search).get("agora");
  if (simulado) {
    var d = new Date(simulado.length <= 10 ? simulado + "T00:00:00-03:00" : simulado);
    if (!isNaN(d)) desvio = d.getTime() - Date.now();
  }
  function agora() { return Date.now() + desvio; }

  var tela = $("tv-tela");
  var fita = $("fita");
  var msg = $("maquina-msg");
  var estado = "esperando"; // esperando | liberado | rodando | sem-video | tocando

  $("fita-data").textContent = "não assistir antes de " + dataBR(liberacao);

  function dois(n) { return String(n).padStart(2, "0"); }

  function tick() {
    var t = agora();
    var rel = new Date(t);
    $("vcr-relogio").textContent = dois(rel.getHours()) + ":" + dois(rel.getMinutes());

    var total = liberacao - conhecemos;
    var pct = Math.max(0, Math.min(1, (t - conhecemos) / total));
    $("rb-barra").style.width = (pct * 100).toFixed(2) + "%";
    $("rb-pct").textContent = (pct * 100).toFixed(1) + "%";

    if (estado === "esperando") {
      var s = Math.max(0, Math.floor((liberacao - t) / 1000));
      if (s === 0) return libera();
      var dias = Math.floor(s / 86400);
      $("osd-conta").textContent = String(dias).padStart(3, "0") + "D " + dois(Math.floor(s / 3600) % 24) + ":" + dois(Math.floor(s / 60) % 60) + ":" + dois(s % 60);
    }
  }

  function esperando() {
    $("osd-modo").textContent = "■ STOP";
    $("osd-aviso").textContent = "ainda não é a hora";
    $("osd-rodape").textContent = "trancada até " + dataBR(liberacao);
  }

  function libera() {
    estado = "liberado";
    fita.classList.add("liberada");
    fita.querySelector(".fita-selo").textContent = "liberado";
    $("osd-modo").innerHTML = '<span class="osd-pisca">▶ PLAY</span>';
    $("osd-aviso").textContent = "chegou a hora";
    $("osd-conta").textContent = "INSIRA A FITA";
    $("osd-rodape").textContent = "toque na fita lá embaixo";
    msg.textContent = "Agora pode. Toca na fita.";
  }

  /* ---- chiado de TV ---- */
  var chiado = $("tv-chiado").getContext("2d");
  var img = chiado.createImageData(120, 90);
  var animando = false;
  function desenhaChiado() {
    if (!animando) return;
    var px = img.data;
    for (var i = 0; i < px.length; i += 4) {
      var v = Math.random() * 255 | 0;
      px[i] = px[i + 1] = px[i + 2] = v;
      px[i + 3] = 255;
    }
    chiado.putImageData(img, 0, 0);
    requestAnimationFrame(desenhaChiado);
  }
  function liga() { tela.classList.add("chiando"); animando = true; desenhaChiado(); }
  function desliga() { tela.classList.remove("chiando"); animando = false; }

  /* ---- procura o video (so roda depois da data) ---- */
  function procuraVideo() {
    estado = "rodando";
    liga();
    var caixa = $("tv-video");
    caixa.textContent = "";
    var v = document.createElement("video");
    v.setAttribute("playsinline", "");
    v.controls = true;
    v.preload = "metadata";
    var resolvido = false;
    function achou() {
      if (resolvido) return; resolvido = true;
      setTimeout(function () {
        desliga();
        estado = "tocando";
        tela.classList.add("com-video");
        if (window.SOM) window.SOM.pausar();
        var p = v.play();
        if (p && p.catch) p.catch(function () {});
        msg.textContent = "Rodando.";
      }, 900);
    }
    function naoAchou() {
      if (resolvido) return; resolvido = true;
      setTimeout(function () {
        desliga();
        estado = "sem-video";
        caixa.textContent = "";
        $("osd-modo").textContent = "■ STOP";
        $("osd-aviso").textContent = "fita vazia";
        $("osd-conta").textContent = "EM BREVE";
        $("osd-rodape").textContent = "a mensagem ainda será publicada";
        msg.textContent = "A mensagem ainda será publicada. Volta mais tarde e toca na fita de novo.";
        fita.classList.remove("entrando");
      }, 1200);
    }
    v.addEventListener("loadedmetadata", achou);
    v.addEventListener("error", naoAchou);
    setTimeout(naoAchou, 12000);
    // o ?t= evita que o celular lembre de um "nao existe" antigo
    v.src = C.videoMaquina + "?t=" + Date.now();
    caixa.appendChild(v);
  }

  var recusas = [
    "Ainda não, {a}.",
    "Faltam {d} dias. Calma.",
    "A fita tá lacrada.",
    "Vai farmar aura enquanto isso.",
    "Seis... sete... não, ainda não.",
    "Nem adianta sacudir."
  ];
  var nRecusa = 0;

  fita.addEventListener("click", function () {
    if (estado === "esperando") {
      fita.classList.remove("treme");
      void fita.offsetWidth;
      fita.classList.add("treme");
      if (navigator.vibrate) navigator.vibrate(80);
      var dias = Math.ceil((liberacao - agora()) / 86400000);
      msg.textContent = recusas[nRecusa++ % recusas.length].replace("{a}", C.apelido).replace("{d}", dias);
      return;
    }
    if (estado === "liberado" || estado === "sem-video") {
      fita.classList.add("entrando");
      msg.textContent = "Lendo a fita...";
      setTimeout(procuraVideo, 650);
    }
  });

  if (agora() >= liberacao) libera(); else esperando();
  tick();
  setInterval(tick, 1000);
})();
