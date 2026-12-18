/* TESTE DE CONSEQUENCIA (d20)
   Escolhe uma acao e rola o dado. Bom senso dele e -20, entao so passa com
   20 natural (critico). O 20 natural sai no maximo ate a 7a rolagem. */
(function () {
  var C = window.CONTEUDO;
  var $ = function (id) { return document.getElementById(id); };
  var el = window.UTIL.el;
  var reduzido = window.UTIL.reduzido;

  var acao = C.testes[0];
  var botoes = [];
  C.testes.forEach(function (t, i) {
    var b = el("button", "acao" + (i === 0 ? " ativa" : ""), t);
    b.type = "button";
    b.setAttribute("aria-pressed", i === 0 ? "true" : "false");
    b.addEventListener("click", function () {
      acao = t;
      botoes.forEach(function (x) { x.classList.toggle("ativa", x === b); x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
    });
    botoes.push(b);
    $("acoes").appendChild(b);
  });

  var d20 = $("d20"), num = $("d20-num"), ver = $("veredito"), rod = $("rodape-dado");
  var rolando = false, testes = 0, falhas = 0, criticos = 0;

  // chacoalhar do dado: estalos curtos de ruido
  function estalo(quando, forca) {
    var a = window.SOM.ctx(); if (!a) return;
    var dur = 0.03, n = Math.floor(a.sampleRate * dur);
    var buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
    var src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    src.buffer = buf;
    f.type = "bandpass"; f.frequency.value = 1800 + Math.random() * 1600; f.Q.value = 3;
    g.gain.value = forca;
    src.connect(f).connect(g).connect(a.destination);
    src.start(a.currentTime + quando);
  }
  function acorde(freqs, tipo) {
    var a = window.SOM.ctx(); if (!a) return;
    freqs.forEach(function (fr, i) {
      var o = a.createOscillator(), g = a.createGain(), t = a.currentTime + i * 0.08;
      o.type = tipo; o.frequency.value = fr;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.08, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
      o.connect(g).connect(a.destination);
      o.start(t); o.stop(t + 0.65);
    });
  }

  d20.addEventListener("click", function () {
    if (rolando) return;
    rolando = true;
    testes++;
    window.SOM.abaixa(1500);
    var resultado = (criticos === 0 && testes >= 7) ? 20 : 1 + Math.floor(Math.random() * 20);
    d20.className = "d20 rolando";
    ver.className = "veredito";
    ver.textContent = "rolando “" + acao + "”...";
    $("r-dado").textContent = "…"; $("r-total").textContent = "…";
    for (var k = 0; k < 7; k++) estalo(k * 0.11 + Math.random() * 0.03, 0.5 - k * 0.05);
    var trocas = 0;
    // os numeros vao passando cada vez mais devagar, como um dado parando
    (function gira() {
      if (++trocas > (reduzido ? 1 : 11)) return mostra(resultado);
      num.textContent = 1 + Math.floor(Math.random() * 20);
      setTimeout(gira, 40 + trocas * trocas * 1.5);
    })();
  });

  function mostra(n) {
    num.textContent = n;
    $("r-dado").textContent = n;
    $("r-total").textContent = n - 20;
    d20.className = "d20 pousou";
    if (n === 20) {
      criticos++;
      d20.classList.add("critico");
      ver.className = "veredito critico";
      ver.textContent = "20 NATURAL em “" + acao + "”! Passou no teste... e fez merda mesmo assim.";
      window.EFEITOS.faiscas(d20, 26);
      acorde([523, 659, 784, 1047], "triangle");
      if (navigator.vibrate) navigator.vibrate([50, 40, 50, 40, 120]);
    } else {
      falhas++;
      d20.classList.add(n === 1 ? "um" : "falhou");
      ver.className = "veredito falha";
      ver.textContent = n === 1
        ? "Tirou 1 em “" + acao + "”. Óbvio."
        : "Falhou em “" + acao + "”. Total " + (n - 20) + ". Normal.";
      acorde([196, 185, 175], "sawtooth");
      if (navigator.vibrate) navigator.vibrate(60);
    }
    rod.textContent = testes + (testes === 1 ? " teste" : " testes") + " · " + falhas + (falhas === 1 ? " falha" : " falhas") +
      (criticos ? " · " + criticos + (criticos === 1 ? " crítico" : " críticos") : " · nenhum crítico ainda");
    rolando = false;
  }
})();
