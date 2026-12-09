/* Gorjeta para mexer: Gerenciamento › Caixas da Retaguarda, com caixas de demonstração. Usa a moldura de demo-financeiro.css */
(function () {
  var raiz = document.querySelector('.dt[data-demo="gorjeta"]');
  if (!raiz) return;
  var PASSOS = [
    ['A gorjeta separada do faturamento', 'Os cartões mostram Venda Mesa, Venda Balcão e o Total. O faturamento vem com gorjeta, e a gorjeta aparece em linha própria, com um percentual ao lado, comparando ontem (D-1) com o período.', 'Toque no cartão Venda Mesa para ver a conta desse percentual.'],
    ['O turno em que a taxa não entrou', 'O filtro de turno refaz os cartões e a lista. Com 100%, a taxa de serviço foi cobrada em todas as vendas; abaixo disso, parte das contas saiu sem ela.', 'Em Turno, toque em Noite e compare com o Dia.'],
    ['Caixa por caixa', 'Cada caixa é uma linha, com o turno, o status, o fundo, o total, a gorjeta, o percentual e a diferença do fechamento.', 'Toque no caixa com o percentual mais baixo.'],
    ['Sem esperar o caixa fechar', 'O caixa do turno que ainda está rodando também aparece, com a gorjeta que já entrou até agora.', 'Em Status do caixa, toque em Aberto.']
  ];
  var ms = function (i) { return '<span class="ms f">' + i + '</span>'; };
  var N = function (v) { return v.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };
  var pc = function (g, base) { return base ? N(g / (base * .1) * 100) + '%' : '0,00%'; };
  /* caixa: data, dia, código, turno, status, venda mesa sem gorjeta, venda balcão, gorjeta, descontos, qtd de descontos, diferença */
  var C = [
    ['20/11', 'Sex', 4127, 'NOITE', 'ABERTO', 1320, 180, 92.4, 0, 0, null],
    ['20/11', 'Sex', 4126, 'DIA', 'FECHADO', 2150, 420, 215, 42.5, 2, 0],
    ['19/11', 'Qui', 4125, 'NOITE', 'FECHADO', 3460, 240, 214.52, 68, 3, -12],
    ['19/11', 'Qui', 4124, 'DIA', 'FECHADO', 1980, 390, 198, 0, 0, 0],
    ['18/11', 'Qua', 4123, 'NOITE', 'FECHADO', 3120, 210, 218.4, 35, 1, 5],
    ['18/11', 'Qua', 4122, 'DIA', 'FECHADO', 1760, 350, 176, 0, 0, 0],
    ['17/11', 'Ter', 4121, 'NOITE', 'FECHADO', 2880, 190, 216, 20, 1, 0],
    ['17/11', 'Ter', 4120, 'DIA', 'FECHADO', 1640, 330, 164, 0, 0, -3.5]
  ];
  var st = { turno: '', stat: '', exp: null, aviso: '', ver: null, fez: {} };

  raiz.classList.add('fi'); raiz.classList.add('gj'); raiz.classList.add('fi-cel'); // fi-cel: versão de celular (v121)
  raiz.innerHTML =
    '<div class="fi-rol"><p class="fi-dica">' + ms('swipe') + 'Arraste a tela para o lado para ver tudo.</p><div class="dt-ap"><div class="fi-tela" role="application" aria-label="Caixas de demonstração"></div></div></div>' +
    '<div class="dt-ex"><ol class="dt-ps">' + PASSOS.map(function (s, i) { return '<li data-passo="' + i + '"><b>' + s[0] + '</b><div><p>' + s[1] + '</p><p class="ac"><span class="ms f">touch_app</span><span>' + s[2] + '</span></p></div></li>'; }).join('') + '</ol>' +
    '<p class="dt-nota">Caixas, valores e datas são de demonstração. A tela segue Gerenciamento › Caixas da Retaguarda, com os filtros e as colunas simplificados. A faixa tracejada não existe no sistema: ela abre a conta do percentual, considerando uma taxa de serviço de 10%. A divisão da gorjeta por cargo é configurada em outra tela, que não está nesta demonstração.</p></div>';
  var tela = raiz.querySelector('.fi-tela'), tAv;
  function aviso(t) { st.aviso = t; clearTimeout(tAv); tAv = setTimeout(function () { st.aviso = ''; var a = tela.querySelector('.fi-av'); if (a) a.classList.remove('on'); }, 2800); }
  var moldura = function (h) { return '<div class="fi-top"><i>VU<br>CA</i><b>SUA CASA</b><span>' + ms('monitoring') + ms('settings') + ms('account_circle') + '</span></div><div class="fi-sd">' + ['storefront', 'menu_book', 'paid', 'shopping_basket', 'receipt_long', 'groups', 'restaurant', 'two_wheeler', 'monitoring'].map(function (i, k) { return '<span class="' + (k === 8 ? 'on' : '') + '">' + ms(i) + '</span>'; }).join('') + '</div><div class="fi-c gj-sc" data-sc>' + h + '</div>'; };
  function soma(l) {
    var t = { m: 0, b: 0, g: 0, d: 0, nd: 0, vm: 0, pm: 0, im: 0, vb: 0, ib: 0 };
    l.forEach(function (c) { var vm = Math.round(c[5] / 92), pm = Math.round(vm * 2.1), vb = Math.round(c[6] / 38); t.m += c[5]; t.b += c[6]; t.g += c[7]; t.d += c[8]; t.nd += c[9]; t.vm += vm; t.pm += pm; t.im += Math.round(pm * .45); t.vb += vb; t.ib += Math.round(vb * .3); });
    return t;
  }
  var filtra = function () { return C.filter(function (c) { return (!st.turno || c[3] === st.turno) && (!st.stat || c[4] === st.stat); }); };
  function cartao(id, nome, fat, d1, p) {
    var l = function (r, a, b, s) { return '<div><span>' + r + (s ? '<small>(com gorjeta)</small>' : '') + '</span><i>' + a + '</i><i>' + b + '</i></div>'; };
    var tk = function (x) { return x.pes ? N(x.fat / x.pes) : '0,00'; }, id2 = function (x) { return x.pes ? Math.round(x.ide / x.pes * 100) + '% (' + x.ide + '/' + x.pes + ')' : '-'; };
    return '<button class="gj-cd' + (st.exp && st.exp.id === id ? ' on' : '') + '" data-card="' + id + '"><b>' + nome + '<em>' + (fat ? N(p.fat / fat * 100) : '0,00') + '%</em></b><div class="h"><span></span><i>D-1</i><i>Período</i></div>' +
      l('Faturamento', N(d1.fat), N(p.fat), 1) + l('Qtd Visitas', d1.vis, p.vis) + l('Qtd Pessoas', d1.pes, p.pes) + l('Ticket Médio', tk(d1), tk(p)) + l('Clientes Identificados', '-', id2(p)) +
      '<div class="g"><span>Gorjeta</span><i>' + N(d1.g) + ' (' + pc(d1.g, d1.base) + ')</i><i>' + N(p.g) + ' (' + pc(p.g, p.base) + ')</i></div></button>';
  }
  function partes(t) {
    return {
      mesa: { fat: t.m + t.g, vis: t.vm, pes: t.pm, ide: t.im, g: t.g, base: t.m },
      balc: { fat: t.b, vis: t.vb, pes: t.vb, ide: t.ib, g: 0, base: t.b },
      tot: { fat: t.m + t.b + t.g, vis: t.vm + t.vb, pes: t.pm + t.vb, ide: t.im + t.ib, g: t.g, base: t.m + t.b }
    };
  }
  function conta() {
    var e = st.exp; if (!e) return '';
    return '<div class="gj-dm"><span>' + ms('science') + '<span>Demonstração: a conta do percentual de <b>' + e.nome + '</b></span></span><div><i>Vendas sem gorjeta<b>R$ ' + N(e.base) + '</b></i><i>Taxa de 10% cheia<b>R$ ' + N(e.base * .1) + '</b></i><i>Gorjeta que entrou<b>R$ ' + N(e.g) + '</b></i><i class="r">Percentual<b>' + pc(e.g, e.base) + '</b></i></div><button data-fx aria-label="Fechar">×</button></div>';
  }
  function corpo() {
    var l = filtra(), t = soma(l), p = partes(t), d1 = partes(soma(l.filter(function (c) { return c[0] === '19/11'; }))), fat = p.tot.fat;
    var op = function (k, v, ops) { return '<span class="op">' + ops.map(function (o) { return '<button class="' + (v === o[0] ? 'on' : '') + '" data-' + k + '="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</span>'; };
    st.dados = { mesa: p.mesa, balc: p.balc, tot: p.tot };
    return '<small class="fi-cr">Gerenciamento &nbsp;›&nbsp; Caixas</small><div class="fi-bt"><button data-abrir>+ Abrir caixa</button></div>' +
      '<div class="fi-fil gj-f"><div><label>DE<span>17/11/2026</span></label><label>ATÉ<span>20/11/2026</span></label><label>UNIDADE<span><i>SUA CASA ×</i></span></label><label>TURNO' + op('turno', st.turno, [['', 'Todos'], ['DIA', 'Dia'], ['NOITE', 'Noite']]) + '</label><label>STATUS DO CAIXA' + op('stat', st.stat, [['', 'Todos'], ['ABERTO', 'Aberto'], ['FECHADO', 'Fechado']]) + '</label></div></div>' +
      '<div class="gj-cs">' + cartao('mesa', 'Venda Mesa', fat, d1.mesa, p.mesa) + cartao('balc', 'Venda Balcão', fat, d1.balc, p.balc) + cartao('tot', 'Total', fat, d1.tot, p.tot) + '</div>' + conta() +
      '<div class="fi-bx gj-bx"><div class="fi-rg"><span>' + l.length + (l.length === 1 ? ' registro' : ' registros') + '</span></div>' +
      '<div class="gj-rs"><i>VENDAS<b>R$ ' + N(t.m + t.b) + '</b></i><i>GORJETAS<b>R$ ' + N(t.g) + '</b></i><i class="vd">TOTAL<b>R$ ' + N(fat) + '</b></i><i class="lj">DESCONTOS <small>(' + t.nd + ')</small><b>R$ ' + N(t.d) + '</b></i></div>' +
      '<div class="gj-l h"><span>DATA</span><span>CÓD.</span><span>UNIDADE</span><span>STATUS</span><span>DESC.</span><span>FUNDO</span><span>TOTAL</span><span>GORJETA</span><span>%</span><span>DIF.</span><span>AÇÕES</span></div>' +
      (l.length ? l.map(function (c) {
        var k = C.indexOf(c), base = c[5] + c[6];
        return '<button class="gj-l' + (c[4] === 'FECHADO' ? ' fe' : '') + (st.exp && st.exp.id === 'c' + k ? ' on' : '') + '" data-cx="' + k + '"><span>' + c[0] + ' - ' + c[1] + '</span><span class="cd">' + c[2] + '</span><span>SUA CASA<b>' + c[3] + '</b></span><span>' + (c[4] === 'FECHADO' ? '<u class="s-VE">FECHADO</u>' : '<b>ABERTO</b>') + '</span><span>' + (c[8] ? N(c[8]) + ' (' + c[9] + ')' : '-') + '</span><span>200,00</span><span>' + N(base + c[7]) + '</span><span>' + N(c[7]) + '</span><span>' + pc(c[7], base) + '</span><span class="' + (c[10] < 0 ? 'vm' : '') + '">' + (c[10] === null ? '-' : N(c[10])) + '</span><span class="ac">' + ms('search') + ms('bar_chart') + ms('print') + '</span></button>';
      }).join('') : '<p class="gj-vz">Nenhum caixa com esses filtros.</p>') + '</div>';
  }
  function painel() {
    var f = st.fez, cur = !f.conta ? 0 : !f.turno ? 1 : !f.caixa ? 2 : 3, fim = cur === 3 && f.stat;
    [].forEach.call(raiz.querySelectorAll('[data-passo]'), function (li, i) { li.className = (i < cur || fim ? 'ok ' : '') + (i === (st.ver === null ? cur : st.ver) ? 'on' : ''); });
  }
  function mostra(guarda) {
    var sc = tela.querySelector('[data-sc]'), y = guarda && sc ? sc.scrollTop : 0;
    tela.innerHTML = moldura(corpo()) + '<div class="fi-av' + (st.aviso ? ' on' : '') + '">' + st.aviso + '</div>';
    if (y) tela.querySelector('[data-sc]').scrollTop = y;
    painel();
  }
  raiz.addEventListener('click', function (e) {
    var t = e.target.closest('button,[data-passo]'); if (!t || !raiz.contains(t)) return;
    var d = t.dataset;
    if ('passo' in d) { st.ver = +d.passo; painel(); return; }
    st.ver = null;
    if ('turno' in d) { st.turno = d.turno; st.exp = null; if (d.turno === 'NOITE') st.fez.turno = 1; }
    else if ('stat' in d) { st.stat = d.stat; st.exp = null; if (d.stat === 'ABERTO') st.fez.stat = 1; }
    else if ('card' in d) { var x = st.dados[d.card]; st.exp = { id: d.card, nome: { mesa: 'Venda Mesa', balc: 'Venda Balcão', tot: 'Total' }[d.card] + ' no período', base: x.base, g: x.g }; st.fez.conta = 1; }
    else if ('cx' in d) { var c = C[+d.cx]; st.exp = { id: 'c' + d.cx, nome: 'caixa ' + c[2] + ' (' + c[0] + ', ' + c[3].toLowerCase() + ')', base: c[5] + c[6], g: c[7] }; st.fez.caixa = 1; }
    else if ('fx' in d) st.exp = null;
    else if ('abrir' in d) aviso('No sistema, este botão abre o caixa do turno; aqui ele não abre.');
    mostra(true);
    if (('card' in d || 'cx' in d) && tela.querySelector('.gj-dm')) { var sc = tela.querySelector('[data-sc]'), dm = tela.querySelector('.gj-dm'); if ('cx' in d || window.matchMedia('(max-width:700px)').matches) sc.scrollTop = Math.max(0, dm.offsetTop - 8); } // celular (v121): a conta fica embaixo dos cartões; rola até ela também
  });
  function escala() { var vw = window.innerWidth, z = vw <= 1000 ? Math.max(.8, Math.min(1.3, (vw - 44) / 800)) : Math.max(.6, Math.min(1.35, (raiz.clientWidth - 36 - 350) / 800, (window.innerHeight - 220) / 450)); raiz.style.setProperty('--z', z.toFixed(3)); }
  escala(); window.addEventListener('resize', escala);
  mostra();
})();
