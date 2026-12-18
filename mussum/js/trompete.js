/* TROMPETE TOCAVEL
   Funciona como o de verdade: solto, o sopro leve da do e o forte da sol.
   Cada pistao abaixa a nota (1 = dois semitons, 2 = um, 3 = tres).
   Musica: "When the Saints Go Marching In" (dominio publico). */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var U = window.UTIL, I = window.INSTRUMENTOS;

  // nota: [nome, midi, degrau na pauta, pistoes, sopro]
  var N = {
    C: ["dó", 60, 0, "", "leve"], D: ["ré", 62, 1, "13", "forte"], E: ["mi", 64, 2, "12", "forte"],
    F: ["fá", 65, 3, "1", "forte"], G: ["sol", 67, 4, "", "forte"]
  };
  var MELODIA = "CEFGCEFGCEFGECED".split("");
  var TEMPOS = [1, 1, 1, 5, 1, 1, 1, 5, 1, 1, 1, 2, 2, 2, 2, 5];
  var POR_LINHA = 8;

  var baixos = [false, false, false], passo = 0, completo = false, ocupado = false;
  var soltar = null, botaoSoprando = null, timers = [];
  var hastes = document.querySelectorAll(".tp-hastes > g");
  var msg = $("tp-msg"), ordem = $("tp-ordem"), ouvir = $("tp-ouvir");

  var pistoes = [0, 1, 2].map(function (i) {
    var b = U.el("button", "pistao");
    b.type = "button";
    b.setAttribute("aria-pressed", "false");
    b.setAttribute("aria-label", "Pistão " + (i + 1));
    b.appendChild(U.el("span", null, String(i + 1)));
    function alterna() { baixos[i] = !baixos[i]; U.vibra(12); desenhaPistoes(); }
    b.addEventListener("pointerdown", function (e) { e.preventDefault(); alterna(); });
    b.addEventListener("click", function (e) { if (e.detail === 0) alterna(); }); // teclado
    $("pistoes").appendChild(b);
    return b;
  });

  function nota() { return N[MELODIA[passo]]; }

  function desenhaPistoes() {
    var alvo = completo || ocupado ? null : nota()[3];
    pistoes.forEach(function (b, i) {
      b.classList.toggle("baixo", baixos[i]);
      b.setAttribute("aria-pressed", String(baixos[i]));
      b.classList.toggle("pedido", alvo !== null && alvo.indexOf(i + 1) >= 0);
      hastes[i].style.transform = baixos[i] ? "translateY(14px)" : "";
    });
    ["leve", "forte"].forEach(function (s) {
      $("sopro-" + s).classList.toggle("pedido", alvo !== null && nota()[4] === s);
    });
  }

  function desenhaPauta(tocando) {
    var atual = tocando != null ? tocando : passo;
    var ini = Math.min(MELODIA.length - POR_LINHA, Math.floor(atual / POR_LINHA) * POR_LINHA);
    var s = '<g stroke="#4d0d18" stroke-width="1.500">';
    for (var l = 0; l < 5; l++) s += '<path d="M6 ' + (20 + l * 13) + 'H314"/>';
    s += "</g>";
    for (var k = 0; k < POR_LINHA; k++) {
      var i = ini + k, n = N[MELODIA[i]], x = 26 + k * 38.5, y = 72 - (n[2] - 2) * 6.5;
      var classe = i < atual ? "feita" : i === atual ? "vez" : "";
      s += '<g class="bola ' + classe + '">';
      if (n[2] === 0) s += '<path d="M' + (x - 14) + " " + y + "H" + (x + 14) + '" stroke="#4d0d18" stroke-width="1.500"/>';
      s += '<path d="M' + (x + 8) + " " + y + "V" + (y - 40) + '" stroke="#4d0d18" stroke-width="2.500"/>';
      s += '<circle cx="' + x + '" cy="' + y + '" r="8.500" stroke="#4d0d18" stroke-width="2"/>';
      s += '<path d="M' + x + " " + (y - 4) + "l3.800 2.800-1.500 4.400h-4.600l-1.500-4.400z" + '" fill="#4d0d18"/>';
      s += '<text x="' + x + '" y="108" text-anchor="middle">' + n[0] + "</text></g>";
    }
    $("pauta").innerHTML = s;
  }

  function desenha() {
    desenhaPistoes();
    desenhaPauta();
    if (completo) { ordem.textContent = "Tocou inteira. Agora é livre."; return; }
    var n = nota(), p = n[3].split("").join(" e ");
    ordem.textContent = n[0] + ": " + (p ? (n[3].length > 1 ? "pistões " : "pistão ") + p : "nenhum pistão") + ", sopro " + n[4];
  }

  var ERROS = ["Começou agora, tá perdoado.", "Quase. Confere os pistões marcados.", "Essa nota existe, só não é aqui.", "A igreja inteira olhou pra trás."];
  var erros = 0;

  function comeca(sopro, botao) {
    if (ocupado || soltar) return;
    var desce = (baixos[0] ? 2 : 0) + (baixos[1] ? 1 : 0) + (baixos[2] ? 3 : 0);
    var midi = (sopro === "forte" ? 67 : 60) - desce;
    window.SOM.abaixa(4000);
    soltar = I.sopra(midi);
    botaoSoprando = botao;
    botao.classList.add("soprando");
    $("tp-desenho").classList.add("soprando");
    if (completo) return;
    if (midi === nota()[1]) {
      passo++;
      U.vibra(15);
      msg.textContent = passo === 4 ? "Isso. Já dá pra reconhecer." : passo === 8 ? "Metade. Continua." : "";
      if (passo === MELODIA.length) { completo = true; setTimeout(final, 900); }
      // a nota tocada fica visivel; a proxima ja aparece marcada
      desenha();
    } else {
      msg.textContent = ERROS[erros++ % ERROS.length];
    }
  }
  function para() {
    if (!soltar) return;
    soltar();
    soltar = null;
    botaoSoprando.classList.remove("soprando");
    $("tp-desenho").classList.remove("soprando");
  }
  ["leve", "forte"].forEach(function (s) {
    var b = $("sopro-" + s);
    b.addEventListener("pointerdown", function (e) { e.preventDefault(); comeca(s, b); });
    b.addEventListener("click", function (e) { if (e.detail === 0) { comeca(s, b); setTimeout(para, 350); } });
    b.addEventListener("contextmenu", function (e) { e.preventDefault(); });
  });
  ["pointerup", "pointercancel", "blur"].forEach(function (ev) {
    window.addEventListener(ev, function (e) {
      // levantar o dedo de um pistao nao corta o sopro
      if (ev !== "blur" && botaoSoprando && e.target !== botaoSoprando && e.target.closest && e.target.closest(".pistao")) return;
      para();
    });
  });

  function toca(aoFim) {
    var a = window.SOM.ctx();
    if (!a) return;
    ocupado = true;
    ouvir.disabled = true;
    var t0 = a.currentTime + 0.15, t = 0, b = 0.27;
    var antes = baixos.slice();
    MELODIA.forEach(function (l, i) {
      var dur = TEMPOS[i] * b;
      I.sopra(N[l][1], t0 + t)(t0 + t + dur * 0.85);
      timers.push(setTimeout(function () {
        baixos = [0, 1, 2].map(function (k) { return N[l][3].indexOf(k + 1) >= 0; });
        desenhaPistoes();
        desenhaPauta(i);
      }, (t + 0.15) * 1000));
      t += dur;
    });
    window.SOM.abaixa((t + 1) * 1000);
    timers.push(setTimeout(function () {
      ocupado = false;
      ouvir.disabled = false;
      baixos = antes;
      desenha();
      if (aoFim) aoFim();
    }, (t + 0.4) * 1000));
  }

  function final() {
    para();
    baixos = [false, false, false];
    msg.textContent = "A torcida puxou junto.";
    $("trompete").classList.add("festa");
    I.torcida(9);
    toca(function () {
      msg.textContent = "Formado em trompete. Pode tocar o que quiser.";
      ouvir.textContent = "tocar a música de novo";
      desenhaPauta(MELODIA.length);
    });
  }

  ouvir.addEventListener("click", function () {
    if (ocupado) return;
    if (completo) { completo = false; passo = 0; msg.textContent = ""; ouvir.textContent = "ouvir como é"; $("trompete").classList.remove("festa"); desenha(); return; }
    toca();
  });

  desenha();
})();
