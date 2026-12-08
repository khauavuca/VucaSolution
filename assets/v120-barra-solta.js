/* v120: o logo da barra solta vira branco quando o que está embaixo dele é foto, vídeo ou fundo escuro */
(function () {
  var nav = document.querySelector(".nav"), logo = nav && nav.querySelector(".logo");
  if (!logo || !document.elementsFromPoint) return;

  function lum(c) {
    var m = c && c.match(/[\d.]+/g);
    if (!m || m.length < 3) return null;
    if (m.length > 3 && +m[3] < 0.5) return null; // quase transparente: olha o que está atrás
    return (0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]) / 255;
  }

  function escuro() {
    var r = logo.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    var els = document.elementsFromPoint(x, y);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (nav.contains(el)) continue;
      var t = el.tagName;
      if (t === "IMG" || t === "VIDEO" || t === "CANVAS" || t === "IFRAME" || t === "PICTURE") return true;
      var s = getComputedStyle(el);
      if (/url\(/.test(s.backgroundImage)) return true;
      var L = lum(s.backgroundColor);
      if (L === null && /gradient/.test(s.backgroundImage)) {
        // degradê: média das cores dele que não são quase transparentes
        var cs = s.backgroundImage.match(/rgba?\([^)]*\)/g) || [], soma = 0, n = 0;
        cs.forEach(function (c) { var v = lum(c); if (v !== null) { soma += v; n++; } });
        if (n) L = soma / n;
      }
      if (L !== null) return L < 0.5;
    }
    return false;
  }

  var raf = 0;
  function check() {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(function () { nav.classList.toggle("on-dark", escuro()); });
  }
  addEventListener("scroll", check, { passive: true });
  addEventListener("resize", check);
  addEventListener("load", check);
  setInterval(check, 700); // carrosséis e animações mudam o fundo sem rolar a página
  check();
})();
