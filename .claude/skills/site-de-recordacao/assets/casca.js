/* CASCA DO JOGO: o que todo jogo do projeto precisa e nao muda de um pro outro.
   Telas, pausa, som, laco de 60 quadros, derrotas/ajuda e a conversa com o site.
   Cada jogo chama CASCA.liga({...}) com as suas regras. */
(function () {
  var CFG = window.JOGO_CONFIG, dentro = window.parent !== window;
  var $ = function (id) { return document.getElementById(id); };
  var tela = $("tela"), g = tela.getContext("2d"), jogo = null;
  var W = 0, H = 0, estado = "inicio", depois = null, ajuda = false, antes = 0, sobra = 0;
  var chave = "jogo-" + CFG.chave, derrotas = 0, mudo = false;
  try { derrotas = +localStorage.getItem(chave + "-derrotas") || 0; mudo = localStorage.getItem(chave + "-mudo") === "1"; } catch (e) {}
  function grava(k, v) { try { localStorage.setItem(chave + "-" + k, v); } catch (e) {} }
  function manda(tipo, mais) {
    if (dentro) window.parent.postMessage(Object.assign({ origem: "jogo", tipo: tipo }, mais || {}), "*");
  }

  /* ---------- som: tudo gerado na hora ---------- */
  var ctx = null, saida = null, chiado = null;
  try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) {}
  function acorda() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      saida = ctx.createGain(); saida.gain.value = mudo ? 0 : 0.55;
      var comp = ctx.createDynamicsCompressor();
      saida.connect(comp); comp.connect(ctx.destination);
      var n = ctx.sampleRate, d = (chiado = ctx.createBuffer(1, n, n)).getChannelData(0);
      for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state !== "running" && estado !== "pausa" && !document.hidden) ctx.resume().catch(function () {});
    return ctx;
  }
  function dorme() { if (ctx && ctx.state === "running") ctx.suspend().catch(function () {}); }
  var SOM = {
    ctx: function () { return ctx; },
    agora: function () { return ctx ? ctx.currentTime : 0; },
    // f: hertz, d: segundos, v: volume, op: {tipo, ate, em, corte}
    nota: function (f, d, v, op) {
      if (!ctx || mudo) return;
      op = op || {};
      var t = op.em || ctx.currentTime + (op.atraso || 0), o = ctx.createOscillator(), a = ctx.createGain(), fim = a;
      o.type = op.tipo || "triangle"; o.frequency.setValueAtTime(f, t);
      if (op.ate) o.frequency.exponentialRampToValueAtTime(op.ate, t + d);
      a.gain.setValueAtTime(0.0001, t); a.gain.linearRampToValueAtTime(v, t + 0.006); a.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(a);
      if (op.corte) { fim = ctx.createBiquadFilter(); fim.type = "lowpass"; fim.frequency.value = op.corte; a.connect(fim); }
      fim.connect(saida); o.start(t); o.stop(t + d + 0.02);
    },
    ruido: function (d, v, op) {
      if (!ctx || mudo) return;
      op = op || {};
      var t = op.em || ctx.currentTime + (op.atraso || 0), s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), a = ctx.createGain();
      s.buffer = chiado; f.type = op.filtro || "lowpass"; f.frequency.setValueAtTime(op.corte || 900, t);
      if (op.ate) f.frequency.exponentialRampToValueAtTime(op.ate, t + d);
      a.gain.setValueAtTime(v, t); a.gain.exponentialRampToValueAtTime(0.0001, t + d);
      s.connect(f); f.connect(a); a.connect(saida); s.start(t, Math.random() * 0.5, d + 0.05);
    },
    melodia: function (notas, passo, v, tipo) { notas.forEach(function (n, i) { if (n) SOM.nota(n, passo * 1.7, v || 0.2, { tipo: tipo || "square", atraso: i * passo }); }); },
    saida: function () { return saida; },
    mudo: function () { return mudo; }
  };
  function icone() { $("b-som").classList.toggle("mudo", mudo); $("b-som").setAttribute("aria-label", mudo ? "Ligar o som" : "Desligar o som"); }
  function vibra(p) { var u = navigator.userActivation; if (navigator.vibrate && (!u || u.hasBeenActive)) { try { navigator.vibrate(p); } catch (e) {} } }

  /* ---------- telas ---------- */
  function mostra(nome) {
    estado = nome;
    document.body.dataset.estado = nome;
    ["inicio", "fase", "pausa", "perdeu", "venceu"].forEach(function (n) { $("t-" + n).hidden = n !== nome; });
    if (nome === "jogando") { antes = 0; sobra = 0; acorda(); }
  }
  function pausa() {
    if (estado !== "jogando") return;
    mostra("pausa"); dorme();
  }
  function fase(o, fn) {
    $("fase-cima").textContent = o.cima || "";
    $("fase-titulo").textContent = o.titulo;
    $("fase-texto").textContent = o.texto || "";
    $("fase-botao").textContent = o.botao || "bora";
    var r = $("fase-rosto");
    r.hidden = !o.rosto; if (o.rosto) r.src = "assets/" + o.rosto + ".webp";
    depois = fn; mostra("fase");
  }
  function perdeu(texto) {
    if (estado !== "jogando") return;
    derrotas++; grava("derrotas", derrotas);
    $("perdeu-texto").textContent = texto || "";
    $("perdeu-ajuda").hidden = derrotas < 3 || ajuda;
    $("perdeu-dica").hidden = derrotas < 3 || ajuda;
    mostra("perdeu");
  }
  function venceu(pontos, texto) {
    if (estado === "venceu") return;
    if (texto) $("venceu-texto").textContent = texto;
    mostra("venceu");
    manda("venceu", { pontos: Math.round(pontos || 0) });
  }
  var ACOES = {
    jogar: function () { ajuda = false; jogo.comeca(false); },
    continuar: function () { mostra("jogando"); },
    recomecar: function () { jogo.comeca(ajuda); },
    tentar: function () { jogo.repete(ajuda); },
    ajuda: function () { ajuda = true; jogo.repete(true); },
    seguir: function () { var f = depois; depois = null; mostra("jogando"); if (f) f(); },
    sair: function () { if (estado === "jogando") pausa(); dorme(); manda("sair"); },
    pausa: pausa,
    som: function () { mudo = !mudo; grava("mudo", mudo ? "1" : "0"); if (saida) saida.gain.value = mudo ? 0 : 0.55; icone(); }
  };
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-acao]");
    if (!b) return;
    if (b.dataset.acao !== "pausa" && b.dataset.acao !== "sair") { if (estado === "pausa" && b.dataset.acao !== "som") estado = "saindo"; acorda(); }
    if (b.dataset.acao !== "som") SOM.nota(520, 0.09, 0.14, { tipo: "square", ate: 780 });
    ACOES[b.dataset.acao]();
  });

  /* ---------- tela, toque e laco ---------- */
  function mede() {
    var r = Math.min(2, window.devicePixelRatio || 1), w = tela.clientWidth, h = tela.clientHeight;
    if (!w || !h) return;
    W = w; H = h; tela.width = Math.round(w * r); tela.height = Math.round(h * r);
    g.setTransform(r, 0, 0, r, 0, 0);
    if (jogo) jogo.mede(W, H);
  }
  function toque(tipo) {
    return function (e) {
      if (estado !== "jogando") return;
      e.preventDefault();
      if (tipo === "desce") { acorda(); try { tela.setPointerCapture(e.pointerId); } catch (x) {} }
      var b = tela.getBoundingClientRect();
      jogo.toque(tipo, e.clientX - b.left, e.clientY - b.top, e.pointerId);
    };
  }
  tela.addEventListener("pointerdown", toque("desce"));
  tela.addEventListener("pointermove", toque("move"));
  ["pointerup", "pointercancel"].forEach(function (n) { tela.addEventListener(n, toque("sobe")); });
  document.addEventListener("touchmove", function (e) { if (!e.target.closest(".rola")) e.preventDefault(); }, { passive: false });
  document.addEventListener("contextmenu", function (e) { e.preventDefault(); });
  document.addEventListener("visibilitychange", function () { if (document.hidden) { pausa(); dorme(); } else if (estado !== "pausa") acorda(); });
  window.addEventListener("resize", mede);
  window.addEventListener("message", function (e) {
    var d = e.data || {};
    if (d.origem !== "site" || e.source !== window.parent) return;
    if (d.tipo === "pausar") { pausa(); dorme(); }
    if (d.tipo === "retomar" && estado !== "pausa" && ctx) ctx.resume();
  });

  var PASSO = 1 / 60;
  function anda(dt) { if (estado === "jogando") jogo.passo(dt); }
  function quadro(t) {
    requestAnimationFrame(quadro);
    if (document.hidden) { antes = 0; return; }
    var dt = antes ? Math.min(0.1, (t - antes) / 1000) : 0;
    antes = t; sobra += dt;
    var n = 0;
    while (sobra >= PASSO && n++ < 7) { anda(PASSO); sobra -= PASSO; }
    if (sobra > PASSO) sobra = 0;
    if (W) jogo.desenha(g, W, H, t / 1000, estado);
  }

  window.CASCA = {
    $: $, SOM: SOM, vibra: vibra, mostra: mostra, fase: fase, perdeu: perdeu, venceu: venceu,
    estado: function () { return estado; },
    imagens: function (lista) {
      var o = {};
      return Promise.all(lista.map(function (n) {
        return new Promise(function (ok) { var i = o[n] = new Image(); i.onload = i.onerror = ok; i.src = "assets/" + n + ".webp"; });
      })).then(function () { return o; });
    },
    liga: function (regras) {
      jogo = regras;
      document.querySelectorAll('[data-acao="sair"]').forEach(function (b) { b.hidden = !dentro; });
      icone(); mede(); mostra("inicio");
      requestAnimationFrame(quadro);
      manda("pronto");
    },
    // usado so para testar no computador: anda o jogo sem esperar a tela
    teste: { anda: function (s) { for (var i = 0; i < s * 60 && estado === "jogando"; i++) jogo.passo(PASSO); }, acao: function (a) { ACOES[a](); }, pinta: function () { jogo.desenha(g, W, H, performance.now() / 1000, estado); } }
  };
})();
