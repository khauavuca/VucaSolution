/* KDS para mexer: réplica da visão geral do KDS 2.0, com pedidos, clientes e produtos de demonstração */
(function () {
  var raiz = document.querySelector('.dt[data-demo="kds"]');
  if (!raiz) return;
  var SEG = 5;      // na demonstração, 1 minuto do relógio passa a cada 5 segundos
  var ALERTA = 10;  // minutos até o card ficar vermelho
  var TIPOS = [
    ['todos', 'Todos', 'chat'], ['mesa', 'Mesa', 'table_restaurant'], ['delivery', 'Delivery', 'moped'],
    ['balcao', 'Balcão', 'shopping_bag'], ['fila', 'Fila', 'groups'], ['cartao', 'Cartão', 'badge']
  ];
  var TN = {}; TIPOS.forEach(function (t) { TN[t[0]] = t; });
  var ORIG = { mesa: 'person', delivery: 'call', balcao: 'point_of_sale', fila: 'person', cartao: 'person' };
  var NOVOS = [
    ['mesa', 'MESA 03', [[1, 'BURGER GORGONZOLA'], [1, 'BATATA COM CHEDDAR']]],
    ['delivery', 'CLIENTE EXEMPLO', [[2, 'COMBO PICANHA']]],
    ['balcao', 'SENHA 13', [[1, 'BURGER AGRIDOCE'], [1, 'MILKSHAKE DE MORANGO']]],
    ['mesa', 'MESA 11', [[1, 'FRANGO CROCANTE'], [1, 'ANÉIS DE CEBOLA'], [1, 'TORTA DO DIA']]],
    ['cartao', 'CARTÃO 27', [[1, 'BURGER CHURRASCO']]]
  ];
  var PASSOS = [
    ['Todo pedido vira um card', 'Mesa, delivery, balcão, fila e cartão caem na mesma tela, cada um com a sua cor e com o tempo que está na cozinha. O filtro deixa na tela só um tipo de pedido.', 'Toque num dos filtros coloridos.'],
    ['A cozinha marca o que ficou pronto', 'Saiu da chapa? Um toque risca o item. Quem monta o pedido vê na hora o que ainda falta, sem perguntar para ninguém.', 'Toque nos itens de um pedido.'],
    ['Despachar', 'Com todos os itens riscados, o botão Despachar acende. O pedido sai da tela e abre espaço para o próximo.', 'Risque todos os itens e toque em Despachar.'],
    ['O atraso aparece sozinho', 'Passou do tempo que o restaurante definiu, o card fica vermelho. Nesta demonstração o relógio corre mais rápido: um minuto a cada 5 segundos, com alerta aos 10 minutos.', 'Mande um pedido novo e acompanhe o relógio.'],
    ['Despachou errado? Volta pra fila', 'Os despachados ficam guardados com a hora da saída. Se o pedido saiu antes da hora, ele volta para a tela com um toque.', 'Abra Despachados e toque em Voltar pra fila.'],
    ['A tela do jeito da cozinha', 'Grade para ver muitos pedidos de uma vez, Horizontal para ler de longe, tema claro ou escuro conforme a luz da cozinha.', 'Troque entre Grade e Horizontal, ou mude o tema.']
  ];
  var ms = function (n, f) { return '<span class="ms' + (f ? ' f' : '') + '">' + n + '</span>'; };
  var q = function (s) { return raiz.querySelector(s); };
  var d2 = function (n) { return (n < 10 ? '0' : '') + n; };
  var hora = function () { var d = new Date(); return d2(d.getHours()) + ':' + d2(d.getMinutes()); };
  var num = 34;
  function ped(tipo, quem, itens, min) { return { n: ++num, tipo: tipo, quem: quem, itens: itens.map(function (i) { return { q: i[0], nome: i[1], ok: false }; }), min: min, t0: Date.now() }; }
  var celular = function () { return window.matchMedia('(max-width:700px)').matches; };
  // celular: começa em Grade, que lá vira uma lista em pé
  var st = { filtro: 'todos', layout: celular() ? 'grade' : 'horizontal', claro: false, desp: false, passo: null, feitos: [], log: [], novo: 0, aviso: '',
    fila: [], fora: [] };
  var velho = ped('delivery', 'CLIENTE EXEMPLO', [[1, 'COMBO RETRÔ'], [1, 'SORVETE']], 14);
  velho.itens.forEach(function (i) { i.ok = true; }); velho.saiu = hora(); st.fora.push(velho);
  st.fila.push(ped('mesa', 'MESA 05', [[1, 'BURGER PICANHA'], [1, 'BATATA FRITA']], 3));
  st.fila.push(ped('delivery', 'CLIENTE EXEMPLO', [[1, 'COMBO CHURRASCO'], [1, 'BROWNIE']], 6));
  st.fila.push(ped('balcao', 'SENHA 12', [[2, 'BURGER RETRÔ'], [1, 'ANÉIS DE CEBOLA']], 8));
  st.fila.push(ped('mesa', 'MESA 08', [[1, 'FRANGO CROCANTE']], 1));
  var minutos = function (p) { return p.fim != null ? p.fim : p.min + Math.floor((Date.now() - p.t0) / (SEG * 1000)); };
  var pronto = function (p) { return p.itens.every(function (i) { return i.ok; }); };
  var rotulo = function (p) { return '#' + ('00' + p.n).slice(-3) + ' · ' + (p.tipo === 'delivery' ? 'Delivery' : p.quem.charAt(0) + p.quem.slice(1).toLowerCase()); };

  raiz.classList.add('kd');
  raiz.innerHTML =
    '<div class="kd-rol"><p class="kd-dica">' + ms('swipe') + 'Arraste a tela para o lado para ver tudo.</p><div class="dt-ap"><div class="kd-tela" role="application" aria-label="Tela da cozinha de demonstração">' +
      '<div class="kd-top"><i class="kd-lg">VU<br>CA</i><span class="kd-un">' + ms('storefront', 1) + 'SUA CASA</span><span class="kd-vg">' + ms('grid_view', 1) + 'Visão geral</span><span class="kd-ct"></span><span class="kd-us">' + ms('account_circle') + 'Cozinha 1</span>' +
        '<button class="kd-dp" data-desp>' + ms('check') + 'Despachados</button><span class="kd-ib">' + ms('tune') + '</span><span class="kd-ib">' + ms('settings') + '</span><button class="kd-ib" data-tema aria-label="Trocar o tema">' + ms('dark_mode', 1) + '</button><span class="kd-ib">' + ms('logout') + '</span></div>' +
      '<div class="kd-fil"><div class="kd-chs"></div><div class="kd-lay">' + [['grade', 'Grade', 'grid_view'], ['auto', 'Auto', 'view_agenda'], ['horizontal', 'Horizontal', 'swap_horiz']].map(function (l) { return '<button data-layout="' + l[0] + '">' + ms(l[2], 1) + l[1] + '</button>'; }).join('') + '</div></div>' +
      '<div class="kd-area"></div><div class="kd-av"></div>' +
    '</div></div></div>' +
    '<div class="dt-ex"><ol class="dt-ps">' + PASSOS.map(function (s, i) { return '<li data-passo="' + i + '"><b>' + s[0] + '</b><div><p>' + s[1] + '</p><p class="ac"><span class="ms f">touch_app</span><span>' + s[2] + '</span></p></div></li>'; }).join('') + '</ol>' +
      '<button class="kd-novo" data-novo><span class="ms f">add_circle</span>Mandar um pedido novo para a cozinha</button>' +
      '<div class="dt-coz" hidden><small><span class="ms f">receipt_long</span>O que passou pela cozinha</small><ul></ul></div>' +
      '<p class="dt-nota">Pedidos, clientes e produtos são de demonstração. A tela segue a visão geral do KDS; o relógio aqui corre mais rápido, e o tempo de alerta é definido por cada restaurante.</p></div>';

  function card(p, fora) {
    var m = minutos(p), ok = pronto(p), tarde = !fora && !ok && m >= ALERTA;
    return '<article data-n="' + p.n + '" class="kd-c t-' + p.tipo + (ok ? ' ok' : '') + (tarde ? ' tarde' : '') + (p.entrou ? ' novo' : '') + '">' +
      '<header><i class="kd-tp">' + ms(TN[p.tipo][2], 1) + '</i><i class="kd-or">' + ms(ORIG[p.tipo], 1) + '</i><b>#' + ('00' + p.n).slice(-3) + '</b>' + (ok && !fora ? '<i class="kd-okc">' + ms('check_circle', 1) + '</i>' : '') + '<span class="kd-tm">' + ms('timer', 1) + m + 'min</span></header>' +
      '<p class="kd-cl">' + ms('person', 1) + p.quem + '</p>' +
      '<ul>' + p.itens.map(function (i, k) { return '<li' + (i.ok ? ' class="ok"' : '') + (fora ? '' : ' data-item="' + p.n + ':' + k + '" role="button"') + '><em>' + i.q + '×</em><span>' + i.nome + '</span></li>'; }).join('') + '</ul>' +
      (fora ? '<footer class="f2"><span>' + ms('check') + 'Despachado às<br>' + p.saiu + '</span><button data-volta="' + p.n + '">' + ms('undo') + 'Voltar pra fila</button></footer>'
            : '<footer><button data-sai="' + p.n + '"' + (ok ? ' class="on"' : '') + '>' + ms('check') + 'Despachar</button></footer>') +
      '</article>';
  }
  function mostra() {
    var L = st.desp ? st.fora : st.fila, conta = {};
    L.forEach(function (p) { conta[p.tipo] = (conta[p.tipo] || 0) + 1; });
    q('.kd-tela').classList.toggle('claro', st.claro);
    q('.kd-ct').textContent = L.length + (L.length === 1 ? ' pedido' : ' pedidos');
    q('[data-desp]').classList.toggle('on', st.desp);
    q('.kd-chs').innerHTML = TIPOS.map(function (t) { return '<button class="t-' + t[0] + (st.filtro === t[0] ? ' on' : '') + '" data-filtro="' + t[0] + '" aria-label="' + t[1] + '">' + ms(t[2], t[0] !== 'todos') + '<b>' + (t[0] === 'todos' ? L.length : (conta[t[0]] || 0)) + '</b></button>'; }).join('');
    [].forEach.call(raiz.querySelectorAll('[data-layout]'), function (b) { b.classList.toggle('on', b.dataset.layout === st.layout); });
    var V = L.filter(function (p) { return st.filtro === 'todos' || p.tipo === st.filtro; });
    var a = q('.kd-area'), sx = a.scrollLeft, sy = a.scrollTop;
    a.className = 'kd-area ' + (st.layout === 'horizontal' || (st.layout === 'auto' && V.length <= 4) ? 'hz' : 'gr');
    a.innerHTML = V.length ? V.map(function (p) { return card(p, st.desp); }).join('') : '<p class="kd-vz">' + ms('restaurant') + (st.desp ? 'Nenhum pedido despachado neste filtro.' : 'Nenhum pedido deste tipo na cozinha agora.') + '</p>';
    a.scrollLeft = sx; a.scrollTop = sy;
    st.fila.forEach(function (p) { p.entrou = false; });
    painel();
  }
  function painel() {
    var prim = 0; while (prim < 5 && st.feitos[prim]) prim++;
    var g = st.passo != null ? st.passo : st.desp ? 4 : prim;
    [].forEach.call(raiz.querySelectorAll('[data-passo]'), function (li, i) { li.className = (i === g ? 'on' : '') + (st.feitos[i] && i !== g ? ' ok' : ''); });
    var c = q('.dt-coz'); c.hidden = !st.log.length;
    c.querySelector('ul').innerHTML = st.log.map(function (l) { return '<li><span>' + l + '</span></li>'; }).join('');
  }
  var tA;
  function aviso(t) { var e = q('.kd-av'); e.textContent = t; e.classList.add('on'); clearTimeout(tA); tA = setTimeout(function () { e.classList.remove('on'); }, 1800); }
  function log(t) { st.log.unshift(t); if (st.log.length > 6) st.log.pop(); }
  // celular: o passo e o botão ficam embaixo da tela; sobe até ela para o cliente ver o que mudou
  function veTela() { if (!celular()) return; var tl = q('.kd-tela').getBoundingClientRect(); if (tl.top < 60 || tl.bottom > innerHeight) scrollTo({ top: scrollY + tl.top - 80, behavior: 'smooth' }); }
  function acha(L, n) { for (var i = 0; i < L.length; i++) if (L[i].n === +n) return i; return -1; }

  raiz.addEventListener('click', function (e) {
    var t = e.target.closest('[data-filtro],[data-layout],[data-desp],[data-tema],[data-item],[data-sai],[data-volta],[data-novo],[data-passo]');
    if (!t || !raiz.contains(t)) return;
    var d = t.dataset;
    if (d.passo !== undefined) { st.passo = +d.passo; veTela(); return painel(); }
    st.passo = null;
    if (d.filtro !== undefined) { st.filtro = d.filtro; st.feitos[0] = 1; return mostra(); }
    if (d.layout !== undefined) { st.layout = d.layout; st.feitos[5] = 1; return mostra(); }
    if (d.tema !== undefined) { st.claro = !st.claro; st.feitos[5] = 1; return mostra(); }
    if (d.desp !== undefined) { st.desp = !st.desp; st.filtro = 'todos'; return mostra(); }
    if (d.item !== undefined) {
      var x = d.item.split(':'), p = st.fila[acha(st.fila, x[0])]; if (!p) return;
      p.itens[+x[1]].ok = !p.itens[+x[1]].ok; st.feitos[1] = 1; return mostra();
    }
    if (d.sai !== undefined) {
      var i = acha(st.fila, d.sai), o = st.fila[i]; if (!o) return;
      if (!pronto(o)) return aviso('Risque todos os itens antes de despachar');
      o.fim = minutos(o); o.saiu = hora(); st.fila.splice(i, 1); st.fora.unshift(o); st.feitos[2] = 1;
      log(rotulo(o) + ': despachado em ' + o.fim + ' min'); mostra(); return aviso('Pedido #' + ('00' + o.n).slice(-3) + ' despachado');
    }
    if (d.volta !== undefined) {
      var j = acha(st.fora, d.volta), v = st.fora[j]; if (!v) return;
      v.min = v.fim; v.fim = null; v.t0 = Date.now(); st.fora.splice(j, 1); st.fila.push(v); st.feitos[4] = 1;
      log(rotulo(v) + ': voltou pra fila'); mostra(); return aviso('Pedido de volta na fila');
    }
    if (d.novo !== undefined) {
      if (st.fila.length >= 8) return aviso('Despache alguns pedidos antes de mandar mais');
      veTela();
      var m = NOVOS[st.novo++ % NOVOS.length], n = ped(m[0], m[1], m[2], 0); n.entrou = true;
      st.fila.push(n); st.desp = false; st.filtro = 'todos'; st.feitos[3] = 1;
      log(rotulo(n) + ': chegou na cozinha'); mostra();
      var a = q('.kd-area'); a.scrollLeft = a.scrollWidth; a.scrollTop = a.scrollHeight; return;
    }
  });
  function tique() {
    if (st.desp) return;
    [].forEach.call(raiz.querySelectorAll('.kd-c[data-n]'), function (c) {
      var p = st.fila[acha(st.fila, c.dataset.n)]; if (!p) return;
      var m = minutos(p), tm = c.querySelector('.kd-tm');
      if (tm.lastChild.nodeValue !== m + 'min') tm.lastChild.nodeValue = m + 'min';
      c.classList.toggle('tarde', !pronto(p) && m >= ALERTA);
    });
  }
  setInterval(tique, 1000);

  function escala() { var vw = window.innerWidth, z = vw <= 1000 ? Math.max(.8, Math.min(1.3, (vw - 44) / 800)) : Math.max(.6, Math.min(1.35, (raiz.clientWidth - 36 - 350) / 800, (window.innerHeight - 170) / 450)); raiz.style.setProperty('--z', z.toFixed(3)); }
  escala(); window.addEventListener('resize', escala);
  mostra();
})();
