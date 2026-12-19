/* Abertura, estrelas de procurado, album, estatisticas, contador e encerramento. */
(function () {
  var C = window.CONTEUDO, U = window.UTIL, S = window.SOM, $ = U.$, el = U.el;
  var ESTRELA = '<svg viewBox="0 0 20 20"><use href="#s-estrela"/></svg>', CINCO = new Array(6).join(ESTRELA);

  /* ---------- 1. abertura ---------- */
  $("ab-logo").innerHTML = window.LETREIRO(C.apelido.toUpperCase());
  $("ab-logo").setAttribute("aria-label", C.apelido);
  $("cx-logo").innerHTML = $("ab-logo").innerHTML;
  $("ab-nome").textContent = C.nome;
  var ceu = "", CORES = ["#7a2a72", "#5f2168", "#8a3278"];
  [[-10, 60, 84], [44, 46, 120], [84, 70, 66], [150, 44, 100], [190, 66, 58], [250, 48, 134], [294, 64, 76], [352, 60, 104]].forEach(function (b, i) {
    ceu += '<path fill="' + CORES[i % 3] + '" d="M' + b[0] + " 170V" + (170 - b[2]) + "h" + (b[1] / 2 - 5) + "v-12h10v12h" + (b[1] / 2 - 5) + 'V170z"/>';
    for (var y = 0; y < b[2] / 17 - 1; y++) for (var x = 0; x < b[1] / 15 - 1; x++) if ((y * 5 + x * 3 + i) % 4) ceu += '<path fill="#ffcf7a" d="M' + (b[0] + 7 + x * 15) + " " + (170 - b[2] + 9 + y * 17) + 'h7v8h-7z"/>';
  });
  $("ab-predios").innerHTML = ceu;
  $("ab-estrelas").innerHTML = CINCO; $("cx-estrelas").innerHTML = CINCO; $("procurado").innerHTML = CINCO;
  [].forEach.call($("ab-estrelas").children, function (e, i) { setTimeout(function () { e.classList.add("on"); }, U.reduzido ? 0 : 900 + i * 260); });
  $("ab-entrar").addEventListener("click", function () {
    if ($("abertura").dataset.saindo) return;
    [523, 659, 784, 1047].forEach(function (f, i) { S.nota(f, 0.16, 0.06, "square", i * 0.07); });
    S.pancada(0.2, 2300, 0.5, "bandpass", 0.2); U.vibra([40, 40, 90]);
    $("abertura").classList.add("partiu");
    U.entra(850, 650);
  });

  /* ---------- 2. estrelas de procurado: cada secao explorada acende uma ---------- */
  var feitas = {};
  document.addEventListener("explorou", function (e) {
    if (feitas[e.detail]) return;
    feitas[e.detail] = 1;
    var n = Object.keys(feitas).length;
    [].forEach.call($("procurado").children, function (s, i) { s.classList.toggle("on", i >= 5 - n); });
    S.nota(880, 0.1, 0.05, "square"); S.nota(1320, 0.18, 0.05, "square", 0.09);
    S.avisa(n === 5 ? "5 estrelas. Estrelow honrou o nome." : n + (n === 1 ? " estrela" : " estrelas") + " de procurado");
  });
  function explorou(o) { document.dispatchEvent(new CustomEvent("explorou", { detail: o })); }
  window.UTIL.explorou = explorou;
  if (window.localStorage) try { if (localStorage.getItem("sitesamigos-" + C.chave + "-venceu") === "1") U.aoEntrar(function () { setTimeout(function () { explorou("jogo"); }, 3200); }); } catch (x) {}

  /* ---------- 3. album ---------- */
  var mini = C.fotos.map(function (f, i) {
    var b = el("button"), img = el("img");
    b.type = "button"; b.setAttribute("aria-label", "Ampliar: " + f[1]); img.src = "fotos/" + f[0]; img.alt = ""; img.loading = "lazy";
    b.appendChild(img); b.addEventListener("click", function () { U.zoom(i, b); }); $("fim-capa").appendChild(b);
    return b;
  });
  U.album({
    verso: function (i, f, n) { return [el("b", null, "quadro " + (i + 1) + " de " + n), el("p", null, f[1])]; },
    vira: function () { S.pancada(0.14, 1800, 0.12); },
    revela: function () { S.pancada(0.07, 3000, 0.18, "highpass"); },
    conta: function (n, total, vistas) {
      $("album-conta").textContent = n === total ? "Capa completa: " + total + " de " + total : "Quadros revelados: " + n + " de " + total;
      $("fim-conta").textContent = n === total ? "Capa completa, " + total + " de " + total + "." : n + " de " + total + " quadros revelados. Ainda tem foto lá em cima.";
      mini.forEach(function (m, i) { m.classList.toggle("apagada", !vistas[i]); });
      if (n === total) explorou("album");
    }
  });

  /* ---------- 4. estatisticas ---------- */
  $("menu-nome").textContent = C.apelido;
  var cheias = {};
  C.stats.forEach(function (s, i) {
    var b = el("button", "barra"), i1 = el("i"), u = el("u");
    b.type = "button"; b.textContent = s[0]; b.style.setProperty("--v", s[1] / 100); i1.appendChild(u); b.appendChild(i1); $("menu-lista").appendChild(b);
    b.addEventListener("click", function () {
      document.querySelectorAll(".barra.ativa").forEach(function (x) { x.classList.remove("ativa"); });
      b.classList.add("ativa", "cheia"); cheias[i] = 1;
      for (var k = 0; k < 6; k++) S.nota(330 + k * 70 + i * 20, 0.07, 0.035, "square", k * 0.055);
      U.repete($("menu-boneco"), "sobe"); $("menu-texto").textContent = s[2]; conta();
    });
  });
  function conta() {
    var n = Object.keys(cheias).length, t = C.stats.length;
    $("menu-conta").textContent = n === t ? C.statsCompleto : n + " de " + t + " no máximo";
    if (n === t) explorou("stats");
  }
  conta();

  /* ---------- 5. contador e fim ---------- */
  U.contador(function (k) { S.nota(520 + k * 40, 0.08, 0.05, "square"); S.pancada(0.15, 900, 0.08); });
  $("fim-frase").textContent = C.despedida;
  if (C.assinatura) $("fim-assina").textContent = C.assinatura;
  $("fim-topo").addEventListener("click", function () { window.scrollTo({ top: 0, behavior: U.reduzido ? "auto" : "smooth" }); });

  U.recusa = function () { S.nota(196, 0.16, 0.09, "sawtooth"); S.nota(147, 0.32, 0.09, "sawtooth", 0.16); };
  U.somCarta = function () { S.pancada(0.5, 1800, 0.07, "bandpass", 0.05); S.pancada(0.5, 1500, 0.07, "bandpass", 0.2); [392, 494, 587, 784].forEach(function (f, i) { S.nota(f, 0.9, 0.06, "triangle", 0.7 + i * 0.16); }); };
})();
