/* JOGO: Bolota vs Ozempic
   Arrasta o dedo para andar. Come os brainrots, desvia do ozempic.
   A cada brainrot o Bolota fica um pouco maior (e mais facil de acertar). */
(function () {
  var C = window.CONTEUDO;
  var $ = function (id) { return document.getElementById(id); };
  var el = window.UTIL.el;
  var META = C.jogo.meta, VIDAS = C.jogo.vidas;

  /* ---- capa (desenho parado na secao) ---- */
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
  $("jg-meta").textContent = META;

  /* ---- arena ---- */
  var arena = $("arena"), tela = $("tela-jogo"), ctx = tela.getContext("2d");
  var painel = $("painel-jogo");
  var W = 0, H = 0, dpr = 1, escala = 4;
  var rodando = false, ultimo = 0, rafId = 0;
  var j; // estado da partida

  function mede() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = arena.clientWidth; H = arena.clientHeight;
    tela.width = Math.round(W * dpr); tela.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = false;
    escala = Math.max(3, Math.round(Math.min(W, 480) / 90));
  }

  function novaPartida() {
    j = {
      pontos: 0, vidas: VIDAS, x: W / 2, alvo: W / 2,
      itens: [], textos: [], particulas: [],
      proximo: 0.8, boca: 0, invencivel: 0, tremor: 0, tempo: 0
    };
    hud();
  }

  function hud() {
    $("hud-pontos").textContent = j.pontos + "/" + META;
    $("hud-vidas").textContent = "♥".repeat(j.vidas) + "♡".repeat(VIDAS - j.vidas);
  }

  function tamanhoBolota() {
    var e = escala * (1 + j.pontos * 0.006);
    return { w: 20 * e, h: 24 * e, e: e };
  }

  function cria() {
    var chanceOzempic = Math.min(0.42, 0.16 + j.pontos * 0.004);
    var oz = Math.random() < chanceOzempic;
    var tipos = ["blob", "pizza", "olhao"];
    var nome = oz ? "ozempic" : tipos[Math.random() * tipos.length | 0];
    var spr = PIXEL.paraCanvas(nome);
    var e = escala * 0.9;
    var w = spr.width * e, h = spr.height * e;
    var veloc = (150 + j.pontos * 3 + Math.random() * 70) * (H / 720);
    j.itens.push({
      nome: nome, oz: oz, spr: spr, w: w, h: h,
      x: w / 2 + Math.random() * (W - w), y: -h,
      vy: veloc, giro: (Math.random() - 0.5) * 2, fase: Math.random() * 6
    });
  }

  function texto(t, x, y, cor) {
    j.textos.push({ t: t, x: x, y: y, cor: cor, vida: 0.9 });
  }

  function estoura(x, y, cor) {
    for (var i = 0; i < 10; i++) {
      var a = Math.random() * Math.PI * 2, v = 80 + Math.random() * 160;
      j.particulas.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, vida: 0.6, cor: cor });
    }
  }

  var frasesComer = C.bordoes.concat(["+1", "+1", "nham", "+aura"]);

  function atualiza(dt) {
    j.tempo += dt;
    // anda atras do dedo
    j.x += (j.alvo - j.x) * Math.min(1, dt * 14);
    var b = tamanhoBolota();
    j.x = Math.max(b.w / 2, Math.min(W - b.w / 2, j.x));
    var chao = H - 28 - (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--seguro-baixo")) || 0);
    var topo = chao - b.h;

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
      it.y += it.vy * dt;
      it.fase += dt * 4;
      // encostou no Bolota? (caixa um pouco menor que o desenho)
      var pegou = it.y + it.h * 0.5 > topo + b.h * 0.12 && it.y < chao - b.h * 0.3 &&
                  Math.abs(it.x - j.x) < b.w * 0.42 + it.w * 0.3;
      if (pegou) {
        j.itens.splice(i, 1);
        if (it.oz) {
          if (j.invencivel > 0) continue;
          j.vidas--; j.invencivel = 1.3; j.tremor = 0.35;
          texto("OZEMPIC!", it.x, topo, "#7fe3ff");
          estoura(it.x, it.y, "#7fe3ff");
          if (navigator.vibrate) navigator.vibrate(120);
          hud();
          if (j.vidas <= 0) return fim(false);
        } else {
          j.pontos++; j.boca = 0.2;
          texto(frasesComer[Math.random() * frasesComer.length | 0], j.x, topo - 6, j.pontos % 2 ? "#ff3b3b" : "#5b8cff");
          estoura(it.x, it.y + it.h / 2, it.nome === "blob" ? "#39d353" : it.nome === "pizza" ? "#ffcc4d" : "#b44dff");
          hud();
          if (j.pontos >= META) return fim(true);
        }
        continue;
      }
      if (it.y > H + 20) j.itens.splice(i, 1);
    }

    j.textos.forEach(function (t) { t.y -= 60 * dt; t.vida -= dt; });
    j.textos = j.textos.filter(function (t) { return t.vida > 0; });
    j.particulas.forEach(function (p) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 400 * dt; p.vida -= dt; });
    j.particulas = j.particulas.filter(function (p) { return p.vida > 0; });

    j.chao = chao; j.topo = topo; j.b = b;
  }

  function desenha() {
    ctx.save();
    if (j.tremor > 0) ctx.translate((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10);

    // fundo: noite de estadio
    ctx.fillStyle = "#0b0b14"; ctx.fillRect(-10, -10, W + 20, H + 20);
    ctx.fillStyle = "#171726";
    for (var y = 60; y < H; y += 14) for (var x = (y / 14) % 2 ? 7 : 0; x < W; x += 14) ctx.fillRect(x, y, 3, 3);

    // 67 gigante no fundo
    ctx.fillStyle = "rgba(227, 19, 27, 0.08)";
    ctx.font = "900 " + Math.round(W * 0.6) + "px 'Arial Black', Roboto, sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("67", W / 2, H * 0.45);

    // barra de progresso no fundo
    var prog = j.pontos / META;
    ctx.fillStyle = "rgba(29, 60, 255, 0.35)";
    ctx.fillRect(0, j.chao + 8, W * prog, 6);

    // chao listrado
    ctx.fillStyle = "#e3131b"; ctx.fillRect(0, j.chao, W, H - j.chao);
    ctx.fillStyle = "#0a0a0c";
    for (var s = 0; s < W; s += 24) ctx.fillRect(s, j.chao + 4, 12, 4);

    // itens caindo
    j.itens.forEach(function (it) {
      ctx.save();
      ctx.translate(it.x, it.y + it.h / 2);
      ctx.rotate(Math.sin(it.fase) * 0.25 * it.giro);
      ctx.drawImage(it.spr, -it.w / 2, -it.h / 2, it.w, it.h);
      ctx.restore();
    });

    // Bolota
    var b = j.b;
    var pisca = j.invencivel > 0 && Math.floor(j.invencivel * 12) % 2 === 0;
    var spr = PIXEL.paraCanvas(j.boca > 0 ? "bolotaBoca" : "bolota", pisca);
    var pulo = j.boca > 0 ? -4 : Math.sin(j.tempo * 8) * 1.5;
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.fillRect(j.x - b.w * 0.4, j.chao - 3, b.w * 0.8, 5);
    ctx.drawImage(spr, j.x - b.w / 2, j.topo + pulo, b.w, b.h);

    // particulas e textos
    j.particulas.forEach(function (p) {
      ctx.globalAlpha = Math.max(0, p.vida / 0.6);
      ctx.fillStyle = p.cor; ctx.fillRect(p.x, p.y, 5, 5);
    });
    ctx.globalAlpha = 1;
    ctx.font = "900 20px 'Arial Black', Roboto, sans-serif";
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

  function comeca() {
    painel.textContent = "";
    novaPartida();
    atualiza(0);
    rodando = true;
    ultimo = performance.now();
    rafId = requestAnimationFrame(laco);
  }

  function para() { rodando = false; cancelAnimationFrame(rafId); }

  function botao(texto, sub, acao, classe) {
    var bt = el("button", "botao-grande " + (classe || ""));
    bt.type = "button";
    bt.appendChild(el("span", null, texto));
    if (sub) bt.appendChild(el("small", null, sub));
    bt.addEventListener("click", function (e) { e.stopPropagation(); acao(); });
    return bt;
  }

  function telaInicial() {
    painel.textContent = "";
    var h = el("h3", "vermelho"); h.innerHTML = "Bolota<br>vs<br>Ozempic";
    painel.appendChild(h);
    painel.appendChild(el("p", null, "arrasta o dedo · come " + META + " brainrots · desvia do ozempic"));
    painel.appendChild(botao("começar", "3 vidas", comeca));
  }

  function fim(ganhou) {
    para();
    desenha();
    painel.textContent = "";
    if (ganhou) {
      painel.appendChild(el("h3", "azul", C.jogo.mensagemFinal));
      var fotos = C.fotos;
      var img = new Image();
      img.src = "fotos/" + fotos[Math.random() * fotos.length | 0];
      img.alt = "";
      painel.appendChild(img);
      painel.appendChild(el("p", null, META + " brainrots comidos. Aura farmada com sucesso."));
      painel.appendChild(botao("jogar de novo", null, comeca));
      if (navigator.vibrate) navigator.vibrate([80, 60, 80, 60, 200]);
    } else {
      painel.appendChild(el("h3", "vermelho", "o ozempic venceu"));
      painel.appendChild(el("p", null, j.pontos + "/" + META + " brainrots. Faltou " + (META - j.pontos) + "."));
      painel.appendChild(botao("tentar de novo", null, comeca));
    }
    painel.appendChild(botao("sair", null, fecha, "botao-preto"));
  }

  function abre() {
    arena.hidden = false;
    document.body.classList.add("trancado");
    mede();
    novaPartida();
    atualiza(0);
    desenha();
    telaInicial();
  }

  function fecha() {
    para();
    arena.hidden = true;
    document.body.classList.remove("trancado");
    document.getElementById("jogo").scrollIntoView();
  }

  $("jg-abrir").addEventListener("click", abre);
  $("hud-sair").addEventListener("click", fecha);

  // toque / mouse
  function moveDedo(e) { if (j) j.alvo = e.clientX; }
  arena.addEventListener("pointerdown", moveDedo);
  arena.addEventListener("pointermove", function (e) { if (e.pointerType !== "mouse" || e.buttons) moveDedo(e); else moveDedo(e); });
  // teclado (para testar no computador)
  window.addEventListener("keydown", function (e) {
    if (!rodando) return;
    if (e.key === "ArrowLeft") j.alvo = j.x - 60;
    if (e.key === "ArrowRight") j.alvo = j.x + 60;
  });

  window.addEventListener("resize", function () { if (!arena.hidden) { mede(); if (!rodando && j) { atualiza(0); desenha(); } } });
  document.addEventListener("visibilitychange", function () {
    if (document.hidden && rodando) {
      para();
      painel.textContent = "";
      painel.appendChild(el("h3", "vermelho", "pausado"));
      painel.appendChild(botao("continuar", null, function () {
        painel.textContent = ""; rodando = true; ultimo = performance.now(); rafId = requestAnimationFrame(laco);
      }));
    }
  });
})();
