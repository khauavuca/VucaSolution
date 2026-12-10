/* Cartão consumo para mexer: fluxo de Cartões da Frente de Loja (abrir, lançar, pagar e liberar), com clientes e cardápio de demonstração */
(function () {
  var raiz = document.querySelector('.dt[data-demo="cartao"]');
  if (!raiz) return;
  var P = [
    ['a', 11, 'Burgers', 'Burger agridoce', 34], ['c', 12, 'Burgers', 'Burger churrasco', 36], ['g', 13, 'Burgers', 'Burger gorgonzola', 38], ['p', 14, 'Burgers', 'Burger picanha', 42], ['r', 15, 'Burgers', 'Burger retrô', 32],
    ['k5', 21, 'Combos', 'Combo agridoce', 52], ['k6', 22, 'Combos', 'Combo churrasco', 54], ['k7', 23, 'Combos', 'Combo picanha', 60], ['k8', 24, 'Combos', 'Combo retrô', 50],
    ['k9', 31, 'Porções', 'Batata frita', 25], ['k10', 32, 'Porções', 'Batata com cheddar', 32], ['k11', 33, 'Porções', 'Anéis de cebola', 28], ['k12', 34, 'Porções', 'Frango crocante', 34],
    ['k13', 41, 'Bebidas', 'Refrigerante lata', 7], ['k14', 42, 'Bebidas', 'Suco natural', 12], ['k15', 43, 'Bebidas', 'Água mineral', 5], ['k16', 44, 'Bebidas', 'Chá gelado', 9], ['k17', 45, 'Bebidas', 'Chope', 14],
    ['k18', 51, 'Shakes', 'Milkshake de chocolate', 24], ['k19', 52, 'Shakes', 'Milkshake de morango', 24], ['k20', 53, 'Shakes', 'Milkshake de baunilha', 24],
    ['b', 61, 'Sobremesas', 'Brownie', 22], ['k22', 62, 'Sobremesas', 'Sorvete', 14], ['k23', 63, 'Sobremesas', 'Torta do dia', 18]
  ].map(function (x) { return { id: x[0], cod: x[1], cat: x[2], nome: x[3], preco: x[4] }; });
  var CATS = ['Burgers', 'Combos', 'Porções', 'Bebidas', 'Shakes', 'Sobremesas'];
  var PID = {}; P.forEach(function (p) { PID[p.id] = p; });
  var FORMAS = ['Dinheiro', 'Crédito', 'Débito', 'Pix'];
  var PASSOS = [
    ['O cliente se cadastra sozinho', 'Na entrada, o cliente lê o QR do cartão e faz o cadastro pelo celular. Na Frente de Loja ele aparece em Pré-cadastro, e o caixa só entrega o cartão.', 'Abra a aba Pré-cadastro, toque em Entregar cartão e no número.'],
    ['Ou o caixa abre na hora', 'F2 abre um cartão novo: o caixa escolhe o número e preenche o cliente. Cada cartão sabe de quem é.', 'Toque em F2 - Novo Cartão, nos campos e em Abrir Cartão.'],
    ['Qualquer garçom lança no cartão', 'Nas Ações do cartão, Fazer Pedido abre a mesma comanda de sempre. O item vai para a cozinha e soma no cartão daquele cliente.', 'Toque nos três pontos de um cartão, em Fazer Pedido, e envie um produto.'],
    ['Na saída, cada um paga o seu', 'O cliente passa no caixa e a comanda fecha só com o que é dele, com a taxa de serviço calculada.', 'Na comanda, toque em Fechar comanda, escolha a forma e conclua.'],
    ['Só sai quem pagou', 'Pago, o cartão vai para Liberações: a portaria vê que a conta foi paga. Liberar devolve o cartão para o próximo cliente.', 'Toque em Liberações e no visto vermelho do cartão.']
  ];
  var R = function (v) { return 'R$' + v.toFixed(2).replace('.', ','); };
  var V = function (v) { return v.toFixed(2).replace('.', ','); };
  var ms = function (n, f) { return '<span class="ms' + (f ? ' f' : '') + '">' + n + '</span>'; };
  var q = function (s) { return raiz.querySelector(s); };
  var lim = function (t) { return String(t).replace(/[<>"&]/g, ''); };
  var d2 = function (n) { return (n < 10 ? '0' : '') + n; };
  var hora = function () { var d = new Date(); return d2(d.getHours()) + ':' + d2(d.getMinutes()); };
  var itens = function (ids) { return ids.map(function (id) { return { id: id, h: hora() }; }); };
  var t0 = Date.now();
  var C = [
    { n: 12, nome: 'Ana', min: 95, pos: '', itens: itens(['k17', 'k17', 'k9']) },
    { n: 18, nome: 'Bruno', min: 80, pos: '4', itens: itens(['p', 'k17']) },
    { n: 23, nome: 'Carla', min: 62, pos: '4', itens: itens(['k14', 'b']) },
    { n: 31, nome: 'Diego', min: 41, pos: '', itens: itens(['k7', 'k13', 'k17', 'k17']) },
    { n: 45, nome: 'Edu', min: 18, pos: '9', itens: itens(['k17']) },
    { n: 52, nome: 'Fabi', min: 6, pos: '', itens: [] }
  ];
  var PRE = [{ nome: 'Cliente Exemplo', esp: 2 }];
  var LIB = [];
  var st = { mab: 'prod', v: 'lista', aba: 1, c: null, jan: null, menu: null, car: {}, cat: '', busca: '', pag: false, forma: 0, taxa: true, novo: {}, ent: {}, passo: null, feitos: [], log: [], aviso: '' };
  var tempo = function (c) { var m = c.min + Math.floor((Date.now() - (c.t || t0)) / 60000); return m < 60 ? m + 'min' : Math.floor(m / 60) + 'h ' + (m % 60) + 'min'; };
  var total = function (L) { return L.reduce(function (s, i) { return s + PID[i.id].preco; }, 0); };
  var grupo = function (o) { return Object.keys(o).filter(function (k) { return o[k] > 0; }).map(function (k) { return [PID[k], o[k]]; }); };
  var soma = function (o) { return grupo(o).reduce(function (s, g) { return s + g[0].preco * g[1]; }, 0); };
  var acha = function (n) { for (var i = 0; i < C.length; i++) if (C[i].n === +n) return i; return -1; };
  var livre = function () { var n = 70; while (acha(n) >= 0 || LIB.some(function (l) { return l.n === n; })) n++; return n; };
  function log(t) { st.log.unshift(t); if (st.log.length > 6) st.log.pop(); }

  raiz.classList.add('cc');
  raiz.innerHTML =
    '<div class="cc-rol"><p class="cc-dica">' + ms('swipe') + 'Arraste a tela para o lado para ver tudo.</p><div class="dt-ap"><div class="cc-tela" role="application" aria-label="Cartão consumo de demonstração"></div></div></div>' +
    '<div class="dt-ex"><ol class="dt-ps">' + PASSOS.map(function (s, i) { return '<li data-passo="' + i + '"><b>' + s[0] + '</b><div><p>' + s[1] + '</p><p class="ac"><span class="ms f">touch_app</span><span>' + s[2] + '</span></p></div></li>'; }).join('') + '</ol>' +
      '<div class="dt-coz" hidden><small><span class="ms f">receipt_long</span>O que aconteceu com os cartões</small><ul></ul></div>' +
      '<p class="dt-nota">Clientes, cartões, cardápio e preços são de demonstração. A lista, a entrega do cartão, a comanda e a liberação seguem a tela da Frente de Loja; a janela de novo cartão e o pagamento são uma montagem simplificada. Nada é cobrado.</p></div>';
  var tela = q('.cc-tela');

  var topo = function (v) { return '<div class="cc-top">' + (v ? '<button class="cc-vt" data-volta aria-label="Voltar">' + ms('chevron_left') + '</button>' : '') + '<div class="cc-lg"><i>VU<br>CA</i>SUA CASA</div><span class="ci">Sair (F12)' + ms('logout') + '</span><span class="ci">' + ms('menu') + '</span></div>'; };
  function lista() {
    var corpo;
    if (st.aba === 0) {
      corpo = '<div class="cc-th p"><small>Cliente</small><small>Celular</small><small>Espera</small><small>Origem</small></div><div class="cc-tb">' + (PRE.length ? PRE.map(function (p, i) {
        return '<div class="cc-r p"><span>' + p.nome + '</span><span>(00) 00000-0000</span><span>' + p.esp + 'min</span><span><u>QR do cartão</u></span><button class="et alvo" data-entrega="' + i + '">' + ms('badge') + 'Entregar cartão</button></div>';
      }).join('') : '<p class="cc-vz">Ninguém no pré-cadastro agora.</p>') + '</div>';
    } else if (st.aba === 2) {
      var ps = C.filter(function (c) { return c.pos; });
      corpo = '<div class="cc-th p"><small>Posição</small><small>Cartão</small><small>Cliente</small><small>Valor</small></div><div class="cc-tb">' + ps.map(function (c) { return '<div class="cc-r p"><span>' + ms('table_restaurant', 1) + ' ' + c.pos + '</span><span>' + c.n + '</span><span>' + c.nome + '</span><span>' + V(total(c.itens)) + '</span></div>'; }).join('') + '</div>';
    } else {
      corpo = '<div class="cc-th"><small>Cartão</small><small>Cliente</small><small>Celular</small><small>Tempo</small><small class="d">Valor</small></div><div class="cc-tb">' + C.map(function (c) {
        return '<div class="cc-r"><span>' + c.n + '</span><span>' + c.nome + (c.pos ? '<em>' + ms('table_restaurant', 1) + c.pos + '</em>' : '') + '</span><span>(00) 00000-0000</span><span class="tp">' + tempo(c) + '</span><b>' + V(total(c.itens)) + '</b><button class="ac' + (st.menu === c.n ? ' on' : '') + '" data-acoes="' + c.n + '" aria-label="Ações do cartão ' + c.n + '">' + ms('more_vert') + '</button>' +
          (st.menu === c.n ? '<div class="cc-mn"><button data-pedir="' + c.n + '">' + ms('restaurant') + 'Fazer Pedido</button></div>' : '') + '</div>';
      }).join('') + '</div>';
    }
    return topo() + '<div class="cc-cab"><h6>Cartões</h6><span>' + ms('badge', 1) + '<b>' + C.length + '</b> ABERTOS</span><span><b>' + C.length + '</b> EM 12H</span></div>' +
      '<div class="cc-bts"><button data-qr>' + ms('qr_code_2') + 'QR do cartão</button><button data-info="fat">' + ms('attach_money') + 'Faturamento</button><button data-lib class="' + (LIB.length ? 'alvo' : '') + '">' + ms('done_all') + 'Liberações' + (LIB.length ? ' <i>' + LIB.length + '</i>' : '') + '</button><button data-info="blo">' + ms('block') + 'Bloqueios</button><button data-info="ide">' + ms('qr_code_scanner') + 'Identificador</button></div>' +
      '<div class="cc-abas">' + [['Pré-cadastro', PRE.length], ['Cartões', C.length], ['Posição', C.filter(function (c) { return c.pos; }).length]].map(function (a, i) { return '<button data-aba="' + i + '" class="' + (st.aba === i ? 'on' : '') + '">' + a[0] + ' <i>' + a[1] + '</i></button>'; }).join('') + '</div>' +
      '<div class="cc-bus">' + (st.aba === 0 ? 'Buscar cliente ou celular' : 'Busca') + '</div>' + corpo +
      '<div class="cc-pe"><button data-novo>' + ms('person_add', 1) + 'F2 - Novo Cartão</button></div>';
  }
  function prods() {
    var b = st.busca.toLowerCase();
    return P.filter(function (p) { return (!st.cat || p.cat === st.cat) && (!b || (p.cod + ' ' + p.nome).toLowerCase().indexOf(b) >= 0); }).map(function (p) {
      return '<button data-mais="' + p.id + '"><span>' + p.cod + ' - ' + p.nome.toUpperCase() + '</span><em>' + R(p.preco) + '</em>' + ms('add') + '</button>';
    }).join('') || '<p class="cc-vz">Nenhum produto com esse código ou nome.</p>';
  }
  function comanda() {
    var c = C[st.c], g = grupo(st.car), t = total(c.itens), tx = st.taxa ? t * .1 : 0;
    var its = c.itens.length ? '<div class="cc-its">' + c.itens.map(function (i) { return '<div><b>' + PID[i.id].nome.toUpperCase() + '</b><em>' + V(PID[i.id].preco) + '</em><small>' + ms('schedule') + i.h + ' ' + ms('person') + 'GARÇOM 1</small></div>'; }).join('') + '</div>' : '';
    var dir = st.pag
      ? '<div class="cc-ct"><b>PAGAMENTO</b><span>' + ms('list') + 'Resumo</span></div>' + its +
        '<div class="cc-tt"><p><b>Total</b><b>' + V(t) + '</b></p><p><button class="tx" data-taxa><i class="' + (st.taxa ? 'on' : '') + '"></i>Tx. Serviço</button><span>' + V(tx) + '</span></p><p><b>Total + Tx Serviço</b><b>' + V(t + tx) + '</b></p></div>' +
        '<p class="cc-ip">Incluir pagamentos</p><div class="cc-fs">' + FORMAS.map(function (f, i) { return '<button data-forma="' + i + '" class="' + (st.forma === i ? 'on' : '') + '">' + f.toUpperCase() + '</button>'; }).join('') + '</div>' +
        '<div class="cc-rd"><button class="q" data-nada>' + ms('lock_open') + '</button><button class="q" data-nada>' + ms('print') + '</button><button class="vd alvo" data-conclui>Concluir pagamento (F6)' + ms('check') + '</button></div>'
      : '<div class="cc-ct"><b>COMANDA</b><span>' + ms('list') + 'Resumo</span><span>' + ms('swap_horiz') + 'Transferências</span></div>' +
        (c.itens.length ? its + '<div class="cc-tt"><p><b>Total</b><b>' + V(t) + '</b></p></div>' : '<p class="cc-nd">Nenhum pedido na comanda</p>') +
        '<div class="cc-rd"><button class="cz" data-nada>Imprimir parcial<br>(F10)' + ms('print') + '</button><button class="lj" data-fecha>Fechar comanda<br>(F3)' + ms('lock') + '</button></div>';
    return '<div class="cc-ch"><button data-sai aria-label="Voltar para os cartões">' + ms('close') + '</button><i class="av">' + ms('person', 1) + '</i><div><b>' + c.nome + '</b><small>Cartão Consumo ' + c.n + '</small></div><span class="cl">' + ms('account_circle') + 'Clientes</span><div class="sn"><small>MESA</small><b>' + (c.pos || '-') + '</b></div>' +
        '<span class="q">' + ms('edit') + '</span><span class="q">' + ms('sell') + '</span><span class="q">' + ms('group_add') + '</span><span class="tr">Transferência Total <i>F11</i></span><span class="ci">' + ms('logout') + '</span><span class="ci">' + ms('menu') + '</span></div>' +
      abas([['prod', 'restaurant_menu', 'Cardápio'], ['car', 'shopping_cart', 'Carrinho', g], ['com', 'receipt_long', st.pag ? 'Pagamento' : 'Comanda']]) +
      '<div class="cc-es"><div class="cc-bp">' + ms('search') + '<input data-busca placeholder="digite o código do produto (F4)" value="' + lim(st.busca) + '" aria-label="Buscar produto"></div>' +
        '<div class="cc-cats">' + CATS.map(function (k) { return '<button data-cat="' + k + '" class="' + (st.cat === k ? 'on' : '') + '">' + k.toUpperCase() + ms('chevron_right') + '</button>'; }).join('') + '</div><div class="cc-prods">' + prods() + '</div></div>' +
      '<div class="cc-me"><div class="cc-ci">' + ms('shopping_cart') + '<i>' + ms('open_in_new') + '</i></div>' + (g.length ? '<div class="cc-cr">' + g.map(function (x) { return '<div><b>' + x[1] + '×</b><span>' + x[0].nome.toUpperCase() + '</span><button data-menos="' + x[0].id + '" aria-label="Tirar">' + ms('remove') + '</button></div>'; }).join('') + '<p><span>Carrinho</span><b>' + R(soma(st.car)) + '</b></p></div>' : '<p class="cc-nd">Nenhum pedido no carrinho</p>') +
        '<div class="cc-rd"><button class="q" data-limpa>' + ms('delete') + '</button><button class="vd' + (g.length ? ' alvo' : '') + '" data-envia>Enviar para cozinha (F2)' + ms('send', 1) + '</button></div></div>' +
      '<div class="cc-di">' + dir + '</div>';
  }
  // celular: as colunas da comanda viram abas (fora do celular ficam escondidas)
  function abas(L) {
    return '<div class="cc-mab">' + L.map(function (a) { var n = a[3] ? a[3].reduce(function (s, x) { return s + x[1]; }, 0) : 0; return '<button data-mab="' + a[0] + '" class="' + (st.mab === a[0] ? 'on' : '') + '">' + ms(a[1]) + a[2] + (a[3] ? '<span class="n' + (n ? ' on' : '') + '">' + (n || '') + '</span>' : '') + '</button>'; }).join('') + '</div>';
  }
  var celular = function () { return window.matchMedia('(max-width:700px)').matches; };
  function liberar() {
    return topo(1) + '<div class="cc-cab"><h6>Liberação de Cartões</h6><span><b>' + LIB.length + '</b></span></div><div class="cc-lf"><span>Cartão/Mesa</span><span>Cliente</span></div><div class="cc-lb"><span>' + ms('badge') + 'Cartões</span></div>' +
      (LIB.length ? '<div class="cc-ll">' + LIB.map(function (l, i) { return '<div><i class="cx"></i><div><small>CARTÃO</small><b>' + l.n + '</b></div><div><small>MESA</small><b>' + (l.pos || '-') + '</b></div><div><small>TEMPO</small><b>' + l.tp + '</b></div><div><small>VALOR</small><b>' + V(l.valor) + '</b></div><div class="cl"><small>CLIENTE</small><b>' + l.nome + '</b></div><button data-nada>' + ms('open_in_new') + '</button><button data-nada>' + ms('groups', 1) + '</button><button class="lb alvo" data-libera="' + i + '" title="Liberar">' + ms('check_circle', 1) + '</button></div>'; }).join('') + '</div>'
        : '<p class="cc-vz">Nenhum cartão em liberação</p>');
  }
  function janela() {
    if (st.jan === 'novo') {
      var n = st.novo;
      return '<div class="cc-fu"></div><div class="cc-nv"><h6>Novo Cartão</h6><button class="x" data-fj aria-label="Fechar">' + ms('close') + '</button>' +
        '<div class="g"><label>CARTÃO<input data-ncart readonly placeholder="toque aqui" value="' + (n.n || '') + '" aria-label="Número do cartão"></label><label>POSIÇÃO<span>-</span></label></div>' +
        '<div class="g"><label class="w2">NOME<input data-nnome' + (n.n && !n.ok ? ' readonly' : '') + ' placeholder="' + (n.n ? 'toque aqui' : '') + '" value="' + lim(n.nome || '') + '" maxlength="22" aria-label="Nome"></label><label>CELULAR<span>' + (n.ok ? '(00) 90000-0000' : '') + '</span></label></div>' +
        '<div class="g"><label>ENTRADA<span>-</span></label><label>VALOR<span></span></label><label>CONSUMAÇÃO + TX<span></span></label></div>' +
        '<button class="ab' + (n.n && n.ok ? ' alvo' : '') + '" data-abrir>Abrir Cartão (F4)</button></div>';
    }
    if (st.jan === 'entrega') {
      var e = st.ent, p = PRE[e.i];
      return '<div class="cc-fu"></div><div class="cc-en"><h6>Entregar cartão</h6><button class="x" data-fj aria-label="Fechar"></button><b>' + p.nome + '</b><small>(00) 00000-0000</small>' +
        (e.n ? '<p>Cartão <b>' + e.n + '</b> — onde o cliente vai sentar?</p><div class="ps">' + [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (k) { return '<button data-pos="' + k + '"><b>' + k + '</b><small>ÁREA INTERNA</small></button>'; }).join('') + '</div><button class="sp" data-pos="">Entregar sem posição</button>'
          : '<input data-ecart readonly placeholder="Número do cartão" aria-label="Número do cartão" class="alvo"><small class="dc">Digite o número do cartão que você está entregando</small>') + '</div>';
    }
    return '';
  }
  function mostra() {
    var a = tela.querySelector('.cc-prods,.cc-tb'), sy = a ? a.scrollTop : 0, k = a ? a.className : '';
    tela.setAttribute('data-mab', st.mab); tela.setAttribute('data-aba', st.aba);
    tela.innerHTML = (st.v === 'lista' ? lista() : st.v === 'comanda' ? comanda() : liberar()) + janela() + '<div class="cc-av' + (st.aviso ? ' on' : '') + '">' + st.aviso + '</div>';
    var n = tela.querySelector('.cc-prods,.cc-tb'); if (n && n.className === k) n.scrollTop = sy;
    painel();
  }
  function painel() {
    var g = st.passo != null ? st.passo : st.jan === 'entrega' ? 0 : st.jan === 'novo' ? 1 : st.v === 'liberar' ? 4 : st.v === 'comanda' ? (st.pag ? 3 : 2) : LIB.length ? 4 : (function () { var i = 0; while (i < 4 && st.feitos[i]) i++; return i; })();
    [].forEach.call(raiz.querySelectorAll('[data-passo]'), function (li, i) { li.className = (i === g ? 'on' : '') + (st.feitos[i] && i !== g ? ' ok' : ''); });
    var c = q('.dt-coz'); c.hidden = !st.log.length;
    c.querySelector('ul').innerHTML = st.log.map(function (l) { return '<li><span>' + l + '</span></li>'; }).join('');
  }
  var tA;
  function aviso(t) { st.aviso = t; var e = q('.cc-av'); if (e) { e.textContent = t; e.classList.add('on'); } clearTimeout(tA); tA = setTimeout(function () { st.aviso = ''; var x = q('.cc-av'); if (x) x.classList.remove('on'); }, 2400); }
  function ir(v) { st.v = v; st.jan = null; st.menu = null; st.aviso = ''; mostra(); }
  var INFO = { fat: 'No restaurante, mostra o faturamento dos cartões', blo: 'No restaurante, lista os clientes bloqueados, como menores de 18', ide: 'No restaurante, lê o cartão ou a pulseira pelo identificador físico' };

  raiz.addEventListener('input', function (e) {
    var d = e.target.dataset;
    if (d.busca !== undefined) { st.busca = e.target.value; q('.cc-prods').innerHTML = prods(); }
    if (d.nnome !== undefined) st.novo.nome = lim(e.target.value);
  });
  raiz.addEventListener('click', function (e) {
    var t = e.target.closest('button,[data-passo],[data-ncart],[data-nnome],[data-ecart]');
    if (!t || !raiz.contains(t)) { if (st.menu != null && raiz.contains(e.target)) { st.menu = null; mostra(); } return; }
    var d = t.dataset, c;
    if (d.passo !== undefined) {
      st.passo = +d.passo;
      // celular: o passo fica embaixo da tela; sobe até ela para o cliente ver o que mudou
      if (celular()) { var tl = tela.getBoundingClientRect(); if (tl.top < 60 || tl.bottom > innerHeight) scrollTo({ top: scrollY + tl.top - 80, behavior: 'smooth' }); }
      return painel();
    }
    st.passo = null;
    if (d.nada !== undefined) return;
    if (d.fj !== undefined) { st.jan = null; return mostra(); }
    if (d.mab !== undefined) { st.mab = d.mab; return mostra(); }
    if (d.volta !== undefined) return ir('lista');
    if (d.info !== undefined) return aviso(INFO[d.info]);
    if (d.qr !== undefined) return aviso('No restaurante, abre o QR para o cliente se cadastrar pelo celular');
    if (d.aba !== undefined) { st.aba = +d.aba; st.menu = null; return mostra(); }
    if (d.acoes !== undefined) { st.menu = st.menu === +d.acoes ? null : +d.acoes; return mostra(); }
    if (d.pedir !== undefined) { st.c = acha(d.pedir); st.car = {}; st.cat = ''; st.busca = ''; st.pag = false; st.mab = 'prod'; return ir('comanda'); }
    if (d.entrega !== undefined) { st.ent = { i: +d.entrega }; st.jan = 'entrega'; return mostra(); }
    if (d.ecart !== undefined) { st.ent.n = livre(); return mostra(); }
    if (d.pos !== undefined) {
      var p = PRE.splice(st.ent.i, 1)[0]; C.push({ n: st.ent.n, nome: p.nome, min: 0, t: Date.now(), pos: d.pos, itens: [] }); C.sort(function (a, b) { return a.n - b.n; });
      st.jan = null; st.aba = 1; st.feitos[0] = 1; log('Cartão ' + st.ent.n + ' · entregue a ' + p.nome + (d.pos ? ', posição ' + d.pos : '')); mostra(); return aviso('Cartão ' + st.ent.n + ' aberto');
    }
    if (d.novo !== undefined) { st.jan = 'novo'; st.novo = {}; st.menu = null; return mostra(); }
    if (d.ncart !== undefined) { if (!st.novo.n) { st.novo.n = livre(); mostra(); } return; }
    if (d.nnome !== undefined) { if (st.novo.n && !st.novo.ok) { st.novo.ok = 1; st.novo.nome = 'Cliente Exemplo'; mostra(); } return; }
    if (d.abrir !== undefined) {
      if (!st.novo.n) return aviso('Toque no campo do cartão'); if (!st.novo.ok) return aviso('Toque no campo do nome');
      if (C.length >= 9) { st.jan = null; mostra(); return aviso('Feche alguns cartões antes de abrir mais'); }
      var nm = (st.novo.nome || '').trim() || 'Cliente Exemplo';
      C.push({ n: st.novo.n, nome: nm, min: 0, t: Date.now(), pos: '', itens: [] }); C.sort(function (a, b) { return a.n - b.n; });
      st.jan = null; st.aba = 1; st.feitos[1] = 1; log('Cartão ' + st.novo.n + ' · aberto para ' + nm); mostra(); return aviso('Cartão ' + st.novo.n + ' aberto');
    }
    if (d.sai !== undefined) { st.c = null; st.pag = false; return ir('lista'); }
    if (d.cat !== undefined) { st.cat = st.cat === d.cat ? '' : d.cat; return mostra(); }
    if (d.mais !== undefined) { st.car[d.mais] = (st.car[d.mais] || 0) + 1; mostra(); if (celular()) aviso(PID[d.mais].nome + ' no carrinho'); return; }
    if (d.menos !== undefined) { st.car[d.menos] = Math.max(0, (st.car[d.menos] || 0) - 1); return mostra(); }
    if (d.limpa !== undefined) { st.car = {}; return mostra(); }
    if (d.envia !== undefined) {
      c = C[st.c]; var g = grupo(st.car); if (!g.length) return aviso('Toque num produto para pôr no carrinho');
      g.forEach(function (x) { for (var k = 0; k < x[1]; k++) c.itens.push({ id: x[0].id, h: hora() }); });
      st.car = {}; st.pag = false; st.feitos[2] = 1; st.mab = 'com'; log('Cozinha · cartão ' + c.n + ': ' + g.map(function (x) { return x[1] + '× ' + x[0].nome; }).join(', ')); mostra(); return aviso('Pedido enviado: somou no cartão ' + c.n);
    }
    if (d.fecha !== undefined) { c = C[st.c]; if (!c.itens.length) return aviso('Este cartão ainda não tem consumo'); st.pag = true; st.forma = 0; st.taxa = true; return mostra(); }
    if (d.taxa !== undefined) { st.taxa = !st.taxa; return mostra(); }
    if (d.forma !== undefined) { st.forma = +d.forma; return mostra(); }
    if (d.conclui !== undefined) {
      c = C.splice(st.c, 1)[0]; var v = total(c.itens) * (st.taxa ? 1.1 : 1);
      LIB.push({ n: c.n, nome: c.nome, pos: c.pos, tp: tempo(c), valor: v }); st.c = null; st.pag = false; st.feitos[3] = 1;
      log('Caixa · cartão ' + c.n + ': R$ ' + V(v) + ' em ' + FORMAS[st.forma].toLowerCase()); ir('lista'); return aviso('Pago: o cartão ' + c.n + ' foi para Liberações');
    }
    if (d.lib !== undefined) return ir('liberar');
    if (d.libera !== undefined) { var l = LIB.splice(+d.libera, 1)[0]; st.feitos[4] = 1; log('Portaria · cartão ' + l.n + ' liberado e livre de novo'); mostra(); return aviso('Cartão ' + l.n + ' liberado na saída'); }
  });
  raiz.addEventListener('keydown', function (e) { if (e.key === 'Escape') { if (st.jan) { st.jan = null; mostra(); } else if (st.v !== 'lista') ir('lista'); } });

  function escala() { var vw = window.innerWidth, z = vw <= 1000 ? Math.max(.8, Math.min(1.3, (vw - 44) / 800)) : Math.max(.6, Math.min(1.35, (raiz.clientWidth - 36 - 350) / 800, (window.innerHeight - 170) / 450)); raiz.style.setProperty('--z', z.toFixed(3)); }
  escala(); window.addEventListener('resize', escala);
  mostra();
})();
