/* PORTAL DO SUBMUNDO: chama ele pro role, o tio sai do portal com uma desculpa.
   Insistindo ate o detector de mentira estourar, ele aceita. */
(function () {
  var C = window.CONTEUDO, U = window.UTIL;
  var $ = function (id) { return document.getElementById(id); };
  var caixa = $("submundo"), fala = $("desculpa"), botao = $("sub-chamar"), rot = botao.firstElementChild;
  var convite = C.convites[0], vez = 0, ocupado = false, rendido = false;

  var chips = C.convites.map(function (c, i) {
    var b = U.el("button", "convite", c);
    b.type = "button";
    b.setAttribute("aria-pressed", String(i === 0));
    b.addEventListener("click", function () {
      convite = c;
      chips.forEach(function (o) { o.setAttribute("aria-pressed", String(o === b)); });
      if (!ocupado) rotulo();
    });
    $("convites").appendChild(b);
    return b;
  });

  function rotulo() {
    rot.textContent = rendido ? "marcar outro rolê" : vez === 0 ? "chamar pro " + convite : "insistir no " + convite;
  }
  function medidor(p) {
    $("mentira-pct").textContent = p >= 100 ? "quebrou" : p + "%";
    $("mentira-barra").style.transform = "scaleX(" + Math.min(1, p / 100) + ")";
  }
  // zumbido grave do portal
  function zumbido() {
    var a = window.SOM.ctx();
    if (!a) return;
    window.SOM.abaixa(1800);
    var t = a.currentTime, o = a.createOscillator(), g = a.createGain();
    o.type = "triangle";
    o.frequency.setValueAtTime(70, t);
    o.frequency.exponentialRampToValueAtTime(260, t + 0.7);
    o.frequency.exponentialRampToValueAtTime(90, t + 1.2);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.25, t + 0.3);
    g.gain.linearRampToValueAtTime(0.0001, t + 1.25);
    o.connect(g); g.connect(a.destination);
    o.start(t); o.stop(t + 1.3);
  }

  botao.addEventListener("click", function () {
    if (ocupado) return;
    if (rendido) {
      rendido = false; vez = 0;
      caixa.className = "submundo";
      fala.textContent = "";
      medidor(0);
      rotulo();
      return;
    }
    ocupado = true;
    botao.disabled = true;
    caixa.classList.remove("aberto");
    fala.textContent = "";
    var aceitou = vez >= C.desculpas.length;
    if (!aceitou) zumbido();
    U.vibra(aceitou ? 60 : [30, 60, 30]);
    setTimeout(function () {
      caixa.classList.toggle("aberto", !aceitou);
      caixa.classList.toggle("fechado", aceitou);
      U.digita(fala, "“" + (aceitou ? C.rendicao : C.desculpas[vez]) + "”", function () {
        if (aceitou) { rendido = true; medidor(100); }
        else { vez++; medidor(Math.round(vez / C.desculpas.length * 99)); }
        ocupado = false;
        botao.disabled = false;
        rotulo();
      });
    }, U.reduzido ? 0 : 450);
  });
  rotulo();
  medidor(0);
})();
