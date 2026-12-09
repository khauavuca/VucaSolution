/* Quadro de pedidos para mexer: tela Pedidos do Delivery 2.0, com pedidos de demonstração. Usa a moldura de demo-financeiro.css */
(function () {
  var raiz = document.querySelector('.dt[data-demo="quadro"]');
  if (!raiz) return;
  var PASSOS = [
    ['Todo canal chega no mesmo quadro', 'O pedido do marketplace e o do seu link abrem a mesma janela, Novo pedido chegou!, com o cliente, o pagamento, a modalidade, a origem e os itens. Aceito, ele vira um cartão em Em produção.', 'Na faixa tracejada, faça chegar um pedido do marketplace e um do seu link, e aceite os dois.'],
    ['O pedido anda de coluna em coluna', 'Cada cartão abre o pedido com a linha do tempo e a hora de cada passo. Retirada é finalizada quando o cliente busca; entrega sai numa rota com o entregador.', 'Abra um cartão e avance o pedido até a coluna Entregues.'],
    ['O telefone também entra no quadro', 'Novo pedido lança o pedido de quem ligou ou veio ao balcão, em três etapas: itens, dados do cliente e pagamento. Ele chega como qualquer outro.', 'Toque em Novo pedido e lance um pedido até Criar pedido.'],
    ['Fechou a loja, parou de receber', 'No alto, a loja aparece Aberto. O botão Fechar para de receber pedidos, sem abrir o painel de cada canal.', 'Toque em Fechar e tente fazer chegar um pedido.']
  ];
  var ms = function (i) { return '<span class="ms f">' + i + '</span>'; };
  var N = function (v) { return v.toFixed(2).replace('.', ','); };
  var COL = ['Em produção', 'Produzido', 'Em rota de entrega', 'Entregues'];
  var CARD = [['SMASH DUPLO', 40], ['SMASH SALADA', 34], ['BATATA DA CASA', 18], ['SUCO DE LARANJA', 13], ['REFRIGERANTE LATA', 7]];
  /* pedidos que chegam: origem, cliente, modalidade, pagamento, itens [qtd, nome, preço, obs] */
  var FILA = {
    mk: [['Cliente Exemplo A', 'Delivery', 'Pago pelo marketplace', [[1, 'SMASH DUPLO', 40, ''], [1, 'REFRIGERANTE LATA', 7, '']]],
         ['Cliente Exemplo C', 'Delivery', 'Pago pelo marketplace', [[2, 'SMASH SALADA', 34, 'Sem cebola']]]],
    vf: [['Cliente Exemplo B', 'Retirada', 'Pix/transf. bancária', [[1, 'SUCO DE LARANJA', 13, 'Sem gelo'], [1, 'BATATA DA CASA', 18, '']]],
         ['Cliente Exemplo D', 'Delivery', 'Cartão de crédito', [[1, 'SMASH DUPLO', 40, ''], [1, 'BATATA DA CASA', 18, '']]]]
  };
  var st = { col: 0, ped: [], num: 1578957, min: 30, aberta: true, jan: null, novo: null, aviso: '', ver: null, fez: {}, ix: { mk: 0, vf: 0 } };
  var hora = function () { var m = st.min; return (19 + Math.floor(m / 60)) + ':' + ('0' + m % 60).slice(-2); };
  var total = function (p) { return p.it.reduce(function (a, i) { return a + i[0] * i[2]; }, 0) + (p.taxa || 0); };
  var org = function (o) { return o === 'Vuca Food' ? '<i class="vf">VU<br>CA</i>' : ms('storefront'); };

  raiz.classList.add('fi'); raiz.classList.add('fi-cel'); // fi-cel: versão de celular (v121)
  raiz.innerHTML =
    '<div class="fi-rol"><p class="fi-dica">' + ms('swipe') + 'Arraste a tela para o lado para ver tudo.</p><div class="dt-ap"><div class="fi-tela dq" role="application" aria-label="Quadro de pedidos de demonstração"></div></div></div>' +
    '<div class="dt-ex"><ol class="dt-ps">' + PASSOS.map(function (s, i) { return '<li data-passo="' + i + '"><b>' + s[0] + '</b><div><p>' + s[1] + '</p><p class="ac"><span class="ms f">touch_app</span><span>' + s[2] + '</span></p></div></li>'; }).join('') + '</ol>' +
    '<p class="dt-nota">Pedidos, clientes, valores e horários são de demonstração. A tela segue Pedidos do Delivery 2.0, com as janelas simplificadas. A faixa tracejada não existe no sistema: ela simula o pedido chegando de um canal e o entregador saindo com a rota, que no sistema é montada na tela Rotas. O canal aparece aqui como "Marketplace"; no sistema, cada canal aparece com o nome dele.</p></div>';
  var tela = raiz.querySelector('.fi-tela'), tAv;
  function aviso(t) { st.aviso = t; clearTimeout(tAv); tAv = setTimeout(function () { st.aviso = ''; var a = tela.querySelector('.fi-av'); if (a) a.classList.remove('on'); }, 3200); }

  function cartao(p) {
    return '<div class="dq-cd" data-ab="' + p.n + '"><div class="t"><b>' + p.n + '</b><span>' + p.cli + '</span>' + ms('more_vert') + '</div>' +
      '<p>' + ms('sell') + 'R$ ' + N(total(p)) + ' - ' + p.pag + '</p><p>' + ms(p.mod === 'Delivery' ? 'two_wheeler' : 'shopping_bag') + p.mod + '</p><p>' + org(p.org) + p.org + '</p>' +
      '<div class="h">' + ms('schedule') + p.h[0] + ' / ' + ms('timer') + (st.min - p.m0) + 'm</div>' +
      '<div class="a"><button data-imp aria-label="Imprimir">' + ms('print') + '</button>' + (p.s < 4 ? '<button data-av="' + p.n + '" aria-label="Avançar pedido">' + ms('arrow_forward') + '</button>' : '') + '</div></div>';
  }
  function quadro() {
    var cor = ['#ea580c', '#65a30d', '#0d9488', '#0284c7'];
    // celular (v121): as quatro colunas viram abas; no computador as abas ficam escondidas
    var abas = '<div class="dq-abas">' + COL.map(function (c, k) { return '<button class="' + (st.col === k ? 'on' : '') + '" data-col="' + k + '"><b style="background:' + cor[k] + '">' + st.ped.filter(function (p) { return p.s === k + 1; }).length + '</b>' + (k === 2 ? 'Em rota' : c) + '</button>'; }).join('') + '</div>';
    return abas + '<div class="dq-q" data-col="' + st.col + '">' + COL.map(function (c, k) {
      var l = st.ped.filter(function (p) { return p.s === k + 1; });
      return '<div class="dq-co"><h6>' + c + '<b style="background:' + cor[k] + '">' + l.length + '</b></h6><div data-sc' + k + '>' + l.map(cartao).join('') + '</div></div>';
    }).join('') + '</div>';
  }
  function linhaTempo(p) {
    var e = ['Aguardando', 'Em produção', 'Entrega/retirada', 'Finalizado'], a = p.s === 4 ? 3 : p.s >= 2 ? 2 : p.s;
    return '<div class="dq-lt">' + e.map(function (x, k) { return '<div class="' + (k < a ? 'f' : k === a ? 'on' : '') + '"><i></i><span>' + x + '</span><small>' + (p.h[k] || '') + '</small></div>'; }).join('') + '</div>';
  }
  function info(p) {
    var l = function (i, r, v) { return '<div class="dq-in">' + i + '<div><b>' + r + '</b><span>' + v + '</span></div></div>'; };
    return l(ms('person'), 'Nome', p.cli) + l(ms('call'), 'Contato', '(00) 00000-0000') + l(ms('sell'), 'Pagamento', 'R$ ' + N(total(p)) + ' - ' + p.pag.toUpperCase()) +
      l(ms(p.mod === 'Delivery' ? 'two_wheeler' : 'shopping_bag'), 'Modalidade', p.mod + (p.mod === 'Delivery' ? ' · Rua Exemplo, 100' : '')) + l(org(p.org), 'Origem do pedido', p.org);
  }
  function itens(p) {
    return '<div class="dq-it"><div class="l">' + p.it.map(function (i) { return '<div><b>' + i[0] + 'x</b><span>' + i[1] + (i[3] ? '<small>Observações: ' + i[3] + '</small>' : '') + '</span><i>R$ ' + N(i[0] * i[2]) + '</i></div>'; }).join('') +
      (p.taxa ? '<div><b>+</b><span>Taxa de entrega</span><i>R$ ' + N(p.taxa) + '</i></div>' : '') + '</div><div class="tt"><span>Total</span><b>R$ ' + N(total(p)) + '</b></div></div>';
  }
  function janela() {
    var j = st.jan; if (!j) return '';
    var p = st.ped.filter(function (x) { return x.n === j.n; })[0]; if (!p) return '';
    var cab, pe;
    if (j.t === 'chegou') {
      cab = '<h5>Novo pedido chegou!<small>Verifique os dados do pedido e tome uma ação</small></h5>';
      pe = '<label class="ck">' + ms('check_box') + 'Exibir esta tela a cada novo pedido</label><button class="rc" data-rec="' + p.n + '">Recusar</button><button class="pr" data-ac="' + p.n + '">' + ms('check_circle') + 'Aceitar pedido<kbd>Enter</kbd></button>';
    } else {
      var chip = ['', 'Em produção', 'Produzido', 'Em rota de entrega', 'Finalizado'][p.s], cc = ['', '#ea580c', '#65a30d', '#0d9488', '#0284c7'][p.s];
      cab = '<h5>Pedido ' + p.n + '<u style="background:' + cc + '">' + chip + '</u></h5>';
      var ac = p.s === 1 ? '<button class="pr" data-av="' + p.n + '">' + ms('arrow_forward') + 'Avançar pedido<kbd>F10</kbd></button>'
        : p.s === 2 && p.mod === 'Delivery' ? '<button class="pr of" data-rota>' + ms('route') + 'Aguardando rota</button>'
        : p.s < 4 ? '<button class="pr" data-av="' + p.n + '">' + ms('check') + 'Finalizar pedido<kbd>F10</kbd></button>' : '';
      pe = (p.s < 4 ? '<button class="cn" data-nao="Cancelar pede confirmação no sistema; aqui o pedido continua.">' + ms('cancel') + 'Cancelar</button>' : '') + '<button data-nao="No sistema, a NFC-e sai daqui ou sozinha ao finalizar.">' + ms('description') + 'Emitir NFC-e</button><button data-imp>' + ms('print') + 'Imprimir</button>' + ac;
    }
    return '<div class="dq-veu"><div class="dq-jn">' + cab + '<button class="x" data-fx aria-label="Fechar">×</button><div class="cp"><div><h6>Informações</h6><p class="tm">' + ms('schedule') + 'Criado às ' + p.h[0] + ' / ' + ms('timer') + 'Total de ' + (st.min - p.m0) + 'm</p>' + (j.t === 'ped' ? linhaTempo(p) : '') + info(p) + '</div><div><h6>Itens do pedido</h6>' + itens(p) + '</div></div><div class="pe">' + pe + '</div></div></div>';
  }
  function novo() {
    var n = st.novo; if (!n) return '';
    var et = ['Itens do pedido', 'Dados do cliente', 'Pagamento'], c = '', tot = total(n);
    var topo = '<div class="dq-et">' + et.map(function (x, k) { return '<span class="' + (k === n.e ? 'on' : '') + '"><b>' + (k + 1) + '</b>' + x + '</span>'; }).join('<i></i>') + '</div>';
    if (n.e === 0) {
      var esq = !n.org ? '<p class="q">Qual o canal deste pedido?</p><div class="op2"><button data-org="Marketplace">' + ms('storefront') + 'Marketplace</button><button data-org="Vuca Food"><i class="vf">VU<br>CA</i>Vuca Food</button></div>'
        : !n.mod ? '<p class="q">Qual a modalidade?</p><div class="op2"><button data-mod="Delivery">' + ms('two_wheeler') + 'Delivery</button><button data-mod="Retirada">' + ms('shopping_bag') + 'Retirada</button></div>'
        : '<div class="ls">' + CARD.map(function (i, k) { return '<button data-add="' + k + '"><span>' + i[0] + '</span><b>R$ ' + N(i[1]) + '</b>' + ms('add_circle') + '</button>'; }).join('') + '</div>';
      c = '<div class="cx">' + esq + '</div>';
    } else if (n.e === 1) {
      c = '<div class="cx"><h6>Informações pessoais</h6><div class="cm"><div class="lb">Telefone<em>(00) 90000-0000</em></div><div class="lb">Nome<em>Cliente Exemplo</em></div><div class="lb">CPF/CNPJ na nota?<em class="vz">000.000.000-00</em></div></div><h6>Endereço</h6>' +
        (n.mod === 'Delivery' ? '<div class="lb"><em>' + ms('radio_button_checked') + 'Rua Exemplo, 100 · Taxa de entrega R$ ' + N(n.taxa) + '</em></div>' : '<div class="lb"><em>' + ms('radio_button_checked') + 'Retirada</em></div><p class="ob">Na Retirada o pedido não tem endereço nem taxa de entrega.</p>') + '</div>';
    } else {
      c = '<div class="cx"><h6>Tipo de pagamento</h6><div class="op2 pg">' + ['Pix/transf. bancária', 'Dinheiro', 'Cartão de crédito'].map(function (x) { return '<button class="' + (n.pag === x ? 'on' : '') + '" data-pag="' + x + '">' + x + '</button>'; }).join('') + '</div>' +
        '<div class="sd"><span>Valor do pedido<b>R$ ' + N(tot) + '</b></span><span>Valor pago<b>R$ ' + N(n.pag ? tot : 0) + '</b></span><span class="s">Saldo<b>R$ ' + N(n.pag ? 0 : tot) + '</b></span></div></div>';
    }
    var dir = '<div class="dr"><h6>Itens do pedido</h6>' + (n.it.length ? itens(n) : '<div class="dq-it"><p class="vz">Selecione um item no painel ao lado para adicioná-lo ao pedido</p><div class="tt"><span>Total</span><b>R$ 0,00</b></div></div>') + '</div>';
    var pe = '<button data-fn>Cancelar<kbd>Escape</kbd></button>' + (n.e ? '<button data-vt>' + ms('arrow_back') + 'Etapa anterior<kbd>F9</kbd></button>' : '') +
      (n.e < 2 ? '<button class="pr" data-px>' + ms('arrow_forward') + 'Próxima etapa<kbd>F10</kbd></button>' : '<button class="pr" data-cria>' + ms('check') + 'Criar pedido<kbd>F10</kbd></button>');
    return '<div class="dq-veu"><div class="dq-jn nv"><h5>Novo pedido</h5><button class="x" data-fn aria-label="Fechar">×</button>' + topo + '<div class="cp">' + c + dir + '</div><div class="pe">' + pe + '</div></div></div>';
  }
  function corpo() {
    var ag = st.ped.filter(function (p) { return p.s === 0; }).length;
    return '<div class="dq-sd"><i>VU<br>CA</i>' + ['dashboard', 'view_kanban', 'route', 'menu_book', 'sports_motorsports'].map(function (i, k) { return '<span class="' + (k === 1 ? 'on' : '') + '">' + ms(i) + '</span>'; }).join('') + '</div>' +
      '<div class="dq-m"><div class="dq-tp"><span>Menu &nbsp;›&nbsp; <b>Pedidos</b></span><div>' + ms('chat') + ms('notifications') + '<span class="ab' + (st.aberta ? '' : ' fe') + '">' + (st.aberta ? 'Aberto' : 'Fechado') + '<button data-loja>' + (st.aberta ? 'Fechar' : 'Abrir') + '</button></span><span class="un"><i>' + ms('storefront') + '</i>SUA CASA</span></div></div>' +
      '<div class="dq-br"><span class="bt">' + ms('visibility') + 'Ver como: Quadro</span><span class="pq">' + ms('search') + 'Pesquisar Nº do pedido ou cliente</span><button class="bt" data-ag>' + ms('notifications_paused') + 'Aguardando' + (ag ? '<b>' + ag + '</b>' : '') + '</button><button class="bt" data-nao="Gestão de Entregas leva para a tela Rotas, que não está nesta demonstração.">' + ms('route') + 'Gestão de Entregas</button><button class="bt pr" data-novo>+ Novo pedido</button></div>' +
      quadro() +
      '<div class="dq-dm"><span>' + ms('science') + 'Demonstração:</span><button data-vem="mk">' + ms('storefront') + 'Chega pedido do marketplace</button><button data-vem="vf"><i class="vf">VU<br>CA</i>Chega pedido do seu link</button><button data-sai>' + ms('two_wheeler') + 'Entregador sai com a rota</button></div></div>';
  }
  function painel() {
    var f = st.fez, cur = !(f.mk && f.vf) ? 0 : !f.fim ? 1 : !f.novo ? 2 : 3, fim = cur === 3 && f.fechou;
    [].forEach.call(raiz.querySelectorAll('[data-passo]'), function (li, i) { li.className = (i < cur || fim ? 'ok ' : '') + (i === (st.ver === null ? cur : st.ver) ? 'on' : ''); });
  }
  function mostra() {
    tela.innerHTML = corpo() + janela() + novo() + '<div class="fi-av' + (st.aviso ? ' on' : '') + '">' + st.aviso + '</div>';
    painel();
  }
  function acha(n) { return st.ped.filter(function (p) { return p.n === +n; })[0]; }
  function cria(o, cli, mod, pag, it, taxa) {
    st.min += 2;
    var p = { n: st.num++, cli: cli, mod: mod, pag: pag, org: o, it: it, taxa: taxa || 0, s: 0, h: [hora()], m0: st.min };
    st.ped.push(p); st.jan = { t: 'chegou', n: p.n };
    return p;
  }
  function avanca(p) {
    if (p.s === 2 && p.mod === 'Delivery') { aviso('Pedido de entrega sai numa rota. Na faixa tracejada, toque em Entregador sai com a rota.'); return; }
    st.min += 3; p.s = p.s === 2 && p.mod === 'Retirada' ? 4 : p.s + 1; st.col = p.s - 1;
    if (p.s === 2) p.h[2] = hora(); if (p.s === 4) { p.h[2] = p.h[2] || hora(); p.h[3] = hora(); st.fez.fim = 1; }
    aviso(p.s === 4 ? 'Pedido ' + p.n + ' finalizado.' : 'Pedido ' + p.n + ' passou para ' + COL[p.s - 1] + '. O cliente acompanha.');
  }
  raiz.addEventListener('click', function (e) {
    var t = e.target.closest('button,[data-ab],[data-passo]'); if (!t || !raiz.contains(t)) return;
    var d = t.dataset, n = st.novo;
    if ('passo' in d) { st.ver = +d.passo; painel(); return; }
    st.ver = null;
    if ('vem' in d) {
      if (!st.aberta) { aviso('Loja fechada: nenhum pedido chega. Toque em Abrir para voltar a receber.'); st.fez.fechou = 1; }
      else { var q = FILA[d.vem], x = q[st.ix[d.vem]++ % q.length]; cria(d.vem === 'mk' ? 'Marketplace' : 'Vuca Food', x[0], x[1], x[2], x[3].map(function (i) { return i.slice(); }), x[1] === 'Delivery' ? 6 : 0); }
    }
    else if ('ac' in d) { var p = acha(d.ac); p.s = 1; st.min += 1; p.h[1] = hora(); st.jan = null; st.col = 0; st.fez[p.org === 'Marketplace' ? 'mk' : 'vf'] = 1; if (p.tel) st.fez.novo = 1; aviso('Pedido ' + p.n + ' aceito: foi para Em produção.'); }
    else if ('rec' in d) { st.ped = st.ped.filter(function (p) { return p.n !== +d.rec; }); st.jan = null; aviso('Pedido recusado.'); }
    else if ('av' in d) { avanca(acha(d.av)); e.stopPropagation(); }
    else if ('rota' in d) aviso('Pedido de entrega sai numa rota. Na faixa tracejada, toque em Entregador sai com a rota.');
    else if ('sai' in d) { var l = st.ped.filter(function (p) { return p.s === 2 && p.mod === 'Delivery'; }); if (!l.length) aviso('Nenhum pedido de entrega em Produzido ainda.'); else { st.min += 4; st.col = 2; l.forEach(function (p) { p.s = 3; }); aviso(l.length + (l.length === 1 ? ' pedido saiu' : ' pedidos saíram') + ' em rota de entrega.'); } }
    else if ('ag' in d) { var a = st.ped.filter(function (p) { return p.s === 0; })[0]; if (a) st.jan = { t: 'chegou', n: a.n }; else aviso('Nenhum pedido esperando a loja aceitar.'); }
    else if ('col' in d) st.col = +d.col;
    else if ('ab' in d) st.jan = { t: 'ped', n: +d.ab };
    else if ('fx' in d) st.jan = null;
    else if ('imp' in d) aviso('No sistema, imprime o pedido na impressora da praça.');
    else if ('nao' in d) aviso(d.nao);
    else if ('loja' in d) { st.aberta = !st.aberta; if (!st.aberta) st.fez.fechou = 1; aviso(st.aberta ? 'Loja aberta: voltou a receber pedidos.' : 'Loja fechada: parou de receber pedidos.'); }
    else if ('novo' in d) st.novo = { e: 0, org: '', mod: '', it: [], pag: '', taxa: 0 };
    else if ('fn' in d) st.novo = null;
    else if ('org' in d) n.org = d.org;
    else if ('mod' in d) { n.mod = d.mod; n.taxa = d.mod === 'Delivery' ? 6 : 0; }
    else if ('add' in d) { var c = CARD[+d.add], j = n.it.filter(function (i) { return i[1] === c[0]; })[0]; if (j) j[0]++; else n.it.push([1, c[0], c[1], '']); if (window.matchMedia('(max-width:700px)').matches) aviso(c[0] + ' no pedido'); } // celular: a lista de itens fica embaixo, o aviso confirma
    else if ('vt' in d) n.e--;
    else if ('px' in d) { if (n.e === 0 && !n.it.length) aviso(!n.org ? 'Escolha o canal do pedido.' : !n.mod ? 'Escolha a modalidade.' : 'Adicione pelo menos um item.'); else n.e++; }
    else if ('pag' in d) n.pag = d.pag;
    else if ('cria' in d) { if (!n.pag) aviso('Escolha o tipo de pagamento.'); else { var np = cria(n.org, 'Cliente Exemplo', n.mod, n.pag, n.it, n.taxa); np.tel = 1; st.novo = null; } }
    mostra();
  });
  function escala() { var vw = window.innerWidth, z = vw <= 1000 ? Math.max(.8, Math.min(1.3, (vw - 44) / 800)) : Math.max(.6, Math.min(1.35, (raiz.clientWidth - 36 - 350) / 800, (window.innerHeight - 220) / 450)); raiz.style.setProperty('--z', z.toFixed(3)); }
  escala(); window.addEventListener('resize', escala);
  mostra();
})();
