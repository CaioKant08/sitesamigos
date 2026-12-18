/* EFEITOS VISUAIS (usados por todas as secoes)
   EFEITOS.quebra(abertura, fim)  racha o selo e abre a tela em duas metades
   EFEITOS.faiscas(alvo)          solta faiscas a partir de um elemento
   Sozinho: brasas subindo nos elementos [data-brasas] e entrada suave das
   secoes conforme a pagina rola. Tudo respeita "reduzir movimento". */
(function () {
  var reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var temObs = "IntersectionObserver" in window;

  /* ---------- abertura: o selo racha e a tela se parte ---------- */
  // linha da rachadura, em % da tela (a mesma para as duas metades)
  var RACHA = [[54, 0], [47, 12], [56, 24], [45, 35], [55, 44], [46, 53], [57, 63], [48, 75], [55, 87], [47, 100]];
  function poligono(lado) {
    var p = RACHA.map(function (q) { return q[0] + "% " + q[1] + "%"; });
    return "polygon(" + (lado < 0 ? ["0 0"].concat(p, ["0 100%"]) : ["100% 0"].concat(p, ["100% 100%"])).join(",") + ")";
  }

  function quebra(abertura, fim) {
    if (reduzido || !abertura.animate) { abertura.remove(); fim(); return; }
    abertura.classList.add("rachando");
    var ns = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(ns, "svg");
    svg.setAttribute("class", "ab-racha");
    svg.setAttribute("viewBox", "0 0 100 100");
    svg.setAttribute("preserveAspectRatio", "none");
    var linha = document.createElementNS(ns, "polyline");
    linha.setAttribute("points", RACHA.map(function (q) { return q.join(","); }).join(" "));
    linha.setAttribute("pathLength", "100");
    svg.appendChild(linha);
    abertura.appendChild(svg);

    setTimeout(function () {
      document.body.classList.remove("trancado");
      var metades = [-1, 1].map(function (lado) {
        var m = abertura.cloneNode(true);
        m.removeAttribute("id");
        m.setAttribute("aria-hidden", "true");
        m.className = "abertura metade";
        m.style.clipPath = m.style.webkitClipPath = poligono(lado);
        document.body.appendChild(m);
        return m;
      });
      abertura.remove();
      var restam = 2;
      metades.forEach(function (m, i) {
        var lado = i ? 1 : -1;
        m.animate(
          [{ transform: "none" }, { transform: "translate3d(" + lado * 4 + "%,0,0)", offset: 0.18 }, { transform: "translate3d(" + lado * 112 + "%,6%,0) rotate(" + lado * 7 + "deg)" }],
          { duration: 950, easing: "cubic-bezier(.6,0,.25,1)", fill: "forwards" }
        ).onfinish = function () { m.remove(); if (!--restam) fim(); };
      });
    }, 420);
  }

  /* ---------- faiscas ---------- */
  function faiscas(alvo, quantas) {
    if (reduzido || !alvo.animate) return;
    var r = alvo.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    var n = quantas || 16;
    for (var i = 0; i < n; i++) {
      var f = document.createElement("i");
      f.className = "faisca";
      f.style.left = x + "px";
      f.style.top = y + "px";
      document.body.appendChild(f);
      var a = (i / n) * Math.PI * 2 + Math.random() * 0.4, d = r.width * (0.55 + Math.random() * 0.6);
      var dx = Math.cos(a) * d, dy = Math.sin(a) * d;
      f.animate(
        [{ transform: "translate(0,0) rotate(45deg) scale(1.3)", opacity: 1 },
         { transform: "translate(" + dx + "px," + dy + "px) rotate(160deg) scale(1)", opacity: 1, offset: 0.55 },
         { transform: "translate(" + dx * 1.15 + "px," + (dy + 46) + "px) rotate(220deg) scale(0)", opacity: 0 }],
        { duration: 700 + Math.random() * 450, easing: "cubic-bezier(.15,.7,.4,1)", fill: "forwards" }
      ).onfinish = (function (e) { return function () { e.remove(); }; })(f);
    }
  }

  /* ---------- brasas subindo (so anima o que esta na tela) ---------- */
  function brasas(caixa) {
    var tela = document.createElement("canvas");
    tela.className = "brasas";
    tela.setAttribute("aria-hidden", "true");
    caixa.insertBefore(tela, caixa.firstChild);
    var g = tela.getContext("2d"), L = 0, A = 0, pontos = [], visivel = false, quadro = 0, antes = 0;
    function mede() {
      var l = caixa.clientWidth, a = caixa.clientHeight;
      if (l === L && a === A) return;
      L = l; A = a;
      tela.width = L; tela.height = A;
      var n = Math.min(34, Math.round(L * A / 11000));
      pontos = [];
      for (var i = 0; i < n; i++) pontos.push({
        x: Math.random() * L, y: Math.random() * A, r: 0.7 + Math.random() * 1.5,
        v: 14 + Math.random() * 30, f: Math.random() * 6, o: Math.random() < 0.6
      });
    }
    function passo(t) {
      quadro = 0;
      if (!visivel || !caixa.isConnected) return;
      quadro = requestAnimationFrame(passo);
      if (t - antes < 32) return; // 30 quadros por segundo bastam
      var dt = Math.min(0.06, (t - antes) / 1000);
      antes = t;
      g.clearRect(0, 0, L, A);
      pontos.forEach(function (p) {
        p.y -= p.v * dt;
        if (p.y < -4) { p.y = A + 4; p.x = Math.random() * L; }
        g.globalAlpha = (0.35 + 0.35 * Math.sin(t / 420 + p.f)) * Math.min(1, p.y / (A * 0.35));
        g.fillStyle = p.o ? "#ffc37c" : "#ff6350";
        g.fillRect(p.x + Math.sin(t / 1400 + p.f) * 9, p.y, p.r, p.r * 1.7);
      });
    }
    function liga(v) {
      visivel = v && !document.hidden && !document.documentElement.classList.contains("jogo-aberto");
      if (visivel) { mede(); if (!quadro) quadro = requestAnimationFrame(passo); }
    }
    var naTela = !temObs;
    if (temObs) new IntersectionObserver(function (e) { naTela = e[e.length - 1].isIntersecting; liga(naTela); }).observe(caixa);
    else liga(true);
    document.addEventListener("visibilitychange", function () { liga(naTela); });
    new MutationObserver(function () { liga(naTela); }).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    window.addEventListener("resize", function () { if (visivel) mede(); });
  }

  /* ---------- entrada suave das secoes ---------- */
  var BLOCOS = ".secao-cab, .ano, .lote, .ficha, .sub, .incidente, .dex, .captura, .acoes, .mesa, .placar, .placa-data, .ritual, .missao, .envelope";
  function entradas() {
    if (reduzido || !temObs) return;
    var obs = new IntersectionObserver(function (lista) {
      var ordem = 0;
      lista.forEach(function (e) {
        // o que ja ficou pra cima tambem aparece, pra nunca sobrar buraco
        if (!e.isIntersecting && e.boundingClientRect.top > 0) return;
        var alvo = e.target;
        obs.unobserve(alvo);
        alvo.style.transitionDelay = Math.min(ordem++, 4) * 80 + "ms";
        alvo.classList.add("chegou");
        setTimeout(function () { alvo.classList.remove("chega", "chegou"); alvo.style.transitionDelay = ""; }, 1300);
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -6% 0px" });
    document.querySelectorAll(BLOCOS).forEach(function (b) { b.classList.add("chega"); obs.observe(b); });
  }

  document.addEventListener("DOMContentLoaded", function () {
    if (!reduzido) document.querySelectorAll("[data-brasas]").forEach(brasas);
    entradas();
  });

  window.EFEITOS = { quebra: quebra, faiscas: faiscas };
})();
