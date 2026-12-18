/* As pistas entre as secoes: a moto atravessa conforme a pagina rola.
   Toque na moto: ela empina e ronca. */
(function () {
  var U = window.UTIL, pistas = [], pedido = false;
  var LARG = { cacto: 0.6, mesa: 2.2, pinho: 0.6, agua: 0.667, poste: 0.333, diner: 1.7, bomba: 0.6 };
  [].forEach.call(document.querySelectorAll(".pista"), function (p) {
    // data-cena: "desenho:posicao em %:altura em px"
    p.dataset.cena.split(",").forEach(function (c) {
      c = c.split(":");
      var s = U.icone("c-" + c[0]);
      s.setAttribute("class", "beira");
      s.style.cssText = "left:" + c[1] + "%;height:" + c[2] + "px;width:" + Math.round(c[2] * LARG[c[0]]) + "px";
      p.appendChild(s);
    });
    p.appendChild(U.el("div", "asfalto"));
    var m = U.el("button", "pista-moto");
    m.type = "button";
    m.setAttribute("aria-label", "Acelerar a moto");
    m.innerHTML = window.MOTO.svg;
    m.addEventListener("click", function () {
      m.classList.remove("empina"); void m.offsetWidth; m.classList.add("empina");
      window.SOM.ronco(0.9, 0.18);
      U.vibra(50);
    });
    p.appendChild(m);
    if (p.dataset.perdido) {
      var d = p.dataset.perdido.split(":"), b = U.perdido(d[0]);
      if (b) { b.style.left = d[1] + "%"; p.appendChild(b); }
    }
    pistas.push({ p: p, m: m });
  });
  function anda() {
    pedido = false;
    var vh = window.innerHeight, larg = document.documentElement.clientWidth;
    pistas.forEach(function (o) {
      var r = o.p.getBoundingClientRect();
      if (r.bottom < -40 || r.top > vh + 40) return;
      var f = (vh - r.top) / (vh + r.height), x = -120 + (larg + 130) * Math.max(0, Math.min(1, f * 1.15 - 0.08));
      o.m.style.transform = "translateX(" + x.toFixed(1) + "px)";
      o.m.style.setProperty("--giro", (x * 3.6).toFixed(0) + "deg");
    });
  }
  window.addEventListener("scroll", function () { if (!pedido) { pedido = true; requestAnimationFrame(anda); } }, { passive: true });
  window.addEventListener("resize", anda);
  anda();
})();
