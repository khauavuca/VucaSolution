/* v122: no celular, a lista de passos dos protótipos vira um guia curto em cima da tela:
   "Passo 2 de 6", o título, só o que tocar, setas para trocar de passo e a explicação escondida em "Por quê?".
   Lê a própria lista .dt-ps de cada demo (que continua existindo e mandando), então serve para todas. */
(function () {
  function monta(dt) {
    var ps = dt.querySelector('.dt-ps');
    if (!ps || dt.querySelector('.dt-guia')) return;
    var lis = [].slice.call(ps.querySelectorAll('li[data-passo]'));
    if (!lis.length) return;

    var g = document.createElement('div');
    g.className = 'dt-guia';
    g.innerHTML =
      '<div class="dg-top"><span class="dg-n"></span>' +
      '<button type="button" class="dg-mais" aria-expanded="false">Por quê?</button>' +
      '<button type="button" class="dg-seta" data-dg="-1" aria-label="Passo anterior"><span class="ms">chevron_left</span></button>' +
      '<button type="button" class="dg-seta" data-dg="1" aria-label="Próximo passo"><span class="ms">chevron_right</span></button></div><div class="dg-dots"></div>' +
      '<b class="dg-t"></b><p class="dg-ac"><span class="ms f">touch_app</span><span></span></p><p class="dg-ex" hidden></p>';
    dt.insertBefore(g, dt.firstChild);

    var atual = -1, aberto = false;
    var txt = function (el) { return el ? el.textContent.trim() : ''; };
    function idx() {
      for (var i = 0; i < lis.length; i++) if (lis[i].classList.contains('on')) return i;
      return 0;
    }
    function pinta() {
      var i = idx(), li = lis[i];
      if (i !== atual) { aberto = false; atual = i; }
      g.querySelector('.dg-n').textContent = 'Passo ' + (i + 1) + ' de ' + lis.length;
      g.querySelector('.dg-t').textContent = txt(li.querySelector('b'));
      var ac = li.querySelector('p.ac');
      var acT = ac ? txt(ac.querySelector('span:last-child')) || txt(ac) : '';
      g.querySelector('.dg-ac span:last-child').textContent = acT;
      g.querySelector('.dg-ac').hidden = !acT;
      var ex = [].slice.call(li.querySelectorAll('div > p:not(.ac)')).map(txt).filter(Boolean).join(' ');
      var bm = g.querySelector('.dg-mais'), pe = g.querySelector('.dg-ex');
      pe.textContent = ex; bm.hidden = !ex; pe.hidden = !aberto || !ex;
      bm.setAttribute('aria-expanded', aberto ? 'true' : 'false');
      bm.textContent = aberto ? 'Esconder' : 'Por quê?';
      g.querySelector('.dg-dots').innerHTML = lis.map(function (l, k) {
        return '<i class="' + (k === i ? 'on' : l.classList.contains('ok') ? 'ok' : '') + '" data-dgi="' + k + '"></i>';
      }).join('');
      g.querySelector('[data-dg="-1"]').disabled = i === 0;
      g.querySelector('[data-dg="1"]').disabled = i === lis.length - 1;
    }
    g.addEventListener('click', function (e) {
      var s = e.target.closest('[data-dg]'), d = e.target.closest('[data-dgi]');
      if (e.target.closest('.dg-mais')) { aberto = !aberto; return pinta(); }
      var alvo = s ? idx() + +s.dataset.dg : d ? +d.dataset.dgi : -1;
      if (alvo >= 0 && alvo < lis.length) lis[alvo].click(); // o passo da própria demo faz o resto
      setTimeout(pinta, 0);
    });
    new MutationObserver(pinta).observe(ps, { subtree: true, attributes: true, attributeFilter: ['class'] });
    pinta();
  }
  function tudo() { [].forEach.call(document.querySelectorAll('.dt[data-demo]'), monta); }
  // o botão flutuante de agendar (canto de baixo) cobre botões da demo: some enquanto a tela da demo está à vista
  function confere() {
    var h = innerHeight, v = false;
    [].forEach.call(document.querySelectorAll('.dt[data-demo] .dt-ap'), function (a) {
      var r = a.getBoundingClientRect(); if (r.bottom > h * .15 && r.top < h * .85) v = true;
    });
    document.documentElement.classList.toggle('demo-vis', v);
  }
  addEventListener('scroll', confere, { passive: true }); addEventListener('resize', confere); addEventListener('load', confere); confere();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tudo); else tudo();
  addEventListener('load', tudo);
})();
