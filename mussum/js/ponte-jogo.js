/* PONTE DO JOGO
   Abre jogo/index.html em tela cheia (iframe numa camada fixa), pausa a musica
   do site e retoma ao sair, e guarda no celular que o amigo venceu.
   Mensagens do contrato (ESPECIFICACAO-CODEX.txt):
     jogo -> site: pronto, venceu, sair      site -> jogo: pausar, retomar
   Uso: PONTE.abrir(), PONTE.venceu(), PONTE.aoVencer(funcao), PONTE.existe */
(function () {
  var C = window.CONTEUDO;
  var pasta = C.jogo && C.jogo.pasta;
  var chave = "sitesamigos-" + (C.chave || "site") + "-venceu";
  var avisos = [];
  var camada = null, quadro = null, musicaTocava = false, aberto = false;

  function venceu() { try { return localStorage.getItem(chave) === "1"; } catch (e) { return false; } }

  function marcaVitoria() {
    var primeira = !venceu();
    try { localStorage.setItem(chave, "1"); } catch (e) {}
    avisos.forEach(function (f) { f(primeira); });
  }

  function envia(tipo) {
    if (quadro && quadro.contentWindow) quadro.contentWindow.postMessage({ origem: "site", tipo: tipo }, "*");
  }

  function monta() {
    camada = document.createElement("div");
    camada.className = "camada-jogo";
    camada.hidden = true;
    var fechar = document.createElement("button");
    fechar.type = "button";
    fechar.className = "camada-fechar";
    fechar.setAttribute("aria-label", "Fechar o jogo e voltar ao site");
    fechar.textContent = "✕";
    fechar.addEventListener("click", fecha);
    quadro = document.createElement("iframe");
    quadro.title = "Jogo";
    quadro.setAttribute("allow", "autoplay");
    camada.appendChild(quadro);
    camada.appendChild(fechar);
    document.body.appendChild(camada);
  }

  function abre() {
    if (!pasta || aberto) return;
    if (!camada) monta();
    musicaTocava = !!(window.SOM && window.SOM.tocando());
    if (window.SOM) window.SOM.pausar();
    camada.hidden = false;
    aberto = true;
    document.documentElement.classList.add("jogo-aberto");
    if (!quadro.src) quadro.src = pasta;
    else envia("retomar");
  }

  function fecha() {
    if (!aberto) return;
    envia("pausar");
    camada.hidden = true;
    aberto = false;
    document.documentElement.classList.remove("jogo-aberto");
    if (musicaTocava && window.SOM) window.SOM.tocar();
  }

  window.addEventListener("message", function (e) {
    if (!quadro || e.source !== quadro.contentWindow) return;
    var d = e.data || {};
    if (d.origem !== "jogo") return;
    if (d.tipo === "venceu") marcaVitoria();
    if (d.tipo === "sair") fecha();
  });

  // teste: ?venceu=1 finge que ele ja venceu, ?venceu=0 apaga
  var teste = new URLSearchParams(location.search).get("venceu");
  if (teste === "1") { try { localStorage.setItem(chave, "1"); } catch (e) {} }
  if (teste === "0") { try { localStorage.removeItem(chave); } catch (e) {} }

  window.PONTE = {
    existe: !!pasta,
    abrir: abre,
    fechar: fecha,
    venceu: venceu,
    aoVencer: function (f) { avisos.push(f); }
  };
})();
