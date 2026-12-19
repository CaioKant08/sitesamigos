/* NEUROLOGIA: tocar numa regiao acende ela e mostra o que faz de verdade. */
(function () {
  var C = window.CONTEUDO, U = window.UTIL, S = window.SOM, $ = U.$, el = U.el, acesas = {}, partes = {}, botoes = {};
  function acende(i) {
    var r = C.cerebro[i];
    Object.keys(partes).forEach(function (k) { partes[k].classList.toggle("atual", k === r.id); botoes[k].classList.toggle("atual", k === r.id); });
    partes[r.id].classList.add("on"); botoes[r.id].classList.add("on"); acesas[r.id] = 1;
    $("cb-nome").textContent = r.nome; $("cb-faz").textContent = r.faz; $("cb-ele").textContent = r.ele; U.repete($("cb-ficha"), "entra");
    S.nota([262, 294, 330, 392, 440, 523][i], 0.7, 0.12, "sine"); S.nota([262, 294, 330, 392, 440, 523][i] * 2.01, 0.4, 0.04, "triangle", 0.05); U.vibra(20); conta();
  }
  function conta() {
    var n = Object.keys(acesas).length, t = C.cerebro.length;
    $("cb-conta").textContent = n === t ? C.cerebroCompleto : n + " de " + t + " regiões acesas";
    if (n === t) { $("cb-svg").classList.add("tudo"); U.explorou("cerebro"); }
  }
  C.cerebro.forEach(function (r, i) {
    var p = partes[r.id] = document.getElementById("r-" + r.id), b = botoes[r.id] = el("button", null, r.nome);
    b.type = "button"; $("cb-botoes").appendChild(b);
    p.addEventListener("click", function () { acende(i); }); b.addEventListener("click", function () { acende(i); });
  });
  conta();
})();
