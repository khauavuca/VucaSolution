/* Cardápio digital para mexer: o cardápio do restaurante no VUCA Food, no celular do cliente, com produtos de demonstração. Usa demo-papafila.css */
(function () {
  var raiz = document.querySelector('.dt[data-demo="cardapio"]');
  if (!raiz) return;
  var P = [
    { id: 'p', cat: 'Burgers', nome: 'Burger picanha', img: 'img/picanha.jpg', preco: 42, d: 'Pão brioche, burger de picanha, queijo e molho do restaurante.' },
    { id: 'a', cat: 'Burgers', nome: 'Burger agridoce', img: 'img/agridoce.jpg', preco: 34, d: 'Burger bovino, queijo, bacon e geleia agridoce.' },
    { id: 'c', cat: 'Burgers', nome: 'Burger churrasco', img: 'img/churrasco.jpg', preco: 36, d: 'Burger na brasa, queijo, cebola e molho churrasco.' },
    { id: 'g', cat: 'Burgers', nome: 'Burger gorgonzola', img: 'img/gorgon.jpg', preco: 38, d: 'Burger bovino com creme de gorgonzola e cebola caramelizada.' },
    { id: 'r', cat: 'Burgers', nome: 'Burger retrô', img: 'img/retro.jpg', preco: 32, d: 'O clássico: burger, queijo, alface, tomate e maionese.' },
    { id: 'k9', cat: 'Porções', nome: 'Batata frita', img: 'img/produtos/batata.jpg', preco: 25, d: 'Porção de batata frita crocante.' },
    { id: 'k11', cat: 'Porções', nome: 'Anéis de cebola', img: 'img/produtos/aneis.jpg', preco: 28, d: 'Anéis de cebola empanados.' },
    { id: 'k13', cat: 'Bebidas', nome: 'Refrigerante lata', img: 'img/produtos/refri.jpg', preco: 7, d: 'Lata 350 ml.' },
    { id: 'k14', cat: 'Bebidas', nome: 'Suco natural', img: 'img/produtos/suco.jpg', preco: 12, d: 'Suco da fruta, feito na hora.' },
    { id: 'k18', cat: 'Sobremesas', nome: 'Milkshake de chocolate', img: 'img/shake.jpg', preco: 24, d: 'Milkshake cremoso de chocolate com chantili.' },
    { id: 'b', cat: 'Sobremesas', nome: 'Brownie', img: 'img/brownie.jpg', preco: 22, d: 'Brownie de chocolate servido quente.' }
  ];
  var CATS = ['Burgers', 'Porções', 'Bebidas', 'Sobremesas'];
  var MODOS = [['salao', 'Salão', 'restaurant', 'Aberto até 23h · peça pelo QR da mesa'], ['delivery', 'Delivery', 'two_wheeler', '35 min · taxa a partir de R$ 5,00 · mínimo R$ 20,00'], ['retirar', 'Retirar', 'shopping_bag', 'Pronto em 20 min · retire no balcão']];
  var VID = P.filter(function (p) { return p.img; });
  var PASSOS = [
    ['Banner na frente e um cardápio para cada jeito de pedir', 'Antes do cardápio, o cliente vê o banner que o restaurante escolheu. Dentro, Salão, Delivery e Retirar têm cada um o seu cardápio e os seus preços.', 'Toque em Ver cardápio e troque entre Salão, Delivery e Retirar.'],
    ['O cliente acha o prato em segundos', 'A lista de categorias mostra quantos itens cada uma tem e pula direto para ela. Em grade, os pratos ficam lado a lado, com a foto grande. A lupa filtra enquanto ele digita.', 'Toque em Lista de categorias e depois no botão de ver em grade.'],
    ['O cardápio em vídeo', 'Os pratos aparecem em tela cheia, um por vez. O cliente desliza para ver o próximo e, dali mesmo, abre o prato.', 'Toque em Ver o cardápio em vídeos e passe para o próximo prato.'],
    ['Do prato para o pedido', 'O prato abre com a foto, a descrição e o preço daquele jeito de pedir. Tocando na foto, ela abre em tela cheia.', 'Abra um prato e toque em Adicionar.']
  ];
  var st = { v: 'banner', bn: 0, modo: 'salao', grade: false, cats: false, busca: '', buscaOn: false, prod: null, q: 1, car: {}, vi: 0, zoom: false, aviso: '', ver: null, fez: {} };
  var R = function (v) { return 'R$ ' + v.toFixed(2).replace('.', ','); };
  var ms = function (i) { return '<span class="ms f">' + i + '</span>'; };
  var preco = function (p) { return p.preco + (st.modo === 'delivery' ? 2 : 0); };
  var acha = function (id) { return P.filter(function (p) { return p.id === id; })[0]; };
  var foto = function (p) { return p.img ? '<img src="' + p.img + '" alt="">' : '<span class="dx-ic"><span class="ms f">' + p.ico + '</span></span>'; };
  var nCar = function () { return P.reduce(function (s, p) { return s + (st.car[p.id] || 0); }, 0); };
  var tCar = function () { return P.reduce(function (s, p) { return s + (st.car[p.id] || 0) * preco(p); }, 0); };
  var BN = [['img/picanha.jpg', 'Novidade', 'Burger picanha chegou'], ['img/shake.jpg', 'Sobremesa', 'Milkshake para fechar o pedido']];

  raiz.classList.add('cdp');
  raiz.innerHTML =
    '<div class="dt-ap"><div class="pf-tela" role="application" aria-label="Celular de demonstração com o cardápio digital"><div class="pf-cx"></div></div></div>' +
    '<div class="dt-ex"><ol class="dt-ps">' + PASSOS.map(function (s, i) { return '<li data-passo="' + i + '"><b>' + s[0] + '</b><div><p>' + s[1] + '</p><p class="ac"><span class="ms f">touch_app</span><span>' + s[2] + '</span></p></div></li>'; }).join('') + '</ol>' +
    '<p class="dt-nota">Casa, produtos, descrições, preços e prazos são de demonstração. A tela segue o cardápio do app VUCA Food, com a cor do restaurante trocada para a desta página; no app, cada restaurante usa a sua cor. No cardápio em vídeo, a demonstração mostra a foto parada no lugar do vídeo de cada prato. O carrinho aqui só soma: o pedido de verdade segue pelo delivery, pela retirada ou pela mesa.</p></div>';
  var cx = raiz.querySelector('.pf-cx'), tAv;
  function aviso(t) { st.aviso = t; clearTimeout(tAv); tAv = setTimeout(function () { st.aviso = ''; var a = cx.querySelector('.cd-av'); if (a) a.classList.remove('on'); }, 3000); }
  var topo = function () { return '<div class="pf-top"><button data-bn aria-label="Voltar">' + ms('chevron_left') + '</button><b>Sua Casa</b><button data-vid aria-label="Vídeos">' + ms('play_arrow') + '</button><button data-cats aria-label="Menu">' + ms('menu') + '</button></div>'; };

  function lista() {
    var b = st.busca.trim().toLowerCase(), h = '';
    CATS.forEach(function (c) {
      var l = P.filter(function (p) { return p.cat === c && (!b || p.nome.toLowerCase().indexOf(b) > -1); });
      if (!l.length) return;
      h += '<div class="pf-cat" data-c="' + c + '"><b>' + c + '</b><span>' + l.length + (l.length === 1 ? ' item' : ' itens') + '</span></div>' +
        (st.grade ? '<div class="cd-gr">' + l.map(function (p) { return '<button data-prod="' + p.id + '">' + foto(p) + '<span><b>' + p.nome + '</b><em>' + R(preco(p)) + '</em></span></button>'; }).join('') + '</div>'
          : '<div class="cd-ls">' + l.map(function (p) { return '<button data-prod="' + p.id + '">' + foto(p) + '<span><b>' + p.nome + '</b><small>' + p.d + '</small><em>' + R(preco(p)) + '</em></span>' + (st.car[p.id] ? '<u>' + st.car[p.id] + '</u>' : '') + '</button>'; }).join('') + '</div>');
    });
    return h || '<p class="pf-vz">Nenhum prato com esse nome.</p>';
  }
  function casa() {
    var m = MODOS.filter(function (x) { return x[0] === st.modo; })[0], n = nCar();
    return topo() + '<div class="pf-sc' + (n ? ' pf-cb' : '') + '" data-sc><div class="pf-perfil"><i class="pf-lg">SUA<br>CASA</i><h5>Sua Casa</h5><span class="pf-ab">Aberto até 23h</span></div>' +
      '<div class="cd-md">' + MODOS.map(function (x) { return '<button class="' + (x[0] === st.modo ? 'on' : '') + '" data-modo="' + x[0] + '">' + ms(x[2]) + x[1] + '</button>'; }).join('') + '</div><p class="cd-in">' + m[3] + '</p>' +
      '<button class="pf-vd" data-vid><span><img src="img/picanha.jpg" alt=""><img src="img/shake.jpg" alt=""><img src="img/brownie.jpg" alt=""></span><span><b>Ver o cardápio em vídeos</b><small>' + VID.length + ' pratos em tela cheia, deslize para ver o próximo</small></span></button>' +
      '<div class="pf-fer cd-fer"><button class="cd-lc" data-cats>' + ms('menu') + 'Lista de categorias' + ms('expand_more') + '</button><span class="cd-vw"><button class="' + (st.grade ? '' : 'on') + '" data-grade="0" aria-label="Ver em lista">' + ms('view_list') + '</button><button class="' + (st.grade ? 'on' : '') + '" data-grade="1" aria-label="Ver em grade">' + ms('grid_view') + '</button></span><button class="pf-bs" data-lupa aria-label="Pesquisar">' + ms('search') + '</button></div>' +
      (st.buscaOn ? '<div class="cd-bu"><input class="pf-bi on" placeholder="Buscar no cardápio..." value="' + st.busca.replace(/[<>&"]/g, '') + '" aria-label="Buscar no cardápio"><button data-lupa aria-label="Fechar busca">' + ms('close') + '</button></div>' : '') +
      '<div class="cd-lst">' + lista() + '</div></div>' +
      (n ? '<button class="pf-bar" data-car><u>' + n + '</u>Ver carrinho<b>' + R(tCar()) + '</b></button>' : '') +
      (st.cats ? '<div class="pf-veu" data-fx><div class="pf-sh cd-sh"><h5>Categorias</h5><button class="pf-x" data-fx aria-label="Fechar">' + ms('close') + '</button>' + CATS.map(function (c) { var k = P.filter(function (p) { return p.cat === c; }).length; return '<button class="cd-ct" data-ir="' + c + '">' + c + '<small>' + k + ' itens</small></button>'; }).join('') + '</div></div>' : '');
  }
  function banner() {
    var b = BN[st.bn];
    return '<div class="cd-bn"><img src="' + b[0] + '" alt=""><div class="g"></div><i class="pf-lg">SUA<br>CASA</i><div class="t"><small>' + b[1] + '</small><b>' + b[2] + '</b><span>' + BN.map(function (x, k) { return '<button class="' + (k === st.bn ? 'on' : '') + '" data-bi="' + k + '" aria-label="Banner ' + (k + 1) + '"></button>'; }).join('') + '</span><button class="ir" data-entra>' + ms('menu_book') + 'Ver cardápio</button></div></div>';
  }
  function video() {
    var p = VID[st.vi];
    return '<div class="cd-vi"><img src="' + p.img + '" alt=""><div class="g"></div><button class="x" data-volta aria-label="Fechar">' + ms('close') + '</button><span class="n">' + (st.vi + 1) + ' de ' + VID.length + '</span><span class="dm">' + ms('science') + 'Demonstração: foto no lugar do vídeo</span>' +
      '<div class="sw"><button data-vv="-1" aria-label="Anterior"' + (st.vi ? '' : ' disabled') + '>' + ms('keyboard_arrow_up') + '</button><button data-vv="1" aria-label="Próximo"' + (st.vi < VID.length - 1 ? '' : ' disabled') + '>' + ms('keyboard_arrow_down') + '</button></div>' +
      '<div class="t"><small>' + p.cat + '</small><b>' + p.nome + '</b><p>' + p.d + '</p><button data-prod="' + p.id + '"><span>Ver o prato</span><em>' + R(preco(p)) + '</em></button></div></div>';
  }
  function prato() {
    var p = acha(st.prod), m = MODOS.filter(function (x) { return x[0] === st.modo; })[0];
    return '<div class="pf-sc pf-pp"><div class="pf-ft cd-ft">' + (p.img ? '<button class="zm" data-zoom aria-label="Abrir a foto">' + foto(p) + '</button>' : foto(p)) + '<button data-volta aria-label="Voltar">' + ms('chevron_left') + '</button></div><div class="pf-pd"><h5>' + p.nome.toUpperCase() + '<span class="cd-tg">' + ms(m[2]) + m[1] + '</span></h5><p>' + p.d + '</p><em>' + R(preco(p)) + '</em></div></div>' +
      '<div class="pf-add"><span><button data-q="-1">−</button><b>' + st.q + '</b><button data-q="1">+</button></span><button class="pf-ad" data-add><span>Adicionar</span><span>' + R(preco(p) * st.q) + '</span></button></div>' +
      (st.zoom ? '<button class="cd-zo" data-zoom aria-label="Fechar a foto"><img src="' + p.img + '" alt=""></button>' : '');
  }
  function mostra(guarda) {
    var sc = cx.querySelector('[data-sc]'), y = guarda && sc ? sc.scrollTop : 0;
    cx.innerHTML = (st.v === 'banner' ? banner() : st.v === 'video' ? video() : st.v === 'prato' ? prato() : casa()) + '<div class="cd-av' + (st.aviso ? ' on' : '') + '">' + st.aviso + '</div>';
    sc = cx.querySelector('[data-sc]'); if (y && sc) sc.scrollTop = y;
    var f = st.fez, cur = !f.modo ? 0 : !(f.cat && f.grade) ? 1 : !f.vid ? 2 : 3, fim = cur === 3 && f.add;
    [].forEach.call(raiz.querySelectorAll('[data-passo]'), function (li, i) { li.className = (i < cur || fim ? 'ok ' : '') + (i === (st.ver === null ? cur : st.ver) ? 'on' : ''); });
  }
  var volta = 'casa';
  raiz.addEventListener('click', function (e) {
    var t = e.target.closest('button,[data-passo],[data-fx]'); if (!t || !raiz.contains(t)) return;
    var d = t.dataset, guarda = true, ir = null;
    if ('passo' in d) { st.ver = +d.passo; mostra(true); return; }
    st.ver = null;
    if ('entra' in d) { st.v = 'casa'; guarda = false; }
    else if ('bi' in d) st.bn = +d.bi;
    else if ('bn' in d) { st.v = 'banner'; }
    else if ('modo' in d) { if (st.modo !== d.modo) { st.modo = d.modo; st.fez.modo = 1; aviso('Cardápio de ' + MODOS.filter(function (x) { return x[0] === d.modo; })[0][1] + ': os preços são os deste jeito de pedir.'); } }
    else if ('cats' in d) st.cats = true;
    else if ('ir' in d) { st.cats = false; st.busca = ''; st.fez.cat = 1; ir = d.ir; }
    else if ('fx' in d) { if (e.target.closest('.pf-sh') && !e.target.closest('.pf-x')) return; st.cats = false; }
    else if ('grade' in d) { st.grade = d.grade === '1'; if (st.grade) st.fez.grade = 1; }
    else if ('lupa' in d) { st.buscaOn = !st.buscaOn; if (!st.buscaOn) st.busca = ''; }
    else if ('vid' in d) { st.v = 'video'; st.vi = 0; }
    else if ('vv' in d) { st.vi = Math.max(0, Math.min(VID.length - 1, st.vi + +d.vv)); st.fez.vid = 1; }
    else if ('prod' in d) { volta = st.v; st.prod = d.prod; st.q = 1; st.v = 'prato'; st.zoom = false; }
    else if ('volta' in d) { st.v = st.v === 'prato' ? volta : 'casa'; st.zoom = false; }
    else if ('zoom' in d) st.zoom = !st.zoom;
    else if ('q' in d) st.q = Math.max(1, st.q + +d.q);
    else if ('add' in d) { st.car[st.prod] = (st.car[st.prod] || 0) + st.q; st.fez.add = 1; st.v = 'casa'; aviso(acha(st.prod).nome + ' foi para o carrinho.'); }
    else if ('car' in d) aviso('Daqui o pedido segue pelo delivery, pela retirada ou pela mesa. Esta demonstração para no cardápio.');
    mostra(guarda);
    if (ir) { var sc = cx.querySelector('[data-sc]'), al = cx.querySelector('.pf-cat[data-c="' + ir + '"]'); if (sc && al) sc.scrollTop = al.offsetTop - 8; }
    if ('lupa' in d && st.buscaOn) { var i = cx.querySelector('.pf-bi'); if (i) i.focus({ preventScroll: true }); }
  });
  raiz.addEventListener('input', function (e) {
    if (!e.target.classList.contains('pf-bi')) return;
    st.busca = e.target.value; cx.querySelector('.cd-lst').innerHTML = lista();
  });
  var ty = null;
  cx.addEventListener('touchstart', function (e) { ty = st.v === 'video' ? e.touches[0].clientY : null; }, { passive: true });
  cx.addEventListener('touchend', function (e) {
    if (ty === null) return; var dy = e.changedTouches[0].clientY - ty; ty = null;
    if (Math.abs(dy) > 40) { st.vi = Math.max(0, Math.min(VID.length - 1, st.vi + (dy < 0 ? 1 : -1))); st.fez.vid = 1; mostra(); }
  }, { passive: true });
  function escala() { var w = Math.min(window.innerWidth - 56, 440), z = window.innerWidth <= 900 ? Math.min(1, w / 360) : Math.min(1.12, Math.max(.8, (window.innerHeight - 176) / 640)); raiz.style.setProperty('--z', z.toFixed(3)); }
  escala(); window.addEventListener('resize', escala);
  mostra();
})();
