/* POS para mexer: fluxo do VUCA POS no visual novo, com salão, clientes e cardápio de demonstração */
(function () {
  var raiz = document.querySelector('.dt[data-demo="pos"]');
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
  var GARCOM = 'Ana';
  var FORMAS = [['Crédito', 'credit_card', 'no crédito'], ['Débito', 'credit_card', 'no débito'], ['Pix', 'qr_code_2', 'no Pix'], ['Dinheiro', 'payments', 'em dinheiro']];
  var PASSOS = [
    ['O salão na palma da mão', 'Cada mesa com o status pela cor, o tempo sentado e o valor da conta. A barra verde e âmbar mostra o pagamento parcial, e a faixa no topo avisa a mesa que chamou.', 'Toque na mesa 02, que está limpa.'],
    ['Lançar o pedido na mesa', 'O garçom acha o produto pelo código ou pelo nome, sem sair do lado do cliente.', 'Ponha produtos com o + e toque no carrinho.'],
    ['Enviar para a cozinha', 'O carrinho mostra o que vai, o garçom desmarca o que deve esperar e envia. O pedido sai na cozinha na hora.', 'Toque em Enviar para a cozinha.'],
    ['Comanda com hora e garçom', 'Cada item fica com a hora e o nome de quem lançou. A conta soma os itens, a taxa de serviço e o que já foi pago.', 'Abra a Comanda e toque em Fechar conta.'],
    ['Receber na própria maquininha', 'Crédito, débito, Pix ou dinheiro com troco, sem redigitar o valor. A taxa de serviço muda num toque, e a conta pode ser paga em partes.', 'Escolha a forma e toque em Pagar.'],
    ['Transferir de mesa', 'O grupo mudou de lugar? A comanda vai inteira para outra mesa.', 'Toque em Transferir e escolha a mesa.'],
    ['Venda rápida no balcão', 'Sem mesa: toca nos produtos, recebe e a maquininha imprime a ficha para o cliente trocar pelo produto.', 'Toque nos produtos e em Pagar.']
  ];
  var R = function (v) { return 'R$ ' + v.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d),)/g, '.'); };
  var N = function (v) { return v.toFixed(2).replace('.', ','); };
  var ms = function (i, f) { return '<span class="ms' + (f ? ' f' : '') + '">' + i + '</span>'; };
  var hora = function (min) { var d = new Date(Date.now() - (min || 0) * 60000); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); };
  var tempo = function (m) { return m < 1 ? 'agora' : m < 60 ? m + ' min' : Math.floor(m / 60) + 'h ' + ('0' + (m % 60)).slice(-2); };
  var dd = function (n) { return ('0' + n).slice(-2); };
  var qr = ''; (function () { var s = 7; for (var i = 0; i < 441; i++) { var x = i % 21, y = (i / 21) | 0, c = (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13), lx = x % 14, ly = y % 14; s = (s * 73 + 11) % 251; qr += '<i class="' + (c ? ((lx === 0 || lx === 6 || ly === 0 || ly === 6 || (lx > 1 && lx < 5 && ly > 1 && ly < 5)) ? '' : 'o') : (s % 2 ? '' : 'o')) + '"></i>'; } })();

  var SEED = { 1: ['oc', 'Rafael', 52, 'shopping_cart'], 3: ['oc', '', 21], 4: ['li', '', 0, 'event_available'], 5: ['fe', 'Júlia', 94], 6: ['oc', 'Bruno', 15, 'schedule'], 7: ['oc', 'Carla', 47], 8: ['su'], 9: ['oc', 'Diego', 33], 11: ['fe', 'Paula', 81], 12: ['oc', 'Marina + 2', 68] };
  var M = [];
  for (var n = 1; n <= 12; n++) {
    var s = SEED[n] || ['li'], m = { n: n, st: s[0], cli: s[1] || '', min: s[2] || 0, selo: s[3] || '', itens: [], pago: 0, pags: [], serv: 10, t0: Date.now() };
    if (s[0] === 'oc' || s[0] === 'fe') for (var k = 0; k < 3 + (n % 3); k++) m.itens.push({ id: P[(n * 5 + k * 7) % 24].id, h: hora(Math.max(3, m.min - k * 11)), g: k % 2 ? 'Caio' : GARCOM });
    if (n === 9) { m.pago = 40; m.pags.push([2, 40, hora(12)]); }
    if (n === 12) { m.pago = 100; m.pags.push([2, 100, hora(11)]); }
    M.push(m);
  }
  var VR = { vr: true, q: {}, itens: [], pago: 0, pags: [], serv: 0 };
  var st = { v: 'mesas', m: null, alvo: null, car: {}, des: {}, cat: '', ov: null, forma: 0, din: '', chamado: true, escuro: false, feitos: {}, log: [], troco: 0 };
  var mesa = function (n) { return M[n - 1]; };
  var sub = function (a) { return a.itens.reduce(function (t, i) { return t + PID[i.id].preco; }, 0); };
  var serv = function (a) { return sub(a) * a.serv / 100; };
  var total = function (a) { return sub(a) + serv(a); };
  var resta = function (a) { return Math.max(0, total(a) - a.pago); };
  var minutos = function (m) { return m.min + Math.floor((Date.now() - m.t0) / 60000); };
  var nCar = function () { var t = 0; for (var k in st.car) t += st.car[k]; return t; };
  var vCar = function (so) { var t = 0; for (var k in st.car) if (!so || !st.des[k]) t += st.car[k] * PID[k].preco; return t; };
  var grupo = function (L) { var g = {}, o = []; L.forEach(function (i) { if (!g[i.id]) { g[i.id] = 0; o.push(i.id); } g[i.id]++; }); return o.map(function (id) { return [PID[id], g[id]]; }); };
  var nomeAlvo = function (a) { return a.vr ? 'Venda rápida' : 'Mesa ' + dd(a.n); };

  raiz.classList.add('px');
  raiz.innerHTML =
    '<div class="dt-ap"><div class="px-pos"><div class="px-tela" role="application" aria-label="Maquininha de demonstração"></div></div></div>' +
    '<div class="dt-ex"><ol class="dt-ps">' + PASSOS.map(function (s, i) { return '<li data-passo="' + i + '"><b>' + s[0] + '</b><div><p>' + s[1] + '</p><p class="ac"><span class="ms f">touch_app</span><span>' + s[2] + '</span></p></div></li>'; }).join('') + '</ol>' +
      '<div class="dt-coz" hidden><small><span class="ms f">receipt_long</span>O que saiu na cozinha e no caixa</small><ul></ul></div>' +
      '<div class="px-tema"><button data-tema="0" class="on">Tema claro</button><button data-tema="1">Tema escuro</button></div>' +
      '<p class="dt-nota">Salão, clientes, cardápio e preços são de demonstração. As telas seguem o visual novo da POS. Nada é cobrado nem enviado.</p></div>';
  var tela = raiz.querySelector('.px-tela'), q = function (s) { return raiz.querySelector(s); }, tT, tC;
  function log(t) { st.log.unshift(t); st.log = st.log.slice(0, 5); }
  function toast(t) { st.toast = t; var e = q('.px-toast'); if (e) { e.querySelector('span:last-child').textContent = t; e.classList.add('on'); } clearTimeout(tT); tT = setTimeout(function () { st.toast = ''; var x = q('.px-toast'); if (x) x.classList.remove('on'); }, 1800); }

  var sb = function () { return '<div class="px-sb"><span>' + hora() + '</span><span>' + ms('wifi') + ms('signal_cellular_alt') + ms('battery_5_bar') + '</span></div>'; };
  function hd(t, s, volta, extra) { return sb() + '<div class="px-hd">' + (volta ? '<button class="px-hb" data-volta aria-label="Voltar">' + ms('chevron_left') + '</button>' : '<span style="width:6px"></span>') + '<div>' + t + (s ? '<small>' + s + '</small>' : '') + '</div>' + (extra || '') + '<button class="px-hb" data-menu aria-label="Menu">' + ms('menu') + '</button></div>'; }
  function nav(on) { var n = nCar(), I = [['cliente', 'Cliente', 'person'], ['cardapio', 'Cardápio', 'menu_book'], ['carrinho', '', 'shopping_cart'], ['comanda', 'Comanda', 'receipt_long'], ['transf', 'Transferir', 'swap_horiz']]; return '<div class="px-nav">' + I.map(function (x) { return x[1] ? '<button class="' + (on === x[0] ? 'on' : '') + '" data-ir="' + x[0] + '">' + ms(x[2], on === x[0]) + x[1] + '</button>' : '<button class="ce' + (n ? ' tem' : '') + '" data-ir="carrinho" aria-label="Carrinho">' + ms(x[2], 1) + (n ? '<u>' + n + '</u>' : '') + '</button>'; }).join('') + '</div>'; }
  function subMesa(m) { return 'Mesa ' + dd(m.n) + (m.cli ? ' · ' + m.cli : '') + (m.itens.length ? ' · ' + tempo(minutos(m)) : ''); }
  function totais(a) { return '<div class="px-tot"><div><span>Itens</span><b>' + R(sub(a)) + '</b></div><div><span>Taxa de serviço (' + a.serv + '%)</span><b>' + R(serv(a)) + '</b></div>' + (a.pago ? '<div class="ok"><span>Pago</span><b>' + R(a.pago) + '</b></div>' : '') + '<div class="t"><span>' + (a.pago ? 'Restante' : 'Total') + '</span><b>' + R(resta(a)) + '</b></div></div>'; }

  var V = {
    mesas: function () {
      var rec = 4218.4 + st.rec, lan = M.reduce(function (t, m) { return t + total(m); }, 0);
      return hd('Mesas', 'Seu restaurante · Salão principal') +
        (st.chamado && mesa(12).st === 'oc' ? '<button class="px-cbar" data-chamado><i></i><b>Mesa 12 pediu a conta</b><u>' + ms('schedule') + '6 min</u>' + ms('chevron_right') + '</button>' : '') +
        '<div class="px-co"><div class="px-chips"><span class="px-chip on">Faturamento</span><span class="px-chip">Áreas</span><span class="px-chip">Fechar mesas</span></div>' +
        '<div class="px-kpis"><div><span>' + ms('payments') + 'Recebido hoje</span><b>' + R(rec) + '</b></div><div><span>' + ms('table_restaurant') + 'Lançado nas mesas</span><b>' + R(lan) + '</b></div></div>' +
        '<div class="px-bus">' + ms('search') + '<span>Buscar mesa pelo número</span></div><div class="px-mesas">' + M.map(function (m) {
          var oc = m.st === 'oc' || m.st === 'fe', t = total(m), pg = oc && m.pago > 0;
          var selo = m.n === 12 && st.chamado && m.st === 'oc' ? '<i class="vm">' + ms('receipt_long') + '</i>' : pg ? '<i>' + ms('payments') + '</i>' : m.selo && (oc || m.st === 'li') && !(m.selo !== 'event_available' && !oc) ? '<i>' + ms(m.selo) + '</i>' : '';
          return '<button class="px-mesa ' + m.st + (m.n === 2 && m.st === 'li' && !st.feitos[0] ? ' alvo' : '') + '" data-mesa="' + m.n + '">' + selo + '<b>' + dd(m.n) + '</b>' +
            (oc ? '<div>' + (m.cli ? '<span>' + ms('person') + m.cli + '</span>' : '') + '<span>' + ms('schedule') + tempo(minutos(m)) + '</span><span>' + R(t) + '</span>' + (pg ? '<span class="pg"><i style="width:' + Math.round(m.pago / t * 100) + '%"></i></span><span class="pts"><u>' + N(m.pago) + '</u><s>' + N(resta(m)) + '</s></span>' : '') + '</div>' : '') +
            '<em>' + { li: 'Limpa', oc: 'Ocupada', fe: 'Fechando', su: 'Suja' }[m.st] + '</em></button>';
        }).join('') + '</div></div>';
    },
    cardapio: function () {
      var m = st.alvo, L = P.filter(function (p) { return !st.cat || p.cat === st.cat; });
      return hd('Cardápio', subMesa(m), 1) + '<div class="px-co nv g0" style="padding-top:12px"><div class="px-bus">' + ms('search') + '<input data-busca placeholder="Buscar por código ou nome"></div>' +
        '<div class="px-chips" style="margin-top:10px">' + CATS.map(function (c) { return '<button class="px-chip' + (c === st.cat ? ' on' : '') + '" data-cat="' + c + '">' + c + '</button>'; }).join('') + '</div>' +
        L.map(function (p) { var n = st.car[p.id]; return '<div class="px-prod" data-nome="' + p.cod + ' ' + p.nome.toLowerCase() + '"><div><b><u>' + p.cod + '</u>' + p.nome + '</b><em>' + R(p.preco) + '</em></div>' + (n ? '<div class="px-stp"><button data-menos="' + p.id + '">' + ms('remove') + '</button><b>' + n + '</b><button class="m" data-mais="' + p.id + '">' + ms('add') + '</button></div>' : '<button class="px-add" data-mais="' + p.id + '" aria-label="Adicionar">' + ms('add') + '</button>') + '</div>'; }).join('') + '</div>' + nav('cardapio');
    },
    carrinho: function () {
      var m = st.alvo, L = P.filter(function (p) { return st.car[p.id]; }), n = L.filter(function (p) { return !st.des[p.id]; }).length;
      if (!L.length) return hd('Carrinho', subMesa(m), 1) + '<div class="px-co nv"><div class="px-vz"><span>' + ms('shopping_cart') + '</span><b>Carrinho vazio</b><p>Ponha produtos pelo cardápio para enviar à cozinha.</p></div></div>' + nav('carrinho');
      return hd('Carrinho', subMesa(m), 1) + '<div class="px-co g0"><div class="px-selt"><b>' + n + ' de ' + L.length + ' marcados</b></div>' +
        L.map(function (p) { var k = st.car[p.id]; return '<div class="px-item"><button class="px-ck' + (st.des[p.id] ? '' : ' on') + '" data-marca="' + p.id + '">' + ms('check') + '</button><span class="px-q">' + k + '</span><div><b>' + p.nome + '</b><span>' + hora() + ' · por ' + GARCOM + '</span></div><em>' + R(p.preco * k) + '</em></div>'; }).join('') +
        '<div class="px-tot"><div class="t"><span>Total marcado</span><b>' + R(vCar(1)) + '</b></div></div></div>' +
        '<div class="px-rd nv"><button class="px-bi pe" data-limpa aria-label="Excluir marcados">' + ms('delete') + '</button><button class="px-btn suc" data-envia' + (n ? '' : ' disabled') + '>' + ms('local_fire_department', 1) + 'Enviar ' + n + ' para a cozinha</button></div>' + nav('carrinho');
    },
    comanda: function () {
      var m = st.alvo;
      if (!m.itens.length) return hd('Comanda', subMesa(m), 1) + '<div class="px-co nv"><div class="px-vz"><span>' + ms('receipt_long') + '</span><b>Comanda vazia</b><p>Os itens aparecem aqui depois de enviados para a cozinha.</p></div></div>' + nav('comanda');
      return hd('Comanda', subMesa(m), 1) + '<div class="px-co g0">' + m.itens.map(function (i) { var p = PID[i.id]; return '<div class="px-item"><span class="px-q">1</span><div><b>' + p.nome + '</b><span>' + i.h + ' · por ' + i.g + '</span></div><em>' + R(p.preco) + '</em></div>'; }).join('') + totais(m) + '</div>' +
        '<div class="px-rd nv"><button class="px-bi" data-parcial aria-label="Imprimir parcial">' + ms('print') + '</button><button class="px-btn" data-fechar>' + ms('lock', 1) + 'Fechar conta</button></div>' + nav('comanda');
    },
    cliente: function () {
      var m = st.alvo;
      return hd('Mesa ' + dd(m.n), m.cli || 'Sem cliente identificado', 1) + '<div class="px-co nv"><span class="px-rot">Compartilhar com o cliente</span>' +
        '<div class="px-card"><div class="px-qr">' + qr + '</div><div><b>Entrar nesta mesa</b><p>Quem aponta a câmera se cadastra e entra nesta visita. O restaurante passa a saber quem é o cliente.</p></div></div>' +
        '<div class="px-kpis" style="grid-template-columns:repeat(2,1fr)"><div><span>Pessoas na mesa</span><b>2</b></div><div><span>Sentada há</span><b>' + (m.itens.length ? tempo(minutos(m)) : 'agora') + '</b></div></div></div>' + nav('cliente');
    },
    transf: function () {
      var m = st.alvo, L = M.filter(function (o) { return o.st === 'li'; });
      return hd('Transferir', subMesa(m), 1) + '<div class="px-co nv g0"><span class="px-rot" style="padding:14px 0 4px">' + (m.itens.length ? 'Levar a comanda inteira para' : 'A comanda está vazia') + '</span>' +
        (m.itens.length ? L.map(function (o) { return '<button class="px-lin" data-para="' + o.n + '"><span>' + ms('table_restaurant') + '</span><b>Mesa ' + dd(o.n) + '</b><span class="px-st">Limpa</span>' + ms('chevron_right') + '</button>'; }).join('') : '') + '</div>' + nav('transf');
    },
    pagar: function () {
      var a = st.alvo, t = total(a), r = resta(a), pct = t ? Math.round(a.pago / t * 100) : 0, f = FORMAS[st.forma];
      return hd(a.vr ? 'Pagar' : 'Comanda fechada', a.vr ? 'Venda rápida · ' + a.itens.length + ' itens' : subMesa(a), 1) + '<div class="px-co" style="gap:10px">' +
        '<div class="px-res"><div><div><span class="px-rot">Falta pagar</span><strong>' + R(r) + '</strong></div>' + (a.pago ? '<span class="px-tag">' + pct + '% pago</span>' : '') + '</div>' + (a.pago ? '<div class="px-barra"><i style="width:' + pct + '%"></i></div>' : '') +
        '<div class="px-rl"><div>Itens<b>' + R(sub(a)) + '</b></div><button data-serv class="' + (a.serv !== (a.vr ? 0 : 10) ? 'mu' : '') + '"><span>' + (a.serv ? 'Serviço ' + a.serv + '%' : 'Sem serviço') + ms('edit') + '</span><b>' + R(serv(a)) + '</b></button><div>Pago<b>' + R(a.pago) + '</b></div></div></div>' +
        '<span class="px-rot">Forma de pagamento</span><div class="px-forma">' + FORMAS.map(function (x, i) { return '<button class="' + (i === st.forma ? 'on' : '') + '" data-forma="' + i + '">' + ms(x[1]) + x[0] + '</button>'; }).join('') + '</div>' +
        a.pags.map(function (p) { return '<div class="px-pag"><span>' + ms(FORMAS[p[0]][1]) + '</span><div><b>' + FORMAS[p[0]][0] + ' · ' + R(p[1]) + '</b><small>' + p[2] + ' · ' + GARCOM + '</small></div></div>'; }).join('') + '</div>' +
        '<div class="px-rd">' + (a.vr ? '' : '<button class="px-bi" data-reabrir aria-label="Reabrir">' + ms('lock_open') + '</button><button class="px-bi" data-conta aria-label="Imprimir">' + ms('print') + '</button>') + '<button class="px-btn" data-pagar>' + ms(f[1]) + 'Pagar ' + R(r) + ' ' + f[2] + '</button></div>';
    },
    dinheiro: function () {
      var a = st.alvo, r = resta(a), v = st.din === '' ? r : (+st.din) / 100, d = v - r, pe, cta;
      if (d > .005) { pe = '<div class="px-vp"><span>Troco</span><b>' + R(d) + '</b></div>'; cta = 'Receber ' + R(v) + ' · troco ' + R(d); }
      else if (d < -.005) { pe = '<div class="px-vp fa"><span>Faltam ' + R(-d) + ' em outra forma</span><b>' + R(v) + '</b></div>'; cta = 'Receber ' + R(v) + ' e continuar'; }
      else { pe = '<div class="px-vp ze"><span>Sem troco</span><b>R$ 0,00</b></div>'; cta = 'Receber ' + R(v); }
      var notas = [], b = [5, 10, 50, 100];
      b.forEach(function (x) { var k = Math.ceil((r + .01) / x) * x; if (notas.indexOf(k) < 0 && notas.length < 3) notas.push(k); });
      return hd('Pagar em dinheiro', nomeAlvo(a) + ' · falta ' + R(r), 1) + '<div class="px-co" style="gap:10px"><div class="px-visor"><div><span>Falta pagar<b>' + R(r) + '</b></span><span>' + (a.serv ? 'Serviço ' + a.serv + '%' : 'Sem serviço') + '</span></div>' +
        '<div class="px-vv"><span class="px-rot" style="color:rgba(255,255,255,.62)">' + (d < -.005 ? 'Recebido em dinheiro' : 'Troco para') + '</span><b><small>R$</small>' + N(v) + '</b></div>' + pe + '</div>' +
        '<div class="px-chips" style="justify-content:center">' + notas.map(function (k) { return '<button class="px-chip' + (Math.abs(v - k) < .005 ? ' on' : '') + '" data-nota="' + k + '">R$ ' + k + '</button>'; }).join('') + '<button class="px-chip' + (Math.abs(d) < .005 ? ' on' : '') + '" data-nota="0">Sem troco</button></div>' +
        '<div class="px-tec">' + ['1', '2', '3', '4', '5', '6', '7', '8', '9', '00', '0', '<'].map(function (k) { return '<button class="' + (k === '00' || k === '<' ? 'f' : '') + '" data-tec="' + k + '">' + (k === '<' ? ms('backspace') : k) + '</button>'; }).join('') + '</div></div>' +
        '<div class="px-rd"><button class="px-btn" data-receber' + (v > 0 ? '' : ' disabled') + '>' + ms('payments') + cta + '</button></div>';
    },
    vr: function () {
      var L = P.filter(function (p) { return !st.cat || p.cat === st.cat; }), n = 0, t = 0;
      P.forEach(function (p) { var k = VR.q[p.id] || 0; n += k; t += k * p.preco; });
      return hd('Venda rápida', 'Seu restaurante · Balcão') + '<div class="px-co nv"><div class="px-chips"><button class="px-chip' + (st.cat ? '' : ' on') + '" data-cat="">Tudo</button>' + CATS.map(function (c) { return '<button class="px-chip' + (c === st.cat ? ' on' : '') + '" data-cat="' + c + '">' + c + '</button>'; }).join('') + '</div>' +
        '<div class="px-gp">' + L.map(function (p) { var k = VR.q[p.id]; return '<button class="' + (k ? 'on' : '') + '" data-vr="' + p.id + '">' + (k ? '<u data-vrm="' + p.id + '">' + k + '</u>' : '') + '<small>' + p.cod + '</small><b>' + p.nome + '</b><span>' + R(p.preco) + '</span></button>'; }).join('') + '</div></div>' +
        '<div class="px-bvr"><button data-vrl' + (n ? '' : ' disabled') + '>' + ms('delete') + 'Limpar</button><button class="on" data-vrp' + (n ? '' : ' disabled') + '>' + ms('credit_card') + 'Pagar ' + R(t) + '</button></div>';
    }
  };
  var O = {
    menu: function () { return '<div class="px-veu" data-fecha style="background:none"></div><div class="px-pop"><button class="' + (st.v !== 'vr' ? 'on' : '') + '" data-tela="mesas">' + ms('table_restaurant') + 'Venda mesa</button><button class="' + (st.v === 'vr' ? 'on' : '') + '" data-tela="vr">' + ms('shopping_cart_checkout') + 'Venda rápida</button><hr><button data-tema="' + (st.escuro ? 0 : 1) + '">' + ms(st.escuro ? 'light_mode' : 'dark_mode') + (st.escuro ? 'Tema claro' : 'Tema escuro') + '</button></div>'; },
    serv: function () {
      var a = st.alvo;
      return '<div class="px-veu" data-fecha></div><div class="px-sheet"><i></i><div class="px-sht"><div><b>Taxa de serviço</b><span>' + nomeAlvo(a) + ' · itens ' + R(sub(a)) + '</span></div><button class="px-x" data-fecha>' + ms('close') + '</button></div>' +
        '<div class="px-chips">' + [10, 8, 5, 0].map(function (x) { return '<button class="px-chip' + (a.serv === x ? ' on' : '') + '" data-taxa="' + x + '">' + (x ? x + '%' + (x === 10 ? ' <small>padrão</small>' : '') : 'Sem taxa') + '</button>'; }).join('') + '</div>' +
        '<div class="px-prev"><div><span>Itens</span><b>' + R(sub(a)) + '</b></div><div><span>Taxa de serviço</span><b>' + R(serv(a)) + '</b></div><div><span>Falta pagar</span><b>' + R(resta(a)) + '</b></div></div><button class="px-btn" data-fecha style="flex:none">' + ms('check') + 'Aplicar</button></div>';
    },
    pix: function () { var a = st.alvo; return '<div class="px-veu"></div><div class="px-sheet"><i></i><div class="px-sht"><div><b>Pix de ' + R(resta(a)) + '</b><span>' + nomeAlvo(a) + ' · o cliente aponta a câmera</span></div><button class="px-x" data-fecha>' + ms('close') + '</button></div><div class="px-qr">' + qr + '</div><div class="px-esp"><span class="px-spin"></span>Aguardando o pagamento</div><button class="px-btn sec" data-pixok style="flex:none">Simular Pix recebido</button></div>'; },
    cartao: function () { var a = st.alvo; return '<div class="px-veu"></div><div class="px-modal"><span class="px-mic pr">' + ms('contactless') + '</span><b>Aproxime, insira ou passe o cartão</b><p>' + R(resta(a)) + ' ' + FORMAS[st.forma][2] + ' · ' + nomeAlvo(a) + '</p><span class="px-spin g" style="margin:6px 0"></span></div>'; },
    ok: function () { var a = st.alvo; return '<div class="px-veu"></div><div class="px-modal"><span class="px-mic">' + ms('check_circle', 1) + '</span><b>Pagamento concluído</b><p>' + nomeAlvo(a) + ' · ' + R(total(a)) + (st.troco > .005 ? '<br>Troco de ' + R(st.troco) : '') + (a.vr ? '<br>A ficha saiu na impressora para o cliente trocar pelo produto.' : '') + '</p><div class="px-mac"><button class="px-btn sec" data-comp>' + ms('print') + 'Imprimir comprovante</button><button class="px-btn" data-fim>' + (a.vr ? 'Nova venda' : 'Voltar às mesas') + '</button></div></div>'; },
    limpar: function () { return '<div class="px-veu" data-fecha></div><div class="px-modal"><span class="px-mic al">' + ms('cleaning_services') + '</span><b>Mesa ' + dd(st.m) + ' está suja</b><p>Marque como limpa quando ela estiver pronta para o próximo cliente.</p><div class="px-mac"><button class="px-btn" data-limpamesa>Marcar como limpa</button><button class="px-btn gh" data-fecha>Agora não</button></div></div>'; }
  };

  function painel() {
    var vrp = st.alvo && st.alvo.vr;
    var g = st.v === 'vr' || vrp ? 6 : { mesas: 0, cardapio: 1, carrinho: 2, comanda: 3, cliente: 3, pagar: 4, dinheiro: 4, transf: 5 }[st.v];
    [].forEach.call(raiz.querySelectorAll('[data-passo]'), function (li, i) { li.className = (i === g ? 'on' : '') + (st.feitos[i] && i !== g ? ' ok' : ''); });
    var c = q('.dt-coz'); c.hidden = !st.log.length;
    c.querySelector('ul').innerHTML = st.log.map(function (l) { return '<li><span>' + l + '</span></li>'; }).join('');
    [].forEach.call(raiz.querySelectorAll('.px-tema button'), function (b) { b.classList.toggle('on', (+b.dataset.tema === 1) === st.escuro); });
  }
  function mostra(mantem) {
    var co = q('.px-co'), sc = mantem && co ? co.scrollTop : 0;
    tela.className = 'px-tela' + (st.escuro ? ' escuro' : '');
    tela.innerHTML = V[st.v]() + (st.ov ? O[st.ov]() : '') + '<div class="px-toast' + (st.toast ? ' on' : '') + '">' + ms('check_circle', 1) + '<span>' + (st.toast || '') + '</span></div>';
    if (sc) q('.px-co').scrollTop = sc;
    painel();
  }
  function ir(v) { st.toast = ''; clearTimeout(tT); st.v = v; st.ov = null; st.cat = v === 'vr' ? '' : st.cat; mostra(); }
  function abre(n, v) { var m = mesa(n); st.m = n; st.alvo = m; st.car = {}; st.des = {}; st.cat = ''; st.din = ''; st.forma = 0; st.feitos[0] = 1; ir(v || (m.st === 'fe' ? 'pagar' : m.itens.length ? 'comanda' : 'cardapio')); }
  function garante(itens) {
    if (!st.alvo || st.alvo.vr) { var l = mesa(2).st === 'li' ? mesa(2) : M.filter(function (o) { return o.st === 'li'; })[0] || mesa(12); st.m = l.n; st.alvo = l; st.car = {}; st.des = {}; st.feitos[0] = 1; }
    var m = st.alvo;
    if (itens && !m.itens.length) { ['c', 'k9', 'k17'].forEach(function (id) { m.itens.push({ id: id, h: hora(), g: GARCOM }); }); m.st = 'oc'; m.min = 0; m.t0 = Date.now(); }
  }
  function registra(fi, v, troco) {
    var a = st.alvo; a.pago += v; a.pags.push([fi, v, hora()]); st.rec += v; st.troco = troco || 0; st.feitos[a.vr ? 6 : 4] = 1; st.din = '';
    log('Caixa · ' + nomeAlvo(a) + ': ' + R(v) + ' ' + FORMAS[fi][2] + (troco > .005 ? ', troco ' + R(troco) : ''));
    if (resta(a) < .005) { if (a.vr) log('Impressora · ' + a.itens.length + (a.itens.length > 1 ? ' fichas' : ' ficha') + ' da venda rápida'); st.v = 'pagar'; st.ov = 'ok'; mostra(); }
    else { st.v = 'pagar'; st.ov = null; mostra(); toast('Pagamento parcial. Faltam ' + R(resta(a))); }
  }
  st.rec = 0;

  raiz.addEventListener('input', function (e) {
    if (!e.target.matches('[data-busca]')) return;
    var f = e.target.value.trim().toLowerCase();
    [].forEach.call(raiz.querySelectorAll('.px-prod'), function (r) { r.style.display = !f || r.dataset.nome.indexOf(f) >= 0 ? '' : 'none'; });
  });
  raiz.addEventListener('click', function (e) {
    var um = e.target.closest('[data-vrm]');
    if (um) { var id = um.dataset.vrm; VR.q[id]--; if (VR.q[id] <= 0) delete VR.q[id]; return mostra(1); }
    var t = e.target.closest('button,[data-passo],[data-fecha]'); if (!t) return;
    var d = t.dataset, a = st.alvo;
    if (d.passo !== undefined) {
      var n = +d.passo; clearTimeout(tC);
      if (n === 0) { st.alvo = null; st.m = null; return ir('mesas'); }
      if (n === 6) { st.alvo = null; return ir('vr'); }
      garante(n >= 3);
      if (n === 2 && !nCar()) { st.car = { c: 1, k17: 2 }; st.des = {}; }
      if (n === 4) { st.alvo.st = 'fe'; }
      return ir(['', 'cardapio', 'carrinho', 'comanda', 'pagar', 'transf'][n]);
    }
    if (d.tema !== undefined) { st.escuro = d.tema === '1'; st.ov = null; return mostra(1); }
    if (d.fecha !== undefined) { st.ov = null; return mostra(1); }
    if (d.menu !== undefined) { st.ov = st.ov === 'menu' ? null : 'menu'; return mostra(1); }
    if (d.tela) { st.alvo = null; st.m = null; return ir(d.tela); }
    if (d.volta !== undefined) {
      if (st.v === 'dinheiro') return ir('pagar');
      if (a && a.vr) { VR.itens = []; return ir('vr'); }
      st.alvo = null; st.m = null; return ir('mesas');
    }
    if (d.chamado !== undefined) { st.chamado = false; return abre(12, 'comanda'); }
    if (d.mesa) { var m = mesa(+d.mesa); if (m.st === 'su') { st.m = m.n; st.ov = 'limpar'; return mostra(1); } if (m.n === 12) st.chamado = false; return abre(m.n); }
    if (d.limpamesa !== undefined) { mesa(st.m).st = 'li'; st.ov = null; st.m = null; mostra(1); return toast('Mesa limpa'); }
    if (d.ir) return ir(d.ir);
    if (d.cat !== undefined) { st.cat = st.cat === d.cat ? '' : d.cat; return mostra(); }
    if (d.mais) { st.car[d.mais] = (st.car[d.mais] || 0) + 1; st.feitos[1] = 1; return mostra(1); }
    if (d.menos) { st.car[d.menos]--; if (st.car[d.menos] <= 0) delete st.car[d.menos]; return mostra(1); }
    if (d.marca) { st.des[d.marca] = !st.des[d.marca]; return mostra(1); }
    if (d.limpa !== undefined) { for (var k in st.car) if (!st.des[k]) delete st.car[k]; st.des = {}; return mostra(); }
    if (d.envia !== undefined) {
      var it = [];
      P.forEach(function (p) { var k = st.car[p.id]; if (!k || st.des[p.id]) return; it.push(k + '× ' + p.nome); for (var i = 0; i < k; i++) a.itens.push({ id: p.id, h: hora(), g: GARCOM }); delete st.car[p.id]; });
      if (a.st === 'li') { a.st = 'oc'; a.min = 0; a.t0 = Date.now(); }
      st.des = {}; st.feitos[2] = 1; log('Cozinha · Mesa ' + dd(a.n) + ': ' + it.join(', ')); ir('comanda'); return toast('Pedido enviado para a cozinha');
    }
    if (d.parcial !== undefined) { log('Impressora · parcial da mesa ' + dd(a.n) + ': ' + R(total(a))); painel(); return toast('Parcial na impressora'); }
    if (d.fechar !== undefined) { a.st = 'fe'; st.feitos[3] = 1; st.forma = 0; log('Mesa ' + dd(a.n) + ' fechando: conta de ' + R(total(a))); return ir('pagar'); }
    if (d.reabrir !== undefined) { a.st = 'oc'; ir('comanda'); return toast('Comanda reaberta'); }
    if (d.conta !== undefined) { log('Impressora · conta da mesa ' + dd(a.n) + ': ' + R(total(a))); painel(); return toast('Conta na impressora'); }
    if (d.serv !== undefined) { st.ov = 'serv'; return mostra(1); }
    if (d.taxa !== undefined) { a.serv = +d.taxa; return mostra(1); }
    if (d.forma) { st.forma = +d.forma; return mostra(1); }
    if (d.pagar !== undefined) {
      if (resta(a) < .005) return;
      if (st.forma === 3) { st.din = ''; return ir('dinheiro'); }
      if (st.forma === 2) { st.ov = 'pix'; return mostra(1); }
      st.ov = 'cartao'; mostra(1); var fi = st.forma; clearTimeout(tC); tC = setTimeout(function () { if (st.ov === 'cartao') registra(fi, resta(st.alvo)); }, 1500); return;
    }
    if (d.pixok !== undefined) return registra(2, resta(a));
    if (d.tec) { if (d.tec === '<') st.din = st.din.slice(0, -1); else if ((st.din + d.tec).length <= 7) st.din = String(+(st.din + d.tec) || ''); return mostra(1); }
    if (d.nota !== undefined) { st.din = d.nota === '0' ? '' : String(+d.nota * 100); return mostra(1); }
    if (d.receber !== undefined) { var r = resta(a), v = st.din === '' ? r : (+st.din) / 100; return registra(3, Math.min(v, r), Math.max(0, v - r)); }
    if (d.comp !== undefined) { log('Impressora · comprovante de ' + nomeAlvo(a).toLowerCase()); painel(); return toast('Comprovante na impressora'); }
    if (d.fim !== undefined) {
      if (a.vr) { VR.q = {}; VR.itens = []; VR.pago = 0; VR.pags = []; st.alvo = null; return ir('vr'); }
      a.itens = []; a.pago = 0; a.pags = []; a.cli = ''; a.serv = 10; a.st = 'su'; a.selo = ''; st.alvo = null; st.m = null; return ir('mesas');
    }
    if (d.para) {
      var o = mesa(+d.para); o.itens = a.itens; o.st = a.st; o.cli = a.cli; o.min = a.min; o.t0 = a.t0; o.pago = a.pago; o.pags = a.pags; o.serv = a.serv;
      a.itens = []; a.st = 'li'; a.cli = ''; a.pago = 0; a.pags = []; a.min = 0; a.selo = '';
      log('Mesa ' + dd(a.n) + ' → Mesa ' + dd(o.n) + ': comanda transferida'); st.feitos[5] = 1; st.m = o.n; st.alvo = o; ir('comanda'); return toast('Comanda na mesa ' + dd(o.n));
    }
    if (d.vr) { VR.q[d.vr] = (VR.q[d.vr] || 0) + 1; return mostra(1); }
    if (d.vrl !== undefined) { VR.q = {}; return mostra(); }
    if (d.vrp !== undefined) { VR.itens = []; P.forEach(function (p) { for (var i = 0; i < (VR.q[p.id] || 0); i++) VR.itens.push({ id: p.id }); }); VR.pago = 0; VR.pags = []; VR.serv = 0; st.alvo = VR; st.forma = 2; return ir('pagar'); }
  });
  /* v129: no celular a maquininha encolhe também pela altura, para caber inteira na tela. A altura é lida uma vez por largura, porque a barra do navegador do celular muda a altura ao rolar */
  var lw = 0, lh = 0;
  function escala() { var cel = window.innerWidth <= 900; if (cel && window.innerWidth === lw) return; lw = window.innerWidth; lh = window.innerHeight;
    var z = cel ? Math.min(1, (lw - 40) / 388, Math.max(.82, (lh - 76) / 780)) : Math.max(.7, Math.min(1, (lh - 150) / 780)); raiz.style.setProperty('--z', z.toFixed(3)); }
  escala(); window.addEventListener('resize', function () { if (window.innerWidth > 900) lw = 0; escala(); });
  mostra();
})();
