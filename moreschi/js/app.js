/* Letra de cartaz, folhas rasgadas, abertura, muro (album), contador e encerramento. */
(function () {
  var C = window.CONTEUDO, U = window.UTIL, S = window.SOM, $ = U.$, el = U.el;
  var CORES = ["#ff2e88", "#ffe81f", "#ff7a1a"];

  /* ---------- letra de cartaz: cada linha enche a largura toda ---------- */
  function estica(b) {
    var larg = b.clientWidth, max = +b.dataset.max || 118;
    if (!larg) return;
    [].forEach.call(b.children, function (l) {
      l.style.fontSize = "100px"; l.style.transform = "";
      var fs = 99.2 * larg / l.offsetWidth, sx = 1;
      if (fs > max) { sx = Math.min(1.7, fs / max); fs = max; }
      l.style.fontSize = fs.toFixed(2) + "px";
      if (sx > 1) l.style.transform = "scaleX(" + sx.toFixed(3) + ")";
      l.style.lineHeight = /[áéíóúâêôãõ]/i.test(l.textContent) ? 1.16 : 0.94;
    });
  }
  function esticaTudo(raiz) { [].forEach.call((raiz || document).querySelectorAll(".bloco"), estica); }
  function bloco(linhas, max) {
    var p = el("p", "bloco");
    if (max) p.dataset.max = max;
    linhas.forEach(function (t) { p.appendChild(el("span", null, t)); });
    return p;
  }
  window.CARTAZ = { estica: estica, bloco: bloco };

  /* ---------- paredao: 8 caixas com as letras do apelido ---------- */
  function montaParedao(alvo) {
    return C.apelido.toUpperCase().split("").map(function (l) {
      var c = el("span", "caixa");
      c.setAttribute("aria-hidden", "true");
      c.appendChild(el("b", null, l));
      alvo.appendChild(c);
      return c;
    });
  }
  window.PAREDAO = montaParedao;

  /* ---------- folhas rasgadas ---------- */
  [].forEach.call(document.querySelectorAll("main > .secao + .secao"), function (s, n) {
    var p = [], semente = n * 7 + 3;
    function ale() { semente = (semente * 9301 + 49297) % 233280; return semente / 233280; }
    for (var i = 0; i <= 26; i++) p.push((i / 26 * 100).toFixed(2) + "% " + (3 + ale() * (i % 5 ? 10 : 19)).toFixed(1) + "px");
    s.style.clipPath = "polygon(" + p.join(",") + ",100% 100%,0 100%)";
  });

  /* ---------- 1. abertura ---------- */
  // recarregar a pagina nao volta pro meio: comeca sempre do topo
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  var ab = $("abertura"), martelo = $("ab-martelo"), batidas = 0;
  var letras = C.apelido.split("").map(function (l) { return $("ab-letras").appendChild(el("i", null, l)); });
  $("ab-nome").setAttribute("aria-label", C.apelido);
  $("ab-juiza").textContent = "Juíza " + C.nome.split(" ")[0];
  martelo.addEventListener("click", function () {
    if (batidas >= 3) return;
    batidas++;
    var acesas = [3, 6, 8][batidas - 1];
    U.repete(martelo, "bate");
    setTimeout(function () {
      S.martelo(1);
      U.vibra(45);
      U.repete(ab, "treme");
      letras.forEach(function (c, i) { if (i < acesas) c.classList.add("acesa"); });
      if (batidas === 3) ab.classList.add("aceso");
    }, U.reduzido ? 0 : 200);
    $("ab-texto").textContent = ["", "mais duas", "mais uma", "silêncio!"][batidas];
    if (batidas < 3) return;
    S.tocar();
    setTimeout(function () {
      document.body.classList.remove("trancado");
      window.scrollTo(0, 0);
      ab.classList.add("saindo");
      $("som").hidden = false;
      S.avisaMusica();
      esticaTudo($("site"));
      setTimeout(function () {
        ab.remove();
        document.body.removeAttribute("data-caio-pausa");
        fotos.forEach(function (f) { olho.observe(f); });
      }, U.reduzido ? 50 : 820);
    }, U.reduzido ? 200 : 1500);
  });

  /* ---------- 2. muro ---------- */
  var trilho = $("trilho"), vistas = {}, fotos = [], recap = [];
  function contaFotos() {
    var n = Object.keys(vistas).length, t = C.fotos.length;
    $("album-conta").textContent = n + " de " + t;
    $("fim-conta").textContent = n === t ? "Muro completo, " + t + " de " + t + " cartazes." : n + " de " + t + " cartazes colados. O resto tá esperando no muro.";
    recap.forEach(function (r, i) { r.classList.toggle("faltou", !vistas[i]); });
  }
  C.fotos.forEach(function (f, i) {
    var caixa = el("div", "foto"), vira = el("div", "foto-vira");
    caixa.style.setProperty("--r", (f[2] / f[3]).toFixed(4));
    caixa.style.setProperty("--cor", CORES[i % 3]);
    var frente = el("button", "foto-frente"), img = el("img");
    frente.type = "button";
    frente.setAttribute("aria-label", "Virar o cartaz: " + f[1]);
    img.src = "fotos/" + f[0]; img.alt = f[1]; img.width = f[2]; img.height = f[3]; img.loading = "lazy";
    frente.appendChild(img);
    frente.appendChild(bloco(f[4].split("|"), 74));
    var verso = el("div", "foto-verso"), desvira = el("button", "foto-desvira"), amplia = el("button", "botao", "ampliar");
    desvira.type = amplia.type = "button";
    desvira.setAttribute("aria-label", "Desvirar o cartaz");
    verso.appendChild(desvira);
    verso.appendChild(el("b", null, i + 1));
    verso.appendChild(el("p", null, f[1]));
    verso.appendChild(amplia);
    verso.inert = true;
    amplia.addEventListener("click", function () { zoom(i, amplia); });
    function troca() {
      var v = caixa.classList.toggle("virada");
      verso.inert = !v; frente.inert = v;
      S.ruido(0.16, "highpass", 1800, 0.14);
    }
    frente.addEventListener("click", troca);
    desvira.addEventListener("click", troca);
    vira.appendChild(frente); vira.appendChild(verso); caixa.appendChild(vira); trilho.appendChild(caixa);
    fotos.push(caixa);
  });
  var olho = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var i = fotos.indexOf(e.target);
      if (!e.isIntersecting || vistas[i]) return;
      vistas[i] = 1;
      e.target.classList.add("colada");
      contaFotos();
    });
  }, { threshold: 0.4 });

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

  /* ---------- 7. pena cumprida ---------- */
  var inicio = new Date(C.conhecemos).getTime();
  var UNIDADES = [[86400, "dias"], [180, "funks de 3 minutos, um atrás do outro"], [3600, "horas"], [604800, "semanas"], [60, "minutos"], [1, "segundos"]], unidade = 0;
  function conta() {
    var s = Math.max(0, Math.floor((Date.now() - inicio) / 1000)), u = UNIDADES[unidade], t = Math.floor(s / u[0]).toLocaleString("pt-BR");
    $("ct-num").textContent = t;
    $("ct-num").classList.toggle("longo", t.length > 8);
    $("ct-uni").textContent = u[1];
    $("ct-d").textContent = Math.floor(s / 86400).toLocaleString("pt-BR");
    $("ct-h").textContent = U.dois(Math.floor(s / 3600) % 24);
    $("ct-m").textContent = U.dois(Math.floor(s / 60) % 60);
    $("ct-s").textContent = U.dois(s % 60);
  }
  $("ct-troca").addEventListener("click", function () { unidade = (unidade + 1) % UNIDADES.length; conta(); S.martelo(0.5); U.vibra(15); });
  $("ct-desde").textContent = "Me aguentando desde " + U.dataExtenso(new Date(C.conhecemos)) + ".";
  // um risco na parede por semana de amizade, de cinco em cinco
  (function () {
    var semanas = Math.floor((Date.now() - inicio) / 604800000), d = "", sem = 11;
    function ale(a) { sem = (sem * 9301 + 49297) % 233280; return +((sem / 233280 - 0.5) * a).toFixed(1); }
    for (var i = 0; i < semanas; i++) {
      var g = Math.floor(i / 5), x = g % 9 * 38 + 6, y = Math.floor(g / 9) * 42 + 6, k = i % 5;
      if (k === 4) d += "M" + (x - 3 + ale(3)) + " " + (y + 23 + ale(4)) + "L" + (x + 27 + ale(3)) + " " + (y + 7 + ale(4));
      else d += "M" + (x + k * 7 + ale(3)) + " " + (y + ale(4)) + "L" + (x + k * 7 + ale(3)) + " " + (y + 29 + ale(4));
    }
    $("riscos").innerHTML = '<svg viewBox="0 0 344 ' + (Math.ceil(semanas / 45) * 42 + 6) + '" aria-hidden="true"><path d="' + d + '"/></svg>';
    $("riscos-leg").textContent = semanas + " riscos, um por semana.";
  })();

  /* ---------- 12. fim ---------- */
  C.fotos.forEach(function (f, i) {
    var b = el("button", "fim-foto"), img = el("img");
    b.type = "button"; b.setAttribute("aria-label", "Ampliar: " + f[1]);
    b.style.left = [1, 34, 66][i % 3] + "%";
    b.style.top = Math.floor(i / 3) * 33 + [1, 3, 0][i % 3] + "%";
    b.style.setProperty("--a", [-4, 3, -2, 2, -3, 4, 3, -2, 2][i % 9] + "deg");
    b.style.setProperty("--cor", CORES[(i + 1) % 3]);
    img.src = "fotos/" + f[0]; img.alt = ""; img.loading = "lazy";
    b.appendChild(img);
    b.addEventListener("click", function () { zoom(i, b); });
    $("fim-muro").appendChild(b);
    recap.push(b);
  });
  $("fim-frase").textContent = C.despedida;
  if (C.assinatura) $("fim-assina").textContent = C.assinatura;
  $("fim-topo").addEventListener("click", function () { window.scrollTo({ top: 0, behavior: U.reduzido ? "auto" : "smooth" }); });

  contaFotos();
  conta();
  setInterval(conta, 1000);
  esticaTudo();
  // na abertura a altura tambem muda o tamanho; depois dela, so a largura
  var largura = window.innerWidth;
  window.addEventListener("resize", function () {
    if (ab.isConnected) esticaTudo(ab);
    if (window.innerWidth !== largura) { largura = window.innerWidth; esticaTudo(); }
  });
})();
