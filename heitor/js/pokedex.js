/* POKEDEX DO HEITOR
   Entrada com tipos, medidas e habilidades; textos que passam no ▶;
   "grito" gerado na hora (Web Audio, com distorcao de guitarra);
   pokebola: ele escapa nas primeiras tentativas e na terceira e capturado,
   o que revela a foto e carimba "registrado". */
(function () {
  var C = window.CONTEUDO, D = C.pokedex;
  var $ = function (id) { return document.getElementById(id); };
  var el = window.UTIL.el;
  var reduzido = window.UTIL.reduzido;
  var chave = "sitesamigos-" + C.chave + "-capturado";

  $("dex-num").textContent = "Nº " + D.numero;
  $("dex-nome").textContent = C.apelido.toUpperCase();
  $("dex-especie").textContent = D.especie;
  D.tipos.forEach(function (t, i) { $("dex-tipos").appendChild(el("span", "tipo tipo-" + i, t)); });
  $("dex-altura").textContent = D.altura;
  $("dex-peso").textContent = D.peso;

  var hab = $("dex-hab");
  function linha(rot, nome, desc, classe) {
    var d = el("div", classe);
    d.appendChild(el("dt", null, rot));
    var dd = el("dd");
    dd.appendChild(el("b", null, nome));
    if (desc) dd.appendChild(el("span", null, desc));
    d.appendChild(dd);
    hab.appendChild(d);
  }
  linha("habilidade", D.habilidade[0], D.habilidade[1]);
  linha("habilidade oculta", "???", "aparece depois da captura", "oculta");
  linha("fraqueza", D.fraqueza, "");

  var foto = $("dex-foto");
  var img = new Image();
  img.src = "fotos/" + D.foto;
  img.alt = "";
  img.loading = "lazy";
  foto.insertBefore(img, foto.firstChild);

  /* ---- textos da pokedex ---- */
  var pag = 0, digitando = 0;
  function mostraEntrada() {
    var txt = D.entradas[pag], p = $("dex-entrada"), n = 0;
    $("dex-pag").textContent = (pag + 1) + "/" + D.entradas.length;
    clearInterval(digitando);
    if (reduzido) { p.textContent = txt; return; }
    p.textContent = "";
    digitando = setInterval(function () {
      n += 2;
      p.textContent = txt.slice(0, n);
      if (n >= txt.length) clearInterval(digitando);
    }, 28);
  }
  $("dex-prox").addEventListener("click", function () {
    pag = (pag + 1) % D.entradas.length;
    bip(880, 0.05);
    mostraEntrada();
  });
  // so comeca a escrever quando a pokedex aparece na tela
  if ("IntersectionObserver" in window) {
    var obsDex = new IntersectionObserver(function (e) {
      if (e[0].isIntersecting) { obsDex.disconnect(); mostraEntrada(); }
    }, { threshold: 0.5 });
    obsDex.observe($("dex-entrada"));
  } else mostraEntrada();

  /* ---- sons ---- */
  function bip(freq, dur) {
    var a = window.SOM.ctx(); if (!a) return;
    var o = a.createOscillator(), g = a.createGain();
    o.type = "square"; o.frequency.value = freq;
    g.gain.setValueAtTime(0.06, a.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + dur);
    o.connect(g).connect(a.destination);
    o.start(); o.stop(a.currentTime + dur + 0.02);
  }

  // grito: duas "guitarras" serrilhadas distorcidas descendo, com vibrato
  function grito() {
    var a = window.SOM.ctx(); if (!a) return;
    window.SOM.abaixa(1600);
    var t = a.currentTime;
    var dist = a.createWaveShaper();
    var curva = new Float32Array(1024);
    for (var i = 0; i < 1024; i++) { var x = i / 512 - 1; curva[i] = Math.tanh(x * 6); }
    dist.curve = curva;
    var filtro = a.createBiquadFilter();
    filtro.type = "lowpass"; filtro.frequency.value = 2600;
    var g = a.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.22, t + 0.05);
    g.gain.setValueAtTime(0.22, t + 0.55);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.15);
    dist.connect(filtro).connect(g).connect(a.destination);
    var lfo = a.createOscillator(), lg = a.createGain();
    lfo.frequency.value = 9; lg.gain.value = 14;
    lfo.connect(lg);
    [1, 1.5].forEach(function (mult) {
      var o = a.createOscillator();
      o.type = "sawtooth";
      o.frequency.setValueAtTime(330 * mult, t);
      o.frequency.linearRampToValueAtTime(440 * mult, t + 0.12);
      o.frequency.exponentialRampToValueAtTime(150 * mult, t + 1.1);
      lg.connect(o.frequency);
      o.connect(dist);
      o.start(t); o.stop(t + 1.2);
    });
    lfo.start(t); lfo.stop(t + 1.2);
    foto.classList.remove("gritando"); void foto.offsetWidth; foto.classList.add("gritando");
  }
  $("dex-grito").addEventListener("click", grito);

  /* ---- captura ---- */
  var bola = $("pokebola"), msg = $("captura-msg");
  var tentativas = 0, ocupado = false;
  var fugas = [
    "Fugiu. Nem pensou duas vezes.",
    "Fugiu de novo, folgado.",
  ];
  function capturado() { try { return localStorage.getItem(chave) === "1"; } catch (e) { return false; } }
  function marcaCapturado(animar) {
    try { localStorage.setItem(chave, "1"); } catch (e) {}
    document.querySelector(".dex").classList.add("registrado");
    $("dex-reg").textContent = "registrado";
    var oc = hab.querySelector(".oculta");
    oc.querySelector("b").textContent = D.oculta[0];
    oc.querySelector("span").textContent = D.oculta[1];
    if (animar) oc.classList.add("surge");
  }
  if (capturado()) { marcaCapturado(false); msg.textContent = "Ele já tá na Pokédex. Pode jogar de novo se quiser."; }

  bola.addEventListener("click", function () {
    if (ocupado) return;
    ocupado = true;
    tentativas++;
    bola.className = "pokebola jogando";
    msg.textContent = "...";
    bip(520, 0.08);
    var balancos = 0;
    var vai = capturado() || tentativas >= 3;
    var max = vai ? 3 : tentativas; // escapa depois de 1 e depois de 2 balancos
    setTimeout(function balanca() {
      if (balancos >= max) return fim();
      balancos++;
      bola.classList.remove("balanca"); void bola.offsetWidth; bola.classList.add("balanca");
      bip(300, 0.06);
      if (navigator.vibrate) navigator.vibrate(20);
      setTimeout(balanca, reduzido ? 200 : 750);
    }, reduzido ? 100 : 650);

    function fim() {
      if (vai) {
        bola.className = "pokebola presa";
        window.EFEITOS.faiscas(bola, 18);
        var primeira = !capturado();
        marcaCapturado(primeira);
        msg.textContent = primeira
          ? "Pegou! Heitor capturado. Olha a habilidade oculta lá em cima."
          : "Pegou de novo. Dessa vez ele nem tentou fugir.";
        bip(660, 0.1); setTimeout(function () { bip(880, 0.1); }, 120); setTimeout(function () { bip(1320, 0.2); }, 240);
        if (navigator.vibrate) navigator.vibrate([40, 40, 80]);
      } else {
        bola.className = "pokebola abriu";
        msg.textContent = fugas[(tentativas - 1) % fugas.length];
        grito();
      }
      setTimeout(function () { ocupado = false; if (!vai) bola.className = "pokebola"; }, 700);
    }
  });
})();
