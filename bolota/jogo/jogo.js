/* JOGO: Bolota vs Ozempic (independente; conversa com o site por postMessage)
   Mensagens enviadas: pronto, venceu, sair.  Recebidas: pausar, retomar. */
(function () {
  var C = window.JOGO_CONFIG;
  var COR = C.cores;
  var $ = function (id) { return document.getElementById(id); };
  var dentroDoSite = window.parent !== window;

  function avisaSite(tipo, extra) {
    if (!dentroDoSite) return;
    var msg = { origem: "jogo", tipo: tipo };
    for (var k in extra || {}) msg[k] = extra[k];
    window.parent.postMessage(msg, "*");
  }

  function el(tag, classe, texto) {
    var e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texto != null) e.textContent = texto;
    return e;
  }

  /* ---- som (gerado na hora, sem arquivos) ---- */
  var audio = null, mudo = localStorage.getItem("jogo-mudo") === "1";
  $("hud-som").classList.toggle("mudo", mudo);
  function liga() {
    if (!audio) { try { audio = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} }
    if (audio && audio.state === "suspended") audio.resume();
  }
  function bip(freq, dur, tipo, vol) {
    if (mudo || !audio) return;
    var o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
    o.type = tipo || "square"; o.frequency.setValueAtTime(freq, t);
    o.frequency.exponentialRampToValueAtTime(freq * 1.5, t + dur);
    g.gain.setValueAtTime(vol || 0.06, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(audio.destination); o.start(t); o.stop(t + dur);
  }
  $("hud-som").addEventListener("click", function () {
    mudo = !mudo; localStorage.setItem("jogo-mudo", mudo ? "1" : "0");
    $("hud-som").classList.toggle("mudo", mudo);
  });

  /* ---- tela ---- */
  var tela = $("tela"), ctx = tela.getContext("2d"), painel = $("painel");
  var W = 0, H = 0, escala = 4;
  var rodando = false, ultimo = 0, rafId = 0, j = null;
  var derrotas = 0, facil = false;

  function mede() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    tela.width = Math.round(W * dpr); tela.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = false;
    escala = Math.max(3, Math.round(Math.min(W, 480) / 90));
  }

  function novaPartida() {
    j = {
      pontos: 0, vidas: C.vidas + (facil ? 2 : 0), x: W / 2, alvo: W / 2,
      itens: [], textos: [], particulas: [],
      proximo: 0.8, boca: 0, invencivel: 0, tremor: 0, tempo: 0
    };
    hud();
    atualiza(0);
  }

  function hud() {
    var total = C.vidas + (facil ? 2 : 0);
    $("hud-pontos").textContent = j.pontos + "/" + C.meta;
    $("hud-vidas").textContent = "♥".repeat(Math.max(0, j.vidas)) + "♡".repeat(Math.max(0, total - j.vidas));
  }

  function tamanhoBolota() {
    var e = escala * (1 + j.pontos * 0.006);
    return { w: 20 * e, h: 24 * e };
  }

  function cria() {
    var chance = Math.min(0.42, 0.16 + j.pontos * 0.004) * (facil ? 0.55 : 1);
    var oz = Math.random() < chance;
    var tipos = ["blob", "pizza", "olhao"];
    var nome = oz ? "ozempic" : tipos[Math.random() * tipos.length | 0];
    var spr = PIXEL.paraCanvas(nome);
    var e = escala * 0.9;
    var w = spr.width * e, h = spr.height * e;
    var veloc = (150 + j.pontos * 3 + Math.random() * 70) * (H / 720) * (facil ? 0.8 : 1);
    j.itens.push({ nome: nome, oz: oz, spr: spr, w: w, h: h,
      x: w / 2 + Math.random() * (W - w), y: -h, vy: veloc,
      giro: (Math.random() - 0.5) * 2, fase: Math.random() * 6 });
  }

  function texto(t, x, y, cor) { j.textos.push({ t: t, x: x, y: y, cor: cor, vida: 0.9 }); }
  function estoura(x, y, cor) {
    for (var i = 0; i < 10; i++) {
      var a = Math.random() * Math.PI * 2, v = 80 + Math.random() * 160;
      j.particulas.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, vida: 0.6, cor: cor });
    }
  }
  var frasesComer = C.bordoes.concat(["+1", "+1", "nham", "+aura"]);

  function atualiza(dt) {
    j.tempo += dt;
    j.x += (j.alvo - j.x) * Math.min(1, dt * 14);
    var b = tamanhoBolota();
    j.x = Math.max(b.w / 2, Math.min(W - b.w / 2, j.x));
    var chao = H - 28;
    var topo = chao - b.h;
    j.chao = chao; j.topo = topo; j.b = b;
    if (!dt) return;

    j.proximo -= dt;
    if (j.proximo <= 0) {
      cria();
      j.proximo = Math.max(0.48, 1.2 - j.pontos * 0.011) * (0.75 + Math.random() * 0.5);
    }
    j.boca = Math.max(0, j.boca - dt);
    j.invencivel = Math.max(0, j.invencivel - dt);
    j.tremor = Math.max(0, j.tremor - dt);

    for (var i = j.itens.length - 1; i >= 0; i--) {
      var it = j.itens[i];
      it.y += it.vy * dt; it.fase += dt * 4;
      var pegou = it.y + it.h * 0.5 > topo + b.h * 0.12 && it.y < chao - b.h * 0.3 &&
                  Math.abs(it.x - j.x) < b.w * 0.42 + it.w * 0.3;
      if (pegou) {
        j.itens.splice(i, 1);
        if (it.oz) {
          if (j.invencivel > 0) continue;
          j.vidas--; j.invencivel = 1.3; j.tremor = 0.35;
          texto("OZEMPIC!", it.x, topo, "#7fe3ff");
          estoura(it.x, it.y, "#7fe3ff");
          bip(140, 0.35, "sawtooth", 0.08);
          if (navigator.vibrate) navigator.vibrate(120);
          hud();
          if (j.vidas <= 0) return fim(false);
        } else {
          j.pontos++; j.boca = 0.2;
          texto(frasesComer[Math.random() * frasesComer.length | 0], j.x, topo - 6, j.pontos % 2 ? "#ff3b3b" : "#5b8cff");
          estoura(it.x, it.y + it.h / 2, it.nome === "blob" ? "#39d353" : it.nome === "pizza" ? "#ffcc4d" : "#b44dff");
          bip(520 + (j.pontos % 8) * 40, 0.09);
          hud();
          if (j.pontos >= C.meta) return fim(true);
        }
        continue;
      }
      if (it.y > H + 20) j.itens.splice(i, 1);
    }
    j.textos.forEach(function (t) { t.y -= 60 * dt; t.vida -= dt; });
    j.textos = j.textos.filter(function (t) { return t.vida > 0; });
    j.particulas.forEach(function (p) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 400 * dt; p.vida -= dt; });
    j.particulas = j.particulas.filter(function (p) { return p.vida > 0; });
  }

  function desenha() {
    ctx.save();
    if (j.tremor > 0) ctx.translate((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10);
    ctx.fillStyle = COR.fundo; ctx.fillRect(-10, -10, W + 20, H + 20);
    ctx.fillStyle = COR.pontos;
    for (var y = 60; y < H; y += 14) for (var x = (y / 14) % 2 ? 7 : 0; x < W; x += 14) ctx.fillRect(x, y, 3, 3);

    ctx.fillStyle = "rgba(227, 19, 27, 0.08)";
    ctx.font = "900 " + Math.round(W * 0.6) + "px " + C.fonte;
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(String(C.meta), W / 2, H * 0.45);

    ctx.fillStyle = "rgba(29, 60, 255, 0.45)";
    ctx.fillRect(0, j.chao + 8, W * (j.pontos / C.meta), 6);
    ctx.fillStyle = COR.vermelho; ctx.fillRect(0, j.chao, W, H - j.chao);
    ctx.fillStyle = COR.preto;
    for (var s = 0; s < W; s += 24) ctx.fillRect(s, j.chao + 4, 12, 4);

    j.itens.forEach(function (it) {
      ctx.save();
      ctx.translate(it.x, it.y + it.h / 2);
      ctx.rotate(Math.sin(it.fase) * 0.25 * it.giro);
      ctx.drawImage(it.spr, -it.w / 2, -it.h / 2, it.w, it.h);
      ctx.restore();
    });

    var b = j.b;
    var pisca = j.invencivel > 0 && Math.floor(j.invencivel * 12) % 2 === 0;
    var spr = PIXEL.paraCanvas(j.boca > 0 ? "bolotaBoca" : "bolota", pisca);
    var pulo = j.boca > 0 ? -4 : Math.sin(j.tempo * 8) * 1.5;
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.fillRect(j.x - b.w * 0.4, j.chao - 3, b.w * 0.8, 5);
    ctx.drawImage(spr, j.x - b.w / 2, j.topo + pulo, b.w, b.h);

    j.particulas.forEach(function (p) {
      ctx.globalAlpha = Math.max(0, p.vida / 0.6);
      ctx.fillStyle = p.cor; ctx.fillRect(p.x, p.y, 5, 5);
    });
    ctx.globalAlpha = 1;
    ctx.font = "900 20px " + C.fonte;
    j.textos.forEach(function (t) {
      ctx.globalAlpha = Math.min(1, t.vida * 2);
      ctx.fillStyle = "#000"; ctx.fillText(t.t.toUpperCase(), t.x + 2, t.y + 2);
      ctx.fillStyle = t.cor; ctx.fillText(t.t.toUpperCase(), t.x, t.y);
    });
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  function laco(t) {
    if (!rodando) return;
    var dt = Math.min(0.05, (t - ultimo) / 1000 || 0);
    ultimo = t;
    atualiza(dt);
    if (rodando) desenha();
    rafId = requestAnimationFrame(laco);
  }

  function roda() {
    painel.textContent = "";
    rodando = true; ultimo = performance.now();
    rafId = requestAnimationFrame(laco);
  }
  function comeca() { liga(); novaPartida(); roda(); }
  function para() { rodando = false; cancelAnimationFrame(rafId); }

  /* ---- telas ---- */
  function botao(texto, sub, acao, classe) {
    var bt = el("button", "botao " + (classe || ""));
    bt.type = "button";
    bt.appendChild(el("span", null, texto));
    if (sub) bt.appendChild(el("small", null, sub));
    bt.addEventListener("click", function (e) { e.stopPropagation(); acao(); });
    return bt;
  }
  function botaoSair() {
    return dentroDoSite ? botao("voltar ao site", null, function () { para(); avisaSite("sair"); }, "secundario") : null;
  }
  function mostra(itens) {
    painel.textContent = "";
    itens.forEach(function (i) { if (i) painel.appendChild(i); });
  }

  function telaInicial() {
    var h = el("h1", "vermelho"); h.innerHTML = C.apelido + "<br>vs<br>Ozempic";
    mostra([h,
      el("p", null, "arrasta o dedo · come " + C.meta + " brainrots · desvia do ozempic"),
      botao("começar", (C.vidas) + " vidas", comeca),
      botaoSair()]);
  }

  function telaPausa() {
    mostra([el("h1", "vermelho", "pausado"),
      el("p", null, j.pontos + "/" + C.meta + " brainrots"),
      botao("continuar", null, function () { liga(); roda(); }),
      botaoSair()]);
  }

  function fim(ganhou) {
    para(); desenha();
    if (ganhou) {
      derrotas = 0;
      avisaSite("venceu", { pontos: j.pontos });
      bip(660, 0.15); setTimeout(function () { bip(880, 0.3); }, 150);
      var img = new Image();
      img.src = C.fotos[Math.random() * C.fotos.length | 0]; img.alt = "";
      mostra([el("h1", "azul", C.mensagemFinal), img,
        el("p", null, C.meta + " brainrots comidos. Aura farmada com sucesso."),
        dentroDoSite ? botao("abrir a carta", "volta pro site", function () { avisaSite("sair"); }) : null,
        botao("jogar de novo", null, comeca, dentroDoSite ? "secundario" : "")]);
      if (navigator.vibrate) navigator.vibrate([80, 60, 80, 60, 200]);
    } else {
      derrotas++;
      var itens = [el("h1", "vermelho", "o ozempic venceu"),
        el("p", null, j.pontos + "/" + C.meta + " brainrots. Faltou " + (C.meta - j.pontos) + ".")];
      if (derrotas >= 3 && !facil) {
        var caixa = el("div", "ajuda");
        caixa.appendChild(el("p", null, "Quer uma ajuda? Menos ozempic, mais devagar e +2 vidas."));
        itens.push(caixa, botao("aceitar ajuda", "modo fácil", function () { facil = true; comeca(); }));
        itens.push(botao("tentar de novo", "sem ajuda", comeca, "secundario"));
      } else {
        itens.push(botao("tentar de novo", facil ? "modo fácil" : null, comeca));
      }
      itens.push(botaoSair());
      mostra(itens);
    }
  }

  /* ---- controles ---- */
  function moveDedo(e) { if (j) j.alvo = e.clientX; }
  window.addEventListener("pointerdown", moveDedo);
  window.addEventListener("pointermove", moveDedo);
  window.addEventListener("keydown", function (e) {
    if (!rodando) return;
    if (e.key === "ArrowLeft") j.alvo = j.x - 60;
    if (e.key === "ArrowRight") j.alvo = j.x + 60;
  });
  $("hud-pausa").addEventListener("click", function () { if (rodando) { para(); telaPausa(); } });

  function pausaSePrecisar() { if (rodando) { para(); telaPausa(); } }
  document.addEventListener("visibilitychange", function () { if (document.hidden) pausaSePrecisar(); });

  /* ---- mensagens do site ---- */
  window.addEventListener("message", function (e) {
    var d = e.data || {};
    if (d.origem !== "site") return;
    if (d.tipo === "pausar") { pausaSePrecisar(); if (audio) audio.suspend(); }
    if (d.tipo === "retomar") { if (!painel.children.length && j && j.pontos > 0) telaPausa(); }
  });

  window.addEventListener("resize", function () { mede(); if (j) { atualiza(0); desenha(); } });

  mede();
  novaPartida();
  desenha();
  telaInicial();
  avisaSite("pronto");
})();
