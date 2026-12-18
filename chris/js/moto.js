/* O desenho da moto. Usado na abertura, nas pistas, no ceu e no encerramento. */
window.MOTO = (function () {
  var R = '<circle r="25" fill="#fff6df" fill-opacity=".12" stroke="#101f4a" stroke-width="10"/><circle r="30.5" fill="none" stroke="#fff6df" stroke-opacity=".55" stroke-width="1.5"/><circle r="19" fill="none" stroke="#dfe5ee" stroke-width="2.5"/><path d="M0 -19V19M-19 0H19M-13.5 -13.5L13.5 13.5M13.5 -13.5L-13.5 13.5" stroke="#dfe5ee" stroke-width="1.6"/><circle r="5" fill="#dfe5ee"/>';
  function roda(x) { return '<g transform="translate(' + x + ' 114)"><g class="roda">' + R + "</g></g>"; }
  var dentro =
    '<path class="farol" d="M166 62L330 28V116Z" fill="#ffe9a3" opacity="0"/>' +
    '<path class="cachecol" d="M112 34C98 26 88 38 70 28C76 38 66 42 60 40C76 50 96 46 112 42Z" fill="#efb737" stroke="#101f4a" stroke-width="2"/>' +
    roda(50) + roda(172) +
    '<path d="M50 114L98 102L120 70M50 114L72 80" fill="none" stroke="#101f4a" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path d="M172 114L150 56" stroke="#dfe5ee" stroke-width="7" stroke-linecap="round"/><path d="M172 114L150 56" stroke="#101f4a" stroke-width="2"/>' +
    '<rect x="88" y="82" width="40" height="32" rx="6" fill="#b9c4d3" stroke="#101f4a" stroke-width="3"/><path d="M92 89H124M92 95H124M92 101H124" stroke="#101f4a" stroke-width="2"/>' +
    '<path d="M122 104C118 122 108 122 96 122H34" fill="none" stroke="#101f4a" stroke-width="12" stroke-linecap="round"/><path d="M122 104C118 122 108 122 96 122H34" fill="none" stroke="#dfe5ee" stroke-width="7" stroke-linecap="round"/>' +
    '<path d="M18 92C24 76 48 70 64 80" fill="none" stroke="#c2302b" stroke-width="6" stroke-linecap="round"/>' +
    '<path d="M44 72C58 66 88 70 108 78L106 88C88 85 66 86 48 82C42 80 40 75 44 72Z" fill="#101f4a"/>' +
    '<path d="M102 82C102 62 126 54 146 60L154 70C148 82 128 87 102 85Z" fill="#c2302b" stroke="#101f4a" stroke-width="3" stroke-linejoin="round"/><path d="M110 76C122 68 136 66 148 68" stroke="#fff6df" stroke-width="3" fill="none"/>' +
    // piloto
    '<path d="M86 70L118 82L106 108" fill="none" stroke="#101f4a" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/><path d="M86 70L118 82L106 106" fill="none" stroke="#5f8fcb" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path d="M98 106H116C121 106 122 114 118 114H98Z" fill="#8a4b2a" stroke="#101f4a" stroke-width="2.5"/>' +
    '<path d="M86 66L108 40" stroke="#101f4a" stroke-width="28" stroke-linecap="round"/><path d="M86 66L108 40" stroke="#2b4790" stroke-width="22" stroke-linecap="round"/>' +
    '<path d="M150 56L146 46L134 46" fill="none" stroke="#101f4a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path d="M110 42L124 58L138 48" fill="none" stroke="#101f4a" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><path d="M110 42L124 58L138 48" fill="none" stroke="#3c5db0" stroke-width="8.5" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path d="M104 24C100 4 134 -4 140 16L138 30C130 38 110 38 104 24Z" fill="#c2302b" stroke="#101f4a" stroke-width="3"/><path d="M140 14L122 13C118 22 126 27 139 26Z" fill="#101f4a"/><path d="M126 16L135 16" stroke="#9cc9d3" stroke-width="2.5" stroke-linecap="round"/><path d="M108 12C112 5 120 3 127 4" stroke="#fff6df" stroke-width="3.5" fill="none" stroke-linecap="round"/>' +
    '<circle cx="160" cy="64" r="9" fill="#ffd865" stroke="#101f4a" stroke-width="3"/>';
  var abre = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 146" aria-hidden="true">';
  return {
    svg: abre + dentro + "</svg>",
    // versao imagem, para desenhar dentro de canvas
    imagem: function () {
      var i = new Image();
      i.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(abre.replace("<svg ", '<svg width="440" height="292" ') + dentro + "</svg>");
      return i;
    }
  };
})();
