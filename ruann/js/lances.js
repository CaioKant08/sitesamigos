/* LANCES (memorias): cada um e uma jogada na prancheta. Ele leva a bola pelo
   tracejado e o texto aparece junto. So tocar na bola tambem faz a jogada. */
(function () {
  var C = window.CONTEUDO, U = window.UTIL, S = window.SOM, $ = U.$, el = U.el;
  function xis(x, y, nome) { return '<path class="pr-x" d="M' + (x - 9) + " " + (y - 9) + "l18 18m0-18l-18 18\"/>" + (nome ? '<text x="' + x + '" y="' + (y + 28) + '">' + nome + "</text>" : ""); }
  function oh(x, y, nome) { return '<circle class="pr-o" cx="' + x + '" cy="' + y + '" r="10"/>' + (nome ? '<text x="' + x + '" y="' + (y - 18) + '">' + nome + "</text>" : ""); }
  var pintas = "";
  for (var i = 0; i < 46; i++) pintas += '<circle cx="' + (i * 37 % 60 - 30) + '" cy="' + (i * 53 % 92 - 46) + '" r="' + (1 + i % 3 * 0.6) + '" fill="' + ["#4b4f55", "#e8e8e4", "#777c83"][i % 3] + '"/>';
  function pedra(x, y) {
    return '<g transform="translate(' + x + " " + y + ')"><g class="pedra-a"><path d="M-30-46H30V-12L8 4L-8-10L-30 6Z" fill="#a3a8ad"/><g clip-path="url(#pd-a)">' + pintas + '</g></g><g class="pedra-b"><path d="M-30 46H30V-12L8 4L-8-10L-30 6Z" fill="#a3a8ad"/><g clip-path="url(#pd-b)">' + pintas + "</g></g></g>";
  }
  var CENAS = {
    biscoito: {
      d: "M34 160C90 170 70 60 130 62S170 168 214 140S244 92 262 84",
      svg: xis(94, 150) + xis(182, 78) + oh(34, 128, "") +
        '<g class="biscoito" transform="translate(270 70)"><path d="M-30 0A30 30 0 1 1 30 0A30 30 0 1 1-30 0Z" fill="#d79a4b" stroke="#8a5420" stroke-width="3"/><path d="M-14-8Q-2 14 17 2Q2 4-7-12Z" fill="#f7d23b" stroke="#8a5420" stroke-width="2"/><path class="mordida" d="M-36 14a11 11 0 0 1 14-8a11 11 0 0 1 12 10a11 11 0 0 1 4 18H-40Z" fill="#f7f6ee"/></g>'
    },
    porta: {
      d: "M32 152C70 60 120 190 160 118S216 96 248 100",
      svg: xis(104, 72) + xis(188, 158) + oh(40, 98, "VOCÊ") + oh(88, 172, "eu") + pedra(284, 100)
    },
    mocao: {
      d: "M30 60C80 40 92 150 148 144S190 60 244 96",
      svg: xis(92, 56) + xis(170, 62) + oh(42, 124, "VOCÊ") + oh(206, 144, "davi") + pedra(284, 96)
    }
  };
  var pilha = $("lances-pilha");

  C.lances.forEach(function (l, i) {
    var c = CENAS[l.cena], caixa = el("article", "prancheta");
    caixa.innerHTML = '<div class="pr-papel"><svg viewBox="0 0 320 200" role="img" aria-label="Jogada ' + (i + 1) + ' na prancheta"><defs><clipPath id="pd-a"><path d="M-30-46H30V-12L8 4L-8-10L-30 6Z"/></clipPath><clipPath id="pd-b"><path d="M-30 46H30V-12L8 4L-8-10L-30 6Z"/></clipPath></defs>' +
      '<path class="pr-campo" d="M4 4H316V196H4ZM160 4V196M132 100a28 28 0 1 0 56 0a28 28 0 1 0-56 0M4 56H36V144H4M316 56H284V144H316"/>' + c.svg +
      '<path class="pr-linha" d="' + c.d + '"/><path class="pr-feito" d="' + c.d + '"/><g class="pr-bola" tabindex="0" role="button" aria-label="Fazer a jogada ' + (i + 1) + '"><circle r="30" fill="transparent"/><circle class="pr-aro" r="17"/><use href="#i-bola" x="-13" y="-13" width="26" height="26"/></g></svg></div>';
    var texto = el("p", "pr-texto"), fim = el("p", "pr-fim");
    texto.setAttribute("aria-label", l.texto);
    var palavras = l.texto.split(" ").map(function (p) { var s = el("span", null, p); s.setAttribute("aria-hidden", "true"); texto.appendChild(s); texto.appendChild(document.createTextNode(" ")); return s; });
    caixa.appendChild(texto); caixa.appendChild(fim);
    pilha.appendChild(caixa);

    var svg = caixa.querySelector("svg"), linha = caixa.querySelector(".pr-linha"), feito = caixa.querySelector(".pr-feito"), bola = caixa.querySelector(".pr-bola");
    var tam = linha.getTotalLength(), pts = [], N = 160, pos = 0, acabou = false, dedo = null, andou = false, auto = 0;
    for (var k = 0; k <= N; k++) pts.push(linha.getPointAtLength(tam * k / N));
    feito.style.strokeDasharray = tam + " " + (tam + 10);

    function poe(n) {
      pos = Math.max(0, Math.min(N, n));
      var p = pts[Math.round(pos)];
      bola.setAttribute("transform", "translate(" + p.x + " " + p.y + ") rotate(" + pos * 6 + ")");
      feito.style.strokeDashoffset = tam * (1 - pos / N);
      if (acabou) return;
      var ate = Math.round(pos / N * palavras.length);
      palavras.forEach(function (s, j) { s.classList.toggle("dita", j < ate); });
      if (pos >= N - 1) termina();
    }
    function termina() {
      acabou = true;
      palavras.forEach(function (s) { s.classList.add("dita"); });
      fim.textContent = l.fim;
      caixa.classList.add("fim");
      if (l.cena === "biscoito") { S.pancada(0.3, 1800, 0.09); S.nota(300, 0.12, 0.05, "square", 0.12, 180); }
      else { S.pancada(0.8, l.cena === "mocao" ? 500 : 800, 0.4); U.repete(caixa, "tremendo"); U.vibra(l.cena === "mocao" ? [90, 40, 160] : 90); }
    }
    function sozinha() {
      if (auto) return;
      if (pos >= N - 1) poe(0);
      var de = pos, t0 = performance.now();
      (function anda() {
        var f = U.reduzido ? 1 : Math.min(1, (performance.now() - t0) / 1600);
        poe(de + (N - de) * f);
        auto = f < 1 ? requestAnimationFrame(anda) : 0;
      })();
    }
    // no iPhone o touch-action pode nao valer dentro do SVG: segura a rolagem aqui
    bola.addEventListener("touchstart", function (e) { e.preventDefault(); }, { passive: false });
    bola.addEventListener("pointerdown", function (e) {
      if (auto) return;
      dedo = e.pointerId; andou = false;
      bola.setPointerCapture(dedo);
      caixa.classList.add("pegou");
    });
    bola.addEventListener("pointermove", function (e) {
      if (dedo !== e.pointerId) return;
      var r = svg.getBoundingClientRect(), x = (e.clientX - r.left) * 320 / r.width, y = (e.clientY - r.top) * 200 / r.height, melhor = pos, d = 1e9;
      for (var k = Math.max(0, Math.round(pos) - 22); k <= Math.min(N, Math.round(pos) + 22); k++) {
        var q = Math.hypot(pts[k].x - x, pts[k].y - y);
        if (q < d) { d = q; melhor = k; }
      }
      if (Math.abs(melhor - pos) > 1) { andou = true; poe(melhor); }
    });
    function solta(e) {
      if (dedo !== e.pointerId) return;
      dedo = null;
      if (!andou && e.type === "pointerup") sozinha();
    }
    bola.addEventListener("pointerup", solta);
    bola.addEventListener("pointercancel", solta);
    bola.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); sozinha(); } });
    poe(0);
  });
})();
