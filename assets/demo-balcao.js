/* Balcão para mexer: fluxo da Venda Balcão e da Venda Rápida da Frente de Loja, com clientes, senhas e cardápio de demonstração */
(function () {
  var raiz = document.querySelector('.dt[data-demo="balcao"]');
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
  var ICO = { Burgers: 'lunch_dining', Combos: 'fastfood', 'Porções': 'tapas', Bebidas: 'local_bar', Shakes: 'local_cafe', Sobremesas: 'cake' };
  var PID = {}; P.forEach(function (p) { PID[p.id] = p; });
  var FORMAS = ['Dinheiro', 'Crédito', 'Débito', 'Pix'];
  var VRF = [['Dinheiro', 'F6'], ['Crédito', 'F7'], ['Débito', 'F8'], ['PIX', 'F9'], ['VR', 'F10']];
  var PASSOS = [
    ['A fila do balcão numa tela', 'Quem pediu e está esperando aparece em ordem, com a senha, o pager e o tempo de espera. A Tela de Acompanhamento é a TV do salão, com as senhas em preparo e as prontas.', 'Toque em Tela de Acompanhamento.'],
    ['Cliente novo em segundos', 'O caixa pede só o WhatsApp. Se o cliente já veio antes, o nome e o número de visitas aparecem sozinhos.', 'Toque em F2 - Novo Cliente, no campo do WhatsApp e em salvar.'],
    ['Lançar e mandar para a cozinha', 'É a mesma comanda da mesa, com a senha do balcão no alto. O pedido sai na impressora ou na tela da cozinha.', 'Toque nos produtos e em Enviar para cozinha. Depois volte no X.'],
    ['Cobrar pelo cifrão', 'Na linha do cliente, o cifrão abre a comanda direto no pagamento, com o total já calculado.', 'Toque no cifrão, escolha a forma e conclua o pagamento.'],
    ['Avisar que ficou pronto e entregar', 'Pedido pronto avisa o cliente de que pode buscar. Depois a linha ganha a sacola: entregou, o cliente sai da lista.', 'Toque no visto de um cliente e depois na sacola.'],
    ['Venda Rápida: pediu, pagou', 'Para quem pede e paga na hora, sem cadastro. Produtos em cartões, nome para chamar na entrega e o pedido já sai para a cozinha.', 'Toque em F3 - Venda Rápida, escolha os produtos, a forma e conclua.']
  ];
  var R = function (v) { return 'R$' + v.toFixed(2).replace('.', ','); };
  var ms = function (n, f) { return '<span class="ms' + (f ? ' f' : '') + '">' + n + '</span>'; };
  var q = function (s) { return raiz.querySelector(s); };
  var d2 = function (n) { return (n < 10 ? '0' : '') + n; };
  var hora = function () { var d = new Date(); return d2(d.getHours()) + ':' + d2(d.getMinutes()); };
  var itens = function (ids) { return ids.map(function (id) { return { id: id, h: hora() }; }); };
  // estado do cliente: 0 sem pedido · 1 pediu, falta pagar · 2 pago, na cozinha · 3 pronto, falta entregar
  var C = [
    { nome: 'Ana', pager: '', senha: 336, min: 12, e: 3, itens: itens(['c', 'k13']), pago: 1 },
    { nome: 'Bruno', pager: '2', senha: 415, min: 9, e: 1, itens: itens(['k7']), pago: 0 },
    { nome: 'Carla', pager: '', senha: 324, min: 7, e: 2, itens: itens(['a', 'k9', 'k14']), pago: 1 },
    { nome: 'Diego', pager: '', senha: 934, min: 4, e: 1, itens: itens(['r', 'k17']), pago: 0 },
    { nome: 'Edu', pager: '', senha: 418, min: 2, e: 2, itens: itens(['k19']), pago: 1 }
  ];
  var t0 = Date.now();
  var st = { mab: 'prod', v: 'lista', c: null, jan: null, car: {}, cat: '', busca: '', pag: false, forma: 0, novo: {}, vr: {}, vrcat: '', vrnome: '', vrforma: -1, so: false, feitos: [], log: [], aviso: '', senha: 845 };
  var espera = function (c) { return c.min + Math.floor((Date.now() - (c.t || t0)) / 60000); };
  var total = function (L) { return L.reduce(function (s, i) { return s + PID[i.id].preco; }, 0); };
  var grupo = function (o) { return Object.keys(o).filter(function (k) { return o[k] > 0; }).map(function (k) { return [PID[k], o[k]]; }); };
  var soma = function (o) { return grupo(o).reduce(function (s, g) { return s + g[0].preco * g[1]; }, 0); };
  var nomes = function (g) { return g.map(function (x) { return x[1] + '× ' + x[0].nome; }).join(', '); };
  function log(t) { st.log.unshift(t); if (st.log.length > 6) st.log.pop(); }

  raiz.classList.add('bc');
  raiz.innerHTML =
    '<div class="bc-rol"><p class="bc-dica">' + ms('swipe') + 'Arraste a tela para o lado para ver tudo.</p><div class="dt-ap"><div class="bc-tela" role="application" aria-label="Balcão de demonstração"></div></div></div>' +
    '<div class="dt-ex"><ol class="dt-ps">' + PASSOS.map(function (s, i) { return '<li data-passo="' + i + '"><b>' + s[0] + '</b><div><p>' + s[1] + '</p><p class="ac"><span class="ms f">touch_app</span><span>' + s[2] + '</span></p></div></li>'; }).join('') + '</ol>' +
      '<div class="dt-coz" hidden><small><span class="ms f">receipt_long</span>O que saiu na cozinha e no caixa</small><ul></ul></div>' +
      '<p class="dt-nota">Clientes, senhas, cardápio e preços são de demonstração. A lista, a comanda e a venda rápida seguem a tela da Frente de Loja; a Tela de Acompanhamento e o pagamento são uma montagem simplificada. Nada é cobrado nem enviado.</p></div>';
  var tela = q('.bc-tela');

  var topo = function () { return '<div class="bc-top"><button class="bc-vt" aria-label="Voltar">' + ms('chevron_left') + '</button><div class="bc-lg"><i>VU<br>CA</i>SUA CASA</div><span class="ci">Sair (F12)' + ms('logout') + '</span><span class="ci">' + ms('menu') + '</span></div>'; };
  function linha(c, i) {
    var b = '<button data-abre="' + i + '" title="Abrir a comanda">' + ms('open_in_new') + '</button>';
    if (c.pager === '') b += '<button data-chama="' + i + '" title="Chamar o cliente">' + ms('send') + '<sup>0</sup></button><button data-zap="' + i + '" title="WhatsApp">' + ms('chat') + '</button>';
    if (c.e === 1) b += '<button class="bcf" data-cobra="' + i + '" title="Cobrar"><b>$</b></button>';
    if (c.e === 2) b += '<button data-pronto="' + i + '" title="Pedido pronto">' + ms('check') + '</button>';
    if (c.e === 3) b += '<button class="sc" data-entrega="' + i + '" title="Entregar Lanche">' + ms('shopping_bag') + '</button>';
    return '<div class="bc-l"><div class="n"><small>CLIENTE</small><b>' + (i + 1) + 'º ' + c.nome + (c.e === 3 ? ' <i>' + ms('shopping_bag') + '</i>' : '') + '</b></div><div class="p"><small>Pager</small><b>' + c.pager + '</b></div><div class="s"><small>Senha</small><b>' + c.senha + '</b></div><div class="e"><small>ESPERA</small><b>' + espera(c) + ' min</b></div><div class="bs">' + b + '</div></div>';
  }
  function lista() {
    var L = C.map(function (c, i) { return [c, i]; }).filter(function (x) { return !st.so || x[0].e === 3; });
    var np = C.filter(function (c) { return c.e === 3; }).length;
    return topo() + '<div class="bc-cab"><h6>Balcão</h6><button data-tv>' + ms('tv') + 'Tela de Acompanhamento</button><button data-so class="' + (st.so ? 'on' : '') + '">' + ms('shopping_bag') + 'Entregar Lanches (' + np + ')</button><button data-qr>' + ms('qr_code_2') + 'QR do balcão</button></div>' +
      '<div class="bc-bus">Pesquisar</div><div class="bc-ls">' + (L.length ? L.map(function (x) { return linha(x[0], x[1]); }).join('') : '<p class="bc-vz">Nenhum cliente esperando no balcão.</p>') + '</div>' +
      '<div class="bc-pe"><button data-novo>' + ms('person_add', 1) + 'F2 - Novo Cliente</button><button data-vr>' + ms('person_add', 1) + 'F3 - Venda Rápida</button></div>';
  }
  function prods() {
    var b = st.busca.toLowerCase();
    return P.filter(function (p) { return (!st.cat || p.cat === st.cat) && (!b || (p.cod + ' ' + p.nome).toLowerCase().indexOf(b) >= 0); }).map(function (p) {
      return '<button data-mais="' + p.id + '"><span>' + p.cod + ' - ' + p.nome.toUpperCase() + '</span><em>' + R(p.preco) + '</em>' + ms('add') + '</button>';
    }).join('') || '<p class="bc-vz">Nenhum produto com esse código ou nome.</p>';
  }
  function comanda() {
    var c = C[st.c], g = grupo(st.car), t = total(c.itens);
    var dir = st.pag
      ? '<div class="bc-ct"><b>PAGAMENTO</b><span>' + ms('list') + 'Resumo</span></div><div class="bc-its">' + c.itens.map(function (i) { return '<div><b>' + PID[i.id].nome.toUpperCase() + '</b><em>' + PID[i.id].preco.toFixed(2).replace('.', ',') + '</em><small>' + ms('schedule') + i.h + ' ' + ms('person') + 'CAIXA 1</small></div>'; }).join('') + '</div>' +
        '<div class="bc-tt"><p><b>Total</b><b>' + t.toFixed(2).replace('.', ',') + '</b></p><p><span>Tx. Serviço</span><span>0,00</span></p><p><b>Total + Tx Serviço</b><b>' + t.toFixed(2).replace('.', ',') + '</b></p></div>' +
        '<p class="bc-ip">Incluir pagamentos</p><div class="bc-fs">' + FORMAS.map(function (f, i) { return '<button data-forma="' + i + '" class="' + (st.forma === i ? 'on' : '') + '">' + f.toUpperCase() + '</button>'; }).join('') + '</div><p class="bc-vl"><span>' + FORMAS[st.forma].toUpperCase() + '</span><b>' + R(t) + '</b></p>' +
        '<div class="bc-rd"><button class="q" data-nada>' + ms('lock_open') + '</button><button class="q" data-nada>' + ms('print') + '</button><button class="vd" data-conclui>Concluir pagamento (F6)' + ms('check') + '</button></div>'
      : '<div class="bc-ct"><b>COMANDA</b><span>' + ms('list') + 'Resumo</span><span>' + ms('swap_horiz') + 'Transferências</span></div>' +
        (c.itens.length ? '<div class="bc-its">' + c.itens.map(function (i) { return '<div><b>' + PID[i.id].nome.toUpperCase() + '</b><em>' + PID[i.id].preco.toFixed(2).replace('.', ',') + '</em><small>' + ms('schedule') + i.h + ' ' + ms('person') + 'CAIXA 1</small></div>'; }).join('') + '</div><div class="bc-tt"><p><b>Total</b><b>' + t.toFixed(2).replace('.', ',') + '</b></p></div>' : '<p class="bc-nd">Nenhum pedido na comanda</p>') +
        '<div class="bc-rd"><button class="cz" data-nada>Imprimir parcial<br>(F10)' + ms('print') + '</button><button class="lj" data-fecha>Fechar comanda<br>(F3)' + ms('lock') + '</button></div>';
    return '<div class="bc-ch"><button data-sai aria-label="Voltar para o balcão">' + ms('close') + '</button><i class="av">' + ms('person', 1) + '</i><div><b>' + c.nome + '</b><small>Venda Balcão</small></div><span class="cl">' + ms('account_circle') + 'Clientes</span><div class="sn"><small>SENHA</small><b>' + c.senha + '</b></div>' +
        '<span class="q">' + ms('edit') + '</span><span class="q">' + ms('sell') + '</span><span class="q">' + ms('group_add') + '</span><span class="tr">Transferência Total <i>F11</i></span><span class="ci">' + ms('logout') + '</span><span class="ci">' + ms('menu') + '</span></div>' +
      abas([['prod', 'restaurant_menu', 'Cardápio'], ['car', 'shopping_cart', 'Carrinho', g], ['com', 'receipt_long', st.pag ? 'Pagamento' : 'Comanda']]) +
      '<div class="bc-es"><div class="bc-bp">' + ms('search') + '<input data-busca placeholder="digite o código do produto (F4)" value="' + st.busca.replace(/[<>"&]/g, '') + '" aria-label="Buscar produto"></div>' +
        '<div class="bc-cats">' + CATS.map(function (k) { return '<button data-cat="' + k + '" class="' + (st.cat === k ? 'on' : '') + '">' + k.toUpperCase() + ms('chevron_right') + '</button>'; }).join('') + '</div><div class="bc-prods">' + prods() + '</div></div>' +
      '<div class="bc-me"><div class="bc-ci">' + ms('shopping_cart') + '<i>' + ms('open_in_new') + '</i></div>' + (g.length ? '<div class="bc-cr">' + g.map(function (x) { return '<div><b>' + x[1] + '×</b><span>' + x[0].nome.toUpperCase() + '</span><button data-menos="' + x[0].id + '" aria-label="Tirar">' + ms('remove') + '</button></div>'; }).join('') + '<p><span>Carrinho</span><b>' + R(soma(st.car)) + '</b></p></div>' : '<p class="bc-nd">Nenhum pedido no carrinho</p>') +
        '<div class="bc-rd"><button class="q" data-limpa>' + ms('delete') + '</button><button class="vd' + (g.length ? ' alvo' : '') + '" data-envia>Enviar para cozinha (F2)' + ms('send', 1) + '</button></div></div>' +
      '<div class="bc-di">' + dir + '</div>';
  }
  function vrapida() {
    var g = grupo(st.vr), t = soma(st.vr);
    return '<div class="bc-vh"><button data-sai aria-label="Voltar para o balcão">' + ms('close') + '</button><span class="ci">' + ms('logout') + '</span><span class="ci">' + ms('menu') + '</span></div>' +
      abas([['prod', 'fastfood', 'Produtos'], ['car', 'shopping_cart', 'Pedido', g]]) +
      '<div class="bc-vc"><div class="bc-vb">nome ou código (F1)</div>' + CATS.map(function (k) { return '<button data-vrcat="' + k + '" class="' + (st.vrcat === k ? 'on' : '') + '">' + k.toUpperCase() + ms('chevron_right') + '</button>'; }).join('') + '</div>' +
      '<div class="bc-vg">' + P.filter(function (p) { return !st.vrcat || p.cat === st.vrcat; }).map(function (p) { return '<div class="bc-vp"><i>' + ms(ICO[p.cat], 1) + '</i><b>' + p.cod + ' - ' + p.nome.toUpperCase() + '</b><em>' + R(p.preco) + '</em><div><button data-vrmais="' + p.id + '" aria-label="Adicionar ' + p.nome + '">' + ms('add') + (st.vr[p.id] ? '<sup>' + st.vr[p.id] + '</sup>' : '') + '</button><span>' + ms('list') + '</span></div></div>'; }).join('') + '</div>' +
      '<div class="bc-vd"><div class="bc-vi"><span>Celular (F2)</span><input data-vrnome placeholder="Nome do cliente" value="' + st.vrnome + '" maxlength="24" aria-label="Nome do cliente"></div>' +
        '<div class="bc-vt2"><small>QTD</small><small>ITEM</small><small>VALOR</small></div><div class="bc-vl2">' + g.map(function (x) { return '<div><b>' + x[1] + '</b><span>' + x[0].nome.toUpperCase() + '</span><em>' + R(x[0].preco * x[1]) + '</em><button data-vrmenos="' + x[0].id + '" aria-label="Tirar">' + ms('delete') + '</button></div>'; }).join('') + (g.length ? '<p><span>Total</span><b>' + R(t).replace('R$', 'R$ ') + '</b></p>' : '') + '</div>' +
        '<div class="bc-v2"><span>CPF/CNPJ</span><span>Desconto</span></div><div class="bc-vf">' + VRF.map(function (f, i) { return '<button data-vrforma="' + i + '" class="' + (st.vrforma === i ? 'on' : '') + '">' + f[0] + ' (' + f[1] + ')</button>'; }).join('') + '</div>' +
        '<button class="bc-vk' + (g.length && st.vrforma >= 0 ? ' on' : '') + '" data-vrfim>Concluir (F11)</button></div>';
  }
  // celular: as colunas da comanda e da venda rápida viram abas (fora do celular ficam escondidas)
  function abas(L) {
    return '<div class="bc-mab">' + L.map(function (a) { var n = a[3] ? a[3].reduce(function (s, x) { return s + x[1]; }, 0) : 0; return '<button data-mab="' + a[0] + '" class="' + (st.mab === a[0] ? 'on' : '') + '">' + ms(a[1]) + a[2] + (a[3] ? '<span class="n' + (n ? ' on' : '') + '">' + (n || '') + '</span>' : '') + '</button>'; }).join('') + '</div>';
  }
  var celular = function () { return window.matchMedia('(max-width:700px)').matches; };
  function janela() {
    if (st.jan === 'novo') {
      var n = st.novo;
      return '<div class="bc-fu"></div><div class="bc-jn"><h6>Venda Balcão</h6><button class="x" data-fj aria-label="Fechar"></button>' +
        '<label>Número WhatsApp</label><input class="c1" data-zapnovo readonly placeholder="toque aqui" value="' + (n.zap || '') + '" aria-label="Número WhatsApp">' +
        '<label>Nome</label><input data-nome value="' + (n.nome || '') + '" maxlength="22" aria-label="Nome"><label>E-mail</label><input readonly tabindex="-1" aria-label="E-mail">' +
        '<label>Data de Nascimento</label><input class="c1" readonly tabindex="-1" placeholder="DD/MM/AAAA" aria-label="Data de nascimento">' +
        '<div class="du"><div><label>Pessoas</label><input readonly tabindex="-1" value="' + (n.zap ? '1' : '') + '" aria-label="Pessoas"></div><div><label>Qtd. de Visitas</label><input readonly tabindex="-1" value="' + (n.zap ? '3' : '') + '" aria-label="Visitas"></div></div>' +
        '<button class="sv' + (n.zap ? ' alvo' : '') + '" data-salva>salvar</button></div>';
    }
    if (st.jan === 'tv') {
      var pr = C.filter(function (c) { return c.e === 1 || c.e === 2; }), ok = C.filter(function (c) { return c.e === 3; });
      var col = function (L) { return L.length ? L.map(function (c) { return '<b>' + c.senha + '</b>'; }).join('') : '<small>nenhuma senha</small>'; };
      return '<div class="bc-fu" data-fj></div><div class="bc-tv"><button class="x" data-fj aria-label="Fechar"></button><div><h6>Preparando</h6><p>' + col(pr) + '</p></div><div class="ok"><h6>Prontos</h6><p>' + col(ok) + '</p></div></div>';
    }
    return '';
  }
  function mostra() {
    var a = tela.querySelector('.bc-prods,.bc-vg,.bc-ls'), sy = a ? a.scrollTop : 0, k = a ? a.className : '';
    tela.setAttribute('data-mab', st.mab);
    tela.innerHTML = (st.v === 'lista' ? lista() : st.v === 'comanda' ? comanda() : vrapida()) + janela() + '<div class="bc-av' + (st.aviso ? ' on' : '') + '">' + st.aviso + '</div>';
    var n = tela.querySelector('.bc-prods,.bc-vg,.bc-ls'); if (n && n.className === k) n.scrollTop = sy;
    painel();
  }
  function painel() {
    var g = st.passo != null ? st.passo : st.jan === 'tv' ? 0 : st.jan === 'novo' ? 1 : st.v === 'vr' ? 5 : st.v === 'comanda' ? (st.pag ? 3 : 2) : (function () { var i = 0; while (i < 5 && st.feitos[i]) i++; return i; })();
    [].forEach.call(raiz.querySelectorAll('[data-passo]'), function (li, i) { li.className = (i === g ? 'on' : '') + (st.feitos[i] && i !== g ? ' ok' : ''); });
    var c = q('.dt-coz'); c.hidden = !st.log.length;
    c.querySelector('ul').innerHTML = st.log.map(function (l) { return '<li><span>' + l + '</span></li>'; }).join('');
  }
  var tA;
  function aviso(t) { st.aviso = t; var e = q('.bc-av'); if (e) { e.textContent = t; e.classList.add('on'); } clearTimeout(tA); tA = setTimeout(function () { st.aviso = ''; var x = q('.bc-av'); if (x) x.classList.remove('on'); }, 2000); }
  function ir(v) { st.v = v; st.jan = null; st.aviso = ''; mostra(); }

  raiz.addEventListener('input', function (e) {
    var t = e.target;
    if (t.dataset.busca !== undefined) { st.busca = t.value; q('.bc-prods').innerHTML = prods(); }
    if (t.dataset.vrnome !== undefined) st.vrnome = t.value.replace(/[<>"&]/g, '');
    if (t.dataset.nome !== undefined) st.novo.nome = t.value.replace(/[<>"&]/g, '');
  });
  raiz.addEventListener('click', function (e) {
    var t = e.target.closest('button,[data-passo],[data-fj],[data-zapnovo]');
    if (!t || !raiz.contains(t)) return;
    var d = t.dataset, c;
    if (d.passo !== undefined) {
      st.passo = +d.passo;
      // celular: o passo fica embaixo da tela; sobe até ela para o cliente ver o que mudou
      if (celular()) { var tl = tela.getBoundingClientRect(); if (tl.top < 60 || tl.bottom > innerHeight) scrollTo({ top: scrollY + tl.top - 80, behavior: 'smooth' }); }
      return painel();
    }
    st.passo = null;
    if (d.fj !== undefined) { st.jan = null; return mostra(); }
    if (d.mab !== undefined) { st.mab = d.mab; return mostra(); }
    if (d.tv !== undefined) { st.jan = 'tv'; st.feitos[0] = 1; return mostra(); }
    if (d.so !== undefined) { st.so = !st.so; return mostra(); }
    if (d.qr !== undefined) return aviso('No restaurante, abre o QR para o cliente entrar no balcão pelo celular');
    if (d.novo !== undefined) { st.jan = 'novo'; st.novo = {}; return mostra(); }
    if (d.zapnovo !== undefined) { if (!st.novo.zap) { st.novo = { zap: '(00) 90000-0000', nome: 'Cliente Exemplo' }; mostra(); aviso('Cliente já cadastrado: o nome veio sozinho'); } return; }
    if (d.salva !== undefined) {
      var nm = (st.novo.nome || '').trim() || 'Cliente Exemplo';
      C.push({ nome: nm, pager: '', senha: ++st.senha, min: 0, t: Date.now(), e: 0, itens: [], pago: 0 });
      st.c = C.length - 1; st.car = {}; st.cat = ''; st.busca = ''; st.pag = false; st.mab = 'prod'; st.feitos[1] = 1; return ir('comanda');
    }
    if (d.abre !== undefined) { st.c = +d.abre; st.car = {}; st.cat = ''; st.busca = ''; st.pag = false; st.mab = C[st.c].itens.length ? 'com' : 'prod'; return ir('comanda'); }
    if (d.cobra !== undefined) { st.c = +d.cobra; st.car = {}; st.cat = ''; st.busca = ''; st.pag = true; st.forma = 0; st.mab = 'com'; return ir('comanda'); }
    if (d.chama !== undefined) { c = C[+d.chama]; log('Chamada · senha ' + c.senha); mostra(); return aviso('Cliente chamado pela senha ' + c.senha); }
    if (d.zap !== undefined) return aviso('No restaurante, abre a conversa com o cliente no WhatsApp');
    if (d.pronto !== undefined) { c = C[+d.pronto]; c.e = 3; log('Pedido pronto · senha ' + c.senha + ': cliente avisado'); mostra(); return aviso('Senha ' + c.senha + ' pronta: o cliente foi avisado'); }
    if (d.entrega !== undefined) { c = C.splice(+d.entrega, 1)[0]; st.feitos[4] = 1; log('Entregue · senha ' + c.senha); mostra(); return aviso('Lanche entregue: o cliente saiu da lista'); }
    if (d.vr !== undefined) { st.mab = 'prod'; st.vr = {}; st.vrcat = ''; st.vrnome = ''; st.vrforma = -1; return ir('vr'); }
    if (d.sai !== undefined) { if (st.v === 'comanda' && C[st.c] && C[st.c].e === 0) { C.splice(st.c, 1); } st.c = null; return ir('lista'); }
    if (d.cat !== undefined) { st.cat = st.cat === d.cat ? '' : d.cat; return mostra(); }
    if (d.mais !== undefined) { st.car[d.mais] = (st.car[d.mais] || 0) + 1; mostra(); if (celular()) aviso(PID[d.mais].nome + ' no carrinho'); return; }
    if (d.menos !== undefined) { st.car[d.menos] = Math.max(0, (st.car[d.menos] || 0) - 1); return mostra(); }
    if (d.limpa !== undefined) { st.car = {}; return mostra(); }
    if (d.envia !== undefined) {
      c = C[st.c]; var g = grupo(st.car); if (!g.length) return aviso('Toque num produto para pôr no carrinho'); if (c.pago) return aviso('Esta comanda já está paga');
      g.forEach(function (x) { for (var k = 0; k < x[1]; k++) c.itens.push({ id: x[0].id, h: hora() }); });
      c.e = 1;
      st.car = {}; st.feitos[2] = 1; st.mab = 'com'; log('Cozinha · senha ' + c.senha + ': ' + nomes(g)); mostra(); return aviso('Pedido enviado para a cozinha');
    }
    if (d.fecha !== undefined) { c = C[st.c]; if (!c.itens.length) return aviso('Lance um pedido antes de fechar a comanda'); if (c.e !== 1) return aviso('Esta comanda já está paga'); st.pag = true; st.forma = 0; return mostra(); }
    if (d.forma !== undefined) { st.forma = +d.forma; return mostra(); }
    if (d.conclui !== undefined) {
      c = C[st.c]; c.e = 2; c.pago = 1; st.feitos[3] = 1; log('Caixa · senha ' + c.senha + ': ' + R(total(c.itens)).replace('R$', 'R$ ') + ' em ' + FORMAS[st.forma].toLowerCase());
      st.c = null; st.pag = false; ir('lista'); return aviso('Pagamento concluído');
    }
    if (d.vrcat !== undefined) { st.vrcat = st.vrcat === d.vrcat ? '' : d.vrcat; return mostra(); }
    if (d.vrmais !== undefined) { st.vr[d.vrmais] = (st.vr[d.vrmais] || 0) + 1; mostra(); if (celular()) aviso(PID[d.vrmais].nome + ' no pedido'); return; }
    if (d.vrmenos !== undefined) { st.vr[d.vrmenos] = 0; return mostra(); }
    if (d.vrforma !== undefined) { st.vrforma = +d.vrforma; return mostra(); }
    if (d.vrfim !== undefined) {
      var gv = grupo(st.vr); if (!gv.length) return aviso('Toque no + de um produto'); if (st.vrforma < 0) return aviso('Escolha a forma de pagamento');
      var sn = ++st.senha, quem = st.vrnome.trim();
      log('Caixa · venda rápida: ' + R(soma(st.vr)).replace('R$', 'R$ ') + ' em ' + VRF[st.vrforma][0].toLowerCase()); log('Cozinha · senha ' + sn + (quem ? ' (' + quem + ')' : '') + ': ' + nomes(gv));
      st.feitos[5] = 1; ir('lista'); return aviso('Venda cobrada: o pedido já saiu para a cozinha');
    }
    if (d.nada !== undefined) return;
  });
  raiz.addEventListener('keydown', function (e) { if (e.key === 'Escape' && (st.jan || st.v !== 'lista')) { if (st.jan) { st.jan = null; mostra(); } else q('[data-sai]').click(); } });
  setInterval(function () { if (st.v !== 'lista' || st.jan) return; [].forEach.call(raiz.querySelectorAll('.bc-l .e b'), function (b, i) { var L = C.filter(function (c) { return !st.so || c.e === 3; }); if (L[i]) b.textContent = espera(L[i]) + ' min'; }); }, 15000);

  function escala() { var vw = window.innerWidth, z = vw <= 1000 ? Math.max(.8, Math.min(1.3, (vw - 44) / 800)) : Math.max(.6, Math.min(1.35, (raiz.clientWidth - 36 - 350) / 800, (window.innerHeight - 170) / 450)); raiz.style.setProperty('--z', z.toFixed(3)); }
  escala(); window.addEventListener('resize', escala);
  mostra();
})();
