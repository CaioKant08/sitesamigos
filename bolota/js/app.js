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

  // texto LED letra por letra (cada letra num <span>)
  function montaLed(alvo, texto) {
    alvo.textContent = "";
    texto.split("").forEach(function (letra) {
      alvo.appendChild(el("span", null, letra === " " ? " " : letra));
    });
    return alvo.children;
  }

  function dataBR(d) {
    return String(d.getDate()).padStart(2, "0") + "." + String(d.getMonth() + 1).padStart(2, "0") + "." + d.getFullYear();
  }
  var MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  function dataExtenso(d) { return d.getDate() + " de " + MESES[d.getMonth()] + " de " + d.getFullYear(); }
  function milhar(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "."); }
  function dois(n) { return String(n).padStart(2, "0"); }

  var reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1. ABERTURA ---------- */
  var letras = montaLed($("ab-apelido"), C.apelido.toUpperCase());
  $("ab-nome").textContent = C.nome;

  var trilho = $("ab-letreiro");
  var itens = C.bordoes.concat([C.apelido]);
  for (var rep = 0; rep < 6; rep++) {
    itens.forEach(function (t) { trilho.appendChild(el("span", null, t + " ✦")); });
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
  var aviso = $("som-aviso"), avisoTempo = 0;

  function avisa(texto) {
    aviso.textContent = texto;
    aviso.classList.add("visivel");
    clearTimeout(avisoTempo);
    avisoTempo = setTimeout(function () { aviso.classList.remove("visivel"); }, 2600);
  }
  function tocar() {
    if (!audio.src) audio.src = C.musica.arquivo;
    var p = audio.play();
    if (p && p.catch) p.catch(function () { botaoSom.classList.remove("tocando"); });
    botaoSom.classList.add("tocando");
  }
  function pausar() { audio.pause(); botaoSom.classList.remove("tocando"); }
  botaoSom.addEventListener("click", function () {
    if (audio.paused) { tocar(); avisa("♪ " + C.musica.titulo + " · " + C.musica.artista); }
    else { pausar(); avisa("música pausada"); }
  });
  window.SOM = { tocar: tocar, pausar: pausar, tocando: function () { return !audio.paused; } };

  $("ab-entrar").addEventListener("click", function () {
    tocar();
    botaoSom.hidden = false;
    var ab = $("abertura");
    ab.classList.add("saindo");
    document.body.classList.remove("trancado");
    document.body.removeAttribute("data-caio-pausa");
    setTimeout(function () { ab.remove(); avisa("♪ " + C.musica.titulo + " · " + C.musica.artista); }, 800);
  });

  /* ---------- 2. LINHA DO TEMPO (album) ---------- */
  function legenda(arquivo) {
    return arquivo.replace(/^(\dano|extra)_/, "").replace(/\.[a-z]+$/i, "")
      .replace(/_destaque$/, "").replace(/-/g, " ").replace(/\s*\d+$/, "");
  }

  var porAno = {};
  C.fotos.forEach(function (f) {
    var m = f.match(/^(\d)ano_/);
    if (!m) return;
    (porAno[m[1]] = porAno[m[1]] || []).push(f);
  });

  var total = 0;
  Object.keys(porAno).forEach(function (a) { total += porAno[a].length; });
  var coladas = 0;
  var aoCompletar = [];
  function contaAlbum() {
    $("album-conta").textContent = coladas + "/" + total;
    if (coladas === total) aoCompletar.forEach(function (f) { f(); });
  }

  var observador = "IntersectionObserver" in window ? new IntersectionObserver(function (entradas) {
    entradas.forEach(function (e) {
      if (e.isIntersecting) { cola(e.target); observador.unobserve(e.target); }
    });
  }, { threshold: 0.6 }) : null;

  function cola(fig) {
    if (fig.classList.contains("colada")) return;
    fig.classList.add("colada");
    coladas++;
    contaAlbum();
  }

  var anos = $("anos");
  var numero = 0;

  Object.keys(porAno).sort().forEach(function (ano) {
    var bloco = el("div", "ano");
    var cab = el("div", "ano-cab");
    cab.appendChild(el("span", "ano-num", ano + "º"));
    var txt = el("div", "ano-txt");
    txt.appendChild(el("small", null, ano + "º ano"));
    txt.appendChild(el("strong", null, C.fases[ano] || ""));
    cab.appendChild(txt);
    var pos = el("span", "ano-conta", "1/" + porAno[ano].length);
    cab.appendChild(pos);
    bloco.appendChild(cab);

    var trilhoAno = el("div", "trilho");
    porAno[ano].forEach(function (arquivo, i) {
      numero++;
      var num = "Nº " + dois(numero);
      var fig = el("button", "fig", num);
      fig.type = "button";
      fig.style.setProperty("--r", [-2.5, 2, -1, 3][numero % 4] + "deg");
      var carta = el("div", "fig-carta");
      var vira = el("div", "fig-vira");

      var frente = el("div", "fig-frente");
      var foto = el("div", "fig-foto");
      var img = new Image();
      img.loading = "lazy";
      img.decoding = "async";
      img.alt = legenda(arquivo);
      img.src = "fotos/" + arquivo;
      img.onload = function () { if (img.naturalHeight > img.naturalWidth) fig.classList.add("retrato"); };
      foto.appendChild(img);
      foto.appendChild(el("span", "fig-num", num));
      frente.appendChild(foto);
      frente.appendChild(el("div", "fig-leg", legenda(arquivo)));

      var verso = el("div", "fig-verso");
      verso.appendChild(el("span", "verso-num", num));
      verso.appendChild(el("strong", "verso-leg", legenda(arquivo)));
      verso.appendChild(el("span", "verso-ano", ano + "º ano · " + (C.fases[ano] || "")));
      verso.appendChild(el("span", "verso-total", "figurinha " + numero + " de " + total));
      var amplia = el("span", "verso-amplia", "ampliar foto ↗");
      amplia.addEventListener("click", function (e) { e.stopPropagation(); abreZoom(img.src, img.alt); });
      verso.appendChild(amplia);

      vira.appendChild(frente);
      vira.appendChild(verso);
      carta.appendChild(vira);
      fig.appendChild(carta);
      fig.addEventListener("click", function () {
        if (!fig.classList.contains("colada")) { cola(fig); return; }
        fig.classList.toggle("virada");
      });
      trilhoAno.appendChild(fig);
      if (observador) observador.observe(fig); else cola(fig);
    });

    trilhoAno.addEventListener("scroll", function () {
      var figs = trilhoAno.children, centro = trilhoAno.scrollLeft + trilhoAno.clientWidth / 2, melhor = 0, dist = 1e9;
      for (var k = 0; k < figs.length; k++) {
        var d = Math.abs(figs[k].offsetLeft + figs[k].offsetWidth / 2 - centro);
        if (d < dist) { dist = d; melhor = k; }
      }
      pos.textContent = (melhor + 1) + "/" + figs.length;
    }, { passive: true });

    bloco.appendChild(trilhoAno);
    anos.appendChild(bloco);
  });
  contaAlbum();

  function abreZoom(src, leg) {
    $("zoom-img").src = src;
    $("zoom-leg").textContent = leg;
    $("zoom").hidden = false;
  }
  $("zoom").addEventListener("click", function () { $("zoom").hidden = true; });

  /* ---------- 3. FICHA DO CRAQUE ---------- */
  $("cq-apelido").textContent = C.apelido;
  $("cq-nome").textContent = C.nome;
  $("cq-avatar").getContext("2d").drawImage(PIXEL.paraCanvas("bolota"), 0, 0);
  C.gostos.forEach(function (g) { $("cq-gostos").appendChild(el("li", null, g)); });

  // melhores lances: cada um e um "replay" que roda ao tocar
  C.lances.forEach(function (texto, i) {
    var li = el("li", "lance");
    var cab = el("div", "lance-cab");
    cab.appendChild(el("b", null, "replay " + dois(i + 1)));
    var tempo = el("span", "lance-tempo", "00:00");
    cab.appendChild(tempo);
    li.appendChild(cab);
    var p = el("p", "lance-texto");
    li.appendChild(p);
    var barra = el("div", "lance-barra");
    var fill = el("i");
    barra.appendChild(fill);
    li.appendChild(barra);
    var play = el("button", "lance-play");
    play.type = "button";
    play.innerHTML = "<span>▶</span> ver o replay";
    li.appendChild(play);

    var rodando = false;
    play.addEventListener("click", function () {
      if (rodando) return;
      rodando = true;
      li.classList.add("rodando");
      li.classList.remove("visto");
      p.textContent = "";
      var n = 0, inicio = performance.now(), dur = Math.max(1800, texto.length * 45);
      function passo(t) {
        var f = Math.min(1, (t - inicio) / dur);
        fill.style.width = (f * 100) + "%";
        n = Math.round(f * texto.length);
        p.textContent = texto.slice(0, n);
        tempo.textContent = "00:" + dois(Math.round(f * dur / 1000));
        if (f < 1) requestAnimationFrame(passo);
        else {
          rodando = false;
          li.classList.remove("rodando");
          li.classList.add("visto");
          play.innerHTML = "<span>↺</span> rever";
        }
      }
      requestAnimationFrame(passo);
    });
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
    $("aura-barra").style.width = Math.min(100, (aura % alvo || alvo) / alvo * 100) + "%";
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

  /* ---------- 4. CONTADOR DE AMIZADE (toque troca a unidade) ---------- */
  var inicio = new Date(C.conhecemos);
  $("ct-desde").textContent = dataBR(inicio);
  var placar = $("placar");
  var modo = 0;
  var MODOS = [
    function (s) {
      return [
        [Math.floor(s / 86400), "dias", true],
        [dois(Math.floor(s / 3600) % 24), "horas"],
        [dois(Math.floor(s / 60) % 60), "min"],
        [dois(s % 60), "seg"]
      ];
    },
    function (s) {
      return [[milhar(Math.floor(s / 3600)), "horas de amizade", true], [dois(Math.floor(s / 60) % 60), "min"], [dois(s % 60), "seg"]];
    },
    function (s) {
      var min = Math.floor(s / 60);
      return [[milhar(Math.floor(min / 90)), "partidas de 90 minutos", true], [min % 90, "min de acréscimo"], [dois(s % 60), "seg"]];
    }
  ];
  var celulas = [];
  function montaPlacar() {
    placar.textContent = "";
    celulas = [];
    var s = Math.max(0, Math.floor((Date.now() - inicio.getTime()) / 1000));
    MODOS[modo](s).forEach(function (c) {
      var cel = el("span", "placar-cel" + (c[2] ? " placar-grande" : ""));
      var num = el("b", "led led-vermelho");
      cel.appendChild(num);
      cel.appendChild(el("span", "placar-rot", c[1]));
      placar.appendChild(cel);
      celulas.push(num);
    });
    placar.className = "placar modo-" + modo;
    atualizaContador();
  }
  function atualizaContador() {
    var s = Math.max(0, Math.floor((Date.now() - inicio.getTime()) / 1000));
    MODOS[modo](s).forEach(function (c, i) { if (celulas[i]) celulas[i].textContent = c[0]; });
  }
  placar.addEventListener("click", function () {
    modo = (modo + 1) % MODOS.length;
    placar.classList.add("trocando");
    setTimeout(function () { montaPlacar(); placar.classList.remove("trocando"); }, 160);
  });
  montaPlacar();
  setInterval(atualizaContador, 1000);

  /* ---------- 6. JOGO (capa) ---------- */
  (function capa() {
    var c = $("capa-jogo").getContext("2d");
    c.imageSmoothingEnabled = false;
    c.fillStyle = "#0b0b14"; c.fillRect(0, 0, 64, 48);
    c.fillStyle = "#1a1a2a";
    for (var y = 2; y < 40; y += 4) for (var x = (y % 8) ? 2 : 0; x < 64; x += 4) c.fillRect(x, y, 1, 1);
    c.fillStyle = "#e3131b"; c.fillRect(0, 44, 64, 4);
    c.fillStyle = "#0a0a0c"; c.fillRect(0, 46, 64, 1);
    c.drawImage(PIXEL.paraCanvas("bolotaBoca"), 22, 20);
    c.drawImage(PIXEL.paraCanvas("blob"), 6, 6);
    c.drawImage(PIXEL.paraCanvas("pizza"), 27, 3);
    c.drawImage(PIXEL.paraCanvas("ozempic"), 50, 12);
    c.drawImage(PIXEL.paraCanvas("olhao"), 46, 30);
  })();

  /* ---------- 8. FIM ---------- */
  montaLed($("fim-led"), "FIM");
  $("fim-frase").textContent = C.despedida;
  if (C.assinatura) $("fim-assina").textContent = "— " + C.assinatura;
  var albumFinal = $("album-final");
  C.fotos.forEach(function (f, i, todas) {
    var mini = new Image();
    mini.src = "fotos/" + f;
    mini.alt = "";
    mini.loading = "lazy";
    var ang = (i - (todas.length - 1) / 2) * (60 / Math.max(1, todas.length - 1));
    mini.style.setProperty("--ang", ang + "deg");
    mini.style.setProperty("--i", i);
    albumFinal.appendChild(mini);
  });
  function textoAlbum() {
    $("fim-album").textContent = coladas === total
      ? "álbum completo · " + total + "/" + total + " figurinhas"
      : coladas + " de " + total + " figurinhas coladas";
  }
  aoCompletar.push(textoAlbum);
  var obsFim = "IntersectionObserver" in window ? new IntersectionObserver(function (e) {
    if (e[0].isIntersecting) { textoAlbum(); albumFinal.classList.add("aberto"); }
  }, { threshold: 0.3 }) : null;
  if (obsFim) obsFim.observe($("fim")); else albumFinal.classList.add("aberto");
  textoAlbum();
  $("fim-topo").addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });

  window.UTIL = { el: el, dataBR: dataBR, dataExtenso: dataExtenso, legenda: legenda, dois: dois };
})();
