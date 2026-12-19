/* Ferramentas usadas por todo o site: criar elementos, datas, som, album, foto
   ampliada e contador. O visual fica todo no css/estilo.css. */
(function () {
  var C = window.CONTEUDO;
  var $ = function (id) { return document.getElementById(id); };
  var reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function el(tag, classe, texto) {
    var e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texto != null) e.textContent = texto;
    return e;
  }
  function dois(n) { return String(n).padStart(2, "0"); }
  var MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  function dataExtenso(d) { return d.getDate() + " de " + MESES[d.getMonth()] + " de " + d.getFullYear(); }
  function vibra(ms) { var u = navigator.userActivation; if (navigator.vibrate && (!u || u.hasBeenActive)) navigator.vibrate(ms); }
  function repete(e, classe) { e.classList.remove(classe); void e.offsetWidth; e.classList.add(classe); }
  function rola(e) { e.scrollIntoView({ behavior: reduzido ? "auto" : "smooth", block: "center" }); }

  // prepara um canvas nitido; ajusta() devolve true quando o tamanho mudou
  function tela(cv) {
    var g = cv.getContext("2d"), o = { g: g, w: 0, h: 0 };
    o.ajusta = function () {
      var r = Math.min(2, window.devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight;
      if (!w || (w === o.w && h === o.h)) return false;
      o.w = w; o.h = h;
      cv.width = Math.round(w * r); cv.height = Math.round(h * r);
      g.setTransform(r, 0, 0, r, 0, 0);
      return true;
    };
    return o;
  }
  // chama quadro(dt, t) so enquanto o elemento esta na tela e o jogo esta fechado
  function anima(alvo, quadro) {
    var visivel = false, rodando = false, antes = 0;
    function passo(t) {
      if (!visivel || document.documentElement.classList.contains("jogo-aberto")) { rodando = false; return; }
      var dt = Math.max(0, Math.min(0.05, (t - antes) / 1000));
      antes = t;
      quadro(dt, t / 1000);
      requestAnimationFrame(passo);
    }
    function liga() { if (visivel && !rodando) { rodando = true; antes = performance.now(); requestAnimationFrame(passo); } }
    new IntersectionObserver(function (es) { visivel = es[es.length - 1].isIntersecting; liga(); }, { rootMargin: "60px" }).observe(alvo);
    new MutationObserver(liga).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  }
  // avisa quando a abertura terminou de sair
  function aoEntrar(fn) {
    if (!document.body.hasAttribute("data-caio-pausa")) return fn();
    new MutationObserver(function (m, o) { if (!document.body.hasAttribute("data-caio-pausa")) { o.disconnect(); fn(); } })
      .observe(document.body, { attributes: true, attributeFilter: ["data-caio-pausa"] });
  }
  // fecha a abertura: destrava a pagina, toca a musica e tira a camada
  function entra(espera, saida) {
    var ab = $("abertura");
    if (ab.dataset.saindo) return;
    ab.dataset.saindo = "1";
    setTimeout(tocar, 60);
    setTimeout(function () {
      window.scrollTo(0, 0);
      document.body.classList.remove("trancado");
      ab.classList.add("saindo");
      $("som").hidden = false;
      avisa(nomeMusica);
      setTimeout(function () { ab.remove(); document.body.removeAttribute("data-caio-pausa"); }, saida);
    }, reduzido ? 60 : espera);
  }

  /* ---------- som ---------- */
  var ctx = null, chiado = null;
  // iPhone: trata o som do site como musica (toca mesmo no modo silencioso)
  try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) {}
  function audioCtx() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      var d = (chiado = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)).getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state !== "running") ctx.resume();
    return ctx;
  }
  ["click", "touchend"].forEach(function (ev) {
    document.addEventListener(ev, function () { if (ctx && ctx.state !== "running") ctx.resume(); }, { passive: true });
  });
  function nota(f, dur, vol, tipo, atraso, ate) {
    var a = audioCtx();
    if (!a) return;
    var t = a.currentTime + (atraso || 0), o = a.createOscillator(), g = a.createGain();
    o.type = tipo || "triangle";
    o.frequency.setValueAtTime(f, t);
    if (ate) o.frequency.exponentialRampToValueAtTime(ate, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(a.destination);
    o.start(t); o.stop(t + dur + 0.03);
  }
  // pancada: chiado curto (batida, papel, porta)
  function pancada(vol, corte, dur, filtro, atraso) {
    var a = audioCtx();
    if (!a) return;
    var t = a.currentTime + (atraso || 0), s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = chiado; f.type = filtro || "lowpass"; f.frequency.value = corte;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(a.destination); s.start(t, Math.random() * 0.3, dur + 0.05);
  }

  var audio = $("musica"), botaoSom = $("som"), aviso = $("som-aviso"), avisoTempo = 0, volta = 0;
  function avisa(texto) {
    aviso.textContent = texto;
    aviso.classList.add("visivel");
    clearTimeout(avisoTempo);
    avisoTempo = setTimeout(function () { aviso.classList.remove("visivel"); }, 2600);
  }
  var nomeMusica = "♪ " + C.musica.titulo + ", " + C.musica.artista;
  function tocar() {
    if (!audio.src) audio.src = C.musica.arquivo;
    var p = audio.play();
    if (p && p.catch) p.catch(function () { if (audio.paused) botaoSom.classList.remove("tocando"); });
    botaoSom.classList.add("tocando");
  }
  function pausar() { audio.pause(); botaoSom.classList.remove("tocando"); }
  botaoSom.addEventListener("click", function () {
    if (audio.paused) { tocar(); avisa(nomeMusica); } else { pausar(); avisa("música pausada"); }
  });
  // os brinquedos com som abafam a musica. No iPhone o volume nao muda por codigo, entao pausa e volta
  var pausei = false;
  function abafa(ms) {
    if (audio.paused && !pausei) return;
    audio.volume = 0.18;
    if (audio.volume > 0.5 && !audio.paused) { audio.pause(); pausei = true; }
    clearTimeout(volta);
    volta = setTimeout(function () { audio.volume = 1; if (pausei) { pausei = false; if (botaoSom.classList.contains("tocando")) tocar(); } }, ms || 2600);
  }

  /* ---------- foto ampliada ---------- */
  var caixaZoom = $("zoom"), voltaFoco = null;
  function zoom(i, origem) {
    var f = C.fotos[i];
    $("zoom-img").src = "fotos/" + f[0]; $("zoom-img").alt = f[1]; $("zoom-leg").textContent = f[1];
    caixaZoom.hidden = false; voltaFoco = origem; $("zoom-fecha").focus();
  }
  function fechaZoom() { if (caixaZoom.hidden) return; caixaZoom.hidden = true; if (voltaFoco) voltaFoco.focus({ preventScroll: true }); }
  caixaZoom.addEventListener("click", fechaZoom);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") fechaZoom(); });

  /* ---------- album: trilho que desliza, foto que revela e vira ---------- */
  function album(op) {
    var vistas = {}, cartoes = [], trilho = $("trilho");
    function total() { return Object.keys(vistas).length; }
    C.fotos.forEach(function (f, i) {
      var caixa = el("div", "foto"), vira = el("div", "foto-vira"), frente = el("button", "foto-frente"), img = el("img"), verso = el("div", "foto-verso");
      caixa.style.setProperty("--r", (f[2] / f[3]).toFixed(4));
      frente.type = "button"; frente.setAttribute("aria-label", "Virar a foto: " + f[1]);
      img.src = "fotos/" + f[0]; img.alt = f[1]; img.width = f[2]; img.height = f[3]; img.loading = "lazy";
      var quadro = el("span", "foto-img"); quadro.appendChild(img);
      frente.appendChild(quadro); frente.appendChild(el("span", "foto-leg", f[1]));
      var desvira = el("button", "foto-desvira"); desvira.type = "button"; desvira.setAttribute("aria-label", "Desvirar a foto");
      verso.appendChild(desvira);
      op.verso(i, f, C.fotos.length).forEach(function (n) { verso.appendChild(n); });
      var amplia = el("button", "foto-amplia", "ampliar"); amplia.type = "button";
      amplia.addEventListener("click", function () { zoom(i, amplia); });
      verso.appendChild(amplia); verso.inert = true;
      function troca() { var v = caixa.classList.toggle("virada"); verso.inert = !v; frente.inert = v; op.vira(); }
      frente.addEventListener("click", troca); desvira.addEventListener("click", troca);
      vira.appendChild(frente); vira.appendChild(verso); caixa.appendChild(vira); trilho.appendChild(caixa); cartoes.push(caixa);
    });
    var olho = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var i = cartoes.indexOf(e.target);
        if (!e.isIntersecting || vistas[i]) return;
        vistas[i] = 1; e.target.classList.add("vista"); olho.unobserve(e.target);
        if (op.revela) op.revela(i);
        op.conta(total(), C.fotos.length, vistas);
      });
    }, { threshold: 0.55 });
    op.conta(0, C.fotos.length, vistas);
    aoEntrar(function () { cartoes.forEach(function (c) { olho.observe(c); }); });
  }

  /* ---------- contador de amizade ---------- */
  function contador(aoTrocar) {
    var inicio = new Date(C.conhecemos).getTime(), u = 0;
    function conta() {
      var s = Math.max(0, Math.floor((Date.now() - inicio) / 1000)), x = C.unidades[u];
      $("ct-num").textContent = Math.floor(s / x[0]).toLocaleString("pt-BR"); $("ct-uni").textContent = x[1];
      $("ct-d").textContent = Math.floor(s / 86400).toLocaleString("pt-BR"); $("ct-h").textContent = dois(Math.floor(s / 3600) % 24);
      $("ct-m").textContent = dois(Math.floor(s / 60) % 60); $("ct-s").textContent = dois(s % 60);
    }
    $("ct-toque").addEventListener("click", function () { u = (u + 1) % C.unidades.length; conta(); repete($("ct-num").parentNode, "troca"); vibra(15); if (aoTrocar) aoTrocar(u); });
    $("ct-desde").textContent = "Desde " + dataExtenso(new Date(C.conhecemos)) + ".";
    conta(); setInterval(conta, 1000);
  }

  window.UTIL = { $: $, el: el, dois: dois, dataExtenso: dataExtenso, vibra: vibra, repete: repete, tela: tela, anima: anima, reduzido: reduzido, rola: rola, aoEntrar: aoEntrar, entra: entra, zoom: zoom, album: album, contador: contador };
  window.SOM = { tocar: tocar, pausar: pausar, ctx: audioCtx, chiado: function () { audioCtx(); return chiado; }, nota: nota, pancada: pancada, abafa: abafa, avisa: avisa, tocando: function () { return !audio.paused; } };
})();
