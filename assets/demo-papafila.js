/* Papa Fila para mexer: o pedido pelo celular no VUCA Food, com cardápio de demonstração */
(function () {
  var raiz = document.querySelector('.dt[data-demo="papafila"]');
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
  var LOCAIS = ['VARANDA', 'SALÃO', 'PISCINA'];
  var PASSOS = [
    ['O cliente abre pelo QR ou pelo link', 'É a página do restaurante no VUCA Food, no celular do cliente. Ele abre antes de chegar ou já na fila, e o pedido não depende de uma mesa aberta.', 'Toque num produto do cardápio.'],
    ['Escolhe com foto e preço', 'O cardápio é o mesmo que o restaurante cadastrou, e na Retaguarda você marca quais produtos aparecem no Papa Fila.', 'Ajuste a quantidade e toque em Adicionar.'],
    ['Diz onde está', 'Os locais são os que o restaurante cadastrou, como varanda ou piscina. Quem lê o QR de um local já chega com ele marcado, e o local sai impresso na comanda da cozinha.', 'Abra o carrinho e marque onde você está.'],
    ['Finaliza, e o pedido vai para o restaurante', 'O pedido chega com o nome do solicitante, o local e a observação. O restaurante pode ligar a opção de mandar o Papa Fila direto para a cozinha.', 'Toque em Finalizar pedido.'],
    ['Acompanha em Meus Pedidos', 'O cliente vê ali o que pediu pelo Papa Fila, sem perguntar para ninguém.', 'Toque em Meus Pedidos.']
  ];
  var st = { v: 'home', prod: null, q: 1, car: {}, local: null, obs: '', info: false, aba: 0, busca: '', buscaOn: false, pedidos: [], viuPed: false, ver: null, num: 146 };
  var R = function (v) { return 'R$ ' + v.toFixed(2).replace('.', ','); };
  var ms = function (i) { return '<span class="ms f">' + i + '</span>'; };
  var esc = function (s) { return String(s).replace(/[<>&"]/g, ''); };
  var acha = function (id) { return P.filter(function (p) { return p.id === id; })[0]; };
  var foto = function (p) { return p.img ? '<img src="' + p.img + '" alt="">' : '<span class="dx-ic"><span class="ms f">' + p.ico + '</span></span>'; };
  var soma = function (o) { return P.reduce(function (s, p) { return s + (o[p.id] || 0) * p.preco; }, 0); };
  var qtd = function (o) { return P.reduce(function (s, p) { return s + (o[p.id] || 0); }, 0); };
  var logo = '<i class="pf-lg">SUA<br>CASA</i>';

  raiz.innerHTML =
    '<div class="dt-ap"><div class="pf-tela" role="application" aria-label="Celular de demonstração com o Papa Fila"><div class="pf-cx"></div><div class="pf-av" data-aviso></div></div></div>' +
    '<div class="dt-ex"><ol class="dt-ps">' + PASSOS.map(function (s, i) { return '<li data-passo="' + i + '"><b>' + s[0] + '</b><div><p>' + s[1] + '</p><p class="ac"><span class="ms f">touch_app</span><span>' + s[2] + '</span></p></div></li>'; }).join('') + '</ol>' +
    '<div class="dt-coz" hidden><small><span class="ms f">storefront</span>O que o restaurante recebeu</small><ul></ul></div>' +
    '<p class="dt-nota">Cardápio, preços, marca, locais e cliente são de demonstração. Nada é cobrado nem enviado.</p></div>';

  var cx = raiz.querySelector('.pf-cx'), tAv;
  function aviso(t) { var a = raiz.querySelector('[data-aviso]'); a.textContent = t; a.classList.add('on'); clearTimeout(tAv); tAv = setTimeout(function () { a.classList.remove('on'); }, 2200); }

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
  function home() {
    var n = qtd(st.car);
    return '<div class="pf-top"><button data-sai aria-label="Voltar">' + ms('chevron_left') + '</button><b>Sua Casa</b><button data-vid aria-label="Vídeos">' + ms('play_arrow') + '</button><button data-menu aria-label="Menu">' + ms('menu') + '</button></div>' +
      '<div class="pf-sc' + (n ? ' pf-cb' : '') + '" data-sc><div class="pf-perfil">' + logo + '<h5>Sua Casa</h5><span class="pf-ab">Aberto</span><button class="pf-mi" data-info>Mais informações ›</button></div>' +
      '<button class="pf-vd" data-vid><span><img src="img/picanha.jpg" alt=""><img src="img/shake.jpg" alt=""><img src="img/brownie.jpg" alt=""></span><span><b>Ver o cardápio em vídeos</b><small>Pratos em tela cheia, deslize para ver o próximo</small></span></button>' +
      '<div class="pf-fer"><button class="pf-bs" data-busca aria-label="Buscar">' + ms('search') + '</button><input class="pf-bi' + (st.buscaOn ? ' on' : '') + '" data-bi placeholder="Buscar no cardápio" value="' + esc(st.busca) + '"><button class="pf-mp" data-ped>' + ms('receipt_long') + 'Meus Pedidos</button></div>' +
      '<div data-lst>' + lista() + '</div></div>' +
      (n ? '<button class="pf-bar" data-car><u>' + n + '</u><span>Ver carrinho</span><b>' + R(soma(st.car)) + '</b></button>' : '') +
      (st.info ? info() : '');
  }
  function info() {
    var T = ['Sobre', 'Horário', 'Pagamento'];
    var C = ['Aqui entra o texto que o restaurante escreveu sobre ele.', 'Aqui entram os dias e os horários em que o restaurante abre.', 'Aqui entram as formas de pagamento que o restaurante aceita.'];
    return '<div class="pf-veu" data-finfo><div class="pf-sh"><button class="pf-x" data-finfo>' + ms('close') + '</button><h5>Sua Casa</h5><div class="pf-abas">' + T.map(function (t, i) { return '<button class="' + (i === st.aba ? 'on' : '') + '" data-aba="' + i + '">' + t + '</button>'; }).join('') + '</div><p>' + C[st.aba] + '</p><small>ENDEREÇO</small><p class="pf-end">' + ms('location_on') + 'Rua de Exemplo, 100</p><div class="pf-mapas"><button data-mapa>' + ms('map') + 'Abrir no mapa</button><button data-mapa>' + ms('directions_car') + 'Traçar rota</button></div></div></div>';
  }
  function prod() {
    var p = acha(st.prod);
    return '<div class="pf-sc pf-pp"><div class="pf-ft">' + foto(p) + '<button data-volta aria-label="Voltar">' + ms('chevron_left') + '</button></div><div class="pf-pd"><h5>' + p.nome.toUpperCase() + '</h5><p>Aqui entra a descrição que o restaurante escreveu para este produto.</p><em>' + R(p.preco) + '</em></div></div>' +
      '<div class="pf-add"><span><button data-q="-1">−</button><b>' + st.q + '</b><button data-q="1">+</button></span><button class="pf-ad" data-add><span>Adicionar</span><b>' + R(p.preco * st.q) + '</b></button></div>';
  }
  function car() {
    var L = P.filter(function (p) { return st.car[p.id]; });
    return '<div class="pf-tb"><button data-volta aria-label="Voltar">' + ms('arrow_back') + '</button><b>Carrinho</b><button data-limpa aria-label="Esvaziar">' + ms('delete') + '</button></div>' +
      '<div class="pf-sc pf-cb"><div class="pf-bl pf-casa">' + logo + '<span><b>Sua Casa</b><small>Papa Fila</small></span></div>' +
      '<div class="pf-bl">' + (L.length ? L.map(function (p) { return '<div class="pf-it">' + foto(p) + '<span><b>' + p.nome.toUpperCase() + '</b><em>' + R(p.preco * st.car[p.id]) + '</em></span><button class="rm" data-rm="' + p.id + '">Remover</button><i>' + st.car[p.id] + '</i><button class="ma" data-ma="' + p.id + '">+</button></div>'; }).join('') : '<p class="pf-vz">Seu carrinho está vazio.</p>') +
      '<button class="pf-mais" data-volta>+ Adicionar mais itens</button></div>' +
      '<div class="pf-bl"><h6>Solicitante</h6><div class="pf-sol"><span>Cliente Exemplo<small>(00) 90000-0000</small></span><button data-alt>Alterar</button></div></div>' +
      '<div class="pf-bl"><h6>Onde você está?</h6>' + LOCAIS.map(function (l, i) { return '<button class="pf-lo' + (st.local === i ? ' on' : '') + '" data-local="' + i + '"><i></i>' + l + '</button>'; }).join('') + '</div>' +
      '<div class="pf-bl"><h6>Observações<small data-cont>' + st.obs.length + '/140</small></h6><textarea data-obs maxlength="140" placeholder="Ex.: sem cebola">' + esc(st.obs) + '</textarea></div></div>' +
      '<button class="pf-bar fin" data-fin' + (L.length ? '' : ' disabled') + '><span>Finalizar pedido</span><b>' + R(soma(st.car)) + '</b></button>';
  }
  function linhas(o) { return o.itens.map(function (i) { return '<div class="pf-ln"><span>' + i[1] + '× ' + i[0] + '</span><b>' + R(i[2]) + '</b></div>'; }).join('') + '<div class="pf-ln t"><span>Total</span><b>' + R(o.total) + '</b></div>'; }
  function ok() {
    var o = st.pedidos[0];
    return '<div class="pf-sc pf-ok">' + ms('check_circle') + '<h5>Pedido enviado</h5><p>O restaurante recebeu o seu pedido pelo Papa Fila.</p><div class="pf-res"><small>Pedido #' + o.num + ' · ' + o.hora + (o.local ? ' · ' + o.local : '') + '</small>' + linhas(o) + '</div><button class="pf-pri" data-ped>Meus Pedidos</button><button class="pf-sec" data-home>Voltar ao cardápio</button></div>';
  }
  function ped() {
    return '<div class="pf-tb"><button data-home aria-label="Voltar">' + ms('arrow_back') + '</button><b>Meus Pedidos</b><i></i></div><div class="pf-sc">' +
      (st.pedidos.length ? st.pedidos.map(function (o) { return '<div class="pf-bl"><div class="pf-res"><small>Pedido #' + o.num + ' · ' + o.hora + '</small><span class="pf-tag">Papa Fila' + (o.local ? ' · ' + o.local : '') + '</span>' + linhas(o) + (o.obs ? '<p class="pf-ob">Obs.: ' + esc(o.obs) + '</p>' : '') + '</div></div>'; }).join('') : '<p class="pf-vz">Você ainda não fez nenhum pedido aqui.</p>') + '</div>';
  }

  function painel() {
    var n = qtd(st.car), cur = st.pedidos.length ? 4 : (n ? (st.local !== null ? 3 : 2) : (st.v === 'prod' ? 1 : 0));
    var fim = cur === 4 && st.viuPed;
    [].forEach.call(raiz.querySelectorAll('[data-passo]'), function (li, i) {
      li.className = (i < cur || fim ? 'ok ' : '') + (i === (st.ver === null ? cur : st.ver) ? 'on' : '');
    });
    var c = raiz.querySelector('.dt-coz'); c.hidden = !st.pedidos.length;
    c.querySelector('ul').innerHTML = st.pedidos.map(function (o) { return '<li><span>Papa Fila #' + o.num + ' · ' + (o.local || 'sem local') + ' · ' + o.q + (o.q > 1 ? ' itens' : ' item') + '</span><b>' + R(o.total) + '</b></li>'; }).join('');
  }
  function mostra(guarda) {
    var sc = cx.querySelector('[data-sc]'), y = guarda && sc ? sc.scrollTop : 0;
    cx.innerHTML = st.v === 'home' ? home() : st.v === 'prod' ? prod() : st.v === 'car' ? car() : st.v === 'ok' ? ok() : ped();
    sc = cx.querySelector('[data-sc]'); if (sc && y) sc.scrollTop = y;
    painel();
  }
  var yHome = 0;
  function ir(v) { var sc = cx.querySelector('[data-sc]'); if (st.v === 'home' && sc) yHome = sc.scrollTop; st.v = v; st.ver = null; if (v !== 'home') raiz.querySelector('[data-aviso]').classList.remove('on'); st.info = false; mostra(); if (v === 'home') { sc = cx.querySelector('[data-sc]'); if (sc) sc.scrollTop = yHome; } }

  raiz.addEventListener('click', function (e) {
    var t = e.target.closest('button,[data-passo],[data-finfo]'); if (!t || !raiz.contains(t)) return;
    var d = t.dataset;
    if ('passo' in d) { st.ver = +d.passo; painel(); return; }
    if ('prod' in d) { st.prod = d.prod; st.q = 1; ir('prod'); }
    else if ('q' in d) { st.q = Math.max(1, Math.min(20, st.q + (+d.q))); mostra(); }
    else if ('add' in d) { st.car[st.prod] = Math.min(20, (st.car[st.prod] || 0) + st.q); aviso(acha(st.prod).nome + ' no carrinho'); ir('home'); }
    else if ('car' in d) ir('car');
    else if ('volta' in d || 'home' in d) ir('home');
    else if ('ped' in d) { st.viuPed = st.viuPed || !!st.pedidos.length; ir('ped'); }
    else if ('rm' in d) { delete st.car[d.rm]; mostra(true); }
    else if ('ma' in d) { st.car[d.ma] = Math.min(20, st.car[d.ma] + 1); mostra(true); }
    else if ('limpa' in d) { st.car = {}; st.local = null; mostra(); }
    else if ('local' in d) { st.local = +d.local; st.ver = null; mostra(true); }
    else if ('alt' in d) aviso('No app, o cliente troca aqui o nome e o celular de quem pede.');
    else if ('fin' in d) {
      var L = P.filter(function (p) { return st.car[p.id]; }), a = new Date();
      st.pedidos.unshift({ num: '0' + (++st.num), hora: ('0' + a.getHours()).slice(-2) + ':' + ('0' + a.getMinutes()).slice(-2), local: st.local === null ? '' : LOCAIS[st.local].charAt(0) + LOCAIS[st.local].slice(1).toLowerCase(), obs: st.obs, q: qtd(st.car), total: soma(st.car), itens: L.map(function (p) { return [p.nome, st.car[p.id], p.preco * st.car[p.id]]; }) });
      st.car = {}; st.local = null; st.obs = ''; st.viuPed = false; ir('ok');
    }
    else if ('info' in d) { st.info = true; st.aba = 0; mostra(true); }
    else if ('finfo' in d) { if (e.target.closest('.pf-sh') && !e.target.closest('.pf-x')) return; st.info = false; mostra(true); }
    else if ('aba' in d) { st.aba = +d.aba; mostra(true); }
    else if ('mapa' in d) aviso('No app, abre o mapa do celular com o endereço do restaurante.');
    else if ('vid' in d) aviso('No app, abre o cardápio em vídeos do restaurante.');
    else if ('menu' in d) aviso('No app, abre o menu do VUCA Food.');
    else if ('sai' in d) aviso('No app, volta para a lista de casas do VUCA Food.');
    else if ('busca' in d) { st.buscaOn = !st.buscaOn; if (!st.buscaOn) st.busca = ''; mostra(true); if (st.buscaOn) cx.querySelector('[data-bi]').focus(); }
  });
  raiz.addEventListener('input', function (e) {
    var d = e.target.dataset;
    if ('bi' in d) { st.busca = esc(e.target.value).slice(0, 30); cx.querySelector('[data-lst]').innerHTML = lista(); }
    else if ('obs' in d) { st.obs = esc(e.target.value).slice(0, 140); cx.querySelector('[data-cont]').textContent = st.obs.length + '/140'; }
  });

  function escala() { var w = Math.min(window.innerWidth - 56, 440), z = window.innerWidth <= 900 ? Math.min(1, w / 360) : Math.min(1.12, Math.max(.8, (window.innerHeight - 176) / 640)); raiz.style.setProperty('--z', z.toFixed(3)); }
  escala(); window.addEventListener('resize', escala);
  mostra();
})();
