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

  // escreve texto LED letra por letra (cada letra num <span>)
  function montaLed(alvo, texto) {
    alvo.textContent = "";
    texto.split("").forEach(function (letra) {
      var s = el("span", null, letra === " " ? " " : letra);
      alvo.appendChild(s);
    });
    return alvo.children;
  }

  function dataBR(d) {
    return String(d.getDate()).padStart(2, "0") + "." + String(d.getMonth() + 1).padStart(2, "0") + "." + d.getFullYear();
  }

  var reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1. ABERTURA ---------- */
  var letras = montaLed($("ab-apelido"), C.apelido.toUpperCase());
  $("ab-nome").textContent = C.nome;

  var trilho = $("ab-letreiro");
  var itens = C.bordoes.concat([C.apelido]);
  for (var volta = 0; volta < 2; volta++) {
    for (var rep = 0; rep < 3; rep++) {
      itens.forEach(function (t) { trilho.appendChild(el("span", null, t + " ✦")); });
    }
  }

  Array.prototype.forEach.call(letras, function (s, i) {
    setTimeout(function () { s.classList.add("aceso"); }, reduzido ? 0 : 350 + i * 170);
  });
  function mostra(id) { var e = $(id); if (e) e.classList.add("visivel"); }
  setTimeout(function () { mostra("ab-nome"); }, reduzido ? 0 : 350 + letras.length * 170);
  setTimeout(function () { mostra("ab-entrar"); }, reduzido ? 0 : 700 + letras.length * 170);

  /* ---------- musica ---------- */
  var audio = $("musica");
  var botaoSom = $("som");
  $("som-texto").textContent = C.musica.titulo + " · " + C.musica.artista;

  function tocar() {
    if (!audio.src) audio.src = C.musica.arquivo;
    var p = audio.play();
    if (p && p.catch) p.catch(function () { botaoSom.classList.remove("tocando"); });
    botaoSom.classList.add("tocando");
  }
  function pausar() { audio.pause(); botaoSom.classList.remove("tocando"); }
  botaoSom.addEventListener("click", function () { audio.paused ? tocar() : pausar(); });
  window.SOM = { pausar: pausar };

  $("ab-entrar").addEventListener("click", function () {
    tocar();
    botaoSom.hidden = false;
    var ab = $("abertura");
    ab.classList.add("saindo");
    document.body.classList.remove("trancado");
    setTimeout(function () { ab.remove(); }, 800);
  });

  /* ---------- 2. LINHA DO TEMPO ---------- */
  function legenda(arquivo) {
    return arquivo.replace(/^(\dano|extra)_/, "").replace(/\.[a-z]+$/i, "").replace(/-/g, " ").replace(/\s*\d+$/, "");
  }

  var porAno = {};
  C.fotos.forEach(function (f) {
    var m = f.match(/^(\d)ano_/);
    if (!m) return;
    (porAno[m[1]] = porAno[m[1]] || []).push(f);
  });

  var anos = $("anos");
  var numero = 0;
  var observador = "IntersectionObserver" in window ? new IntersectionObserver(function (entradas) {
    entradas.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add("colada"); observador.unobserve(e.target); }
    });
  }, { threshold: 0.45 }) : null;

  Object.keys(porAno).sort().forEach(function (ano) {
    var bloco = el("div", "ano");
    var cab = el("div", "ano-cab");
    cab.appendChild(el("span", "ano-num", ano + "º"));
    var txt = el("div", "ano-txt");
    txt.appendChild(el("small", null, ano + "º ano"));
    txt.appendChild(el("strong", null, C.fases[ano] || ""));
    cab.appendChild(txt);
    cab.appendChild(el("span", "ano-conta", porAno[ano].length + (porAno[ano].length > 1 ? " figs" : " fig")));
    bloco.appendChild(cab);

    var figs = el("div", "figs");
    porAno[ano].forEach(function (arquivo) {
      numero++;
      var num = "Nº " + String(numero).padStart(2, "0");
      var fig = el("button", "fig", num);
      fig.type = "button";
      var carta = el("div", "fig-carta");
      var foto = el("div", "fig-foto");
      var img = new Image();
      img.loading = "lazy";
      img.decoding = "async";
      img.alt = legenda(arquivo);
      img.src = "fotos/" + arquivo;
      img.onload = function () { if (img.naturalHeight > img.naturalWidth) fig.classList.add("retrato"); };
      foto.appendChild(img);
      foto.appendChild(el("span", "fig-num", num));
      carta.appendChild(foto);
      carta.appendChild(el("div", "fig-leg", legenda(arquivo)));
      fig.appendChild(carta);
      fig.addEventListener("click", function () { if (fig.classList.contains("colada")) abreZoom(img.src, img.alt); });
      figs.appendChild(fig);
      if (observador) observador.observe(fig); else fig.classList.add("colada");
    });
    bloco.appendChild(figs);
    anos.appendChild(bloco);
  });

  function abreZoom(src, leg) {
    $("zoom-img").src = src;
    $("zoom-leg").textContent = leg;
    $("zoom").hidden = false;
  }
  $("zoom").addEventListener("click", function () { $("zoom").hidden = true; });

  /* ---------- 3. FICHA DO CRAQUE ---------- */
  $("cq-apelido").textContent = C.apelido;
  $("cq-nome").textContent = C.nome;
  var av = $("cq-avatar").getContext("2d");
  av.drawImage(PIXEL.paraCanvas("bolota"), 0, 0);
  C.gostos.forEach(function (g) { $("cq-gostos").appendChild(el("li", null, g)); });

  C.lances.forEach(function (texto, i) {
    var li = el("li", "lance");
    var cab = el("div", "lance-cab");
    cab.appendChild(el("b", null, "replay " + String(i + 1).padStart(2, "0")));
    cab.appendChild(el("span", null, "▶ 00:0" + (i + 1) + ":" + String(6 + i).padStart(2, "0")));
    li.appendChild(cab);
    li.appendChild(el("p", null, texto));
    $("lances").appendChild(li);
  });

  // aura-ometro: cada toque soma 1, em 67 explode
  var aura = 0;
  var frasesAura = ["+aura", "+1 aura", "farmando", "resenha", "aura++", "+aura"];
  $("aura-botao").addEventListener("click", function (ev) {
    aura++;
    var visor = $("aura-num");
    visor.textContent = aura;
    var alvo = 67;
    $("aura-barra").style.width = Math.min(100, (aura % alvo || (aura ? alvo : 0)) / alvo * 100) + "%";
    var msg = $("aura-msg");
    if (aura % alvo === 0) {
      visor.classList.add("seis-sete");
      msg.textContent = "SEIS SETE!! aura máxima";
      if (navigator.vibrate) navigator.vibrate([60, 40, 60]);
    } else {
      visor.classList.remove("seis-sete");
      var faltam = alvo - (aura % alvo);
      msg.textContent = faltam <= 10 ? "faltam " + faltam + "..." : aura < 5 ? "isso, continua" : "farmando aura (" + faltam + " pro " + alvo + ")";
    }
    var voa = el("span", "aura-voa", frasesAura[aura % frasesAura.length]);
    var x = ev.clientX || window.innerWidth / 2, y = ev.clientY || window.innerHeight / 2;
    voa.style.left = (x - 30 + (Math.random() * 40 - 20)) + "px";
    voa.style.top = (y - 40) + "px";
    document.body.appendChild(voa);
    setTimeout(function () { voa.remove(); }, 800);
  });

  /* ---------- 4. CONTADOR DE AMIZADE ---------- */
  var inicio = new Date(C.conhecemos);
  $("ct-desde").textContent = dataBR(inicio);
  function atualizaContador() {
    var s = Math.max(0, Math.floor((Date.now() - inicio.getTime()) / 1000));
    $("ct-dias").textContent = Math.floor(s / 86400);
    $("ct-horas").textContent = String(Math.floor(s / 3600) % 24).padStart(2, "0");
    $("ct-min").textContent = String(Math.floor(s / 60) % 60).padStart(2, "0");
    $("ct-seg").textContent = String(s % 60).padStart(2, "0");
  }
  atualizaContador();
  setInterval(atualizaContador, 1000);

  /* ---------- 7. CARTA FINAL ---------- */
  $("cr-para").textContent = C.apelido;
  var caixa = $("carta-video");
  function cartaEmTexto() {
    caixa.textContent = "";
    caixa.appendChild(el("div", "carta-texto", C.cartaTexto));
  }
  if (C.cartaVideo) {
    var v = document.createElement("video");
    v.src = C.cartaVideo;
    if (C.cartaCapa) v.poster = C.cartaCapa;
    v.controls = true;
    v.preload = "none";
    v.setAttribute("playsinline", "");
    v.addEventListener("play", function () { window.SOM.pausar(); });
    v.addEventListener("error", cartaEmTexto);
    caixa.appendChild(v);
  } else {
    cartaEmTexto();
  }

  /* ---------- 8. FIM ---------- */
  montaLed(document.querySelector(".fim-led"), "FIM");
  $("fim-frase").textContent = C.despedida;
  $("fim-topo").addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });

  window.UTIL = { el: el, dataBR: dataBR, legenda: legenda };
})();
