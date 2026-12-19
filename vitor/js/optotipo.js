/* Letras de exame de vista, desenhadas numa grade de 5 por 5 como nas tabelas de
   oftalmologia. OPTO("VITO") devolve um SVG que herda a cor do texto. */
window.OPTO = (function () {
  var L = {
    A: "M1.9 0H3.1L5 5H3.9L3.5 4H1.5L1.1 5H0ZM2.5 1.5L1.9 3H3.1Z", B: "M0 0H4.4V2.1L5 2.6V5H0ZM1 1V2H3.4V1ZM1 3V4H4V3Z",
    C: "M4.95 2H3.91A1.5 1.5 0 1 0 3.91 3H4.95A2.5 2.5 0 1 1 4.95 2Z", D: "M0 0H3.2Q5 0 5 2.5Q5 5 3.2 5H0ZM1 1V4H3Q4 4 4 2.5Q4 1 3 1Z",
    E: "M0 0H5V1H1V2H4V3H1V4H5V5H0Z", F: "M0 0H5V1H1V2H4V3H1V5H0Z", H: "M0 0H1V2H4V0H5V5H4V3H1V5H0Z", I: "M1 0H4V1H3V4H4V5H1V4H2V1H1Z",
    L: "M0 0H1V4H5V5H0Z", M: "M0 0H1.4L2.5 2L3.6 0H5V5H4V1.6L2.9 3.6H2.1L1 1.6V5H0Z", N: "M0 0H1.5L4 3.3V0H5V5H3.5L1 1.7V5H0Z",
    O: "M2.5 0A2.5 2.5 0 1 1 2.5 5A2.5 2.5 0 1 1 2.5 0ZM2.5 1A1.5 1.5 0 1 0 2.5 4A1.5 1.5 0 1 0 2.5 1Z", P: "M0 0H5V3H1V5H0ZM1 1V2H4V1Z",
    R: "M0 0H5V3H3.7L5 5H3.8L2.5 3H1V5H0ZM1 1V2H4V1Z", S: "M0 0H5V1.6H4V1H1V2H5V5H0V3.4H1V4H4V3H0Z", T: "M0 0H5V1.6H4V1H3V4H4V5H1V4H2V1H1V1.6H0Z",
    U: "M0 0H1V4H4V0H5V5H0Z", V: "M0 0H2V.8H1.6L2.5 3.4L3.4 .8H3V0H5V.8H4.6L3 5H2L.4 .8H0Z", Z: "M0 0H5V1L1.6 4H5V5H0V4L3.4 1H0Z"
  };
  return function (txt, vao) {
    vao = vao == null ? 1.1 : vao;
    var x = 0, s = "";
    txt.split("").forEach(function (c) {
      if (c === " ") { x += 3; return; }
      s += '<path class="op" fill-rule="evenodd" transform="translate(' + x.toFixed(2) + ' 0)" d="' + (L[c] || "") + '"/>'; x += 5 + vao;
    });
    return '<svg class="opto" viewBox="0 0 ' + (x - vao).toFixed(2) + ' 5" fill="currentColor" role="img" aria-label="' + txt + '">' + s + "</svg>";
  };
})();
