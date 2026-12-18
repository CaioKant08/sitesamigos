/* Julga ai: arrasta o reu. Esquerda condena, direita absolve. Peixe e ovo
   (trava: true) nao podem ser absolvidos. */
(function () {
  var C = window.CONTEUDO, U = window.UTIL, S = window.SOM, $ = U.$, el = U.el;
  var palco = $("reus"), fala = $("veredito"), i = 0, condenados = 0, atual = null, ocupado = false;

  function cartao(r) {
    var c = el("div", "reu");
    c.innerHTML = '<svg viewBox="0 0 120 80" aria-hidden="true"><use href="#d-' + r.desenho + '"/></svg>';
    c.appendChild(window.CARTAZ.bloco([r.nome], 92));
    c.appendChild(el("p", null, r.acusacao));
    c.appendChild(el("span", "selo selo-c", "culpado"));
    c.appendChild(el("span", "selo selo-i", "inocente"));
    c.appendChild(el("span", "selo selo-n", "negado"));
    return c;
  }
  function poe() {
    palco.textContent = "";
    atual = null;
    if (i >= C.reus.length) return fim();
    if (C.reus[i + 1]) {
      var t = cartao(C.reus[i + 1]);
      t.classList.add("atras"); t.setAttribute("aria-hidden", "true");
      palco.appendChild(t);
      window.CARTAZ.estica(t.querySelector(".bloco"));
    }
    atual = cartao(C.reus[i]);
    palco.appendChild(atual);
    window.CARTAZ.estica(atual.querySelector(".bloco"));
    arrasta(atual);
  }
  function fim() {
    var t = C.reus.length, d = el("div", "julga-fim");
    d.appendChild(window.CARTAZ.bloco(["condenou", condenados + " de " + t], 110));
    d.appendChild(el("p", null, condenados >= t - 2 ? "Julga todo mundo mesmo KKKKK" : "Tá boazinha hoje. Suspeito."));
    palco.appendChild(d);
    window.CARTAZ.estica(d.firstChild);
    fala.textContent = "";
    $("julga-botoes").hidden = true;
    $("j-denovo").hidden = false;
  }
  function poeEm(c, x, anima) {
    c.style.transition = anima ? "transform .32s cubic-bezier(.3,.8,.4,1), opacity .3s" : "none";
    c.style.transform = "translateX(" + x + "px) rotate(" + x / 18 + "deg)";
    c.querySelector(".selo-c").style.opacity = Math.max(0, Math.min(1, -x / 80));
    c.querySelector(".selo-i").style.opacity = Math.max(0, Math.min(1, x / 80));
  }
  function decide(culpado) {
    if (ocupado || !atual) return;
    var r = C.reus[i], c = atual, lado = culpado ? -1 : 1;
    S.martelo(0.9);
    U.vibra(35);
    if (!culpado && r.trava) {
      poeEm(c, 0, true);
      U.repete(c, "negado");
      fala.textContent = r.inocente;
      return;
    }
    ocupado = true;
    if (culpado) condenados++;
    fala.textContent = culpado ? r.culpado : r.inocente;
    poeEm(c, lado * 90, true);
    setTimeout(function () { poeEm(c, lado * 190, true); c.style.opacity = 0; }, U.reduzido ? 0 : 520);
    // na ultima, da tempo de ler o veredito
    setTimeout(function () { i++; ocupado = false; poe(); }, i === C.reus.length - 1 ? 2300 : U.reduzido ? 60 : 860);
  }
  function arrasta(c) {
    var de = null, x = 0;
    c.addEventListener("pointerdown", function (e) { if (ocupado) return; de = e.clientX; x = 0; c.setPointerCapture(e.pointerId); });
    c.addEventListener("pointermove", function (e) { if (de === null) return; x = e.clientX - de; poeEm(c, x, false); });
    c.addEventListener("pointerup", function () { if (de === null) return; de = null; if (Math.abs(x) > 74) decide(x < 0); else poeEm(c, 0, true); });
    c.addEventListener("pointercancel", function () { if (de === null) return; de = null; poeEm(c, 0, true); });
  }
  $("j-culpado").addEventListener("click", function () { decide(true); });
  $("j-inocente").addEventListener("click", function () { decide(false); });
  $("j-denovo").addEventListener("click", function () {
    i = condenados = 0;
    $("julga-botoes").hidden = false;
    $("j-denovo").hidden = true;
    S.martelo(0.8);
    poe();
  });
  poe();
})();
