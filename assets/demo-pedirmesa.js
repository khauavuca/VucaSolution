/* Pedir na mesa para mexer: o cliente na mesa pelo QR, no VUCA Food, com cardápio de demonstração */
(function () {
  var raiz = document.querySelector('.dt[data-demo="pedirmesa"]');
  if (!raiz) return;
  var P = [
    { id: 'a', cat: 'Burgers', nome: 'Burger agridoce', img: 'img/agridoce.jpg', preco: 34 },
    { id: 'c', cat: 'Burgers', nome: 'Burger churrasco', img: 'img/churrasco.jpg', preco: 36 },
    { id: 'g', cat: 'Burgers', nome: 'Burger gorgonzola', img: 'img/gorgon.jpg', preco: 38 },
    { id: 'p', cat: 'Burgers', nome: 'Burger picanha', img: 'img/picanha.jpg', preco: 42 },
    { id: 'r', cat: 'Burgers', nome: 'Burger retrô', img: 'img/retro.jpg', preco: 32 },
    { id: 'k9', cat: 'Porções', nome: 'Batata frita', img: 'img/produtos/batata.jpg', preco: 25 },
    { id: 'k10', cat: 'Porções', nome: 'Batata com cheddar', img: 'img/produtos/cheddar.jpg', preco: 32 },
    { id: 'k11', cat: 'Porções', nome: 'Anéis de cebola', img: 'img/produtos/aneis.jpg', preco: 28 },
    { id: 'k12', cat: 'Porções', nome: 'Frango crocante', img: 'img/produtos/frango.jpg', preco: 34 },
    { id: 'k13', cat: 'Bebidas', nome: 'Refrigerante lata', img: 'img/produtos/refri.jpg', preco: 7 },
    { id: 'k14', cat: 'Bebidas', nome: 'Suco natural', img: 'img/produtos/suco.jpg', preco: 12 },
    { id: 'k15', cat: 'Bebidas', nome: 'Água mineral', img: 'img/produtos/agua.jpg', preco: 5 },
    { id: 'k16', cat: 'Bebidas', nome: 'Chá gelado', img: 'img/produtos/cha.jpg', preco: 9 },
    { id: 'k17', cat: 'Bebidas', nome: 'Chope', img: 'img/produtos/chope.jpg', preco: 14 },
    { id: 'k18', cat: 'Sobremesas', nome: 'Milkshake de chocolate', img: 'img/shake.jpg', preco: 24 },
    { id: 'b', cat: 'Sobremesas', nome: 'Brownie', img: 'img/brownie.jpg', preco: 22 },
    { id: 'k22', cat: 'Sobremesas', nome: 'Sorvete', img: 'img/produtos/sorvete.jpg', preco: 14 }
  ];
  var CATS = ['Burgers', 'Porções', 'Bebidas', 'Sobremesas'];
  var LOCAIS = [['SALÃO', []], ['VARANDA', ['JARDIM', 'DECK']]];
  var TEMAS = ['Atendimento', 'Comida', 'Ambiente'];
  var MESA = 'Mesa 7';
  var PASSOS = [
    ['Lê o QR e entra na mesa', 'O cliente aponta a câmera para o QR e já está na mesa, sem o atendente digitar nada. Quem não tem conta cria na hora, só com o celular, e o restaurante já sabe quem está na mesa. O convite para seguir o restaurante é opcional.', 'Toque em Seguir ou em Agora não.'],
    ['Pede pelo cardápio da mesa', 'É o cardápio do salão, com os preços do salão e a busca. Em cada produto, a observação para a cozinha.', 'Toque num produto e depois em Adicionar.'],
    ['Envia direto para a cozinha', 'O carrinho pergunta onde o cliente está, e o local sai impresso na comanda. O pedido entra na comanda da mesa e vai para a impressora da categoria ou para a tela da cozinha.', 'Abra o carrinho, toque em Enviar pedido e confirme.'],
    ['Acompanha a comanda ao vivo', 'Tudo o que a mesa já pediu e o total parcial, com a taxa de serviço. Os amigos entram pelo convite, cada um no seu celular, e pedem na mesma conta.', 'Toque em Comanda.'],
    ['Chama o garçom pelo celular', 'O chamado aparece no alto do mapa de mesas da Frente de Loja, com o tempo correndo até alguém atender. Na Retaguarda, o restaurante cadastra pedidos prontos, como copo com gelo.', 'Toque em Chamar garçom.'],
    ['Pede a conta e avalia a visita', 'O caixa fecha a comanda e recebe como em qualquer mesa. Depois, o cliente recebe o convite para avaliar, com uma pergunta por vez, e a visita gera pontos para quem tem o celular validado.', 'Toque em Pedir a conta e depois em Avaliar a visita.']
  ];
  var st = { v: 'entra', prod: null, q: 1, pobs: '', car: {}, obs: {}, local: null, sub: null, conf: false, conta: [], busca: '', buscaOn: false, gar: null, chamou: false, pediuConta: false, viuCom: false, av: null, notas: [], avFim: false, segue: false, ver: null, log: ['Cliente Exemplo entrou na ' + MESA + ' pelo QR'] };
  var R = function (v) { return 'R$ ' + v.toFixed(2).replace('.', ','); };
  var ms = function (i) { return '<span class="ms f">' + i + '</span>'; };
  var esc = function (s) { return String(s).replace(/[<>&"]/g, ''); };
  var acha = function (id) { return P.filter(function (p) { return p.id === id; })[0]; };
  var foto = function (p) { return p.img ? '<img src="' + p.img + '" alt="">' : '<span class="dx-ic"><span class="ms f">' + p.ico + '</span></span>'; };
  var soma = function (o) { return P.reduce(function (s, p) { return s + (o[p.id] || 0) * p.preco; }, 0); };
  var qtd = function (o) { return P.reduce(function (s, p) { return s + (o[p.id] || 0); }, 0); };
  var sub = function () { return st.conta.reduce(function (s, i) { return s + i.v; }, 0); };
  var nIt = function () { return st.conta.reduce(function (s, i) { return s + i.q; }, 0); };
  var logo = '<i class="pf-lg">SUA<br>CASA</i>';
  var topo = function (t) { return '<div class="pf-top"><button data-sai aria-label="Voltar">' + ms('chevron_left') + '</button><b>' + t + '</b><button data-vid aria-label="Vídeos">' + ms('play_arrow') + '</button><button data-menu aria-label="Menu">' + ms('menu') + '</button></div>'; };

  raiz.innerHTML =
    '<div class="dt-ap"><div class="pf-tela" role="application" aria-label="Celular de demonstração com o Pedir na mesa"><div class="pf-cx"></div><div class="pf-av" data-aviso></div></div></div>' +
    '<div class="dt-ex"><ol class="dt-ps">' + PASSOS.map(function (s, i) { return '<li data-passo="' + i + '"><b>' + s[0] + '</b><div><p>' + s[1] + '</p><p class="ac"><span class="ms f">touch_app</span><span>' + s[2] + '</span></p></div></li>'; }).join('') + '</ol>' +
    '<div class="dt-coz"><small><span class="ms f">storefront</span>O que o restaurante recebeu</small><ul></ul></div>' +
    '<p class="dt-nota">Cardápio, preços, marca, mesa, locais e cliente são de demonstração. Nada é cobrado nem enviado.</p></div>';

  var cx = raiz.querySelector('.pf-cx'), tAv;
  function aviso(t) { var a = raiz.querySelector('[data-aviso]'); a.textContent = t; a.classList.add('on'); clearTimeout(tAv); tAv = setTimeout(function () { a.classList.remove('on'); }, 2200); }
  function log(t) { st.log.unshift(t); st.log = st.log.slice(0, 6); }

  function aoVivo() {
    var n = nIt();
    return '<div class="pm-vivo"><small><i></i>AO VIVO<u>·</u>' + MESA.toUpperCase() + '</small><div><span><em>Total parcial</em><b>' + R(sub() * 1.1) + '</b><em>' + (n ? n + (n > 1 ? ' itens' : ' item') + ' · ' + st.conta.map(function (i) { return i.nome.toUpperCase(); }).join(', ') : 'Seus pedidos aparecem aqui na hora') + '</em></span>' + (st.v === 'home' ? '<button data-com>Acompanhar</button>' : '') + '</div><button class="pm-gal" data-galera>' + ms('qr_code_2') + 'Chamar a galera pra mesa' + ms('chevron_right') + '</button></div>';
  }
  function lista() {
    var f = st.busca.trim().toLowerCase(), achou = 0;
    var h = CATS.map(function (c) {
      var L = P.filter(function (p) { return p.cat === c && (!f || p.nome.toLowerCase().indexOf(f) >= 0); });
      achou += L.length; if (!L.length) return '';
      return '<div class="pf-cat"><b>' + c + '</b><span>' + L.length + (L.length > 1 ? ' itens' : ' item') + '</span></div><div class="pf-row">' +
        L.map(function (p) { return '<button class="pf-pr" data-prod="' + p.id + '">' + foto(p) + (st.car[p.id] ? '<u>' + st.car[p.id] + '</u>' : '') + '<b>' + p.nome + '</b><em>' + R(p.preco) + '</em></button>'; }).join('') + '</div>';
    }).join('');
    return achou ? h : '<p class="pf-vz">Nenhum produto com esse nome.</p>';
  }
  function entra() {
    return topo('Sua Casa') + '<div class="pf-sc"><div class="pf-perfil">' + logo + '<h5>Sua Casa</h5><span class="pf-ab">Aberto</span></div></div>' +
      '<div class="pf-veu"><div class="pf-sh pm-ent"><span class="pm-ok">' + ms('check') + 'Você está na ' + MESA + '</span><div class="pm-seg"><small>' + ms('redeem') + 'PRESENTES E OFERTAS DA CASA</small><div>' + logo + '<b>Siga a Sua Casa e ganhe primeiro</b></div><p>Quem segue recebe antes de todo mundo os presentes, as ofertas e as novidades do restaurante.</p><span><i>' + ms('redeem') + 'Presentes</i><i>' + ms('confirmation_number') + 'Ofertas</i><i>' + ms('workspace_premium') + 'Só para quem segue</i></span></div><button class="pf-pri" data-seguir>+ Seguir Sua Casa</button><button class="pf-sec pm-nao" data-nao>Agora não</button></div></div>';
  }
  function home() {
    var n = qtd(st.car);
    return topo('Sua Casa') + '<div class="pf-sc' + (n ? ' pf-cb' : '') + '" data-sc><div class="pf-perfil">' + logo + '<h5>Sua Casa</h5><span class="pf-ab">Aberto</span><span class="pm-qr">' + ms('restaurant') + 'Pedir na mesa pelo QR</span></div>' + aoVivo() +
      '<div class="pm-bar"><button class="' + (st.chamou ? 'ag' : '') + '" data-gar>' + ms(st.chamou ? 'hourglass_empty' : 'notifications') + (st.chamou ? 'Aguardando' : 'Chamar garçom') + '</button><button class="co" data-com>' + ms('receipt_long') + 'Comanda</button></div>' +
      '<div class="pf-fer"><button class="pf-bs" data-busca aria-label="Buscar">' + ms('search') + '</button><input class="pf-bi' + (st.buscaOn ? ' on' : '') + '" data-bi placeholder="Buscar no cardápio" value="' + esc(st.busca) + '"></div>' +
      '<div data-lst>' + lista() + '</div></div>' +
      (n ? '<button class="pf-bar" data-car><u>' + n + '</u><span>Ver carrinho</span><b>' + R(soma(st.car)) + '</b></button>' : '') + garcom();
  }
  function garcom() {
    if (!st.gar) return '';
    var h = '<div class="pf-veu" data-fgar><div class="pf-sh pm-gs"><button class="pf-x" data-fgar>' + ms('close') + '</button><h5>Chamar garçom</h5>';
    if (st.gar === 'op') h += '<p>O garçom recebe o aviso na ' + MESA + '.</p><button class="pm-cz" data-chama>Chamar garçom</button><button class="pf-pri" data-conta>Pedir a conta</button>';
    else h += '<div class="pm-fe"><b>' + (st.gar === 'conta' ? 'Conta pedida!' : 'Garçom chamado!') + '</b><p>Aguarde, ele virá em breve.</p></div>' + (st.gar === 'conta' && !st.avFim ? '<button class="pm-cz" data-avaliar>' + 'Avaliar a visita</button>' : '') + '<button class="pf-pri" data-fgar>Fechar</button>';
    return h + '</div></div>';
  }
  function prod() {
    var p = acha(st.prod);
    return '<div class="pf-sc pf-pp"><div class="pf-ft">' + foto(p) + '<button data-volta aria-label="Voltar">' + ms('chevron_left') + '</button></div><div class="pf-pd"><h5>' + p.nome.toUpperCase() + '</h5><p>Aqui entra a descrição que o restaurante escreveu para este produto.</p><em>' + R(p.preco) + '</em><h6 class="pm-oh">Observações para a cozinha<small data-cont>' + st.pobs.length + '/140</small></h6><textarea class="pm-ot" data-pobs maxlength="140" placeholder="Ex.: sem gelo, por favor">' + esc(st.pobs) + '</textarea></div></div>' +
      '<div class="pf-add"><span><button data-q="-1">−</button><b>' + st.q + '</b><button data-q="1">+</button></span><button class="pf-ad" data-add><span>Adicionar</span><b>' + R(p.preco * st.q) + '</b></button></div>';
  }
  function car() {
    var L = P.filter(function (p) { return st.car[p.id]; }), subs = st.local === null ? [] : LOCAIS[st.local][1];
    return '<div class="pf-tb"><button data-volta aria-label="Voltar">' + ms('arrow_back') + '</button><b>Carrinho</b><button data-limpa aria-label="Esvaziar">' + ms('delete') + '</button></div>' +
      '<div class="pf-sc pf-cb" data-sc><div class="pf-bl pf-casa">' + logo + '<span><b>Sua Casa</b><small>' + MESA + '</small></span></div>' +
      '<div class="pf-bl">' + (L.length ? L.map(function (p) { return '<div class="pf-it">' + foto(p) + '<span><b>' + p.nome.toUpperCase() + '</b><em>' + R(p.preco * st.car[p.id]) + '</em>' + (st.obs[p.id] ? '<small>Obs: ' + esc(st.obs[p.id]) + '</small>' : '') + '</span><button class="rm" data-rm="' + p.id + '">Remover</button><i>' + st.car[p.id] + '</i><button class="ma" data-ma="' + p.id + '">+</button></div>'; }).join('') : '<p class="pf-vz">Seu carrinho está vazio.</p>') +
      '<button class="pf-mais" data-volta>+ Adicionar mais itens</button></div>' +
      '<div class="pf-bl"><h6>Onde você está?</h6>' + LOCAIS.map(function (l, i) { return '<button class="pf-lo' + (st.local === i ? ' on' : '') + '" data-local="' + i + '"><i></i>' + l[0] + '</button>'; }).join('') +
      (subs.length ? '<p class="pm-sl">Escolha a mesa/local</p>' + subs.map(function (l, i) { return '<button class="pf-lo' + (st.sub === i ? ' on' : '') + '" data-sub="' + i + '"><i></i>' + l + '</button>'; }).join('') : '') + '</div></div>' +
      '<button class="pf-bar fin" data-env' + (L.length ? '' : ' disabled') + '><span>Enviar pedido</span><b>' + R(soma(st.car)) + '</b></button>' +
      (st.conf ? '<div class="pf-veu pm-cv"><div class="pm-cf"><h5>' + ms('warning') + 'Enviar para a cozinha?</h5><p>Seu pedido será enviado imediatamente para a cozinha. Essa ação não pode ser desfeita.</p><button class="pf-pri" data-envia>Enviar</button><button class="pf-sec" data-canc>Cancelar</button></div></div>' : '');
  }
  function comanda() {
    var n = nIt();
    return topo('Sua Casa · ' + MESA) + '<div class="pf-sc pm-com" data-sc><div class="pf-casa pm-cc">' + logo + '<span><b>Sua Casa</b><small>' + MESA + ' · <u>Aberto agora</u></small></span></div>' + aoVivo() +
      '<div class="pm-oq"><b>O que você pediu</b><button data-home>' + ms('restaurant') + 'Voltar ao Cardápio</button></div>' +
      (n ? st.conta.map(function (i) { return '<div class="pm-li"><i>' + i.q + '×</i><span><b>' + i.nome.toUpperCase() + '</b>' + (i.obs ? '<small>Obs: ' + esc(i.obs) + '</small>' : '') + '</span><b>' + R(i.v) + '</b></div>'; }).join('') + '<div class="pm-tt"><span>Pedidos · ' + n + (n > 1 ? ' itens' : ' item') + '</span><b>' + R(sub()) + '</b></div><div class="pm-tt"><span>Taxa de serviço · 10%</span><b>' + R(sub() * .1) + '</b></div>' : '<p class="pf-vz">A mesa ainda não pediu nada.</p>') +
      '</div><div class="pm-pe"><button data-gar>' + (st.chamou ? 'Aguardando' : 'Chamar garçom') + '</button><button class="pc" data-conta' + (st.pediuConta ? ' disabled' : '') + '>' + (st.pediuConta ? 'Conta pedida' : 'Pedir a conta') + '</button></div>' + garcom();
  }
  function avalia() {
    var cab = '<div class="pm-ah">' + logo + '<span><b>SUA CASA</b><small>Visita ao salão · ' + MESA + '</small></span><button class="pf-x" data-home>' + ms('close') + '</button></div>';
    if (st.avFim) return topo('Experiências') + '<div class="pf-sc pm-avl">' + cab + '<div class="pm-fe"><b>Obrigado pela avaliação!</b><p>As notas já estão com o restaurante.</p></div><button class="pf-pri" data-home>Fechar</button></div>';
    var n = st.notas[st.av] || 0;
    return topo('Experiências') + '<div class="pf-sc pm-avl">' + cab + '<div class="pm-pas">' + TEMAS.map(function (t, i) { return (i ? '<s></s>' : '') + '<i class="' + (i === st.av ? 'on' : '') + '">' + (i + 1) + '</i>'; }).join('') + '</div><small>PERGUNTA ' + (st.av + 1) + ' DE ' + TEMAS.length + '</small><h5>' + TEMAS[st.av] + '</h5><div class="pm-st">' + [1, 2, 3, 4, 5].map(function (i) { return '<button class="' + (i <= n ? 'on' : '') + '" data-nota="' + i + '">' + ms('star') + '</button>'; }).join('') + '</div><p>Toque nas estrelas</p><button class="pf-pri" data-prox' + (n ? '' : ' disabled') + '>' + (st.av === TEMAS.length - 1 ? 'Enviar' : 'Próxima') + '</button></div>';
  }

  function painel() {
    var cur = st.v === 'entra' ? 0 : !st.conta.length ? (qtd(st.car) ? 2 : 1) : !st.viuCom ? 3 : !st.chamou ? 4 : 5;
    var fim = st.avFim && cur === 5;
    [].forEach.call(raiz.querySelectorAll('[data-passo]'), function (li, i) { li.className = (i < cur || fim ? 'ok ' : '') + (i === (st.ver === null ? cur : st.ver) ? 'on' : ''); });
    raiz.querySelector('.dt-coz ul').innerHTML = st.log.map(function (t) { return '<li><span>' + t[0] + '</span>' + (t[1] ? '<b>' + t[1] + '</b>' : '') + '</li>'; }).join('');
  }
  function mostra(guarda) {
    var sc = cx.querySelector('[data-sc]'), y = guarda && sc ? sc.scrollTop : 0;
    cx.innerHTML = st.v === 'entra' ? entra() : st.v === 'home' ? home() : st.v === 'prod' ? prod() : st.v === 'car' ? car() : st.v === 'com' ? comanda() : avalia();
    sc = cx.querySelector('[data-sc]'); if (sc && y) sc.scrollTop = y;
    painel();
  }
  var yHome = 0;
  function ir(v) { var sc = cx.querySelector('[data-sc]'); if (st.v === 'home' && sc) yHome = sc.scrollTop; st.v = v; st.ver = null; st.gar = null; st.conf = false; if (v !== 'home') raiz.querySelector('[data-aviso]').classList.remove('on'); mostra(); if (v === 'home') { sc = cx.querySelector('[data-sc]'); if (sc) sc.scrollTop = yHome; } }
  st.log = [[st.log[0], '']];
  function L2(a, b) { st.log.unshift([a, b || '']); st.log = st.log.slice(0, 6); }

  raiz.addEventListener('click', function (e) {
    var t = e.target.closest('button,[data-passo],[data-fgar]'); if (!t || !raiz.contains(t)) return;
    var d = t.dataset;
    if ('passo' in d) { st.ver = +d.passo; painel(); return; }
    if ('seguir' in d) { st.segue = true; L2('Cliente Exemplo passou a seguir o restaurante'); ir('home'); aviso('Você segue a Sua Casa.'); }
    else if ('nao' in d) ir('home');
    else if ('prod' in d) { st.prod = d.prod; st.q = 1; st.pobs = st.obs[d.prod] || ''; ir('prod'); }
    else if ('q' in d) { st.q = Math.max(1, Math.min(20, st.q + (+d.q))); mostra(); }
    else if ('add' in d) { st.car[st.prod] = Math.min(20, (st.car[st.prod] || 0) + st.q); if (st.pobs) st.obs[st.prod] = st.pobs; else delete st.obs[st.prod]; var nm = acha(st.prod).nome; ir('home'); aviso(nm + ' no carrinho da mesa'); }
    else if ('car' in d) ir('car');
    else if ('volta' in d || 'home' in d) ir('home');
    else if ('com' in d) { if (st.conta.length) st.viuCom = true; ir('com'); }
    else if ('rm' in d) { delete st.car[d.rm]; delete st.obs[d.rm]; mostra(true); }
    else if ('ma' in d) { st.car[d.ma] = Math.min(20, st.car[d.ma] + 1); mostra(true); }
    else if ('limpa' in d) { st.car = {}; st.obs = {}; st.local = null; st.sub = null; mostra(); }
    else if ('local' in d) { st.local = +d.local; st.sub = null; mostra(true); var s = cx.querySelector('[data-sc]'); s.scrollTop = s.scrollHeight; }
    else if ('sub' in d) { st.sub = +d.sub; mostra(true); }
    else if ('env' in d) { st.conf = true; mostra(true); }
    else if ('canc' in d) { st.conf = false; mostra(true); }
    else if ('envia' in d) {
      var cap = function (x) { return x.charAt(0) + x.slice(1).toLowerCase(); }, lc = st.local === null ? '' : cap(LOCAIS[st.local][0]) + (st.sub !== null ? ' · ' + cap(LOCAIS[st.local][1][st.sub]) : '');
      var n = qtd(st.car), v = soma(st.car);
      P.forEach(function (p) { if (st.car[p.id]) st.conta.push({ nome: p.nome, q: st.car[p.id], v: p.preco * st.car[p.id], obs: st.obs[p.id] || '' }); });
      L2('Pedido da ' + MESA + (lc ? ' · ' + lc : '') + ' · ' + n + (n > 1 ? ' itens' : ' item') + ' na cozinha', R(v));
      st.car = {}; st.obs = {}; st.local = null; st.sub = null; st.viuCom = true; ir('com'); aviso('Pedido enviado para a cozinha.');
    }
    else if ('gar' in d) { st.gar = st.chamou ? 'ok' : 'op'; mostra(true); }
    else if ('chama' in d) { st.chamou = true; st.gar = 'ok'; L2(MESA + ' chamou garçom'); mostra(true); }
    else if ('conta' in d) { if (!st.pediuConta) L2(MESA + ' pediu a conta', R(sub() * 1.1)); st.pediuConta = true; st.chamou = true; st.gar = 'conta'; mostra(true); }
    else if ('avaliar' in d) { st.av = 0; st.notas = []; ir('av'); }
    else if ('nota' in d) { st.notas[st.av] = +d.nota; mostra(); }
    else if ('prox' in d) { if (st.av < TEMAS.length - 1) { st.av++; mostra(); } else { st.avFim = true; L2('Avaliação da visita: ' + st.notas.join(', ') + ' estrelas'); mostra(); } }
    else if ('fgar' in d) { if (e.target.closest('.pf-sh') && !e.target.closest('.pf-x') && !t.matches('button')) return; st.gar = null; mostra(true); }
    else if ('galera' in d) aviso('No app, abre o convite para os amigos entrarem na mesma mesa.');
    else if ('vid' in d) aviso('No app, abre o cardápio em vídeos do restaurante.');
    else if ('menu' in d) aviso('No app, abre o menu do VUCA Food.');
    else if ('sai' in d) aviso('No app, volta para a página do restaurante no VUCA Food.');
    else if ('busca' in d) { st.buscaOn = !st.buscaOn; if (!st.buscaOn) st.busca = ''; mostra(true); if (st.buscaOn) cx.querySelector('[data-bi]').focus(); }
  });
  raiz.addEventListener('input', function (e) {
    var d = e.target.dataset;
    if ('bi' in d) { st.busca = esc(e.target.value).slice(0, 30); cx.querySelector('[data-lst]').innerHTML = lista(); }
    else if ('pobs' in d) { st.pobs = esc(e.target.value).slice(0, 140); cx.querySelector('[data-cont]').textContent = st.pobs.length + '/140'; }
  });

  function escala() { var w = Math.min(window.innerWidth - 56, 440), z = window.innerWidth <= 900 ? Math.min(1, w / 360) : Math.min(1.12, Math.max(.8, (window.innerHeight - 176) / 640)); raiz.style.setProperty('--z', z.toFixed(3)); }
  escala(); window.addEventListener('resize', escala);
  mostra();
})();
