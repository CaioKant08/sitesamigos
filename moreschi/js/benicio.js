/* Benicio x Moreschi: ele pede pra nascer ainda este ano, ela carimba. */
(function () {
  var C = window.CONTEUDO, U = window.UTIL, S = window.SOM, $ = U.$, el = U.el;
  var n = +U.le("recursos") || 0, k = 0;
  function prazo() {
    var h = new Date(), ano = h.getFullYear();
    var dias = Math.round((new Date(ano + 1, 0, 1) - new Date(ano, h.getMonth(), h.getDate())) / 86400000);
    $("bn-texto").textContent = "Benício pede pra nascer ainda em " + ano + ".";
    $("bn-prazo").textContent = dias === 1 ? "Último dia do ano. Segura firme." : "Faltam " + dias + " dias pro ano acabar. Ele ainda tem tempo.";
  }
  function conta() { $("bn-conta").textContent = n ? n + (n === 1 ? " pedido negado" : " pedidos negados") + " até agora." : ""; }
  $("bn-nega").addEventListener("click", function () {
    n++;
    U.guarda("recursos", n);
    S.martelo(1);
    U.vibra(40);
    var c = el("b", null, "indeferido"), lista = $("bn-carimbos");
    c.style.setProperty("--x", (Math.random() * 90 - 45).toFixed(0) + "px");
    c.style.setProperty("--y", (Math.random() * 150 - 75).toFixed(0) + "px");
    c.style.setProperty("--a", (Math.random() * 40 - 20).toFixed(0) + "deg");
    lista.appendChild(c);
    if (lista.children.length > 5) lista.removeChild(lista.firstChild);
    $("bn-fala").textContent = C.recursos[k++ % C.recursos.length];
    conta();
    // choro do recurso
    [0, 0.2].forEach(function (d) { S.nota(620, 0.17, 0.05, "triangle", 0.35 + d, 430); });
  });
  $("bn-fala").textContent = "A decisão é sua, juíza.";
  prazo();
  conta();
})();
