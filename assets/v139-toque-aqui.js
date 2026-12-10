/* v139: mostra "Toque aqui" no botão marcado como próximo (.alvo) da tela para mexer que está à vista. */
(function () {
  var clip, ring, lab, vis = [], raf = 0;
  function cria() {
    clip = document.createElement('div'); clip.className = 'ta-clip';
    ring = document.createElement('div'); ring.className = 'ta-ring'; clip.appendChild(ring);
    lab = document.createElement('div'); lab.className = 'ta-lab';
    lab.innerHTML = '<span class="ms f">touch_app</span>Toque aqui';
    document.body.appendChild(clip); document.body.appendChild(lab);
  }
  function some() { clip.classList.remove('on'); lab.classList.remove('on'); }
  function tela(d) { return d.querySelector('.dt-ap') || d.querySelector('.dt-tela') || d; }
  function livre(el, r) {
    var x = r.left + r.width / 2, y = r.top + r.height / 2;
    var t = document.elementFromPoint(x, y);
    return t && (t === el || el.contains(t) || t.contains(el));
  }
  function acha() {
    for (var i = 0; i < vis.length; i++) {
      var d = vis[i], tr = tela(d).getBoundingClientRect();
      if (tr.bottom < 0 || tr.top > innerHeight) continue;
      var al = d.querySelectorAll('.alvo');
      for (var k = 0; k < al.length; k++) {
        var el = al[k], r = el.getBoundingClientRect();
        if (r.width < 4 || r.height < 4) continue;
        if (r.bottom < tr.top || r.top > tr.bottom || r.right < tr.left || r.left > tr.right) continue;
        if (r.top < 0 || r.bottom > innerHeight) continue;
        if (!livre(el, r)) continue;
        return { r: r, t: tr };
      }
    }
    return null;
  }
  function passo() {
    raf = vis.length ? requestAnimationFrame(passo) : 0;
    var a = acha(); if (!a) { some(); return; }
    var t = a.t, r = a.r, p = 5;
    clip.style.left = t.left + 'px'; clip.style.top = t.top + 'px';
    clip.style.width = t.width + 'px'; clip.style.height = t.height + 'px';
    ring.style.left = (r.left - t.left - p) + 'px'; ring.style.top = (r.top - t.top - p) + 'px';
    ring.style.width = (r.width + p * 2) + 'px'; ring.style.height = (r.height + p * 2) + 'px';
    var lw = lab.offsetWidth || 130, lh = lab.offsetHeight || 34, cx = r.left + r.width / 2;
    var x = Math.max(8, Math.min(innerWidth - lw - 8, cx - lw / 2));
    var cima = r.top - lh - 14 > 60;
    var y = cima ? r.top - lh - 14 : r.bottom + 14;
    lab.classList.toggle('em-cima', cima); lab.classList.toggle('em-baixo', !cima);
    lab.style.left = x + 'px'; lab.style.top = y + 'px';
    lab.style.setProperty('--sx', Math.max(14, Math.min(lw - 14, cx - x)) + 'px');
    clip.classList.add('on'); lab.classList.add('on');
  }
  function inicia() {
    var ds = [].slice.call(document.querySelectorAll('[data-demo]'));
    if (!ds.length || !('IntersectionObserver' in window)) return;
    cria();
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var i = vis.indexOf(e.target);
        if (e.isIntersecting && i < 0) vis.push(e.target);
        if (!e.isIntersecting && i >= 0) vis.splice(i, 1);
      });
      if (vis.length && !raf) raf = requestAnimationFrame(passo);
      if (!vis.length) some();
    }, { threshold: 0.15 });
    ds.forEach(function (d) { io.observe(d); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', inicia); else inicia();
})();
