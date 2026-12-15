/* VIOLAO: escolhe o acorde e passa o dedo nas cordas.
   O som e gerado na hora (algoritmo de corda dedilhada), sem arquivos de audio. */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var el = window.UTIL.el;
  $("vl-apelido").textContent = window.CONTEUDO.apelido;

  // cordas soltas, da 6a (mais grossa, Mi grave) para a 1a (Mi agudo)
  var SOLTAS = [82.41, 110.0, 146.83, 196.0, 246.94, 329.63];
  // casas de cada corda; null = corda abafada
  var ACORDES = [
    { nome: "G", fala: "sol", casas: [3, 2, 0, 0, 0, 3] },
    { nome: "C", fala: "dó", casas: [null, 3, 2, 0, 1, 0] },
    { nome: "D", fala: "ré", casas: [null, null, 0, 2, 3, 2] },
    { nome: "Em", fala: "mi menor", casas: [0, 2, 2, 0, 0, 0] },
    { nome: "Am", fala: "lá menor", casas: [null, 0, 2, 2, 1, 0] }
  ];
  var atual = 0;
  var batidas = 0;

  /* ---- som ---- */
  var ctx = null, cache = {};
  function contexto() {
    if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }
  function corda(freq) {
    var chave = freq.toFixed(2);
    if (cache[chave]) return cache[chave];
    var sr = ctx.sampleRate, dur = 2.6, n = Math.floor(sr * dur);
    var periodo = Math.round(sr / freq);
    var buf = ctx.createBuffer(1, n, sr), y = buf.getChannelData(0);
    var anterior = 0;
    for (var i = 0; i < periodo; i++) { anterior = anterior * 0.5 + (Math.random() * 2 - 1) * 0.5; y[i] = anterior; }
    var perda = 0.4985 + Math.min(0.0011, freq / 400000);
    for (i = periodo; i < n; i++) y[i] = perda * (y[i - periodo] + y[i - periodo + 1]);
    cache[chave] = buf;
    return buf;
  }
  function toca(indice) {
    var casa = ACORDES[atual].casas[indice];
    var linha = linhas[indice];
    linha.classList.remove("vibra"); void linha.offsetWidth; linha.classList.add("vibra");
    if (casa === null) return;
    var c = contexto();
    if (!c) return;
    var fonte = c.createBufferSource(), g = c.createGain();
    fonte.buffer = corda(SOLTAS[indice] * Math.pow(2, casa / 12));
    g.gain.value = 0.32;
    fonte.connect(g); g.connect(c.destination);
    fonte.start();
    abaixaMusica();
  }

  // abaixa a musica do site enquanto ele toca
  var musica = document.getElementById("musica"), volta = 0;
  function abaixaMusica() {
    if (musica.paused) return;
    musica.volume = 0.25;
    clearTimeout(volta);
    volta = setTimeout(function () { musica.volume = 1; }, 2500);
  }

  /* ---- acordes ---- */
  var caixa = $("acordes");
  ACORDES.forEach(function (a, i) {
    var b = el("button", "acorde" + (i === 0 ? " ativo" : ""));
    b.type = "button";
    b.appendChild(el("b", null, a.nome));
    b.appendChild(el("small", null, a.fala));
    b.addEventListener("click", function () {
      atual = i;
      Array.prototype.forEach.call(caixa.children, function (x, k) { x.classList.toggle("ativo", k === i); });
      marcaAbafadas();
    });
    caixa.appendChild(b);
  });

  /* ---- cordas ---- */
  var braco = $("braco");
  var linhas = [];
  for (var i = 0; i < 6; i++) {
    var l = el("div", "corda");
    l.style.setProperty("--g", (3.4 - i * 0.45) + "px");
    l.style.top = (12 + i * 15.2) + "%";
    l.appendChild(el("span", "corda-x", "x"));
    braco.appendChild(l);
    linhas.push(l);
  }
  function marcaAbafadas() {
    linhas.forEach(function (l, k) { l.classList.toggle("abafada", ACORDES[atual].casas[k] === null); });
  }
  marcaAbafadas();

  function yDaCorda(k) {
    var r = braco.getBoundingClientRect();
    return r.top + r.height * (12 + k * 15.2) / 100;
  }

  var ultimoY = null, arrastando = false;
  function conta(n) {
    batidas += n;
    var msg = batidas + (batidas === 1 ? " corda tocada" : " cordas tocadas");
    if (batidas >= 67) msg += " · seis sete!";
    else if (batidas >= 30) msg += " · já dá pra tocar no intervalo";
    $("violao-rodape").textContent = msg;
  }

  braco.addEventListener("pointerdown", function (e) {
    arrastando = true;
    ultimoY = e.clientY;
    braco.setPointerCapture(e.pointerId);
    // toque direto numa corda
    for (var k = 0; k < 6; k++) {
      if (Math.abs(yDaCorda(k) - e.clientY) < 12) { toca(k); conta(1); break; }
    }
  });
  braco.addEventListener("pointermove", function (e) {
    if (!arrastando) return;
    var de = Math.min(ultimoY, e.clientY), ate = Math.max(ultimoY, e.clientY);
    var ordem = e.clientY > ultimoY ? [0, 1, 2, 3, 4, 5] : [5, 4, 3, 2, 1, 0];
    var n = 0;
    ordem.forEach(function (k) {
      var y = yDaCorda(k);
      if (y > de && y <= ate) { setTimeout(function () { toca(k); }, n * 12); n++; }
    });
    if (n) conta(n);
    ultimoY = e.clientY;
  });
  function solta() { arrastando = false; ultimoY = null; }
  braco.addEventListener("pointerup", solta);
  braco.addEventListener("pointercancel", solta);
})();
