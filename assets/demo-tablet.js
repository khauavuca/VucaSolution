/* Tablet para mexer: fluxo do app Vuca Autoatendimento no modo Mesa, com cardápio de demonstração */
(function () {
  var raiz = document.querySelector('.dt[data-demo="tablet"]');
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
  var TEMAS = ['Atendimento', 'Comida', 'Ambiente'];
  var MOTIVOS = ['Talheres e guardanapos', 'Limpar a mesa', 'Tirar uma dúvida'];
  var PASSOS = [
    ['Boas-vindas na mesa', 'O tablet fica fixo na mesa e já sabe qual é: o número aparece na tela. O restaurante pode deixar abrir sem identificar o cliente.', 'Toque em Começar a pedir.'],
    ['Cardápio com busca', 'Categorias na lateral, busca no topo e cada produto com foto e preço. O mesmo cardápio aparece em inglês e espanhol.', 'Toque nos produtos para pôr no pedido.'],
    ['Enviar para a cozinha', 'O cliente revisa, escreve uma observação e envia. O pedido entra na comanda da mesa no PDV e cai na tela da cozinha.', 'Abra o carrinho e toque em Enviar para cozinha.'],
    ['Chamar o garçom com motivo', 'O cliente escolhe um dos motivos que o restaurante cadastrou, e o chamado aparece no PDV com a mesa e o motivo.', 'Toque em Garçom e escolha um motivo.'],
    ['Minha conta', 'Item por item, subtotal, serviço e total, sem chamar ninguém. Quando a mesa pede a conta, aparece a mensagem que o restaurante escreveu.', 'Toque em Comanda e depois em Concluir Pagamento.'],
    ['Avaliação na própria mesa', 'Perguntas por estrelas, pelos temas que o restaurante cadastrar. A nota chega antes de o cliente ir embora.', 'Toque em Avaliar e dê as estrelas.'],
    ['Pedir pelo celular', 'O tablet mostra um QR. Quem aponta a câmera pede pelo celular, e o pedido entra na conta desta mesa.', 'Toque em Celular para ver o QR.']
  ];
  var st = { v: 0, car: {}, conta: {}, obs: '', folha: null, cat: 'Burgers', busca: '', buscaOn: false, av: 0, notas: [], avFim: false, pediu: false, feitos: {}, log: [] };
  var R = function (v) { return 'R$ ' + v.toFixed(2).replace('.', ','); };
  var ms = function (i) { return '<span class="ms f">' + i + '</span>'; };
  var esc = function (s) { return String(s).replace(/[<>&"]/g, ''); };
  var soma = function (o) { return P.reduce(function (s, p) { return s + (o[p.id] || 0) * p.preco; }, 0); };
  var qtd = function (o) { return P.reduce(function (s, p) { return s + (o[p.id] || 0); }, 0); };
  var qr = ''; (function () { var s = 7; for (var i = 0; i < 225; i++) { var x = i % 15, y = (i / 15) | 0, c = (x < 4 && y < 4) || (x > 10 && y < 4) || (x < 4 && y > 10); s = (s * 73 + 11) % 251; qr += '<i class="' + (c ? ((x % 11 === 0 || x % 11 === 3 || y % 11 === 0 || y % 11 === 3) ? '' : ((x % 11 === 1 || x % 11 === 2) && (y % 11 === 1 || y % 11 === 2) ? '' : 'o')) : (s % 2 ? '' : 'o')) + '"></i>'; } })();

  raiz.classList.add('dm');
  raiz.innerHTML =
    '<div class="dt-ap"><div class="dm-tela c0" role="application" aria-label="Tablet de mesa de demonstração">' +
      '<div class="dm-top"><span class="dm-logo">SUA<br>MARCA</span><button data-ab="av">' + ms('star') + 'Avaliar</button><button data-ab="gar">' + ms('notifications') + 'Garçom</button><button data-ab="cel">' + ms('smartphone') + 'Celular</button><button class="cm" data-ab="conta">' + ms('receipt_long') + 'Comanda</button><button class="ct" data-ab="car">' + ms('shopping_cart') + '<u hidden></u></button></div>' +
      '<div class="dm-pg dm-bv" data-v="0"><i>SUA<br>MARCA</i><small>Mesa 1</small><b>Bem-vindo!</b><button data-comeca>Começar a pedir →</button></div>' +
      '<div class="dm-pg" data-v="1"><div class="dm-cats"></div><div class="dm-lista"></div></div>' +
      '<div class="dm-pg dm-conta" data-v="5"><div class="dm-fx"><i>SUA<br>MARCA</i></div><div class="dm-cx"></div></div>' +
      '<div class="dm-veu" data-veu></div>' +
      '<div class="dm-pe"><img src="media/demo-totem/vuca.jpg" alt="VUCA Solution"><span>Mesa 1</span></div>' +
      '<div class="dm-av" data-aviso></div>' +
    '</div></div>' +
    '<div class="dt-ex"><ol class="dt-ps">' + PASSOS.map(function (s, i) { return '<li data-passo="' + i + '"><b>' + s[0] + '</b><div><p>' + s[1] + '</p><p class="ac"><span class="ms f">touch_app</span><span>' + s[2] + '</span></p></div></li>'; }).join('') + '</ol>' +
      '<div class="dt-coz" hidden><small><span class="ms f">storefront</span>O que o restaurante recebeu</small><ul></ul></div>' +
      '<p class="dt-nota">Cardápio, preços, marca e motivos são de demonstração. Nada é cobrado nem enviado.</p></div>';

  var tela = raiz.querySelector('.dm-tela'), veu = raiz.querySelector('[data-veu]'), q = function (s) { return raiz.querySelector(s); }, tAv;
  function aviso(t) { var a = q('[data-aviso]'); a.textContent = t; a.classList.add('on'); clearTimeout(tAv); tAv = setTimeout(function () { a.classList.remove('on'); }, 2200); }
  function log(t) { st.log.unshift(t); st.log = st.log.slice(0, 5); }

  function cardapio() {
    q('.dm-cats').innerHTML = '<button class="bu" data-busca>' + ms('search') + 'Buscar</button>' + CATS.map(function (c) { return '<button class="' + (c === st.cat && !st.buscaOn ? 'on' : '') + '" data-cat="' + c + '">' + c + '</button>'; }).join('');
    var f = st.busca.trim().toLowerCase();
    var h = '<input class="dm-busca' + (st.buscaOn ? ' on' : '') + '" data-bi placeholder="Buscar no cardápio" value="' + esc(st.busca) + '">';
    var achou = 0;
    h += CATS.map(function (c) {
      var L = P.filter(function (p) { return p.cat === c && (!f || p.nome.toLowerCase().indexOf(f) >= 0); });
      achou += L.length; if (!L.length) return '';
      return '<h4 data-sec="' + c + '">' + c + '</h4><div class="dm-gr">' + L.map(function (p) { return '<button class="dm-pr" data-prod="' + p.id + '">' + foto(p) + '' + (st.car[p.id] ? '<u>' + st.car[p.id] + '</u>' : '') + '<b>' + p.nome + '</b><em><small>R$</small> ' + p.preco.toFixed(2).replace('.', ',') + '</em></button>'; }).join('') + '</div>';
    }).join('');
    if (!achou) h += '<p class="dm-vz">Nenhum produto com esse nome.</p>';
    q('.dm-lista').innerHTML = h;
    var u = q('.ct u'), n = qtd(st.car); u.hidden = !n; u.textContent = n;
  }
  function conta() {
    var L = P.filter(function (p) { return st.conta[p.id]; }), sub = soma(st.conta), h = '<h5>MINHA CONTA</h5><small>Mesa 1</small>';
    if (!L.length) h += '<p class="dm-vz">Nenhum pedido enviado para a cozinha ainda.</p>';
    else {
      h += L.map(function (p) { return '<div class="dm-ln"><span>' + (st.conta[p.id] > 1 ? st.conta[p.id] + '× ' : '') + p.nome + '</span><b>' + R(p.preco * st.conta[p.id]) + '</b></div>'; }).join('') +
        '<div class="dm-hr"></div><div class="dm-ln s"><span>Subtotal</span><b>' + R(sub) + '</b></div><div class="dm-ln s"><span>Serviço (10%)</span><b>' + R(sub * .1) + '</b></div><div class="dm-ln t"><span>Total</span><b>' + R(sub * 1.1) + '</b></div>';
      h += st.pediu ? '<div class="dm-msg"><b>Conta pedida</b>Aqui aparece a mensagem que o restaurante escreveu para este momento.</div>' : '<button class="dm-pri" data-pagar>Concluir Pagamento</button>';
    }
    q('.dm-cx').innerHTML = h + '<button class="dm-vt" data-volta>Voltar</button>';
  }
  function folha() {
    var f = st.folha; veu.className = 'dm-veu' + (f ? ' on' : '') + (f && f !== 'car' ? ' es' : '');
    if (f === 'car') {
      var L = P.filter(function (p) { return st.car[p.id]; });
      veu.innerHTML = '<div class="dm-pop"><div class="dm-ph">Seu pedido <u>' + qtd(st.car) + '</u><button data-limpa>' + ms('delete') + '</button><button data-fecha>' + ms('close') + '</button></div>' +
        (L.length ? L.map(function (p) { var n = st.car[p.id]; return '<div class="dm-it">' + foto(p) + '<div><b>' + p.nome + '</b>' + (n > 1 ? '<small>' + R(p.preco) + ' cada</small>' : '') + '</div><div><em>' + R(p.preco * n) + '</em><span><button data-ci="' + p.id + '" data-d="-1">' + (n > 1 ? '−' : ms('delete')) + '</button>' + n + '<button data-ci="' + p.id + '" data-d="1">+</button></span></div></div>'; }).join('') : '<p class="dm-vz">Seu pedido está vazio.</p>') +
        '<button class="dm-ob" data-ob>+ Observação para a cozinha</button><input class="dm-obi' + (st.obs ? ' on' : '') + '" data-obi maxlength="40" placeholder="Ex.: sem cebola" value="' + esc(st.obs) + '"><button class="dm-env" data-envia' + (L.length ? '' : ' disabled') + '><span>ENVIAR PARA COZINHA</span><span>' + R(soma(st.car)) + ' →</span></button></div>';
    } else if (f === 'av') {
      var cab = '<div class="dm-mh"><i>SUA<br>MARCA</i><span><b>Sua marca</b><small>Mesa 1 · avaliação desta comanda</small></span><button data-fecha>' + ms('close') + '</button></div>';
      if (st.avFim) veu.innerHTML = '<div class="dm-mod">' + cab + '<h5>Obrigado pela avaliação!</h5><p>As notas já estão no painel do restaurante.</p><button class="dm-pri" data-fecha>Fechar</button></div>';
      else {
        var n = st.notas[st.av] || 0;
        veu.innerHTML = '<div class="dm-mod">' + cab + '<div class="dm-pas">' + TEMAS.map(function (t, i) { return (i ? '<s></s>' : '') + '<i class="' + (i === st.av ? 'on' : '') + '">' + (i + 1) + '</i>'; }).join('') + '</div><small>PERGUNTA ' + (st.av + 1) + ' DE ' + TEMAS.length + '</small><h5>' + TEMAS[st.av] + '</h5><div class="dm-st">' + [1, 2, 3, 4, 5].map(function (i) { return '<button class="' + (i <= n ? 'on' : '') + '" data-nota="' + i + '">' + ms('star') + '</button>'; }).join('') + '</div><p>Toque nas estrelas</p><button class="dm-pri" data-prox' + (n ? '' : ' disabled') + '>' + (st.av === TEMAS.length - 1 ? 'Enviar' : 'Próxima') + '</button></div>';
      }
    } else if (f === 'gar') {
      veu.innerHTML = '<div class="dm-mod"><div class="dm-mh"><i>SUA<br>MARCA</i><span><b>Chamar garçom</b><small>Mesa 1 · escolha o motivo</small></span><button data-fecha>' + ms('close') + '</button></div><div class="dm-mot">' + MOTIVOS.map(function (m) { return '<button data-mot="' + m + '">' + m + '</button>'; }).join('') + '</div></div>';
    } else if (f === 'cel') {
      veu.innerHTML = '<div class="dm-lat"><b>Peça pelo seu celular</b><p>Aponte a câmera para o QR: os pedidos entram na conta desta mesa.</p><div class="dm-qr">' + qr + '</div><button class="dm-sec" data-fecha>Fechar</button></div>';
    } else veu.innerHTML = '';
  }
  function painel() {
    var g = st.v === 0 ? 0 : st.v === 5 ? 4 : st.folha === 'car' ? 2 : st.folha === 'gar' ? 3 : st.folha === 'av' ? 5 : st.folha === 'cel' ? 6 : 1;
    [].forEach.call(raiz.querySelectorAll('[data-passo]'), function (li, i) { li.className = (i === g ? 'on' : '') + (st.feitos[i] && i !== g ? ' ok' : ''); });
    var c = q('.dt-coz'); c.hidden = !st.log.length;
    c.querySelector('ul').innerHTML = st.log.map(function (l) { return '<li><span>' + l + '</span></li>'; }).join('');
  }
  function mostra() {
    tela.className = 'dm-tela c' + st.v;
    [].forEach.call(raiz.querySelectorAll('[data-v]'), function (e) { e.classList.toggle('on', +e.dataset.v === st.v); });
    if (st.v === 1) cardapio();
    if (st.v === 5) conta();
    folha(); painel();
  }
  function abre(f) { if (f === 'conta') { st.v = 5; st.folha = null; } else { st.v = 1; st.folha = f; if (f === 'av') { st.av = 0; st.notas = []; st.avFim = false; } } mostra(); }

  raiz.addEventListener('input', function (e) {
    if (e.target.matches('[data-bi]')) { st.busca = e.target.value; var p = e.target.selectionStart; cardapio(); var i = q('[data-bi]'); i.focus(); i.setSelectionRange(p, p); }
    if (e.target.matches('[data-obi]')) st.obs = e.target.value;
  });
  raiz.addEventListener('click', function (e) {
    var t = e.target.closest('button,[data-passo]'); if (!t) { if (e.target === veu && st.folha) { st.folha = null; mostra(); } return; }
    var d = t.dataset;
    if (d.passo !== undefined) {
      var n = +d.passo;
      if (n >= 2 && !qtd(st.car) && !qtd(st.conta)) { st.car.a = 1; st.car.b = 1; }
      if (n === 4 && !qtd(st.conta)) { st.conta = st.car; st.car = {}; }
      if (n === 0) { st.v = 0; st.folha = null; return mostra(); }
      st.feitos[0] = 1;
      return abre([null, null, 'car', 'gar', 'conta', 'av', 'cel'][n]);
    }
    if (d.comeca !== undefined) { st.feitos[0] = 1; st.v = 1; return mostra(); }
    if (d.ab) return abre(st.folha === d.ab ? null : d.ab);
    if (d.fecha !== undefined) { st.folha = null; return mostra(); }
    if (d.volta !== undefined) { st.v = 1; return mostra(); }
    if (d.busca !== undefined) { st.buscaOn = !st.buscaOn; if (!st.buscaOn) st.busca = ''; cardapio(); if (st.buscaOn) q('[data-bi]').focus(); return; }
    if (d.cat) { st.cat = d.cat; st.buscaOn = false; st.busca = ''; cardapio(); var s = q('[data-sec="' + d.cat + '"]'); if (s) q('.dm-lista').scrollTop = s.offsetTop - 6; return; }
    if (d.prod) { st.car[d.prod] = (st.car[d.prod] || 0) + 1; st.feitos[1] = 1; cardapio(); folha(); painel(); return; }
    if (d.ci) { st.car[d.ci] += +d.d; if (st.car[d.ci] <= 0) delete st.car[d.ci]; cardapio(); folha(); return; }
    if (d.limpa !== undefined) { st.car = {}; cardapio(); folha(); return; }
    if (d.ob !== undefined) { var o = q('[data-obi]'); o.classList.add('on'); o.focus(); return; }
    if (d.envia !== undefined) {
      var it = P.filter(function (p) { return st.car[p.id]; }).map(function (p) { return st.car[p.id] + '× ' + p.nome; }).join(', ');
      P.forEach(function (p) { if (st.car[p.id]) st.conta[p.id] = (st.conta[p.id] || 0) + st.car[p.id]; });
      log('Cozinha · Mesa 1: ' + it + (st.obs.trim() ? ' (' + esc(st.obs.trim()) + ')' : ''));
      st.car = {}; st.obs = ''; st.folha = null; st.pediu = false; st.feitos[2] = 1; mostra(); return aviso('Pedido enviado para a cozinha');
    }
    if (d.mot) { log('PDV · Mesa 1 chamou o garçom: ' + d.mot); st.folha = null; st.feitos[3] = 1; mostra(); return aviso('Garçom chamado'); }
    if (d.pagar !== undefined) { st.pediu = true; st.feitos[4] = 1; log('PDV · Mesa 1 pediu a conta: ' + R(soma(st.conta) * 1.1)); conta(); painel(); return; }
    if (d.nota) { st.notas[st.av] = +d.nota; return folha(); }
    if (d.prox !== undefined) { if (st.av < TEMAS.length - 1) st.av++; else { st.avFim = true; st.feitos[5] = 1; log('Avaliação · Mesa 1: ' + TEMAS.map(function (t, i) { return t + ' ' + st.notas[i] + '★'; }).join(', ')); } folha(); painel(); return; }
  });
  raiz.addEventListener('click', function (e) { if (e.target.closest('[data-ab="cel"]')) { st.feitos[6] = 1; painel(); } });
  function escala() { var vw = window.innerWidth, z = vw <= 1000 ? Math.min(1.1, (vw - 44) / 640) : Math.min(1.1, (raiz.clientWidth - 40 - 400) / 640, (window.innerHeight - 190) / 400); raiz.style.setProperty('--z', Math.max(.4, z).toFixed(3)); }
  escala(); window.addEventListener('resize', escala);
  mostra();
})();
