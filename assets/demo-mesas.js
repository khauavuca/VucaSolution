/* Mapa de mesas para mexer: fluxo da Venda Mesa da Frente de Loja, com salão, clientes e cardápio de demonstração */
(function () {
  var raiz = document.querySelector('.dt[data-demo="mesas"]');
  if (!raiz) return;
  var P = [
    { id: 'a', cod: 11, cat: 'Burgers', nome: 'Burger agridoce', preco: 34 },
    { id: 'c', cod: 12, cat: 'Burgers', nome: 'Burger churrasco', preco: 36 },
    { id: 'g', cod: 13, cat: 'Burgers', nome: 'Burger gorgonzola', preco: 38 },
    { id: 'p', cod: 14, cat: 'Burgers', nome: 'Burger picanha', preco: 42 },
    { id: 'r', cod: 15, cat: 'Burgers', nome: 'Burger retrô', preco: 32 },
    { id: 'k5', cod: 21, cat: 'Combos', nome: 'Combo agridoce', preco: 52 },
    { id: 'k6', cod: 22, cat: 'Combos', nome: 'Combo churrasco', preco: 54 },
    { id: 'k7', cod: 23, cat: 'Combos', nome: 'Combo picanha', preco: 60 },
    { id: 'k8', cod: 24, cat: 'Combos', nome: 'Combo retrô', preco: 50 },
    { id: 'k9', cod: 31, cat: 'Porções', nome: 'Batata frita', preco: 25 },
    { id: 'k10', cod: 32, cat: 'Porções', nome: 'Batata com cheddar', preco: 32 },
    { id: 'k11', cod: 33, cat: 'Porções', nome: 'Anéis de cebola', preco: 28 },
    { id: 'k12', cod: 34, cat: 'Porções', nome: 'Frango crocante', preco: 34 },
    { id: 'k13', cod: 41, cat: 'Bebidas', nome: 'Refrigerante lata', preco: 7 },
    { id: 'k14', cod: 42, cat: 'Bebidas', nome: 'Suco natural', preco: 12 },
    { id: 'k15', cod: 43, cat: 'Bebidas', nome: 'Água mineral', preco: 5 },
    { id: 'k16', cod: 44, cat: 'Bebidas', nome: 'Chá gelado', preco: 9 },
    { id: 'k17', cod: 45, cat: 'Bebidas', nome: 'Chope', preco: 14 },
    { id: 'k18', cod: 51, cat: 'Shakes', nome: 'Milkshake de chocolate', preco: 24 },
    { id: 'k19', cod: 52, cat: 'Shakes', nome: 'Milkshake de morango', preco: 24 },
    { id: 'k20', cod: 53, cat: 'Shakes', nome: 'Milkshake de baunilha', preco: 24 },
    { id: 'b', cod: 61, cat: 'Sobremesas', nome: 'Brownie', preco: 22 },
    { id: 'k22', cod: 62, cat: 'Sobremesas', nome: 'Sorvete', preco: 14 },
    { id: 'k23', cod: 63, cat: 'Sobremesas', nome: 'Torta do dia', preco: 18 }
  ];
  var CATS = ['Burgers', 'Combos', 'Porções', 'Bebidas', 'Shakes', 'Sobremesas'];
  var PID = {}; P.forEach(function (p) { PID[p.id] = p; });
  var GARCOM = 'Garçom 1';
  var FORMAS = [['Dinheiro', 'payments'], ['Crédito', 'credit_card'], ['Débito', 'credit_card'], ['Pix', 'qr_code_2']];
  var PASSOS = [
    ['O salão inteiro numa tela', 'Cada mesa mostra o status pela cor, há quanto tempo está aberta e o nome do cliente. O cifrão marca pagamento parcial, e o relógio marca a mesa parada há mais tempo que o restaurante definiu.', 'Toque na mesa 5, que está livre.'],
    ['Achar a mesa na hora', 'O filtro deixa na tela só as mesas ocupadas e fechando, as áreas separam o salão e a busca acha a mesa pelo número.', 'Ligue o filtro, abra as áreas ou digite um número na busca.'],
    ['Lançar o pedido', 'O garçom acha o produto pelo código ou pela categoria e envia. Cada item entra na comanda com a hora e o nome de quem lançou, e sai na cozinha.', 'Toque nos produtos e depois em Enviar para cozinha.'],
    ['Imprimir a parcial', 'A mesa quer conferir antes de pedir a conta? A pré-conta sai na impressora, e a mesa continua aberta.', 'Toque em Imprimir parcial.'],
    ['Mudar a comanda de mesa', 'O grupo trocou de lugar? A Transferência Total leva a comanda inteira para outra mesa, sem lançar de novo.', 'Toque em Transferência Total e escolha a mesa.'],
    ['Fechar a conta', 'Taxa de serviço, número de pessoas para o ticket médio e pagamento parcial. Com a conta paga, a mesa volta para livre.', 'Toque em Fechar comanda e receba.']
  ];
  var R = function (v) { return 'R$ ' + v.toFixed(2).replace('.', ','); };
  var R2 = function (v) { return 'R$' + v.toFixed(2).replace('.', ','); };
  var ms = function (i, f) { return '<span class="ms' + (f ? ' f' : '') + '">' + i + '</span>'; };
  var esc = function (s) { return String(s).replace(/[<>&"]/g, ''); };
  var hora = function (min) { var d = new Date(Date.now() - min * 60000); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); };
  var tempo = function (m) { return m >= 360 ? '+6h' : m >= 60 ? Math.floor(m / 60) + 'h' + ('0' + (m % 60)).slice(-2) : m + 'min'; };

  var OC = { 1: [48, 'Ana'], 2: [25, ''], 4: [72, 'Bruno'], 7: [131, ''], 8: [12, 'Carla'], 10: [37, ''], 11: [54, 'Diego'], 13: [118, ''], 14: [63, 'Elisa'], 18: [19, ''], 19: [41, 'Fábio'], 22: [8, ''] };
  var FE = { 3: [95, ''], 9: [84, 'Gabi'], 16: [77, ''], 21: [102, 'Hugo'] };
  var M = [];
  for (var n = 1; n <= 24; n++) {
    var o = OC[n] || FE[n], m = { n: n, st: OC[n] ? 'oc' : FE[n] ? 'fe' : 'li', min: o ? o[0] : 0, nome: o ? o[1] : '', area: n <= 16 ? 'Salão' : 'Varanda', itens: [], pago: 0, pes: 2, serv: true, rel: n === 7 || n === 13, t0: Date.now() };
    if (o) for (var k = 0; k < 2 + (n % 3); k++) m.itens.push({ id: P[(n * 7 + k * 5) % 24].id, h: hora(Math.max(2, o[0] - k * 9)), g: GARCOM });
    if (n === 9 || n === 14) m.pago = 40;
    M.push(m);
  }
  var st = { aba: 'prod', v: 0, m: null, filtro: false, busca: '', areas: false, area: 'Todas', car: {}, cat: '', cod: '', resumo: false, jan: null, forma: 3, valor: '', feitos: {}, log: [] };
  var mesa = function (n) { return M[n - 1]; };
  var sub = function (m) { return m.itens.reduce(function (s, i) { return s + PID[i.id].preco; }, 0); };
  var total = function (m) { return sub(m) * (m.serv ? 1.1 : 1); };
  var resta = function (m) { return Math.max(0, total(m) - m.pago); };
  var minutos = function (m) { return m.min + Math.floor((Date.now() - m.t0) / 60000); };
  var grupo = function (L) { var g = {}, o = []; L.forEach(function (i) { if (!g[i.id]) { g[i.id] = 0; o.push(i.id); } g[i.id]++; }); return o.map(function (id) { return [PID[id], g[id]]; }); };

  raiz.classList.add('fm');
  raiz.innerHTML =
    '<div class="fm-rol"><p class="fm-dica">' + ms('swipe') + 'Arraste a tela para o lado para ver tudo.</p><div class="dt-ap"><div class="fm-tela" role="application" aria-label="Mapa de mesas de demonstração">' +
      '<div class="fm-pg" data-v="0"><div class="fm-top"><div class="fm-lg"><i>VU<br>CA</i>SUA CASA</div>' + ms('print') + '<span class="ci">Sair (F12)' + ms('logout') + '</span><span class="ci">' + ms('menu') + '</span></div>' +
        '<div class="fm-bar"><h6>Mesas</h6><button class="fm-tg" data-filtro><i></i>Ocupado e Fechando</button><label>' + ms('print') + '<input data-f3 placeholder="imprimir/fechar (F3)" inputmode="numeric" maxlength="2"></label><label>' + ms('search') + '<input data-f4 placeholder="buscar (F4)" inputmode="numeric" maxlength="2"></label></div>' +
        '<button class="fm-ar" data-areas></button><div class="fm-gr"></div></div>' +
      '<div class="fm-pg" data-v="1"><div class="fm-ch"></div>' +
        '<div class="fm-vf"><i>' + ms('redeem', 1) + '</i><div><b>CLIENTE AINDA NÃO É VUCAFOOD</b><small>Cadastre no VucaFood e participe dos benefícios do restaurante</small></div><button data-qr>QR de cadastro →</button></div>' +
        // celular: as três colunas viram abas
        '<div class="fm-abas"><button data-aba="prod">' + ms('restaurant_menu') + 'Cardápio</button><button data-aba="car">' + ms('shopping_cart') + 'Pedido<span class="n" data-ncar></span></button><button data-aba="com">' + ms('receipt_long') + 'Comanda</button></div>' +
        '<div class="fm-co fm-c1">' + ms('search') + '<input class="fm-bus" data-cod placeholder="digite o código do produto (F4)"><div class="fm-cats"></div><div class="fm-prs"></div></div>' +
        '<div class="fm-co fm-c2"><div class="fm-ci">' + ms('shopping_cart') + '<span class="q">' + ms('sticky_note_2') + '</span></div><div class="fm-car"></div><div class="fm-ca"><button class="l" data-limpa>' + ms('delete') + '</button><button class="e" data-envia>Enviar para cozinha (F2)' + ms('send', 1) + '</button></div></div>' +
        '<div class="fm-co fm-c3"><div class="fm-c3h"><b>COMANDA</b><button data-resumo>' + ms('list') + 'Resumo</button><button data-ab="transf">' + ms('swap_horiz') + 'Transferências</button></div><div class="fm-cm"></div><div class="fm-cb"><button class="p" data-ab="parcial">Imprimir parcial<br>(F10)' + ms('print', 1) + '</button><button class="f" data-ab="fechar">Fechar<br>comanda (F3)' + ms('lock', 1) + '</button></div></div></div>' +
      '<div class="fm-veu" data-veu></div><div class="fm-av" data-aviso></div>' +
    '</div></div></div>' +
    '<div class="dt-ex"><ol class="dt-ps">' + PASSOS.map(function (s, i) { return '<li data-passo="' + i + '"><b>' + s[0] + '</b><div><p>' + s[1] + '</p><p class="ac"><span class="ms f">touch_app</span><span>' + s[2] + '</span></p></div></li>'; }).join('') + '</ol>' +
      '<div class="dt-coz" hidden><small><span class="ms f">receipt_long</span>O que saiu na cozinha e no caixa</small><ul></ul></div>' +
      '<p class="dt-nota">Salão, clientes, cardápio e preços são de demonstração. O mapa e a comanda seguem a tela da Frente de Loja; as janelas de fechamento e de transferência são uma montagem simplificada.</p></div>';

  var q = function (s) { return raiz.querySelector(s); }, veu = q('[data-veu]'), tAv;
  function aviso(t) { var a = q('[data-aviso]'); a.textContent = t; a.classList.add('on'); clearTimeout(tAv); tAv = setTimeout(function () { a.classList.remove('on'); }, 2400); }
  function log(t) { st.log.unshift(t); st.log = st.log.slice(0, 5); }

  function mapa() {
    q('[data-filtro]').classList.toggle('on', st.filtro);
    q('[data-areas]').innerHTML = st.areas ? ['Todas', 'Salão', 'Varanda'].map(function (a) { return '<span class="a' + (a === st.area ? ' on' : '') + '" data-area="' + a + '">' + a + '</span>'; }).join('') : '<b>Áreas' + (st.area !== 'Todas' ? ': ' + st.area : '') + '</b>';
    var L = M.filter(function (m) { return (!st.filtro || m.st !== 'li') && (st.area === 'Todas' || m.area === st.area) && (!st.busca || String(m.n).indexOf(st.busca) === 0); });
    q('.fm-gr').innerHTML = L.length ? L.map(function (m) {
      return '<button class="fm-m ' + m.st + (m.n === 5 && m.st === 'li' && !st.feitos[0] ? ' alvo' : '') + '" data-mesa="' + m.n + '"><b>' + m.n + '</b><small>' + (m.st === 'li' ? '' : ms('person') + (m.nome || '')) + '</small><em>' + (m.st === 'li' ? 'LIVRE' : m.st === 'fe' ? 'FECHANDO' : 'OCUPADA ' + tempo(minutos(m))) + '</em>' + (m.rel && m.st !== 'li' ? '<i>' + ms('timer') + '</i>' : '') + (m.pago > 0 ? '<i>' + ms('attach_money') + '</i>' : '') + '</button>';
    }).join('') : '<p class="fm-vz">Nenhuma mesa com esse filtro.</p>';
  }
  function produtos() {
    q('.fm-cats').innerHTML = CATS.map(function (c) { return '<button class="' + (c === st.cat ? 'on' : '') + '" data-cat="' + c + '">' + c + ms('chevron_right') + '</button>'; }).join('');
    var f = st.cod.trim().toLowerCase();
    var L = P.filter(function (p) { return (!st.cat || p.cat === st.cat) && (!f || String(p.cod).indexOf(f) === 0 || p.nome.toLowerCase().indexOf(f) >= 0); });
    q('.fm-prs').innerHTML = L.length ? L.map(function (p) { return '<button data-prod="' + p.id + '">' + p.cod + ' - ' + p.nome + '<em>' + R2(p.preco) + '</em>' + ms('add') + '</button>'; }).join('') : '<p class="fm-cmv">Nenhum produto com esse código ou nome.</p>';
  }
  function carrinho() {
    var L = P.filter(function (p) { return st.car[p.id]; });
    q('.fm-car').innerHTML = L.length ? L.map(function (p) { var n = st.car[p.id]; return '<div class="fm-li"><b>' + p.nome + '</b><span><button data-ci="' + p.id + '" data-d="-1">−</button>' + n + '<button data-ci="' + p.id + '" data-d="1">+</button></span><em>' + R2(p.preco * n) + '</em></div>'; }).join('') : '<p>Nenhum pedido no carrinho</p>';
    q('[data-envia]').disabled = !L.length;
    var nc = L.reduce(function (s, p) { return s + st.car[p.id]; }, 0), b = q('[data-ncar]');
    b.textContent = nc || ''; b.classList.toggle('on', nc > 0);
  }
  function abas() {
    q('.fm-pg[data-v="1"]').setAttribute('data-aba', st.aba);
    [].forEach.call(raiz.querySelectorAll('[data-aba]'), function (b) { if (b.tagName === 'BUTTON') b.classList.toggle('on', b.dataset.aba === st.aba); });
  }
  var celular = function () { return window.matchMedia('(max-width:700px)').matches; };
  function comanda() {
    var m = mesa(st.m);
    q('.fm-ch').innerHTML = '<button class="x" data-sai>' + ms('close') + '</button><span class="fm-avt">' + ms('person', 1) + '</span><span class="fm-cn"><b>' + (m.nome || 'Sem nome') + '</b><small>Mesa ' + m.n + '</small></span><button class="fm-bo" data-cli>' + ms('account_circle') + 'Clientes</button><span class="fm-kv"><small>QTD</small><b>' + m.pes + ms('edit') + '</b></span><span class="fm-kv t"><small>SENTADO HÁ</small><b>' + (m.itens.length ? tempo(minutos(m)) : 'agora') + '</b></span><span class="dir"><button class="fm-bo" data-ab="transf">Transferência Total <u>F11</u></button>' + ms('logout') + ms('menu') + '</span>';
    q('[data-resumo]').classList.toggle('on', st.resumo);
    var h;
    if (!m.itens.length) h = '<p class="fm-cmv">Comanda vazia. Lance os produtos e envie para a cozinha.</p>';
    else if (st.resumo) h = grupo(m.itens).map(function (g) { return '<div class="fm-ic r"><b>' + g[1] + '× ' + g[0].nome + '<em>' + R2(g[0].preco * g[1]) + '</em></b></div>'; }).join('') + '<div class="fm-ic t"><b>Subtotal<em>' + R2(sub(m)) + '</em></b></div>';
    else h = m.itens.map(function (i) { var p = PID[i.id]; return '<div class="fm-ic"><b>' + p.nome + '<em>' + p.preco.toFixed(2).replace('.', ',') + '</em></b><small>' + ms('schedule') + '<span>' + i.h + '</span>' + ms('person') + '<span>' + i.g + '</span></small></div>'; }).join('');
    q('.fm-cm').innerHTML = h;
    [].forEach.call(raiz.querySelectorAll('.fm-cb button'), function (b) { b.disabled = !m.itens.length; });
  }
  function contaLinhas(m) {
    return grupo(m.itens).map(function (g) { return '<div class="fm-ln"><span>' + g[1] + '× ' + g[0].nome + '</span><b>' + R(g[0].preco * g[1]) + '</b></div>'; }).join('');
  }
  function janela() {
    var j = st.jan, m = st.m ? mesa(st.m) : null; veu.className = 'fm-veu' + (j ? ' on' : '');
    if (!j || !m) { veu.innerHTML = ''; return; }
    var x = '<button data-fecha>' + ms('close') + '</button>';
    if (j === 'parcial') {
      veu.innerHTML = '<div class="fm-pap"><h5>SUA CASA</h5><small>PRÉ-CONTA · Mesa ' + m.n + ' · ' + hora(0) + '</small>' + contaLinhas(m) + '<div class="fm-ln t"><span>Subtotal</span><b>' + R(sub(m)) + '</b></div><div class="fm-ln"><span>Serviço (10%)</span><b>' + R(sub(m) * .1) + '</b></div><div class="fm-ln"><span><b>Total</b></span><b>' + R(sub(m) * 1.1) + '</b></div><div class="fm-ac"><button class="c" data-fecha>Fechar</button></div></div>';
    } else if (j === 'transf') {
      var L = M.filter(function (o) { return o.st === 'li' && o.n !== m.n; });
      veu.innerHTML = '<div class="fm-jn"><h5>Transferência Total<small>Mesa ' + m.n + '</small>' + x + '</h5><p>Escolha a mesa livre que vai receber a comanda inteira.</p><div class="fm-tm">' + L.map(function (o) { return '<button data-para="' + o.n + '">' + o.n + '</button>'; }).join('') + '</div></div>';
    } else if (j === 'fechar') {
      var t = total(m), r = resta(m);
      veu.innerHTML = '<div class="fm-jn"><h5>Fechar comanda<small>Mesa ' + m.n + '</small>' + x + '</h5>' + contaLinhas(m) +
        '<div class="fm-ln s" style="margin-top:5px"><span>Subtotal</span><b>' + R(sub(m)) + '</b></div>' +
        '<div class="fm-ln s"><button class="fm-tg' + (m.serv ? ' on' : '') + '" data-serv><i></i>Taxa de serviço (10%)</button><b>' + R(m.serv ? sub(m) * .1 : 0) + '</b></div>' +
        '<div class="fm-ln s"><span>Pessoas na mesa</span><span class="fm-stp"><button data-pes="-1">−</button>' + m.pes + '<button data-pes="1">+</button></span></div>' +
        '<div class="fm-ln t"><span>Total</span><b>' + R(t) + '</b></div><div class="fm-ln s"><span>Por pessoa</span><b>' + R(t / m.pes) + '</b></div>' +
        (m.pago > 0 ? '<div class="fm-ln s"><span>Já recebido</span><b>' + R(m.pago) + '</b></div><div class="fm-ln f"><span>Falta receber</span><b>' + R(r) + '</b></div>' : '') +
        '<div class="fm-fo">' + FORMAS.map(function (f, i) { return '<button class="' + (i === st.forma ? 'on' : '') + '" data-forma="' + i + '">' + ms(f[1]) + f[0] + '</button>'; }).join('') + '</div>' +
        '<label class="fm-vl">Valor a receber<input data-valor inputmode="decimal" value="' + esc(st.valor || r.toFixed(2).replace('.', ',')) + '"></label>' +
        '<div class="fm-ac"><button class="o" data-sofecha>Só fechar a conta</button><button class="c" data-recebe>Receber</button></div></div>';
    }
  }
  function painel() {
    var g = st.v === 0 ? ((st.filtro || st.busca || st.areas || st.area !== 'Todas') ? 1 : 0) : st.jan === 'parcial' ? 3 : st.jan === 'transf' ? 4 : st.jan === 'fechar' ? 5 : 2;
    [].forEach.call(raiz.querySelectorAll('[data-passo]'), function (li, i) { li.className = (i === g ? 'on' : '') + (st.feitos[i] && i !== g ? ' ok' : ''); });
    var c = q('.dt-coz'); c.hidden = !st.log.length;
    c.querySelector('ul').innerHTML = st.log.map(function (l) { return '<li><span>' + l + '</span></li>'; }).join('');
  }
  function mostra() {
    [].forEach.call(raiz.querySelectorAll('[data-v]'), function (e) { e.classList.toggle('on', +e.dataset.v === st.v); });
    if (st.v === 0) mapa(); else { produtos(); carrinho(); comanda(); abas(); }
    janela(); painel();
  }
  function abreMesa(n) { st.aba = mesa(n).itens.length ? 'com' : 'prod'; st.m = n; st.v = 1; st.car = {}; st.cat = ''; st.cod = ''; st.resumo = false; st.jan = null; st.valor = ''; st.feitos[0] = 1; q('[data-cod]').value = ''; mostra(); }
  function sai() { st.v = 0; st.jan = null; st.m = null; mostra(); }
  function comItens() { var m = mesa(st.m); if (!m.itens.length) { ['a', 'k9', 'k13'].forEach(function (id) { m.itens.push({ id: id, h: hora(0), g: GARCOM }); }); m.st = 'oc'; m.min = 0; m.t0 = Date.now(); } }

  raiz.addEventListener('input', function (e) {
    var t = e.target;
    if (t.matches('[data-f4]')) { st.busca = t.value.replace(/\D/g, ''); st.feitos[1] = 1; mapa(); painel(); }
    if (t.matches('[data-cod]')) { st.cod = t.value; produtos(); }
    if (t.matches('[data-valor]')) st.valor = t.value;
  });
  raiz.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter') return;
    if (e.target.matches('[data-f3]')) { var m = mesa(+e.target.value); e.target.value = ''; if (m && m.st !== 'li') { abreMesa(m.n); st.jan = 'fechar'; mostra(); } else aviso('Digite o número de uma mesa ocupada'); }
    if (e.target.matches('[data-f4]')) { var o = mesa(+e.target.value); if (o) { st.busca = ''; e.target.value = ''; abreMesa(o.n); } }
  });
  raiz.addEventListener('click', function (e) {
    var a = e.target.closest('[data-area]');
    if (a) { st.area = a.dataset.area; st.areas = false; st.feitos[1] = 1; return mostra(); }
    var t = e.target.closest('button,[data-passo]'); if (!t) { if (e.target === veu && st.jan) { st.jan = null; mostra(); } return; }
    var d = t.dataset, m = st.m ? mesa(st.m) : null;
    if (d.passo !== undefined) {
      var n = +d.passo;
      // celular: o passo fica embaixo da tela; sobe até ela para o cliente ver o que mudou
      if (celular()) { var tl = q('.fm-tela').getBoundingClientRect(); if (tl.top < 60 || tl.bottom > innerHeight) scrollTo({ top: scrollY + tl.top - 80, behavior: 'smooth' }); }
      if (n === 2) st.aba = 'prod';
      if (n === 0) { st.filtro = false; st.busca = ''; st.area = 'Todas'; st.areas = false; q('[data-f4]').value = ''; return sai(); }
      if (n === 1) { st.filtro = true; st.feitos[1] = 1; return sai(); }
      if (!st.m) { var li = M.filter(function (o) { return o.st === 'li'; })[0] || M[0]; abreMesa(mesa(5).st === 'li' ? 5 : li.n); }
      if (n > 2) comItens();
      st.jan = [null, null, null, 'parcial', 'transf', 'fechar'][n]; st.valor = '';
      if (n === 3) { st.feitos[3] = 1; log('Impressora · pré-conta da mesa ' + st.m + ': ' + R(sub(mesa(st.m)) * 1.1)); }
      return mostra();
    }
    if (d.aba) { st.aba = d.aba; return abas(); }
    if (d.filtro !== undefined) { st.filtro = !st.filtro; st.feitos[1] = 1; return mostra(); }
    if (d.areas !== undefined) { st.areas = !st.areas; return mostra(); }
    if (d.mesa) return abreMesa(+d.mesa);
    if (d.sai !== undefined) return sai();
    if (d.fecha !== undefined) { st.jan = null; return mostra(); }
    if (d.qr !== undefined) return aviso('O QR de cadastro aparece para o cliente ler com o celular');
    if (d.cli !== undefined) return aviso('Aqui o garçom busca ou cadastra o cliente da mesa');
    if (d.cat) { st.cat = st.cat === d.cat ? '' : d.cat; return produtos(); }
    if (d.prod) { st.car[d.prod] = (st.car[d.prod] || 0) + 1; carrinho(); if (celular()) aviso(PID[d.prod].nome + ' no pedido'); return; }
    if (d.ci) { st.car[d.ci] += +d.d; if (st.car[d.ci] <= 0) delete st.car[d.ci]; return carrinho(); }
    if (d.limpa !== undefined) { st.car = {}; return carrinho(); }
    if (d.envia !== undefined) {
      var it = [];
      P.forEach(function (p) { var k = st.car[p.id]; if (!k) return; it.push(k + '× ' + p.nome); for (var i = 0; i < k; i++) m.itens.push({ id: p.id, h: hora(0), g: GARCOM }); });
      if (m.st === 'li') { m.st = 'oc'; m.min = 0; m.t0 = Date.now(); }
      log('Cozinha · Mesa ' + m.n + ': ' + it.join(', ')); st.car = {}; st.feitos[2] = 1; st.aba = 'com'; mostra(); return aviso('Pedido enviado para a cozinha');
    }
    if (d.resumo !== undefined) { st.resumo = !st.resumo; return comanda(); }
    if (d.ab) {
      if (!m.itens.length) return aviso('Lance um produto na comanda primeiro');
      st.jan = d.ab; st.valor = '';
      if (d.ab === 'parcial') { st.feitos[3] = 1; log('Impressora · pré-conta da mesa ' + m.n + ': ' + R(sub(m) * 1.1)); }
      return mostra();
    }
    if (d.para) {
      var o = mesa(+d.para); o.itens = m.itens; o.st = m.st === 'li' ? 'oc' : m.st; o.min = m.min; o.t0 = m.t0; o.nome = m.nome; o.pago = m.pago; o.pes = m.pes; o.serv = m.serv; o.rel = m.rel;
      m.itens = []; m.st = 'li'; m.nome = ''; m.pago = 0; m.min = 0; m.rel = false;
      log('Mesa ' + m.n + ' → Mesa ' + o.n + ': comanda transferida'); st.feitos[4] = 1; st.m = o.n; st.jan = null; mostra(); return aviso('Comanda transferida para a mesa ' + o.n);
    }
    if (d.serv !== undefined) { m.serv = !m.serv; st.valor = ''; return janela(); }
    if (d.pes) { m.pes = Math.max(1, Math.min(20, m.pes + +d.pes)); return janela(); }
    if (d.forma) { st.forma = +d.forma; return janela(); }
    if (d.sofecha !== undefined) { m.st = 'fe'; log('Impressora · conta da mesa ' + m.n + ': ' + R(total(m))); st.feitos[5] = 1; var k = m.n; sai(); return aviso('Mesa ' + k + ' fechando'); }
    if (d.recebe !== undefined) {
      var r = resta(m), v = parseFloat(String(st.valor || r).replace(/\./g, '').replace(',', '.'));
      if (st.valor === '') v = r;
      if (!(v > 0)) return aviso('Digite um valor maior que zero');
      v = Math.min(v, r); m.pago += v; st.feitos[5] = 1; st.valor = '';
      log('Caixa · Mesa ' + m.n + ': ' + R(v) + ' no ' + FORMAS[st.forma][0].toLowerCase());
      var num = m.n;
      if (resta(m) < .005) { m.itens = []; m.st = 'li'; m.nome = ''; m.pago = 0; m.min = 0; m.rel = false; m.serv = true; sai(); return aviso('Conta paga. Mesa ' + num + ' livre'); }
      m.st = 'fe'; sai(); return aviso('Pagamento parcial. Faltam ' + R(resta(m)));
    }
  });
  function escala() { var vw = window.innerWidth, z = vw <= 1000 ? Math.max(.8, Math.min(1.3, (vw - 44) / 760)) : Math.max(.6, Math.min(1.35, (raiz.clientWidth - 36 - 350) / 760, (window.innerHeight - 170) / 428)); raiz.style.setProperty('--z', z.toFixed(3)); }
  escala(); window.addEventListener('resize', escala);
  setInterval(function () { if (st.v === 0 && !document.hidden) mapa(); }, 60000);
  mostra();
})();
