/* INSTRUMENTOS: sons gerados na hora (Web Audio), sem arquivo de audio */
(function () {
  function ctx() { return window.SOM.ctx(); }
  function freq(midi) { return 440 * Math.pow(2, (midi - 69) / 12); }
  var saida = null;
  function destino(a) {
    if (!saida) {
      saida = a.createDynamicsCompressor();
      saida.connect(a.destination);
    }
    return saida;
  }

  /* trompete: onda dente de serra; quanto mais forte o sopro, mais brilho */
  function sopra(midi, quando, forca) {
    var a = ctx();
    if (!a) return function () {};
    var t = quando || a.currentTime, f = freq(midi), v = forca || 0.22;
    var o = a.createOscillator(), o2 = a.createOscillator(), filtro = a.createBiquadFilter(), g = a.createGain();
    var vib = a.createOscillator(), vibG = a.createGain();
    o.type = "sawtooth"; o2.type = "square";
    [o, o2].forEach(function (x) {
      x.frequency.setValueAtTime(f * 0.965, t);
      x.frequency.exponentialRampToValueAtTime(f, t + 0.05);
    });
    var g2 = a.createGain(); g2.gain.value = 0.18;
    filtro.type = "lowpass"; filtro.Q.value = 1.4;
    filtro.frequency.setValueAtTime(f * 1.5, t);
    filtro.frequency.linearRampToValueAtTime(f * 7, t + 0.07);
    filtro.frequency.linearRampToValueAtTime(f * 4.5, t + 0.3);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + 0.045);
    g.gain.linearRampToValueAtTime(v * 0.78, t + 0.25);
    vib.frequency.value = 5.4;
    vibG.gain.setValueAtTime(0, t);
    vibG.gain.linearRampToValueAtTime(f * 0.006, t + 0.6);
    vib.connect(vibG); vibG.connect(o.frequency); vibG.connect(o2.frequency);
    o.connect(filtro); o2.connect(g2); g2.connect(filtro); filtro.connect(g); g.connect(destino(a));
    o.start(t); o2.start(t); vib.start(t);
    return function (fim) {
      var e = fim || a.currentTime;
      if (g.gain.cancelAndHoldAtTime) g.gain.cancelAndHoldAtTime(e);
      else if (!fim) { var atual = g.gain.value; g.gain.cancelScheduledValues(e); g.gain.setValueAtTime(atual, e); }
      g.gain.setTargetAtTime(0.0001, e, 0.035);
      [o, o2, vib].forEach(function (x) { x.stop(e + 0.3); });
    };
  }

  /* corda dedilhada (Karplus-Strong) */
  function corda(midi, quando, dur, volume) {
    var a = ctx();
    if (!a) return;
    var sr = a.sampleRate, n = Math.round(sr / freq(midi)), tam = Math.floor(sr * dur);
    var buf = a.createBuffer(1, tam, sr), d = buf.getChannelData(0), i;
    for (i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    for (i = n; i < tam; i++) d[i] = 0.4985 * (d[i - n] + d[i - n + 1]);
    for (i = 0; i < 400; i++) d[tam - 1 - i] *= i / 400;
    var s = a.createBufferSource(), g = a.createGain(), lp = a.createBiquadFilter();
    s.buffer = buf; lp.type = "lowpass"; lp.frequency.value = midi < 45 ? 900 : 4200;
    g.gain.value = volume;
    s.connect(lp); lp.connect(g); g.connect(destino(a));
    s.start(quando);
  }

  /* torcida: ruido filtrado que sobe e desce */
  function torcida(dur) {
    var a = ctx();
    if (!a) return;
    var t = a.currentTime, tam = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, tam, a.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < tam; i++) d[i] = Math.random() * 2 - 1;
    var s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = buf; f.type = "bandpass"; f.frequency.value = 950; f.Q.value = 0.7;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.16, t + 0.7);
    g.gain.setValueAtTime(0.16, t + dur - 1.4);
    g.gain.linearRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(destino(a));
    s.start(t);
  }

  function amostra(qual) {
    var a = ctx();
    if (!a) return;
    window.SOM.abaixa(2200);
    var t = a.currentTime + 0.03;
    if (qual === "violao") [43, 47, 50, 55, 59, 67].forEach(function (m, i) { corda(m, t + i * 0.035, 2, 0.3); });
    if (qual === "baixo") [31, 35, 38, 40].forEach(function (m, i) { corda(m, t + i * 0.28, 1.1, 0.9); });
    // ele comecou agora: a ultima nota sai torta
    if (qual === "trompete") [[60, 0, 0.2], [64, 0.24, 0.2], [66.4, 0.48, 0.7]].forEach(function (n) { sopra(n[0], t + n[1])(t + n[1] + n[2]); });
  }

  window.INSTRUMENTOS = { sopra: sopra, corda: corda, torcida: torcida, amostra: amostra };
})();
