/* Letras desenhadas a mao (tracos grossos). LETREIRO("GUIGERMES") devolve um SVG. */
window.LETREIRO = function (palavra, cor) {
  var L = {
    G: [100, "M84 32L70 16H30L16 30V110L30 124H70L84 110V74H54"], U: [98, "M16 8V110L30 124H68L82 110V8"], I: [34, "M17 8V132"],
    E: [92, "M82 16H16V124H82M16 69H68"], R: [98, "M16 132V16H68L82 30V58L68 71H16M52 71L82 132"],
    M: [112, "M16 132V16H22L56 78L90 16H96V132"], S: [98, "M82 32L68 16H30L16 30V55L30 69H68L82 83V110L68 124H30L16 108"]
  };
  var x = 14, d = "";
  palavra.split("").forEach(function (c, i) {
    d += '<path transform="translate(' + x + " " + (i % 2 ? 4 : 0) + ')" d="' + L[c][1] + '"/>'; x += L[c][0] + 8;
  });
  return '<svg viewBox="0 -14 ' + (x + 6) + ' 176" aria-hidden="true"><defs><linearGradient id="lg-vice" x1="0" y1="0" x2="0" y2="140" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffd35c"/><stop offset=".48" stop-color="#ff8a5c"/><stop offset=".5" stop-color="#ff4f8b"/><stop offset="1" stop-color="#ff4f8b"/></linearGradient></defs><g fill="none" stroke-linejoin="miter" stroke-linecap="butt">' +
    '<g stroke="' + (cor || "#1b1233") + '" stroke-width="46" transform="translate(6 8)">' + d + '</g><g stroke="' + (cor || "#1b1233") + '" stroke-width="46">' + d + '</g><g stroke="#fff3df" stroke-width="35">' + d + '</g><g stroke="url(#lg-vice)" stroke-width="25">' + d + "</g></g></svg>";
};
