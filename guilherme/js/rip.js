/* R.I.P.: escolhe ou escreve alguma coisa, a tela "morre" e a lapide sobe na areia. */
(function () {
  var C = window.CONTEUDO, U = window.UTIL, S = window.SOM, $ = U.$, el = U.el, n = 0, tempo = 0;
  function enterra(nome) {
    n++;
    var f = $("ferrou");
    f.hidden = true; void f.offsetWidth; $("ferrou-nome").textContent = nome; f.hidden = false;
    clearTimeout(tempo); tempo = setTimeout(function () { f.hidden = true; }, U.reduzido ? 900 : 1650);
    S.abafa(2400); S.nota(98, 1.3, 0.22, "sawtooth", 0, 49); S.nota(147, 1.1, 0.1, "triangle", 0, 73); S.pancada(0.5, 500, 0.4); U.vibra([80, 50, 160]);
    $("rip-vazio").hidden = true;
    var t = el("div", "tumba"); t.appendChild(el("b", null, "R.I.P.")); t.appendChild(el("span", null, nome));
    t.style.animationDelay = U.reduzido ? "0s" : "1s"; t.style.animationFillMode = "backwards";
    var todas = document.querySelectorAll(".tumba"); if (todas.length >= 9) todas[0].remove();
    $("cemiterio").appendChild(t);
    $("rip-conta").textContent = C.ripFrases[(n - 1) % C.ripFrases.length].replace("{x}", nome) + " Enterros de hoje: " + n + ".";
    if (n >= 3) setTimeout(function () { U.explorou("rip"); }, 1700);
  }
  C.rips.forEach(function (r) { var b = el("button", null, r); b.type = "button"; b.addEventListener("click", function () { b.disabled = true; enterra(r); }); $("rip-opcoes").appendChild(b); });
  $("rip-form").addEventListener("submit", function (e) { e.preventDefault(); var v = $("rip-nome").value.trim(); if (!v) { $("rip-nome").focus(); return; } $("rip-nome").value = ""; $("rip-nome").blur(); enterra(v); });
})();
