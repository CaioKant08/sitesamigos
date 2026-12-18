/* Ferramentas usadas por todos os arquivos: criar elementos, datas, animacao e som. */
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
  function vibra(ms) { if (navigator.vibrate) navigator.vibrate(ms); }
  function guarda(k, v) { try { localStorage.setItem("sitesamigos-" + C.chave + "-" + k, JSON.stringify(v)); } catch (e) {} }
  function le(k) { try { return JSON.parse(localStorage.getItem("sitesamigos-" + C.chave + "-" + k)); } catch (e) { return null; } }
  function repete(e, classe) { e.classList.remove(classe); void e.offsetWidth; e.classList.add(classe); }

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

  /* ---------- som ---------- */
  var ctx = null;
  // iPhone: trata o som do site como musica (toca mesmo no modo silencioso)
  try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) {}
  function audioCtx() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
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
  // apito de juiz: dois tons agudos tremidos pela bolinha
  function apito(dur, atraso) {
    var a = audioCtx();
    if (!a) return;
    var t = a.currentTime + (atraso || 0), g = a.createGain(), treme = a.createGain(), lfo = a.createOscillator(), lg = a.createGain();
    treme.gain.value = 0.6; lg.gain.value = 0.4; lfo.frequency.value = 38;
    lfo.connect(lg); lg.connect(treme.gain);
    [2780, 2960].forEach(function (f) {
      var o = a.createOscillator();
      o.type = "square"; o.frequency.setValueAtTime(f * 0.9, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.05);
      o.connect(treme); o.start(t); o.stop(t + dur + 0.05);
    });
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.045, t + 0.02);
    g.gain.setValueAtTime(0.045, t + dur * 0.8);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    treme.connect(g); g.connect(a.destination);
    lfo.start(t); lfo.stop(t + dur + 0.05);
  }
  // pancada: chiado curto e grave (chute, pedra)
  function pancada(vol, corte, dur) {
    var a = audioCtx();
    if (!a) return;
    var n = Math.floor(a.sampleRate * dur), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
    var s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = b; f.type = "lowpass"; f.frequency.value = corte; g.gain.value = vol;
    s.connect(f); f.connect(g); g.connect(a.destination); s.start();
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
  // a viola abafa a musica. No iPhone o volume nao muda por codigo, entao pausa e volta
  var pausei = false;
  function abafa() {
    if (audio.paused && !pausei) return;
    audio.volume = 0.2;
    if (audio.volume > 0.5 && !audio.paused) { audio.pause(); pausei = true; }
    clearTimeout(volta);
    volta = setTimeout(function () { audio.volume = 1; if (pausei) { pausei = false; if (botaoSom.classList.contains("tocando")) tocar(); } }, 3000);
  }

  window.UTIL = { $: $, el: el, dois: dois, dataExtenso: dataExtenso, vibra: vibra, guarda: guarda, le: le, repete: repete, tela: tela, anima: anima, reduzido: reduzido };
  window.SOM = {
    tocar: tocar, pausar: pausar, ctx: audioCtx, nota: nota, apito: apito, pancada: pancada, abafa: abafa,
    avisaMusica: function () { avisa(nomeMusica); },
    tocando: function () { return !audio.paused; }
  };
})();
