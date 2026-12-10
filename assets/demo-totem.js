/* Totem para mexer: fluxo do app Vuca Autoatendimento no modo Totem, com cardápio de demonstração */
(function () {
  var raiz = document.querySelector('.dt[data-demo="totem"]');
  if (!raiz) return;
  var P = [
    { id: 'a', cat: 'Burgers', nome: 'Burger agridoce', img: 'img/agridoce.jpg', preco: 34 },
    { id: 'c', cat: 'Burgers', nome: 'Burger churrasco', img: 'img/churrasco.jpg', preco: 36 },
    { id: 'g', cat: 'Burgers', nome: 'Burger gorgonzola', img: 'img/gorgon.jpg', preco: 38 },
    { id: 'p', cat: 'Burgers', nome: 'Burger picanha', img: 'img/picanha.jpg', preco: 42 },
    { id: 'r', cat: 'Burgers', nome: 'Burger retrô', img: 'img/retro.jpg', preco: 32 },
    { id: 'k5', cat: 'Combos', nome: 'Combo agridoce', img: 'img/agridoce.jpg', preco: 52 },
    { id: 'k6', cat: 'Combos', nome: 'Combo churrasco', img: 'img/churrasco.jpg', preco: 54 },
    { id: 'k7', cat: 'Combos', nome: 'Combo picanha', img: 'img/picanha.jpg', preco: 60 },
    { id: 'k8', cat: 'Combos', nome: 'Combo retrô', img: 'img/retro.jpg', preco: 50 },
    { id: 'k9', cat: 'Porções', nome: 'Batata frita', img: 'img/produtos/batata.jpg', preco: 25 },
    { id: 'k10', cat: 'Porções', nome: 'Batata com cheddar', img: 'img/produtos/cheddar.jpg', preco: 32 },
    { id: 'k11', cat: 'Porções', nome: 'Anéis de cebola', img: 'img/produtos/aneis.jpg', preco: 28 },
    { id: 'k12', cat: 'Porções', nome: 'Frango crocante', img: 'img/produtos/frango.jpg', preco: 34 },
    { id: 'k13', cat: 'Bebidas', nome: 'Refrigerante lata', img: 'img/produtos/refri.jpg', preco: 7 },
    { id: 'k14', cat: 'Bebidas', nome: 'Suco natural', img: 'img/produtos/suco.jpg', preco: 12 },
    { id: 'k15', cat: 'Bebidas', nome: 'Água mineral', img: 'img/produtos/agua.jpg', preco: 5 },
    { id: 'k16', cat: 'Bebidas', nome: 'Chá gelado', img: 'img/produtos/cha.jpg', preco: 9 },
    { id: 'k17', cat: 'Bebidas', nome: 'Chope', img: 'img/produtos/chope.jpg', preco: 14 },
    { id: 'k18', cat: 'Shakes', nome: 'Milkshake de chocolate', img: 'img/shake.jpg', preco: 24 },
    { id: 'k19', cat: 'Shakes', nome: 'Milkshake de morango', img: 'img/produtos/morango.jpg', preco: 24 },
    { id: 'k20', cat: 'Shakes', nome: 'Milkshake de baunilha', img: 'img/produtos/baunilha.jpg', preco: 24 },
    { id: 'b', cat: 'Sobremesas', nome: 'Brownie', img: 'img/brownie.jpg', preco: 22 },
    { id: 'k22', cat: 'Sobremesas', nome: 'Sorvete', img: 'img/produtos/sorvete.jpg', preco: 14 },
    { id: 'k23', cat: 'Sobremesas', nome: 'Torta do dia', img: 'img/produtos/torta.jpg', preco: 18 }
  ];
  var CATS = ['Burgers', 'Combos', 'Porções', 'Bebidas', 'Shakes', 'Sobremesas'];
  var foto = function (p) { return p.img ? '<img src="' + p.img + '" alt="">' : '<span class="dx-ic"><span class="ms f">' + p.ico + '</span></span>'; };
  var PASSOS = [
    ['Tela de descanso', 'Enquanto ninguém pede, a tela passa até 20 banners de foto ou vídeo, de 3 a 15 segundos cada. As bandeiras trocam o idioma: português, inglês e espanhol.', 'Toque na tela para começar.'],
    ['Comer aqui ou levar', 'O restaurante escolhe se oferece os dois ou só um. No levar, o produto de embalagem é cobrado junto.', 'Escolha Comer aqui ou Levar.'],
    ['Cardápio com foto e preço', 'As categorias ficam na lateral. Na configuração, você ajusta corte, foco e fundo de cada foto e marca os selos Novo, Promoção e Mais pedido.', 'Toque num produto.'],
    ['O produto em tela cheia', 'Foto grande, quantidade e observação. O cliente escolhe sem pressa, e ninguém precisa anotar.', 'Ajuste a quantidade e toque em Adicionar.'],
    ['Carrinho', 'O cliente revisa o pedido antes de pagar e ainda pode trocar entre comer aqui e levar.', 'Toque em Continuar.'],
    ['Como quer ser chamado', 'O nome é usado para chamar o cliente no balcão. O texto desta tela é editável na configuração.', 'Digite um nome e continue.'],
    ['Celular', 'É opcional. O número informado entra na base de clientes do restaurante, e dali ele pode receber pontos e campanhas.', 'Digite 11 números ou continue sem celular.'],
    ['Pager', 'Se o restaurante usa pager, o cliente digita o número que está nele, e ele vibra quando o pedido fica pronto. Sem pager, a etapa pode ficar desligada.', 'Digite o número do pager ou toque em Não tenho pager.'],
    ['Pagamento no totem', 'Crédito e débito na maquininha do totem, ou Pix com QR code na tela. O restaurante também pode aceitar vale-refeição e dinheiro.', 'Escolha a forma de pagamento. Aqui nada é cobrado.'],
    ['Senha e comprovante', 'A senha aparece na tela e sai no comprovante. O pedido já foi para a cozinha, e a senha aparece no painel do balcão.', 'Toque em Fazer outro pedido para recomeçar.']
  ];
  var st = { p: 0, max: 0, onde: 'aqui', car: {}, sel: null, q: 1, nome: '', cel: '', pager: '', senha: 42, folha: null };
  var R = function (v) { return 'R$ ' + v.toFixed(2).replace('.', ','); };
  var ms = function (i) { return '<span class="ms f">' + i + '</span>'; };
  var tec = function (k) { var h = ''; for (var i = 1; i <= 9; i++) h += '<button data-' + k + '="' + i + '">' + i + '</button>'; return '<div class="dt-tec">' + h + '<button class="c" data-' + k + '="L">Limpar</button><button data-' + k + '="0">0</button><button class="c" data-' + k + '="B">' + ms('backspace') + '</button></div>'; };

  raiz.innerHTML =
    '<div class="dt-ap"><div class="dt-tela s0" role="application" aria-label="Totem de demonstração">' +
      '<div class="dt-top"><span class="dt-logo">SUA<br>MARCA</span></div>' +
      '<div class="dt-pg dt-desc" data-pg="0"><img src="img/churrasco.jpg" alt=""><b>SUA MARCA</b><small>banner de demonstração</small></div>' +
      '<div class="dt-pg dt-onde" data-pg="1"><p class="dt-h">Onde você vai comer?</p>' +
        '<button class="dt-op v" data-onde="aqui">' + ms('restaurant') + '<b>Comer aqui</b><small>na mesa ou no balcão</small></button>' +
        '<button class="dt-op" data-onde="levar">' + ms('shopping_bag') + '<b>Levar</b><small>embalado pra viagem</small></button>' +
        '<button class="dt-volta" data-ir="0">' + ms('chevron_left') + '</button><button class="dt-canc" data-ir="0">Cancelar pedido</button></div>' +
      '<div class="dt-pg" data-pg="2"><div class="dt-cats"></div><div class="dt-lista"></div><button class="dt-bar"></button></div>' +
      '<div class="dt-pg" data-pg="5"><div class="dt-cen" style="top:206px"><p class="dt-h">Como você quer ser chamado?</p><input class="dt-in" data-nome maxlength="14" placeholder="Toque aqui para digitar" autocomplete="off"><p class="dt-dica">' + ms('touch_app') + 'Toque no campo acima para abrir o teclado</p></div><button class="dt-volta" data-ir="4">' + ms('chevron_left') + '</button><button class="dt-ir" data-av="nome" disabled>Continuar ' + ms('arrow_forward') + '</button></div>' +
      '<div class="dt-pg" data-pg="6"><div class="dt-cen" style="top:104px"><p class="dt-h">Qual é o seu celular?</p><p class="dt-sub">Digite o número com DDD.</p><div class="dt-vis vz" data-vcel></div>' + tec('c') + '<button class="dt-pul" data-av="semcel">Agora não, continuar sem celular</button></div><button class="dt-volta" data-ir="5">' + ms('chevron_left') + '</button><button class="dt-ir" data-av="cel" disabled></button></div>' +
      '<div class="dt-pg" data-pg="7"><div class="dt-cen" style="top:96px">' + ms('vibration') + '<p class="dt-h">Pegou um pager no balcão?</p><div class="dt-vis vz" data-vpag style="width:238px"></div>' + tec('g') + '<p class="dt-sub" style="margin-top:10px;padding:0 50px">Digite o número que está nele. Ele vibra quando o pedido ficar pronto.</p></div><button class="dt-volta" data-ir="6">' + ms('chevron_left') + '</button><button class="dt-np" data-av="sempag">Não tenho pager</button><button class="dt-ir" data-av="pag" disabled></button></div>' +
      '<div class="dt-pg" data-pg="8"><div class="dt-cen" style="top:128px"><p class="dt-h">Como quer pagar?</p><div class="dt-tot"><small>TOTAL DO PEDIDO</small><b data-total></b></div><div class="dt-pg2"><button data-pagar>' + ms('credit_card') + '<b>Crédito</b><small>na maquininha</small></button><button data-pagar>' + ms('payments') + '<b>Débito</b><small>na maquininha</small></button><button class="px" data-pagar>' + ms('qr_code_2') + '<b>PIX</b><small>QR code na tela</small></button></div></div><button class="dt-volta" data-ir="7">' + ms('chevron_left') + '</button></div>' +
      '<div class="dt-pg" data-pg="9"><div class="dt-cen" style="top:126px"><div class="dt-ok">' + ms('check') + '</div><p class="dt-h" data-feito style="font-size:22px"></p><div class="dt-sen"><small>SUA SENHA</small><b data-senha></b></div><p class="dt-ret">Retire o comprovante logo abaixo da tela. A gente chama pelo nome e pela senha.</p><button class="dt-out" data-novo>Fazer outro pedido</button><p class="dt-cd">Esta tela volta ao início em <span data-cd>35</span> segundos</p></div></div>' +
      '<div class="dt-veu" data-veu></div>' +
      '<div class="dt-pe"><button class="dt-rec" data-novo>' + ms('restart_alt') + 'Recomeçar</button><img src="media/demo-totem/vuca.jpg" alt="VUCA Solution"></div>' +
      '<div class="dt-toque"><span class="dt-fl"><i></i><i></i><i></i></span><span><b>Toque</b> para começar</span></div>' +
    '</div></div>' +
    '<div class="dt-ex"><ol class="dt-ps">' + PASSOS.map(function (s, i) { return '<li data-passo="' + i + '"><b>' + s[0] + '</b><div><p>' + s[1] + '</p><p class="ac"><span class="ms f">touch_app</span><span>' + s[2] + '</span></p></div></li>'; }).join('') + '</ol>' +
      '<div class="dt-coz" hidden><small><span class="ms f">soup_kitchen</span>O que chegou na cozinha</small><ul></ul><p></p></div>' +
      '<p class="dt-nota">Cardápio, preços e marca são de demonstração. Nada é cobrado nem enviado.</p></div>';

  var tela = raiz.querySelector('.dt-tela'), veu = raiz.querySelector('[data-veu]'), q = function (s) { return raiz.querySelector(s); };
  var timer = null;
  var itens = function () { return P.filter(function (p) { return st.car[p.id]; }); };
  var total = function () { return itens().reduce(function (s, p) { return s + p.preco * st.car[p.id].q; }, 0); };
  var qtd = function () { return itens().reduce(function (s, p) { return s + st.car[p.id].q; }, 0); };
  var celFmt = function (c) { var m = '(__) _____-____', i = 0; return m.replace(/_/g, function () { return i < c.length ? c[i++] : '_'; }); };

  function cardapio() {
    q('.dt-cats').innerHTML = CATS.map(function (c, i) { return '<button class="' + (i ? '' : 'on') + '" data-cat="' + c + '">' + c + '</button>'; }).join('');
    q('.dt-lista').innerHTML = CATS.map(function (c) {
      return '<h4 data-sec="' + c + '">' + c + '</h4><div class="dt-gr">' + P.filter(function (p) { return p.cat === c; }).map(function (p) {
        var n = st.car[p.id] ? '<u>' + st.car[p.id].q + '</u>' : '';
        return '<button class="dt-pr" data-prod="' + p.id + '">' + foto(p) + '' + n + '<b>' + p.nome + '</b><em>' + R(p.preco) + '</em><i>+</i></button>';
      }).join('') + '</div>';
    }).join('');
    var b = q('.dt-bar'), n = qtd();
    b.className = 'dt-bar' + (n ? ' tem' : '');
    b.innerHTML = ms('shopping_cart') + (n ? '<span>Ver carrinho</span><span>' + R(total()) + '</span>' : '<span>Seu carrinho está vazio</span>');
  }
  function folha() {
    veu.className = 'dt-veu' + (st.folha ? ' on' : '');
    if (st.folha === 'prod') {
      var p = st.sel;
      veu.innerHTML = '<div class="dt-mod">' + foto(p) + '<button class="dt-x" data-fecha>' + ms('close') + '</button><h5>' + p.nome + '</h5><p>Produto de demonstração.</p><div class="dt-pq"><b>' + R(p.preco) + '</b><span class="dt-q"><button data-q="-1">−</button><span>' + st.q + '</span><button class="m" data-q="1">+</button></span></div><button class="dt-obs" data-obs>' + ms('edit_note') + 'Observação</button><input class="dt-obsi" maxlength="40" placeholder="Ex.: sem cebola"><div class="dt-ma"><button class="b" data-fecha>' + ms('chevron_left') + '</button><button class="a" data-add>Adicionar · ' + R(p.preco * st.q) + '</button></div></div>';
    } else if (st.folha === 'car') {
      var L = itens();
      veu.innerHTML = '<div class="dt-car"><div class="dt-ct">' + ms('shopping_cart') + '<b>Carrinho</b><span class="dt-sw"><button class="' + (st.onde === 'aqui' ? 'on' : '') + '" data-onde2="aqui">' + ms('restaurant') + 'Comer aqui</button><button class="' + (st.onde === 'levar' ? 'on' : '') + '" data-onde2="levar">' + ms('shopping_bag') + 'Levar</button></span></div><div class="dt-its">' +
        (L.length ? L.map(function (p) { var c = st.car[p.id]; return '<div class="dt-it">' + foto(p) + '<div><b>' + p.nome + '</b>' + (c.obs ? '<small>' + c.obs.replace(/</g, '&lt;') + '</small>' : '') + '<em>' + R(p.preco) + '</em></div><span class="dt-q"><button data-ci="' + p.id + '" data-d="-1">' + (c.q > 1 ? '−' : ms('delete')) + '</button><span>' + c.q + '</span><button class="m" data-ci="' + p.id + '" data-d="1">+</button></span></div>'; }).join('') : '<p class="dt-vz">Seu carrinho está vazio</p>') +
        '</div><button class="dt-mais" data-fecha>+ Adicionar mais itens</button><div class="dt-cf"><button class="b" data-fecha>' + ms('chevron_left') + '</button><button class="a" data-av="car"' + (L.length ? '' : ' disabled') + '><span>Continuar</span><span>' + R(total()) + ' →</span></button></div></div>';
    } else veu.innerHTML = '';
  }
  function painel() {
    var guia = st.folha === 'prod' ? 3 : st.folha === 'car' ? 4 : st.p;
    if (guia > st.max) st.max = guia;
    [].forEach.call(raiz.querySelectorAll('[data-passo]'), function (li, i) { li.className = (i === guia ? 'on' : '') + (i < guia ? ' ok' : ''); });
    var coz = q('.dt-coz');
    coz.hidden = st.p !== 9;
    if (st.p === 9) {
      coz.querySelector('ul').innerHTML = itens().map(function (p) { var c = st.car[p.id]; return '<li><span>' + c.q + '× ' + p.nome + (c.obs ? ' (' + c.obs.replace(/</g, '&lt;') + ')' : '') + '</span></li>'; }).join('') + '<li class="t"><span>Senha ' + st.senha + ' · ' + (st.nome || 'sem nome') + '</span><span>' + (st.onde === 'aqui' ? 'Comer aqui' : 'Levar') + '</span></li>';
      coz.querySelector('p').textContent = 'O pedido cai direto na tela da cozinha e no caixa, sem ninguém digitar de novo.';
    }
  }
  function mostra() {
    clearInterval(timer);
    tela.className = 'dt-tela s' + st.p;
    [].forEach.call(raiz.querySelectorAll('[data-pg]'), function (e) { e.classList.toggle('on', +e.dataset.pg === st.p); });
    if (st.p === 2) cardapio();
    folha();
    var v = q('[data-vcel]'); v.textContent = celFmt(st.cel); v.classList.toggle('vz', !st.cel);
    var bc = q('[data-av="cel"]'); bc.disabled = st.cel.length < 11; bc.innerHTML = st.cel.length < 11 ? 'Digite os 11 números ' + ms('arrow_forward') : 'Continuar ' + ms('arrow_forward');
    var vp = q('[data-vpag]'); vp.textContent = st.pager || '– –'; vp.classList.toggle('vz', !st.pager);
    var bp = q('[data-av="pag"]'); bp.disabled = !st.pager; bp.innerHTML = st.pager ? 'Continuar ' + ms('arrow_forward') : 'Digite o número ' + ms('arrow_forward');
    q('[data-av="nome"]').disabled = !st.nome.trim();
    q('[data-total]').textContent = R(total());
    if (st.p === 9) {
      q('[data-feito]').textContent = 'Pedido feito' + (st.nome.trim() ? ', ' + st.nome.trim() : '') + '!';
      q('[data-senha]').textContent = st.senha;
      var s = 35, cd = q('[data-cd]'); cd.textContent = s;
      timer = setInterval(function () { cd.textContent = --s; if (s <= 0) novo(); }, 1000);
    }
    painel();
  }
  function novo() { st.senha = st.p === 9 ? st.senha + 1 : st.senha; st.p = 0; st.car = {}; st.nome = st.cel = st.pager = ''; st.folha = null; st.onde = 'aqui'; q('[data-nome]').value = ''; mostra(); }
  function ir(p) { st.p = p; st.folha = null; mostra(); }
  function semear() { if (!qtd()) { st.car.a = { q: 1, obs: '' }; st.car.b = { q: 1, obs: '' }; } }

  raiz.addEventListener('input', function (e) { if (e.target.matches('[data-nome]')) { st.nome = e.target.value; q('[data-av="nome"]').disabled = !st.nome.trim(); } });
  raiz.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.matches('[data-nome]') && st.nome.trim()) ir(6); });
  raiz.addEventListener('click', function (e) {
    var t = e.target.closest('button,[data-pg="0"],[data-passo]'); if (!t) return;
    var d = t.dataset;
    if (d.passo !== undefined) {
      var n = +d.passo; if (n >= 3) semear();
      st.folha = null;
      if (n === 3) { st.p = 2; st.sel = P[0]; st.q = 1; st.folha = 'prod'; }
      else if (n === 4) { st.p = 2; st.folha = 'car'; }
      else st.p = n;
      if (n === 9 && !st.nome) st.nome = 'Maria';
      return mostra();
    }
    if (d.pg === '0') return ir(1);
    if (d.novo !== undefined) return novo();
    if (d.ir) return ir(+d.ir);
    if (d.onde) { st.onde = d.onde; return ir(2); }
    if (d.cat) { [].forEach.call(raiz.querySelectorAll('[data-cat]'), function (b) { b.classList.toggle('on', b === t); }); var s = q('[data-sec="' + d.cat + '"]'); q('.dt-lista').scrollTop = s.offsetTop - 6; return; }
    if (d.prod) { st.sel = P.filter(function (p) { return p.id === d.prod; })[0]; st.q = 1; st.folha = 'prod'; return mostra(); }
    if (t.classList.contains('dt-bar')) { st.folha = 'car'; return mostra(); }
    if (d.fecha !== undefined) { st.folha = null; return mostra(); }
    if (d.q) { st.q = Math.max(1, st.q + +d.q); var o = q('.dt-obsi'), ov = o.value, on = o.classList.contains('on'); folha(); o = q('.dt-obsi'); o.value = ov; o.classList.toggle('on', on); return; }
    if (d.obs !== undefined) { var i = q('.dt-obsi'); i.classList.add('on'); i.focus(); return; }
    if (d.add !== undefined) { var c = st.car[st.sel.id] || { q: 0, obs: '' }; c.q += st.q; c.obs = q('.dt-obsi').value.trim() || c.obs; st.car[st.sel.id] = c; st.folha = 'car'; return mostra(); }
    if (d.ci) { var it = st.car[d.ci]; it.q += +d.d; if (it.q <= 0) delete st.car[d.ci]; cardapio(); folha(); painel(); return; }
    if (d.onde2) { st.onde = d.onde2; return folha(); }
    if (d.c) { st.cel = d.c === 'L' ? '' : d.c === 'B' ? st.cel.slice(0, -1) : (st.cel + d.c).slice(0, 11); return mostra(); }
    if (d.g) { st.pager = d.g === 'L' ? '' : d.g === 'B' ? st.pager.slice(0, -1) : (st.pager + d.g).slice(0, 3); return mostra(); }
    if (d.av === 'car') return ir(5);
    if (d.av === 'nome') return ir(6);
    if (d.av === 'cel') return ir(7);
    if (d.av === 'semcel') { st.cel = ''; return ir(7); }
    if (d.av === 'pag') return ir(8);
    if (d.av === 'sempag') { st.pager = ''; return ir(8); }
    if (d.pagar !== undefined) return ir(9);
  });
  function escala() { var w = Math.min(window.innerWidth - 56, 440), z = window.innerWidth <= 900 ? Math.min(1, w / 360) : Math.min(1.12, Math.max(.8, (window.innerHeight - 176) / 640)); raiz.style.setProperty('--z', z.toFixed(3)); }
  escala(); window.addEventListener('resize', escala);
  mostra();
})();
