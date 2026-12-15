/* Desenhos em pixel art (o Bolota, os brainrots e o ozempic).
   Cada letra e uma cor da paleta; "." e transparente. */
(function () {
  var paleta = {
    k: "#0a0a0c", s: "#f2b98e", S: "#d38f63", h: "#2b1a12", w: "#ffffff",
    p: "#ff7a8a", m: "#6b0f14", r: "#e3131b", b: "#1d3cff", B: "#0d1f99",
    g: "#39d353", y: "#e8a33d", o: "#ffcc4d", R: "#c0392b", c: "#7fe3ff",
    v: "#b44dff", x: "#ffd400"
  };

  var cabeca = [
    "......kkkkkkkk......",
    "....kkhhhhhhhhkk....",
    "...khhhhhhhhhhhhk...",
    "..khhhhhhhhhhhhhhk..",
    ".khhhsssssssssshhhk.",
    ".kssssssssssssssssk.",
    ".kssswksssssswksssk.",
    ".kssskksssssskksssk.",
    ".ksppssssssssssppsk."
  ];
  var corpo = [
    "..kkrrrrrrrrrrrrkk..",
    ".krrrrrrrrrrrrrrrrk.",
    "ksrrrrrrrrrrrrrrrrsk",
    "kskkkkkkkkkkkkkkkksk",
    "ksrrrrrrrrrrrrrrrrsk",
    "kskkkkkkkkkkkkkkkksk",
    "kSrrrrrrrrrrrrrrrrSk",
    ".krrrrrrrrrrrrrrrrk.",
    ".kbbbbbbbbbbbbbbbbk.",
    ".kbbbbbbbbbbbbbbbbk.",
    "..kbbbbbk..kbbbbbk..",
    "...kssssk..kssssk...",
    "...kkkkkk..kkkkkk..."
  ];

  var sprites = {
    bolota: cabeca.concat([
      ".kssssssmmmmssssssk.",
      "..kSssssssssssssSk.."
    ], corpo),
    bolotaBoca: cabeca.concat([
      ".ksssssmmmmmmsssssk.",
      "..kSssssmmmmssssSk.."
    ], corpo),
    blob: [
      "...kkkkkk...",
      ".kkggggggkk.",
      ".kggggggggk.",
      "kggggggggggk",
      "kkkkkkkkkkkk",
      "kkwkkggkkwkk",
      "kggggggggggk",
      "kggmmmmmmggk",
      "kgggmmmmgggk",
      ".kggggggggk.",
      "..kkggggkk..",
      "...kkkkkk..."
    ],
    pizza: [
      "kkkkkkkkkkkk",
      "kyyyyyyyyyyk",
      ".kooroooook.",
      ".kowkoowkok.",
      "..kooooook..",
      "..kommmmok..",
      "...kooook...",
      "...kroook...",
      "....kook....",
      "....kook....",
      ".....kk.....",
      "............"
    ],
    olhao: [
      "...kkkkkk...",
      ".kkvvvvvvkk.",
      ".kvvvvvvvvk.",
      "kvvvwwwwvvvk",
      "kvvwwwkkwvvk",
      "kvvwwwkkwvvk",
      "kvvvwwwwvvvk",
      "kvvvvvvvvvvk",
      "kvvkwkwkwvvk",
      "kvvvvvvvvvvk",
      "kvkvvkkvvkvk",
      ".k..k..k..k."
    ],
    ozempic: [
      ".kkkk.",
      "kBBBBk",
      "kBBBBk",
      "kBBBBk",
      "kkkkkk",
      "kwwwwk",
      "kwbbwk",
      "kwbbwk",
      "kwwwwk",
      "kwcckk",
      "kwwwwk",
      "kwbbwk",
      "kwwwwk",
      "kkkkkk",
      ".kBBk.",
      "..kk.."
    ]
  };

  var cache = {};

  // transforma o desenho num canvas pequeno, uma vez so
  function paraCanvas(nome, branco) {
    var chave = nome + (branco ? "!" : "");
    if (cache[chave]) return cache[chave];
    var linhas = sprites[nome];
    var largura = 0;
    linhas.forEach(function (l) { largura = Math.max(largura, l.length); });
    var c = document.createElement("canvas");
    c.width = largura; c.height = linhas.length;
    var ctx = c.getContext("2d");
    linhas.forEach(function (linha, y) {
      for (var x = 0; x < linha.length; x++) {
        var ch = linha[x];
        if (ch === "." || !paleta[ch]) continue;
        ctx.fillStyle = branco ? "#ffffff" : paleta[ch];
        ctx.fillRect(x, y, 1, 1);
      }
    });
    cache[chave] = c;
    return c;
  }

  window.PIXEL = { sprites: sprites, paleta: paleta, paraCanvas: paraCanvas };
})();
