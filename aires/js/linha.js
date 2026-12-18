/* BUSAO SUBMARINO (memorias)
   Cada sinal leva o onibus ate a proxima parada. Na parada com passou: true,
   ele passa do ponto, e a placa fica pra tras. */
(function () {
  var C = window.CONTEUDO, U = window.UTIL;
  var $ = function (id) { return document.getElementById(id); };
  var cena = $("cena"), ponto = $("ponto"), texto = $("parada-texto"), sinal = $("sinal");
  var paradas = C.paradas, atual = -1, viagem = 0, itens = [];

  // campainha de onibus: duas notas
  function campainha() {
    var a = window.SOM.ctx();
    if (!a) return;
    [[988, 0], [784, 0.2]].forEach(function (n) {
      var t = a.currentTime + n[1], o = a.createOscillator(), g = a.createGain();
      o.type = "triangle";
      o.frequency.value = n[0];
      g.gain.setValueAtTime(0.2, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
      o.connect(g); g.connect(a.destination);
      o.start(t); o.stop(t + 0.65);
    });
  }

  function vai(i) {
    var p = paradas[i], eu = ++viagem;
    atual = i;
    campainha();
    U.vibra(25);
    itens.forEach(function (li, k) { li.classList.toggle("atual", k === i); });
    $("letreiro").textContent = p.letreiro;
    $("ponto-nome").textContent = p.letreiro;
    cena.classList.remove("com-idosa");
    cena.classList.add("andando");
    sinal.disabled = true;
    sinal.firstElementChild.textContent = "andando...";
    texto._digita = null;
    texto.textContent = "";

    // a placa vem da direita. Parada normal: para na frente do onibus.
    var larg = cena.clientWidth, fim = p.passou ? 40 : larg - 42;
    var dur = U.reduzido ? 10 : p.passou ? 3000 : 2200;
    ponto.style.transform = "translateX(" + fim + "px)";
    if (ponto.animate) {
      ponto.getAnimations().forEach(function (a) { a.cancel(); });
      ponto.animate([
        { transform: "translateX(" + (larg * (p.passou ? 2 : 2.6)) + "px)" },
        { transform: "translateX(" + fim + "px)" }
      ], { duration: dur, easing: "cubic-bezier(.3, .5, .5, 1)" });
    }
    setTimeout(function () {
      if (eu !== viagem) return;
      cena.classList.remove("andando");
      if (p.idosa) cena.classList.add("com-idosa");
      if (p.passou) $("letreiro").textContent = p.letreiro + "??";
      itens[i].classList.add("feita");
      U.digita(texto, p.texto);
      sinal.disabled = false;
      sinal.firstElementChild.textContent = i < paradas.length - 1 ? "dar sinal" : "fazer a linha de novo";
    }, dur);
  }

  paradas.forEach(function (p, i) {
    var li = U.el("li"), b = U.el("button", null, p.letreiro);
    b.type = "button";
    b.setAttribute("aria-label", "Ir pra parada " + p.letreiro);
    b.addEventListener("click", function () { vai(i); });
    li.appendChild(b);
    $("rota").appendChild(li);
    itens.push(li);
  });
  sinal.addEventListener("click", function () { vai((atual + 1) % paradas.length); });
})();
