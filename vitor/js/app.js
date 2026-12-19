/* Abertura (exame de vista), radiologia (album), prontuario, monitor e alta. */
(function () {
  var C = window.CONTEUDO, U = window.UTIL, S = window.SOM, $ = U.$, el = U.el;
  function explorou(o) { document.dispatchEvent(new CustomEvent("explorou", { detail: o })); }
  U.explorou = explorou;

  /* ---------- 1. abertura: a tabela entra em foco ---------- */
  var linhas = ["VI", "TO", "VITOR", "OST"], ab = $("abertura"), foco = 0;
  linhas.forEach(function (l, i) { var d = el("div", "tb-linha tb-l" + i); d.innerHTML = window.OPTO(l, i < 2 ? 2.2 : 3); if (i) d.setAttribute("aria-hidden", "true"); $("tabela").appendChild(d); });
  $("tabela").setAttribute("aria-label", C.apelido);
  var perguntas = ["Consegue ler?", "Melhor assim?", "Ou assim?", "Agora sim."];
  function lente(n) { foco = n; ab.dataset.foco = n; $("ab-pergunta").textContent = perguntas[n]; }
  lente(U.reduzido ? 3 : 0);
  if (!U.reduzido) [900, 1800, 2700].forEach(function (t, i) { setTimeout(function () { if (foco < i + 1) lente(i + 1); }, t); });
  $("ab-entrar").addEventListener("click", function () {
    if (ab.dataset.saindo) return;
    lente(3); S.pancada(0.35, 2400, 0.05, "bandpass"); S.pancada(0.35, 1700, 0.06, "bandpass", 0.13); S.nota(880, 0.12, 0.07, "sine", 0.3); S.nota(880, 0.12, 0.07, "sine", 0.6); U.vibra([20, 60, 40]);
    U.entra(620, 700);
  });

  /* ---------- 2. radiologia ---------- */
  var mini = C.fotos.map(function (f, i) {
    var b = el("button"), img = el("img");
    b.type = "button"; b.setAttribute("aria-label", "Ampliar: " + f[1]); img.src = "fotos/" + f[0]; img.alt = ""; img.loading = "lazy";
    b.appendChild(img); b.addEventListener("click", function () { U.zoom(i, b); }); $("fim-fotos").appendChild(b);
    return b;
  });
  U.album({
    verso: function (i, f, n) { return [el("b", null, "Chapa " + (i + 1) + " de " + n), el("p", null, f[1]), el("small", null, "Sem fraturas. Só risada.")]; },
    vira: function () { S.pancada(0.2, 900, 0.09); S.pancada(0.12, 2600, 0.06, "bandpass", 0.05); },
    revela: function () { S.pancada(0.1, 3200, 0.04, "highpass"); S.nota(118, 0.5, 0.025, "sawtooth"); },
    conta: function (n, total, vistas) {
      $("album-conta").textContent = n === total ? "Laudo completo: " + total + " de " + total + " chapas" : n + " de " + total + " chapas reveladas";
      $("fim-conta").textContent = n === total ? "Todas as " + total + " chapas reveladas." : n + " de " + total + " chapas reveladas. Dá pra voltar na radiologia.";
      mini.forEach(function (m, i) { m.classList.toggle("apagada", !vistas[i]); });
    }
  });

  /* ---------- 3. prontuario ---------- */
  $("pr-nome").textContent = C.nome; $("pr-apelido").textContent = C.apelido;
  var vistos = 0;
  C.sinais.forEach(function (s) {
    var li = el("li"), b = el("button", "sinal"), cx = el("i", "cx"), t = el("span", null, s[0]), p = el("p", "achado", s[1]);
    b.type = "button"; b.setAttribute("aria-expanded", "false"); p.hidden = true;
    cx.innerHTML = '<svg viewBox="0 0 30 30"><path d="M5 16Q9 19 12 25Q17 11 28 3"/></svg>';
    b.appendChild(cx); b.appendChild(t); li.appendChild(b); li.appendChild(p); $("sinais").appendChild(li);
    b.addEventListener("click", function () {
      var abre = p.hidden; p.hidden = !abre; b.setAttribute("aria-expanded", abre);
      S.pancada(0.16, 3400, 0.09, "bandpass"); S.pancada(0.14, 2600, 0.12, "bandpass", 0.09);
      if (abre && !b.classList.contains("feito")) { b.classList.add("feito"); vistos++; conta(); }
    });
  });
  function conta() {
    var n = C.sinais.length;
    $("pr-conta").textContent = vistos === n ? "" : vistos + " de " + n + " sinais examinados";
    if (vistos === n) { $("carimbo").hidden = false; S.pancada(0.7, 320, 0.2); U.vibra(90); explorou("prontuario"); }
  }
  conta(); $("carimbo").textContent = C.diagnostico;

  /* ---------- 4. monitor (contador) ---------- */
  window.ECG.liga($("mon-ecg"), { tipo: function () { return "coracao"; }, periodo: function () { return 0.833; }, bate: function () { U.repete($("mon-cor"), "bate"); } });
  U.contador(function () { S.nota(988, 0.1, 0.07, "sine"); });

  /* ---------- 5. alta ---------- */
  C.receita.forEach(function (l) { $("receita").appendChild(el("p", null, l)); });
  $("fim-frase").textContent = C.despedida; $("fim-assina").textContent = C.assinatura;
  $("fim-topo").addEventListener("click", function () { window.scrollTo({ top: 0, behavior: U.reduzido ? "auto" : "smooth" }); });
  $("jg-logo").innerHTML = window.OPTO("SINAPSE", 0.8);

  U.recusa = function () { S.nota(311, 0.13, 0.1, "square"); S.nota(233, 0.28, 0.1, "square", 0.14); };
  U.somCarta = function () { S.pancada(0.4, 2800, 0.35, "bandpass", 0.1); S.pancada(0.25, 3600, 0.4, "highpass", 0.9); [330, 415, 494, 659].forEach(function (f, i) { S.nota(f, 0.9, 0.06, "triangle", 0.9 + i * 0.16); }); };
})();
