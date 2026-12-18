/* Monta o site a partir do conteudo.js */
(function () {
  var C = window.CONTEUDO;
  var $ = function (id) { return document.getElementById(id); };

  function el(tag, classe, texto) {
    var e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texto != null) e.textContent = texto;
    return e;
  }
  function dois(n) { return String(n).padStart(2, "0"); }
  function dataBR(d) { return dois(d.getDate()) + "." + dois(d.getMonth() + 1) + "." + d.getFullYear(); }
  var MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  function dataExtenso(d) { return d.getDate() + " de " + MESES[d.getMonth()] + " de " + d.getFullYear(); }
  function milhar(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "."); }
  function legenda(arquivo) {
    return arquivo.replace(/^\d+_/, "").replace(/^(\dano|extra)_/, "").replace(/\.[a-z]+$/i, "")
      .replace(/_destaque$/, "").replace(/-/g, " ").replace(/\s*\d+$/, "").trim();
  }
  var reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- som gerado na hora (Web Audio), compartilhado ---------- */
  var ctx = null;
  // iPhone: trata o som do site como musica (toca mesmo no modo silencioso)
  try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) {}
  function audioCtx() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  /* ---------- 1. ABERTURA ---------- */
  $("ab-apelido").textContent = C.apelido.toUpperCase();
  $("ab-nome").textContent = C.nome;
  var faixa = $("ab-faixa");
  var itens = ["confidencial"].concat(C.bordoes);
  for (var rep = 0; rep < 4; rep++) {
    itens.forEach(function (t) { faixa.appendChild(el("span", null, t + " ✦")); });
  }
  setTimeout(function () { var b = $("ab-entrar"); if (b) b.classList.add("visivel"); }, reduzido ? 0 : 1500);

  /* ---------- musica ---------- */
  var audio = $("musica");
  var botaoSom = $("som");
  var aviso = $("som-aviso"), avisoTempo = 0;
  function avisa(texto) {
    aviso.textContent = texto;
    aviso.classList.add("visivel");
    clearTimeout(avisoTempo);
    avisoTempo = setTimeout(function () { aviso.classList.remove("visivel"); }, 2600);
  }
  var nomeMusica = "♪ " + C.musica.titulo + " · " + C.musica.artista;
  function tocar() {
    if (!audio.src) audio.src = C.musica.arquivo;
    audio.volume = 1;
    var p = audio.play();
    if (p && p.catch) p.catch(function () { botaoSom.classList.remove("tocando"); });
    botaoSom.classList.add("tocando");
  }
  function pausar() { audio.pause(); botaoSom.classList.remove("tocando"); }
  botaoSom.addEventListener("click", function () {
    if (audio.paused) { tocar(); avisa(nomeMusica); }
    else { pausar(); avisa("música pausada"); }
  });
  // abaixa a musica enquanto um efeito toca
  var abaixaTempo = 0;
  function abaixa(ms) {
    if (audio.paused) return;
    audio.volume = 0.25;
    clearTimeout(abaixaTempo);
    abaixaTempo = setTimeout(function () { audio.volume = 1; }, ms || 1500);
  }
  window.SOM = { tocar: tocar, pausar: pausar, tocando: function () { return !audio.paused; }, abaixa: abaixa, ctx: audioCtx };

  // trocou de aplicativo ou bloqueou a tela: a musica para, e volta junto com ele
  var voltaTocando = false;
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) { voltaTocando = !audio.paused; if (voltaTocando) pausar(); }
    else if (voltaTocando) { voltaTocando = false; tocar(); }
  });

  // pedra rachando: dois estalos de ruido grave
  function somDeRacha() {
    var a = audioCtx(); if (!a) return;
    [0, 0.4].forEach(function (quando, k) {
      var dur = k ? 0.5 : 0.12, n = Math.floor(a.sampleRate * dur);
      var buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
      for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.5);
      var src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
      src.buffer = buf;
      f.type = "lowpass"; f.frequency.value = k ? 700 : 2400;
      g.gain.value = k ? 0.7 : 0.35;
      src.connect(f).connect(g).connect(a.destination);
      src.start(a.currentTime + quando);
    });
  }

  $("ab-entrar").addEventListener("click", function () {
    tocar();
    audioCtx();
    botaoSom.hidden = false;
    $("ab-entrar").disabled = true;
    somDeRacha();
    if (navigator.vibrate) navigator.vibrate([30, 60, 90]);
    window.EFEITOS.quebra($("abertura"), function () {
      document.body.classList.remove("trancado");
      document.body.removeAttribute("data-caio-pausa");
      avisa(nomeMusica);
    });
  });

  /* ---------- 2a. TRES ANOS (tarjas) ---------- */
  [1, 2, 3].forEach(function (ano) {
    var frase = C.fases && C.fases[ano];
    if (!frase) return;
    var li = el("li", "ano");
    var cab = el("div", "ano-cab");
    cab.appendChild(el("span", "ano-num", ano + "º ano"));
    cab.appendChild(el("span", "ano-status", "classificado"));
    li.appendChild(cab);
    var linha = el("button", "tarjado");
    linha.type = "button";
    linha.appendChild(el("span", "tarjado-texto", frase));
    linha.appendChild(el("span", "tarja", "████ confidencial ████"));
    linha.addEventListener("click", function () {
      if (li.classList.contains("aberto")) return;
      li.classList.add("aberto");
      cab.lastChild.textContent = "desclassificado";
      if (navigator.vibrate) navigator.vibrate(25);
    });
    li.appendChild(linha);
    $("anos-lista").appendChild(li);
  });

  /* ---------- 2b. ALBUM (evidencias) ---------- */
  var fotos = C.fotos.slice();
  var total = fotos.length;
  var reveladas = 0;
  var aoCompletar = [];
  function contaAlbum() {
    $("album-conta").textContent = reveladas + "/" + total;
    if (reveladas === total) aoCompletar.forEach(function (f) { f(); });
  }
  var observador = "IntersectionObserver" in window ? new IntersectionObserver(function (entradas) {
    entradas.forEach(function (e) {
      if (e.isIntersecting) { revela(e.target); observador.unobserve(e.target); }
    });
  }, { threshold: 0.6 }) : null;
  function revela(fig) {
    if (fig.classList.contains("revelada")) return;
    fig.classList.add("revelada");
    reveladas++;
    contaAlbum();
  }

  // com mais de 12 fotos, divide em dois lotes
  var lotes = total > 12 ? [fotos.slice(0, Math.ceil(total / 2)), fotos.slice(Math.ceil(total / 2))] : [fotos];
  var nomesLote = ["lote A", "lote B"];
  var numero = 0;
  lotes.forEach(function (lista, l) {
    var bloco = el("div", "lote");
    var cab = el("div", "lote-cab");
    cab.appendChild(el("span", "lote-nome", lotes.length > 1 ? nomesLote[l] : "lote único"));
    var pos = el("span", "lote-conta", "1/" + lista.length);
    cab.appendChild(pos);
    bloco.appendChild(cab);

    var trilho = el("div", "trilho");
    lista.forEach(function (arquivo) {
      numero++;
      var num = "Nº " + dois(numero);
      var leg = legenda(arquivo);
      var fig = el("button", "evid");
      fig.type = "button";
      fig.setAttribute("aria-label", "Evidência " + numero + ": " + leg);
      fig.style.setProperty("--r", [-2, 1.5, -1, 2.5][numero % 4] + "deg");
      var vira = el("div", "evid-vira");

      var frente = el("div", "evid-frente");
      var foto = el("div", "evid-foto");
      var img = new Image();
      img.loading = "lazy";
      img.decoding = "async";
      img.alt = leg;
      img.src = "fotos/" + arquivo;
      img.onload = function () { if (img.naturalHeight > img.naturalWidth) fig.classList.add("retrato"); };
      foto.appendChild(img);
      frente.appendChild(foto);
      var etiq = el("div", "evid-etiqueta");
      etiq.appendChild(el("span", null, num));
      etiq.appendChild(el("b", null, leg));
      frente.appendChild(etiq);
      frente.appendChild(el("span", "evid-clipe"));

      var verso = el("div", "evid-verso");
      verso.appendChild(el("span", "verso-num", "evidência " + num));
      verso.appendChild(el("strong", "verso-leg", leg));
      verso.appendChild(el("span", "verso-carimbo", "anexado ao arquivo"));
      verso.appendChild(el("span", "verso-total", numero + " de " + total));
      var amplia = el("span", "verso-amplia", "ampliar foto ↗");
      amplia.addEventListener("click", function (e) { e.stopPropagation(); abreZoom(img.src, leg); });
      verso.appendChild(amplia);

      vira.appendChild(frente);
      vira.appendChild(verso);
      fig.appendChild(vira);
      fig.addEventListener("click", function () {
        if (!fig.classList.contains("revelada")) { revela(fig); return; }
        fig.classList.toggle("virada");
      });
      trilho.appendChild(fig);
      if (observador) observador.observe(fig); else revela(fig);
    });

    var agendado = false;
    function centraliza() {
      agendado = false;
      var figs = trilho.children, centro = trilho.scrollLeft + trilho.clientWidth / 2, melhor = 0, dist = 1e9;
      for (var k = 0; k < figs.length; k++) {
        var d = Math.abs(figs[k].offsetLeft + figs[k].offsetWidth / 2 - centro);
        if (d < dist) { dist = d; melhor = k; }
      }
      for (k = 0; k < figs.length; k++) figs[k].classList.toggle("centro", k === melhor);
      pos.textContent = (melhor + 1) + "/" + figs.length;
    }
    trilho.addEventListener("scroll", function () {
      if (!agendado) { agendado = true; requestAnimationFrame(centraliza); }
    }, { passive: true });
    trilho.firstChild.classList.add("centro");

    bloco.appendChild(trilho);
    $("lotes").appendChild(bloco);
  });
  contaAlbum();

  function abreZoom(src, leg) {
    $("zoom-img").src = src;
    $("zoom-leg").textContent = leg;
    focoAntes = document.activeElement;
    $("zoom").hidden = false;
    $("zoom-fechar").focus({ preventScroll: true });
  }
  var focoAntes = null;
  function fechaZoom() {
    if ($("zoom").hidden) return;
    $("zoom").hidden = true;
    if (focoAntes) focoAntes.focus({ preventScroll: true });
  }
  $("zoom").addEventListener("click", fechaZoom);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") fechaZoom(); });

  /* ---------- 3. FICHA DO AGENTE ---------- */
  var inicio = new Date(C.conhecemos);
  var destaque = C.fotos.filter(function (f) { return /_destaque\./.test(f); })[0] || C.fotos[0];
  $("ag-apelido").textContent = C.apelido;
  $("ag-nome").textContent = C.nome;
  $("ag-desde").textContent = dataBR(inicio);
  $("ag-contato").textContent = "“" + C.primeiroContato + "”";
  C.gostos.forEach(function (g) { $("ag-gostos").appendChild(el("li", null, g)); });
  var fotoAg = $("ag-foto");
  var imgAg = new Image();
  imgAg.src = "fotos/" + destaque;
  imgAg.alt = "";
  imgAg.loading = "lazy";
  fotoAg.appendChild(imgAg);
  fotoAg.appendChild(el("span", "ficha-foto-leg", legenda(destaque)));
  fotoAg.addEventListener("click", function () { abreZoom(imgAg.src, legenda(destaque)); });

  // medidor de exposicao enche quando a ficha aparece
  var medidor = document.querySelector(".ficha-medidor");
  if ("IntersectionObserver" in window) {
    var obsMed = new IntersectionObserver(function (e) {
      if (e[0].isIntersecting) { medidor.classList.add("cheio"); obsMed.disconnect(); }
    }, { threshold: 0.8 });
    obsMed.observe(medidor);
  } else medidor.classList.add("cheio");

  /* ---------- 3. INCIDENTES (tarja que sai ao tocar) ---------- */
  C.incidentes.forEach(function (inc, i) {
    var li = el("li", "incidente");
    var cab = el("div", "inc-cab");
    cab.appendChild(el("b", null, "incidente " + dois(i + 1)));
    cab.appendChild(el("span", null, inc.ano || ""));
    li.appendChild(cab);

    var doc = el("button", "inc-doc");
    doc.type = "button";
    var texto = el("p", "inc-texto");
    doc.appendChild(texto);
    var camadas = inc.censura
      ? ["toque pra desclassificar", "ainda censurado, toca de novo"]
      : ["toque pra desclassificar"];
    var tarjas = camadas.map(function (t, k) {
      var tj = el("span", "inc-tarja", t);
      tj.style.zIndex = 10 - k;
      if (k > 0) tj.classList.add("inc-tarja-2");
      doc.appendChild(tj);
      return tj;
    });
    li.appendChild(doc);
    var rod = el("div", "inc-rodape");
    var status = el("span", "inc-status", "status: classificado");
    rod.appendChild(status);
    li.appendChild(rod);

    var passo = 0, digitando = false;
    doc.addEventListener("click", function () {
      if (digitando) return;
      if (passo < tarjas.length) {
        tarjas[passo].classList.add("rasgada");
        passo++;
        if (navigator.vibrate) navigator.vibrate(30);
        if (passo < tarjas.length) { status.textContent = "status: ainda censurado"; return; }
        digita();
        return;
      }
      digita();
    });
    function digita() {
      digitando = true;
      li.classList.add("lendo");
      status.textContent = inc.segredo ? "status: censurado pra sempre" : "status: desclassificado";
      texto.textContent = "";
      var escrito = el("span", "inc-escrito"), resto = el("span", "inc-resto", inc.texto);
      texto.appendChild(escrito); texto.appendChild(resto);
      var n = 0, inicioT = performance.now(), dur = reduzido ? 1 : Math.max(1400, inc.texto.length * 40);
      (function quadro(t) {
        var f = Math.min(1, (t - inicioT) / dur);
        n = Math.round(f * inc.texto.length);
        escrito.textContent = inc.texto.slice(0, n);
        resto.textContent = inc.texto.slice(n);
        if (f < 1) requestAnimationFrame(quadro);
        else {
          digitando = false;
          li.classList.remove("lendo");
          li.classList.add("lido");
          status.textContent = inc.segredo ? "status: censurado pra sempre" : "consequência pra ele: nenhuma · toca pra ler de novo";
        }
      })(performance.now());
    }
    $("incidentes").appendChild(li);
  });

  /* ---------- 4. CONTADOR ---------- */
  $("ct-desde").textContent = dataBR(inicio);
  var placar = $("placar");
  var modo = 0;
  var duracaoMusica = 157; // segundos da musica do site
  var MODOS = [
    function (s) {
      return [[milhar(Math.floor(s / 86400)), "dias", true], [dois(Math.floor(s / 3600) % 24), "horas"], [dois(Math.floor(s / 60) % 60), "min"], [dois(s % 60), "seg"]];
    },
    function (s) {
      return [[milhar(Math.floor(s / 14400)), "sessões de RPG de 4 horas", true], [Math.floor(s / 60) % 240, "min da próxima"], [dois(s % 60), "seg"]];
    },
    function (s) {
      return [[milhar(Math.floor(s / duracaoMusica)), "vezes “" + C.musica.titulo + "” seguidas", true], [dois(s % duracaoMusica), "seg da atual"]];
    }
  ];
  var celulas = [];
  function segundos() { return Math.max(0, Math.floor((Date.now() - inicio.getTime()) / 1000)); }
  function montaPlacar() {
    placar.textContent = "";
    celulas = [];
    MODOS[modo](segundos()).forEach(function (c) {
      var cel = el("span", "placar-cel" + (c[2] ? " placar-grande" : ""));
      var num = el("b", "placar-num prata");
      cel.appendChild(num);
      cel.appendChild(el("span", "placar-rot", c[1]));
      placar.appendChild(cel);
      celulas.push(num);
    });
    atualizaContador();
  }
  function atualizaContador() {
    MODOS[modo](segundos()).forEach(function (c, i) { if (celulas[i]) celulas[i].textContent = c[0]; });
  }
  placar.addEventListener("click", function () {
    modo = (modo + 1) % MODOS.length;
    placar.classList.add("trocando");
    setTimeout(function () { montaPlacar(); placar.classList.remove("trocando"); }, 180);
  });
  function fixaAltura() {
    var atual = modo, maior = 0;
    placar.style.minHeight = "";
    for (modo = 0; modo < MODOS.length; modo++) { montaPlacar(); maior = Math.max(maior, placar.offsetHeight); }
    modo = atual;
    montaPlacar();
    placar.style.minHeight = maior + "px";
  }
  fixaAltura();
  var larguraAntes = window.innerWidth;
  window.addEventListener("resize", function () {
    if (window.innerWidth !== larguraAntes) { larguraAntes = window.innerWidth; fixaAltura(); }
  });
  setInterval(atualizaContador, 1000);

  /* ---------- 8. ENCERRAMENTO ---------- */
  $("fim-frase").textContent = C.despedida;
  if (C.assinatura) $("fim-assina").textContent = "— " + C.assinatura;
  var albumFinal = $("album-final");
  C.fotos.forEach(function (f, i, todas) {
    var mini = new Image();
    mini.src = "fotos/" + f;
    mini.alt = "";
    mini.loading = "lazy";
    var ang = (i - (todas.length - 1) / 2) * (56 / Math.max(1, todas.length - 1));
    mini.style.setProperty("--ang", ang + "deg");
    mini.style.setProperty("--i", i);
    albumFinal.appendChild(mini);
  });
  function textoAlbum() {
    $("fim-album").textContent = reveladas === total
      ? "arquivo completo · " + total + "/" + total + " evidências"
      : reveladas + " de " + total + " evidências reveladas";
  }
  aoCompletar.push(textoAlbum);
  var obsFim = "IntersectionObserver" in window ? new IntersectionObserver(function (e) {
    if (e[0].isIntersecting) { textoAlbum(); albumFinal.classList.add("aberto"); }
  }, { threshold: 0.3 }) : null;
  if (obsFim) obsFim.observe($("fim")); else albumFinal.classList.add("aberto");
  textoAlbum();
  $("fim-topo").addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });

  window.UTIL = { el: el, dataBR: dataBR, dataExtenso: dataExtenso, legenda: legenda, dois: dois, reduzido: reduzido };
})();
