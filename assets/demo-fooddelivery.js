/* Delivery pelo VUCA Food para mexer: do carrinho ao acompanhamento do pedido, no celular do cliente. Dados de demonstração. Usa demo-papafila.css e demo-zap.css */
(function () {
  var raiz = document.querySelector('.dt[data-demo="fooddelivery"]');
  if (!raiz) return;
  var PASSOS = [
    ['Entrega ou retirada, com a taxa do bairro', 'O cliente escolhe entre Entregar em casa e Retirar na loja, que é grátis. No endereço, só aparecem os bairros onde o restaurante entrega, e o total já soma a taxa do bairro.', 'Toque em Fazer pedido, adicione o endereço e toque em Continuar.'],
    ['Paga online ou na entrega', 'Online, o cliente paga com Pix ou com um cartão salvo na conta. Na entrega, paga para o motoboy: cartão, dinheiro, Pix ou vale-refeição.', 'Escolha uma forma de pagamento e toque em Continuar.'],
    ['Pontos e cupom na revisão', 'A revisão mostra o saldo de pontos do cliente no restaurante e quantos pontos o pedido rende. Cupom de desconto, CPF na nota e recado para a loja ficam ali.', 'Toque em Confirmar pedido e depois em Fazer pedido.'],
    ['O cliente acompanha, a loja trabalha no quadro', 'O pedido chega no quadro do Delivery, com origem Vuca Food. A cada etapa que a loja avança, a tela do cliente acende: confirmação, em produção, entregador e a caminho.', 'Na faixa tracejada, faça a loja aceitar e avançar o pedido até a entrega.']
  ];
  var ms = function (i) { return '<span class="ms f">' + i + '</span>'; };
  var R = function (v) { return 'R$ ' + v.toFixed(2).replace('.', ','); };
  var IT = [{ id: 'p', nome: 'BURGER PICANHA', img: 'img/picanha.jpg', preco: 44 }, { id: 'k', nome: 'REFRIGERANTE LATA', img: 'img/produtos/refri.jpg', preco: 9 }, { id: 's', nome: 'MILKSHAKE DE CHOCOLATE', img: 'img/shake.jpg', preco: 26 }];
  var BAIRROS = [['Centro Exemplo', 5], ['Setor Exemplo Sul', 8]];
  var ON = [['pix', 'Pix', 'qr_code_2'], ['cartao', 'CLIENTE EXEMPLO', 'credit_card', '•••• 0000']];
  var NA = [['credito', 'Cartão de crédito', 'credit_card'], ['debito', 'Cartão de débito', 'credit_card'], ['dinheiro', 'Dinheiro', 'payments'], ['pixe', 'Pix/transf. bancária', 'qr_code_2'], ['vale', 'Vale-refeição', 'restaurant']];
  var ET = ['Confirmação', 'Em produção', 'Entregador', 'A caminho'];
  var LOJA = [['Aceitar pedido', 'A loja aceitou no quadro: o pedido está Em produção.'], ['Avançar: Produzido', 'A cozinha terminou: o pedido espera o entregador.'], ['Entregador sai com a rota', 'O pedido saiu para entrega.'], ['Entregue', 'Pedido entregue. Os pontos entram no saldo do cliente.']];
  var st = { v: 'car', q: { p: 1, k: 1, s: 0 }, tipo: 'casa', end: null, endF: null, pgAba: 'on', pg: null, cupom: false, conf: false, etapa: -1, aviso: '', ver: null, fez: {} };
  var sub = function () { return IT.reduce(function (s, i) { return s + st.q[i.id] * i.preco; }, 0); };
  var taxa = function () { return st.tipo === 'casa' && st.end ? st.end[1] : 0; };
  var desc = function () { return st.cupom ? 5 : 0; };
  var total = function () { return sub() + taxa() - desc(); };
  var pts = function () { return Math.round(sub() * 10); };
  var foto = function (p) { return p.img ? '<img src="' + p.img + '" alt="">' : '<span class="dx-ic"><span class="ms f">' + p.ico + '</span></span>'; };
  var pgNome = function () { var x = ON.concat(NA).filter(function (o) { return o[0] === st.pg; })[0]; return x ? (x[0] === 'cartao' ? 'Cartão salvo •••• 0000' : x[1]) : ''; };
  var pgOnline = function () { return st.pg === 'pix' || st.pg === 'cartao'; };
  var casa = function (t) { return '<div class="pf-bl"><div class="pf-casa"><i class="pf-lg">SUA<br>CASA</i><span><b>Sua Casa</b><small>' + t + '</small></span></div></div>'; };
  var tb = function (t, v) { return '<div class="pf-tb"><button data-volta="' + v + '" aria-label="Voltar">' + ms('arrow_back') + '</button><b>' + t + '</b><i></i></div>'; };
  var pe = function (rot, val, bt, ok, acao) { return '<div class="fd-pe"><div><span>' + rot + '</span><b>' + R(val) + '</b></div><button data-' + acao + (ok ? '' : ' class="of"') + '>' + bt + '</button></div>'; };

  raiz.classList.add('zp'); raiz.classList.add('fdl');
  raiz.innerHTML =
    '<div class="zp-col"><div class="zp-dm"><p>' + ms('science') + 'Demonstração: o que a loja faz no quadro</p><div class="fd-lj"></div></div>' +
    '<div class="dt-ap"><div class="pf-tela" role="application" aria-label="Celular de demonstração com o pedido de delivery"><div class="pf-cx"></div></div></div></div>' +
    '<div class="dt-ex"><ol class="dt-ps">' + PASSOS.map(function (s, i) { return '<li data-passo="' + i + '"><b>' + s[0] + '</b><div><p>' + s[1] + '</p><p class="ac"><span class="ms f">touch_app</span><span>' + s[2] + '</span></p></div></li>'; }).join('') + '</ol>' +
    '<p class="dt-nota">Casa, produtos, preços, bairros, taxas, pontos e cupom são de demonstração. As telas seguem o pedido de delivery no app VUCA Food, simplificadas e com a cor do restaurante trocada para a desta página. O endereço aqui é escolhido em dois toques; no app, o cliente preenche rua, número e complemento. A faixa tracejada faz o papel da loja, que no sistema avança o pedido no quadro do Delivery. Nenhum pedido ou pagamento é feito.</p></div>';
  var cx = raiz.querySelector('.pf-cx'), lj = raiz.querySelector('.fd-lj'), tAv;
  function aviso(t) { st.aviso = t; clearTimeout(tAv); tAv = setTimeout(function () { st.aviso = ''; var a = cx.querySelector('.cd-av'); if (a) a.classList.remove('on'); }, 3200); }

  function carrinho() {
    var l = IT.filter(function (i) { return st.q[i.id]; });
    return tb('Carrinho', 'x') + '<div class="pf-sc fd-sc" data-sc>' + casa('Delivery · 35 min') + '<div class="pf-bl">' +
      (l.length ? l.map(function (i) { return '<div class="pf-it">' + foto(i) + '<span><b>' + i.nome + '</b><em>' + R(i.preco * st.q[i.id]) + '</em></span><button class="rm" data-q="' + i.id + '" data-n="-1">' + (st.q[i.id] > 1 ? '−' : 'Remover') + '</button><i>' + st.q[i.id] + '</i><button class="ma" data-q="' + i.id + '" data-n="1">+</button></div>'; }).join('') : '<p class="pf-vz">Seu carrinho está vazio.</p>') +
      (st.q.s ? '' : '<button class="pf-mais" data-q="s" data-n="1">+ Adicionar milkshake de chocolate · ' + R(26) + '</button>') + '</div>' +
      '<p class="fd-mn">' + (sub() < 20 ? 'Pedido mínimo de R$ 20,00: faltam ' + R(20 - sub()) + '.' : 'Pedido mínimo de R$ 20,00 atingido.') + '</p></div>' + pe('Subtotal', sub(), 'Fazer pedido', sub() >= 20, 'ir="ent"');
  }
  function entrega() {
    var h = tb('Entrega', 'car') + '<div class="pf-sc fd-sc" data-sc>' + casa('Entrega · 35 min') + '<div class="pf-bl"><h6>Selecione uma opção de entrega</h6>' +
      '<div class="fd-en">' + ms('location_on') + '<span>' + (st.end ? '<b>Rua Exemplo, 100</b><small>' + st.end[0] + '</small>' : 'Informe seu endereço de entrega') + '</span><button data-endf>' + (st.end ? 'Alterar' : 'Adicionar') + '</button></div>' +
      '<button class="fd-op' + (st.tipo === 'casa' ? ' on' : '') + '" data-tipo="casa"><i></i><span><b>Entregar em casa</b><small>' + (st.end ? 'Hoje, 35 min' : '') + '</small></span><em>' + (st.end ? R(st.end[1]) : 'Endereço não informado') + '</em></button>' +
      '<button class="fd-op' + (st.tipo === 'loja' ? ' on' : '') + '" data-tipo="loja"><i></i><span><b>Retirar na loja</b><small>Hoje, 20 min</small></span><em class="g">Grátis</em></button></div></div>' +
      pe('Total com a entrega', sub() + taxa(), 'Continuar', st.tipo === 'loja' || st.end, 'ir="pag"');
    if (st.endF) h += '<div class="pf-veu" data-fxe><div class="pf-sh fd-sh"><h5>Endereço de entrega</h5><button class="pf-x" data-fxe aria-label="Fechar">' + ms('close') + '</button><small>TIPO</small><div class="fd-ch">' + ['Casa', 'Trabalho', 'Hospedagem'].map(function (x) { return '<button class="' + (st.endF.tipo === x ? 'on' : '') + '" data-et="' + x + '">' + x + '</button>'; }).join('') + '</div><small>BAIRRO (só onde o restaurante entrega)</small><div class="fd-ch">' + BAIRROS.map(function (b, k) { return '<button class="' + (st.endF.b === k ? 'on' : '') + '" data-eb="' + k + '">' + b[0] + ' · ' + R(b[1]) + '</button>'; }).join('') + '</div><small>RUA E NÚMERO</small><p class="fd-cp">Rua Exemplo, 100</p><button class="fd-sv' + (st.endF.b === null ? ' of' : '') + '" data-esalva>Salvar endereço</button></div></div>';
    return h;
  }
  function pagamento() {
    var l = st.pgAba === 'on' ? ON : NA;
    return tb('Forma de Pagamento', 'ent') + '<div class="pf-sc fd-sc" data-sc>' + casa('Pagamento · 35 min') + '<div class="pf-bl fd-pg"><div class="fd-ab"><button class="' + (st.pgAba === 'on' ? 'on' : '') + '" data-aba="on">Pague online</button><button class="' + (st.pgAba === 'na' ? 'on' : '') + '" data-aba="na">Pague na ' + (st.tipo === 'casa' ? 'entrega' : 'retirada') + '</button></div><h6>Selecione um método de pagamento</h6>' +
      l.map(function (o) { return '<button class="fd-mt' + (st.pg === o[0] ? ' on' : '') + '" data-pg="' + o[0] + '">' + ms(o[2]) + '<span><b>' + o[1] + '</b>' + (o[3] ? '<small>' + o[3] + '</small>' : '') + '</span><i></i></button>'; }).join('') +
      (st.pgAba === 'on' ? '<button class="fd-mt nv" data-nao="No app, o cliente cadastra um cartão novo aqui.">' + ms('add_card') + '<span><b>Adicionar cartão de crédito</b></span>' + ms('chevron_right') + '</button>' : '') + '</div></div>' +
      pe('Total com a entrega', sub() + taxa(), 'Continuar', st.pg, 'ir="rev"');
  }
  function revisao() {
    var l = IT.filter(function (i) { return st.q[i.id]; });
    return tb('Revisão do pedido', 'pag') + '<div class="pf-sc fd-sc" data-sc>' + casa('Revisão · 35 min') +
      '<div class="pf-bl fd-rv"><small>' + (st.tipo === 'casa' ? 'ENTREGAR EM' : 'RETIRAR EM') + '</small><div>' + ms(st.tipo === 'casa' ? 'two_wheeler' : 'storefront') + '<span><b>' + (st.tipo === 'casa' ? 'Entrega · 35 min' : 'Retirada · 20 min') + '</b><i>' + (st.tipo === 'casa' ? 'Rua Exemplo, 100 · ' + st.end[0] : 'Sua Casa') + '</i></span><button data-ir="ent">Trocar</button></div></div>' +
      '<div class="pf-bl fd-rv"><small>FORMA DE PAGAMENTO</small><div>' + ms('credit_card') + '<span><b>' + pgNome() + '</b><i>' + (pgOnline() ? 'Pague online' : 'Pague na ' + (st.tipo === 'casa' ? 'entrega' : 'retirada')) + '</i></span><button data-ir="pag">Trocar</button></div></div>' +
      '<div class="pf-bl"><h6>Seu pedido <small>' + l.length + (l.length === 1 ? ' item' : ' itens') + '</small></h6>' + l.map(function (i) { return '<div class="pf-it">' + foto(i) + '<span><b>' + st.q[i.id] + '× ' + i.nome + '</b></span><em class="fd-vl">' + R(i.preco * st.q[i.id]) + '</em></div>'; }).join('') + '</div>' +
      '<div class="pf-bl fd-pt"><small>SEUS PONTOS</small><p><b>240</b> pontos na Sua Casa</p><p class="r">' + ms('star') + 'Este pedido rende cerca de <b>' + pts() + ' pontos</b></p></div>' +
      '<div class="pf-bl fd-ex"><button data-cupom>' + (st.cupom ? ms('check_circle') + 'Cupom EXEMPLO5 aplicado: − R$ 5,00' : '+ Adicionar cupom de desconto') + '</button><button data-nao="No app, o cliente informa o documento que vai na nota fiscal.">+ CPF/CNPJ na nota</button><button data-nao="No app, o cliente escreve um recado para a loja.">+ Observações para o restaurante</button></div>' +
      '<div class="pf-bl fd-rs"><small>RESUMO</small><p>Subtotal<b>' + R(sub()) + '</b></p>' + (st.tipo === 'casa' ? '<p>Taxa de entrega<b>' + R(taxa()) + '</b></p>' : '') + (st.cupom ? '<p class="g">Cupom<b>− R$ 5,00</b></p>' : '') + '</div></div>' +
      pe('Total', total(), 'Confirmar pedido', true, 'conf') +
      (st.conf ? '<div class="pf-veu" data-fxc><div class="pf-sh fd-sh fd-cf"><h5>Revise seu pedido</h5><button class="pf-x" data-fxc aria-label="Fechar">' + ms('close') + '</button><div>' + ms('two_wheeler') + '<span><b>' + (st.tipo === 'casa' ? 'Entrega hoje' : 'Retirada hoje') + '</b><i>' + (st.tipo === 'casa' ? 'Hoje, 35 min · Rua Exemplo, 100' : 'Hoje, 20 min · Sua Casa') + '</i></span></div><div>' + ms('credit_card') + '<span><b>' + pgNome() + '</b><i>' + (pgOnline() ? 'Pague online' : 'Pague na entrega') + '</i></span><em>' + R(total()) + '</em></div><button class="fd-sv" data-envia>Fazer pedido</button><button class="fd-al" data-fxc>Alterar pedido</button></div></div>' : '');
  }
  function acompanha() {
    var e = st.etapa, fim = e >= 4, l = IT.filter(function (i) { return st.q[i.id]; });
    var tit = fim ? 'Pedido entregue' : e < 0 ? 'Aguardando confirmação' : ['Em produção', 'Aguardando entregador', 'A caminho', 'A caminho'][Math.min(e, 2)];
    var subt = fim ? 'Bom apetite! ' + pts() + ' pontos entraram no seu saldo.' : e < 0 ? 'Aguardando confirmação do restaurante. Hoje, 19h56 · ' + l.length + ' itens' : e === 0 ? 'O restaurante aceitou e está preparando o seu pedido.' : e === 1 ? 'Seu pedido ficou pronto e espera o entregador.' : 'O entregador saiu com o seu pedido.';
    var at = e < 0 ? 0 : Math.min(e + 1, 3);
    return '<div class="pf-top"><button data-nao="Na demonstração, o pedido fica nesta tela." aria-label="Voltar">' + ms('chevron_left') + '</button><b>Pedido delivery</b><button aria-label="Vídeos" data-nao="O cardápio em vídeo está na página do Cardápio digital.">' + ms('play_arrow') + '</button><button aria-label="Menu" data-nao="Menu do app.">' + ms('menu') + '</button></div>' +
      '<div class="pf-sc fd-sc fd-ac" data-sc>' + casa('Burger · Aberto agora') +
      '<div class="fd-stt' + (fim ? ' fim' : '') + '"><div class="t">' + ms(fim ? 'check_circle' : 'schedule') + '<span><b>' + tit + '</b><small>' + subt + '</small></span></div><div class="lt">' + ET.map(function (x, k) { return '<span class="' + (fim || k < at ? 'f' : k === at ? 'on' : '') + '"><i></i>' + x + '</span>'; }).join('') + '</div></div>' +
      '<div class="pf-bl">' + l.map(function (i) { return '<div class="pf-it">' + foto(i) + '<span><b>' + i.nome + '</b><small class="fd-un">' + st.q[i.id] + '× ' + R(i.preco) + '</small></span><em class="fd-vl">' + R(i.preco * st.q[i.id]) + '</em></div>'; }).join('') + (st.tipo === 'casa' ? '<p class="fd-ln">Entrega<b>' + R(taxa()) + '</b></p>' : '') + (st.cupom ? '<p class="fd-ln">Cupom<b>− R$ 5,00</b></p>' : '') + '<p class="fd-ln tt">Total<b>' + R(total()) + '</b></p></div>' +
      '<div class="pf-bl fd-rv"><small>' + (st.tipo === 'casa' ? 'ENTREGA EM' : 'RETIRADA EM') + '</small><div>' + ms('location_on') + '<span><b>' + (st.tipo === 'casa' ? 'Rua Exemplo, 100' : 'Sua Casa') + '</b><i>' + (st.tipo === 'casa' ? st.end[0] : 'Retire no balcão') + '</i></span></div><small>PAGAMENTO</small><div>' + ms('credit_card') + '<span><b>' + pgNome() + '</b><i>' + (pgOnline() ? 'Pago online' : 'Na entrega') + '</i></span></div></div>' +
      '<button class="pf-mais fd-fl" data-nao="No app, abre o WhatsApp do restaurante.">' + ms('chat') + 'Falar com o restaurante</button></div>';
  }
  function mostra(guarda) {
    var sc = cx.querySelector('[data-sc]'), y = guarda && sc ? sc.scrollTop : 0;
    cx.innerHTML = (st.v === 'car' ? carrinho() : st.v === 'ent' ? entrega() : st.v === 'pag' ? pagamento() : st.v === 'rev' ? revisao() : acompanha()) + '<div class="cd-av' + (st.aviso ? ' on' : '') + '">' + st.aviso + '</div>';
    sc = cx.querySelector('[data-sc]'); if (y && sc) sc.scrollTop = y;
    lj.innerHTML = LOJA.map(function (b, k) { return '<button data-loja="' + k + '" class="' + (st.v !== 'ac' || k !== st.etapa + 1 ? 'off' : '') + (k <= st.etapa ? ' ft' : '') + '">' + b[0] + '</button>'; }).join('') + (st.v === 'ac' ? '<button class="rc" data-zera>' + ms('restart_alt') + 'Novo pedido</button>' : '');
    var f = st.fez, cur = !f.ent ? 0 : !f.pag ? 1 : !f.env ? 2 : 3, fim = cur === 3 && f.fim;
    [].forEach.call(raiz.querySelectorAll('[data-passo]'), function (li, i) { li.className = (i < cur || fim ? 'ok ' : '') + (i === (st.ver === null ? cur : st.ver) ? 'on' : ''); });
  }
  raiz.addEventListener('click', function (e) {
    var t = e.target.closest('button,[data-passo],[data-fxe],[data-fxc]'); if (!t || !raiz.contains(t)) return;
    var d = t.dataset, guarda = true;
    if ('passo' in d) { st.ver = +d.passo; mostra(true); return; }
    st.ver = null;
    if (t.classList.contains('of')) { aviso(st.v === 'car' ? 'Abaixo do pedido mínimo, o Fazer pedido fica travado.' : st.v === 'ent' ? (st.endF ? 'Escolha o bairro.' : 'Para entregar, falta o endereço. Toque em Adicionar.') : 'Escolha uma forma de pagamento.'); mostra(true); return; }
    if ('q' in d) st.q[d.q] = Math.max(0, st.q[d.q] + +d.n);
    else if ('ir' in d) { if (d.ir === 'pag' && st.v === 'ent') st.fez.ent = 1; if (d.ir === 'rev') st.fez.pag = 1; st.v = d.ir; st.conf = false; guarda = false; }
    else if ('volta' in d) { if (d.volta === 'x') aviso('O cardápio está na página do Cardápio digital. Aqui a demonstração começa no carrinho.'); else { st.v = d.volta; guarda = false; } }
    else if ('tipo' in d) st.tipo = d.tipo;
    else if ('endf' in d) st.endF = { tipo: 'Casa', b: st.end ? BAIRROS.indexOf(st.end) : null };
    else if ('et' in d) st.endF.tipo = d.et;
    else if ('eb' in d) st.endF.b = +d.eb;
    else if ('esalva' in d) { st.end = BAIRROS[st.endF.b]; st.endF = null; st.tipo = 'casa'; aviso('Endereço salvo. O total já soma a taxa do bairro.'); }
    else if ('fxe' in d) { if (e.target.closest('.pf-sh') && !e.target.closest('.pf-x')) return; st.endF = null; }
    else if ('aba' in d) st.pgAba = d.aba;
    else if ('pg' in d) st.pg = d.pg;
    else if ('cupom' in d) { st.cupom = !st.cupom; if (st.cupom) aviso('Cupom de exemplo aplicado. No app, o cliente digita o código e toca em Aplicar.'); }
    else if ('conf' in d) st.conf = true;
    else if ('fxc' in d) { if (e.target.closest('.pf-sh') && !e.target.closest('.pf-x') && !t.classList.contains('fd-al')) return; st.conf = false; }
    else if ('envia' in d) { st.v = 'ac'; st.conf = false; st.etapa = -1; st.fez.env = 1; guarda = false; aviso('Pedido enviado! Ele chegou no quadro do Delivery do restaurante.'); }
    else if ('loja' in d) {
      var k = +d.loja;
      if (st.v !== 'ac') aviso('Primeiro o cliente precisa fazer o pedido no celular.');
      else if (k !== st.etapa + 1) aviso(k <= st.etapa ? 'Essa etapa já foi feita.' : 'A loja avança uma etapa por vez.');
      else { st.etapa = k + (st.tipo === 'loja' && k === 1 ? 2 : 0); if (st.etapa >= 3) { st.etapa = 4; st.fez.fim = 1; } aviso(st.etapa >= 4 ? LOJA[3][1] : LOJA[k][1]); }
    }
    else if ('zera' in d) { st.v = 'car'; st.etapa = -1; st.pg = null; st.cupom = false; guarda = false; }
    else if ('nao' in d) aviso(d.nao);
    mostra(guarda);
  });
  function escala() { var w = Math.min(window.innerWidth - 56, 440), z = window.innerWidth <= 900 ? Math.min(1, w / 360) : Math.min(1.12, Math.max(.8, (window.innerHeight - 176) / 640)); raiz.style.setProperty('--z', z.toFixed(3)); }
  escala(); window.addEventListener('resize', escala);
  mostra();
})();
