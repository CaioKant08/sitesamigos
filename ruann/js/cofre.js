/* COFRE DA MAQUINA DO TEMPO
   Fecha os dois furos de publicar o video antes da data:

   1. Relogio: a data vem do servidor (cabecalho "Date" da resposta do
      GitHub Pages), nao do relogio do celular. Mudar a data do celular nao
      adianta. Sem internet, usa o relogio do aparelho (sem internet o video
      tambem nao baixa).
      ?agora=AAAA-MM-DD so funciona testando no computador (file:// ou
      localhost). No site publicado ele e ignorado.

   2. Video: fica embaralhado (AES-256-CBC) em videos/maquina-do-tempo.cofre,
      gerado por embaralhar-video.ps1. Quem abrir o repositorio no GitHub so ve
      um arquivo que nao toca. O site so desembaralha depois da data.
      E criptografia basica: a chave esta no conteudo.js, entao quem souber
      programar e cavar no codigo consegue abrir antes. Para o grupo, basta.

   Uso:
     COFRE.sincronizar().then(function (r) { ... r.agora() ... r.fonte });
       r.agora() -> milissegundos (como Date.now()), ja corrigido
       r.fonte   -> "servidor" | "aparelho" | "simulado"
     COFRE.abrir(url, chaveHex).then(function (urlDoVideo) { video.src = urlDoVideo; })
       falha com erro.semVideo = true quando o arquivo ainda nao existe. */
(function () {
  var local = location.protocol === "file:" ||
    /^(localhost|127\.0\.0\.1|\[::1\]|.*\.localhost)$/.test(location.hostname);

  var desvio = 0;
  var fonte = "aparelho";
  var promessa = null;

  function agora() { return Date.now() + desvio; }

  function simulado() {
    if (!local) return null;
    var s = new URLSearchParams(location.search).get("agora");
    if (!s) return null;
    var d = new Date(s.length <= 10 ? s + "T00:00:00-03:00" : s);
    return isNaN(d) ? null : d.getTime();
  }

  function dataDoServidor() {
    var ctrl = window.AbortController ? new AbortController() : null;
    var limite = setTimeout(function () { if (ctrl) ctrl.abort(); }, 5000);
    var antes = Date.now();
    // ?t= faz o pedido passar direto pelo cache, entao o "Date" e de agora
    return fetch(location.pathname + "?t=" + antes, {
      method: "HEAD", cache: "no-store", signal: ctrl ? ctrl.signal : undefined
    }).then(function (resp) {
      clearTimeout(limite);
      var cab = resp.headers.get("Date");
      var t = cab ? Date.parse(cab) : NaN;
      if (isNaN(t)) throw new Error("sem data");
      var meio = antes + (Date.now() - antes) / 2;
      return t - meio;
    }, function (e) { clearTimeout(limite); throw e; });
  }

  function sincronizar() {
    if (promessa) return promessa;
    var sim = simulado();
    if (sim !== null) {
      desvio = sim - Date.now();
      fonte = "simulado";
      promessa = Promise.resolve({ agora: agora, fonte: fonte });
      return promessa;
    }
    if (location.protocol === "file:") {
      promessa = Promise.resolve({ agora: agora, fonte: fonte });
      return promessa;
    }
    promessa = dataDoServidor().then(function (d) {
      desvio = d;
      fonte = "servidor";
      return { agora: agora, fonte: fonte };
    }, function () {
      return { agora: agora, fonte: fonte };
    });
    return promessa;
  }

  function hexParaBytes(hex) {
    var b = new Uint8Array(hex.length / 2);
    for (var i = 0; i < b.length; i++) b[i] = parseInt(hex.substr(i * 2, 2), 16);
    return b;
  }

  function abrir(url, chaveHex) {
    if (!window.crypto || !crypto.subtle) {
      return Promise.reject(new Error("navegador sem suporte a criptografia"));
    }
    return fetch(url + "?t=" + Date.now(), { cache: "no-store" }).then(function (resp) {
      if (!resp.ok) {
        var e = new Error("video ainda nao publicado");
        e.semVideo = true;
        throw e;
      }
      return resp.arrayBuffer();
    }).then(function (dados) {
      if (dados.byteLength < 32) {
        var e = new Error("arquivo vazio");
        e.semVideo = true;
        throw e;
      }
      var iv = new Uint8Array(dados, 0, 16);
      var cifrado = new Uint8Array(dados, 16);
      return crypto.subtle.importKey("raw", hexParaBytes(chaveHex), { name: "AES-CBC" }, false, ["decrypt"])
        .then(function (chave) {
          return crypto.subtle.decrypt({ name: "AES-CBC", iv: iv }, chave, cifrado);
        });
    }).then(function (video) {
      return URL.createObjectURL(new Blob([video], { type: "video/mp4" }));
    });
  }

  window.COFRE = { sincronizar: sincronizar, abrir: abrir, agora: agora };
})();
