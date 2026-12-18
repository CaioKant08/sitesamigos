/* Abertura, alambrado (album), time titular, contador, bola da rolagem e encerramento. */
(function () {
  var C = window.CONTEUDO, U = window.UTIL, S = window.SOM, $ = U.$, el = U.el;

  /* ---------- 1. abertura: o carrinho de cal escreve o apelido ---------- */
  // um traco por risco, sem levantar o carrinho (letras R U A N N)
  var RISCOS = ["M14 126V14H36Q60 14 60 38T36 62H14", "M36 62L60 126", "M82 14V98Q82 126 105 126T128 98V14",
    "M146 126L171 14L196 126", "M155 88H187", "M214 126V14L262 126V14", "M282 126V14L330 126V14"];
  $("ab-titulo").setAttribute("aria-label", C.apelido);
  var grupo = $("ab-riscos"), carrinho = $("ab-carrinho"), tracos = [], total = 0;
  RISCOS.forEach(function (d) {
    var p = document.createElementNS("http://www.w3.org/2000/svg", "path");
    p.setAttribute("d", d);
    grupo.appendChild(p);
    var n = p.getTotalLength();
    p.style.strokeDasharray = n + " " + (n + 20);
    p.style.strokeDashoffset = n + 8;
    tracos.push({ p: p, n: n, de: total });
    total += n;
  });
  function riscaAte(feito) {
    tracos.forEach(function (t) {
      var d = Math.max(0, Math.min(t.n, feito - t.de));
      t.p.style.strokeDashoffset = d > 0 ? t.n - d : t.n + 8;
      if (d > 0 && d < t.n) {
        var a = t.p.getPointAtLength(Math.max(0, d - 3)), b = t.p.getPointAtLength(d);
        carrinho.setAttribute("transform", "translate(" + b.x + " " + b.y + ") rotate(" + Math.atan2(b.y - a.y, b.x - a.x) * 57.3 + ")");
      }
    });
  }
  var comecou = 0;
  (function risca(t) {
    if (!$("abertura")) return;
    if (!comecou) comecou = t || performance.now();
    var f = U.reduzido ? 1 : Math.max(0, Math.min(1, ((t || comecou) - comecou - 350) / 3400));
    riscaAte(f * total);
    if (f < 1) return requestAnimationFrame(risca);
    carrinho.style.opacity = 0;
    grupo.setAttribute("filter", "url(#cal)");
  })(performance.now());
  $("ab-nome").textContent = C.nome;

  $("ab-entrar").addEventListener("click", function () {
    var ab = $("abertura");
    if (ab.classList.contains("apitou")) return;
    ab.classList.add("apitou");
    S.apito(0.75);
    U.vibra([120, 60, 60]);
    setTimeout(S.tocar, 500);
    setTimeout(function () {
      window.scrollTo(0, 0);
      document.body.classList.remove("trancado");
      ab.classList.add("saindo");
      $("som").hidden = false;
      S.avisaMusica();
      medeCampo();
      setTimeout(function () {
        ab.remove();
        document.body.removeAttribute("data-caio-pausa");
      }, 750);
    }, U.reduzido ? 100 : 800);
  });

  /* ---------- 2. alambrado: fotos viram faixas de torcida ---------- */
  var trilho = $("trilho"), vistas = {}, faixas = [];
  function abertas() { return Object.keys(vistas).length; }
  function contaFaixas() {
    $("album-conta").textContent = abertas() + " de " + C.fotos.length;
    $("fim-conta").innerHTML = "";
    $("fim-conta").appendChild(el("b", null, abertas() + " de " + C.fotos.length));
    $("fim-conta").appendChild(el("span", null, abertas() === C.fotos.length ? "faixas estendidas. Torcida completa." : "faixas estendidas"));
    voltas.forEach(function (v, i) { v.classList.toggle("apagada", !vistas[i]); });
  }
  C.fotos.forEach(function (f, i) {
    var caixa = el("div", "faixa"), vira = el("div", "faixa-vira");
    caixa.style.setProperty("--r", (f[2] / f[3]).toFixed(4));
    var frente = el("button", "faixa-frente"), img = el("img");
    frente.type = "button";
    frente.setAttribute("aria-label", "Virar a faixa: " + f[1]);
    img.src = "fotos/" + f[0]; img.alt = f[1]; img.width = f[2]; img.height = f[3]; img.loading = "lazy";
    frente.appendChild(img);
    frente.appendChild(el("span", "faixa-leg", f[1]));
    var verso = el("div", "faixa-verso");
    var desvira = el("button", "faixa-desvira");
    desvira.type = "button"; desvira.setAttribute("aria-label", "Desvirar a faixa");
    verso.appendChild(desvira);
    verso.appendChild(el("b", null, i + 1));
    verso.appendChild(el("p", null, f[1]));
    var amplia = el("button", "faixa-amplia", "ampliar");
    amplia.type = "button";
    amplia.addEventListener("click", function () { zoom(i, amplia); });
    verso.appendChild(amplia);
    verso.inert = true;
    function troca() {
      var v = caixa.classList.toggle("virada");
      verso.inert = !v; frente.inert = v;
      S.pancada(0.12, 1400, 0.12);
    }
    frente.addEventListener("click", troca);
    desvira.addEventListener("click", troca);
    vira.appendChild(frente); vira.appendChild(verso);
    caixa.appendChild(vira);
    trilho.appendChild(caixa);
    faixas.push(caixa);
  });
  var olho = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var i = faixas.indexOf(e.target);
      if (!e.isIntersecting || vistas[i] || document.body.classList.contains("trancado")) return;
      vistas[i] = 1;
      e.target.classList.add("estendida");
      contaFaixas();
    });
  }, { threshold: 0.55 });
  function vigia() { faixas.forEach(function (f) { olho.observe(f); }); }
  // so comeca a estender depois que a abertura sai
  new MutationObserver(function (m, o) { if (!document.body.hasAttribute("data-caio-pausa")) { o.disconnect(); vigia(); } })
    .observe(document.body, { attributes: true, attributeFilter: ["data-caio-pausa"] });

  var caixaZoom = $("zoom"), voltaFoco = null;
  function zoom(i, origem) {
    var f = C.fotos[i];
    $("zoom-img").src = "fotos/" + f[0]; $("zoom-img").alt = f[1];
    $("zoom-leg").textContent = f[1];
    caixaZoom.hidden = false;
    voltaFoco = origem;
    $("zoom-fecha").focus();
  }
  function fechaZoom() { if (caixaZoom.hidden) return; caixaZoom.hidden = true; if (voltaFoco) voltaFoco.focus({ preventScroll: true }); }
  caixaZoom.addEventListener("click", fechaZoom);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") fechaZoom(); });

  /* ---------- 3. time titular ---------- */
  var escalados = {};
  C.time.forEach(function (j, i) {
    var b = el("button", "camisa");
    b.type = "button";
    b.setAttribute("aria-label", "Camisa " + j.n + ", " + j.posicao);
    b.innerHTML = '<svg viewBox="0 0 60 56" aria-hidden="true"><use href="#camisa"/><text x="30" y="39" text-anchor="middle">' + j.n + "</text></svg>";
    b.appendChild(el("span", null, j.posicao));
    if (j.banco) $("banco").appendChild(b);
    else { b.style.left = j.x + "%"; b.style.top = j.y + "%"; $("quadra").appendChild(b); }
    b.addEventListener("click", function () {
      document.querySelectorAll(".camisa.ativa").forEach(function (x) { x.classList.remove("ativa"); });
      b.classList.add("ativa", "escalada");
      escalados[i] = 1;
      U.repete(b, "pula");
      S.nota(260 + Object.keys(escalados).length * 45, 0.16, 0.06);
      $("time-titulo").textContent = C.apelido + ", " + j.posicao;
      $("time-frase").textContent = j.texto;
      var n = Object.keys(escalados).length;
      $("time-conta").textContent = n === C.time.length ? C.timeCompleto : n + " de " + C.time.length + " escalados";
      if (n === C.time.length && !$("escalacao").classList.contains("completo")) {
        $("escalacao").classList.add("completo");
        S.apito(0.22); S.apito(0.22, 0.3); S.apito(0.6, 0.6);
      }
    });
  });
  $("time-titulo").textContent = "Quem joga?";
  $("time-frase").textContent = "Toca numa camisa pra ver quem é.";
  $("time-conta").textContent = "0 de " + C.time.length + " escalados";

  /* ---------- 4. contador no circulo central ---------- */
  var inicio = new Date(C.conhecemos).getTime();
  var UNIDADES = [
    [86400, "dias"], [2400, "partidas de futsal de 40 minutos, uma atrás da outra"], [3600, "horas"],
    [86400, "marmitas de churrasco, contando uma por dia"], [60, "minutos"], [1, "segundos"], [604800, "semanas"]
  ], unidade = 0;
  function conta() {
    var s = Math.max(0, Math.floor((Date.now() - inicio) / 1000)), u = UNIDADES[unidade];
    $("ct-num").textContent = Math.floor(s / u[0]).toLocaleString("pt-BR");
    $("ct-uni").textContent = u[1];
    $("ct-d").textContent = Math.floor(s / 86400).toLocaleString("pt-BR");
    $("ct-h").textContent = U.dois(Math.floor(s / 3600) % 24);
    $("ct-m").textContent = U.dois(Math.floor(s / 60) % 60);
    $("ct-s").textContent = U.dois(s % 60);
    $("ct-bola").style.transform = "rotate(" + s % 60 * 6 + "deg)";
  }
  $("circulo").addEventListener("click", function () {
    unidade = (unidade + 1) % UNIDADES.length;
    conta();
    U.repete($("ct-centro"), "troca");
    S.pancada(0.35, 500, 0.12);
    U.vibra(15);
  });
  $("ct-desde").textContent = "Desde " + U.dataExtenso(new Date(C.conhecemos)) + ".";
  setInterval(conta, 1000);

  /* ---------- 5. volta olimpica ---------- */
  var voltas = C.fotos.map(function (f, i) {
    var b = el("button", "volta-foto"), img = el("img");
    b.type = "button"; b.setAttribute("aria-label", "Ampliar: " + f[1]);
    img.src = "fotos/" + f[0]; img.alt = ""; img.loading = "lazy";
    b.appendChild(img);
    b.addEventListener("click", function () { zoom(i, b); });
    $("pista").appendChild(b);
    return b;
  });
  var giro = 0;
  function poeVoltas() {
    var p = $("pista"), w = p.clientWidth, h = p.clientHeight, r = w / 2 - 32, reta = h - 64 - 2 * r;
    var volta = 2 * Math.PI * r + 2 * reta;
    voltas.forEach(function (b, i) {
      var d = ((i / voltas.length + giro) % 1) * volta, x, y, a;
      if (d < reta) { x = w - 32; y = 32 + r + d; }
      else if ((d -= reta) < Math.PI * r) { a = d / r; x = w / 2 + Math.cos(a) * r; y = 32 + r + reta + Math.sin(a) * r; }
      else if ((d -= Math.PI * r) < reta) { x = 32; y = 32 + r + reta - d; }
      else { a = (d - reta) / r; x = w / 2 - Math.cos(a) * r; y = 32 + r - Math.sin(a) * r; }
      b.style.transform = "translate(" + (x - 29) + "px," + (y - 29) + "px)";
    });
  }
  poeVoltas();
  U.anima($("pista"), function (dt) { if (!U.reduzido) giro = (giro + dt / 75) % 1; poeVoltas(); });
  $("fim-frase").textContent = C.despedida;
  if (C.assinatura) $("fim-assina").textContent = C.assinatura;
  $("fim-topo").addEventListener("click", function () { window.scrollTo({ top: 0, behavior: U.reduzido ? "auto" : "smooth" }); });

  contaFaixas();
  conta();

  /* ---------- 6. a bola desce o campo junto com a rolagem ---------- */
  var bola = $("bola"), site = $("site"), passes = [].slice.call(document.querySelectorAll(".passe")), medidas = [], fimBola = 0, largura = 0, MARGEM = 14;
  function suave(t) { return t * t * (3 - 2 * t); }
  function medeCampo() {
    largura = site.clientWidth;
    fimBola = $("carta").offsetTop;
    medidas = passes.map(function (p, i) {
      var h = p.offsetHeight, de = i % 2 ? largura - MARGEM : MARGEM, ate = i % 2 ? MARGEM : largura - MARGEM, d = "";
      for (var k = 0; k <= 24; k++) d += (k ? "L" : "M") + (de + (ate - de) * suave(k / 24)).toFixed(1) + " " + (h * k / 24).toFixed(1);
      p.innerHTML = '<svg aria-hidden="true" width="' + largura + '" height="' + h + '"><path d="' + d + '"/></svg>';
      return { y: p.offsetTop, h: h, de: de, ate: ate };
    });
    moveBola();
  }
  var pedido = false;
  function moveBola() {
    pedido = false;
    var y = window.scrollY + window.innerHeight * 0.5, x = MARGEM;
    medidas.forEach(function (m) { if (y >= m.y) x = m.de + (m.ate - m.de) * suave(Math.min(1, (y - m.y) / m.h)); });
    bola.style.opacity = y > fimBola ? 0 : 1;
    bola.style.transform = "translate(" + (x - 13).toFixed(1) + "px," + (Math.min(y, fimBola) - 13).toFixed(1) + "px) rotate(" + ((y + x) * 2.2 % 360).toFixed(0) + "deg)";
  }
  window.addEventListener("scroll", function () { if (!pedido) { pedido = true; requestAnimationFrame(moveBola); } }, { passive: true });
  if (window.ResizeObserver) new ResizeObserver(medeCampo).observe(site);
  medeCampo();
})();
