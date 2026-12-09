/* Relatórios para mexer: DRE Analítico e Produtos de Venda da Retaguarda, com números de demonstração. Usa a moldura de demo-financeiro.css */
(function () {
  var raiz = document.querySelector('.dt[data-demo="relatorios"]');
  if (!raiz) return;
  var PASSOS = [
    ['O resultado do mês, linha por linha', 'O DRE começa na receita bruta, tira os impostos e chega na receita líquida. Depois vêm a matéria-prima e os custos diretos, até o lucro bruto, e as despesas, uma por categoria contábil, com o valor e o percentual sobre a receita.', 'Toque numa linha vermelha para abrir as categorias dela.'],
    ['Por competência ou por pagamento, mês a mês', 'O mesmo DRE pode ser visto pela data de competência ou pela data em que o dinheiro saiu, e com mais de um mês lado a lado.', 'Troque para Data Pagamento ou escolha Outubro até Novembro.'],
    ['O mesmo resultado por centro de custo', 'A aba Centro de Custo separa o resultado por centro de custo.', 'Toque na aba Centro de Custo.'],
    ['O que vendeu, na loja e no delivery', 'Em Produtos, a receita dos produtos, quantos itens saíram e quanto foi de adicionais. Loja e delivery aparecem separados, com o preço médio por item e o CMV de cada lado.', 'Toque em Produtos, no alto, e troque o período.'],
    ['Quais produtos carregam a receita', 'O relatório mostra quantos produtos fazem 80% da receita, quem mais deixa margem e os mais vendidos, em todos os canais ou em cada um.', 'Em Mais vendidos, toque em Loja ou em Delivery.']
  ];
  /* DRE: [nome, tipo (r receita, d despesa, t total), filhos [nome, % da receita bruta]] */
  var DRE = [
    ['RECEITA BRUTA', 'r', [['VENDAS LOJA', 60], ['VENDAS DELIVERY', 40]]],
    ['DEDUÇÕES - IMPOSTOS', 'd', [['SIMPLES NACIONAL', 6]]],
    ['RECEITA LÍQUIDA', 't'],
    ['MATÉRIA PRIMA', 'd', [['CARNES', 14], ['BEBIDAS', 7], ['HORTIFRUTI', 4], ['PÃES E MASSAS', 5]]],
    ['CUSTOS DIRETOS', 'd', [['EMBALAGENS', 3], ['GÁS', 2]]],
    ['LUCRO BRUTO', 't'],
    ['DESPESAS COMERCIAIS', 'd', [['TAXAS DE CARTÃO', 2], ['MARKETING', 1]]],
    ['DESPESAS ADMINISTRATIVA/GERAIS', 'd', [['ENERGIA ELÉTRICA', 2], ['INTERNET', .3], ['CONTABILIDADE', .7]]],
    ['DESPESAS COM OCUPAÇÃO', 'd', [['ALUGUEL', 6], ['CONDOMÍNIO', 1]]],
    ['DESPESAS PESSOAL', 'd', [['SALÁRIOS', 18], ['ENCARGOS', 5], ['FREELANCER', 1]]],
    ['DESPESA COM MANUTENÇÃO', 'd', [['MANUTENÇÃO', 1]]],
    ['DESPESA COM BANCO', 'd', [['TARIFAS', .5]]],
    ['LUCRO OPERACIONAL', 't'],
    ['DESPESAS FINANCEIRAS', 'd', [['JUROS', .5]]],
    ['LUCRO LÍQUIDO', 't']
  ];
  var MESES = { out: ['Outubro', 171800, [1, 1, 1, 1.04, 1, 1, 1, .95, 1, 1.02, 1.6, 1, 1, 1, 1]], nov: ['Novembro', 182400, [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]] };
  var PAG = [1, 1, 1, .82, .9, 1, 1, 1.1, 1, .96, 1, 1, 1, 1, 1];
  var CC = [['SALÃO', .46], ['DELIVERY', .34], ['EVENTOS', .2]];
  var P = [['Burger picanha', 'BURGERS', 42, 310, 240, 31], ['Burger churrasco', 'BURGERS', 36, 250, 205, 30], ['Burger agridoce', 'BURGERS', 34, 190, 150, 29], ['Burger gorgonzola', 'BURGERS', 38, 120, 70, 33], ['Burger retrô', 'BURGERS', 32, 140, 120, 28], ['Batata frita', 'PORÇÕES', 25, 330, 260, 22], ['Batata com cheddar', 'PORÇÕES', 32, 150, 95, 26], ['Anéis de cebola', 'PORÇÕES', 28, 70, 30, 24], ['Frango crocante', 'PORÇÕES', 34, 85, 60, 35], ['Refrigerante lata', 'BEBIDAS', 7, 620, 480, 38], ['Suco natural', 'BEBIDAS', 12, 210, 60, 25], ['Água mineral', 'BEBIDAS', 5, 240, 40, 30], ['Chá gelado', 'BEBIDAS', 9, 95, 35, 27], ['Chope', 'BEBIDAS', 14, 540, 0, 34], ['Milkshake de chocolate', 'SOBREMESAS', 24, 130, 85, 29], ['Brownie', 'SOBREMESAS', 22, 110, 75, 27], ['Sorvete', 'SOBREMESAS', 14, 60, 10, 31]];
  var PER = [['Este mês', 1, '01/11/2026 a 30/11/2026'], ['Mês passado', .94, '01/10/2026 a 31/10/2026'], ['Últimos 3 meses', 2.86, '01/09/2026 a 30/11/2026']];
  var st = { v: 'dre', aba: 0, modo: 0, dois: false, ab: {}, per: 0, canal: 0, aviso: '', ver: null, fez: {} };
  var ms = function (i) { return '<span class="ms f">' + i + '</span>'; };
  var N = function (v) { return v.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };
  var mil = function (v) { return 'R$ ' + (v >= 1000 ? (v / 1000).toFixed(1).replace('.', ',') + ' mil' : N(v)); };

  raiz.classList.add('fi'); raiz.classList.add('rl'); raiz.classList.add('fi-cel'); // fi-cel: versão de celular (v121)
  raiz.innerHTML =
    '<div class="fi-rol"><div class="rl-abas"><button data-vai="dre">' + ms('receipt_long') + 'DRE</button><button data-vai="prod">' + ms('restaurant') + 'Produtos</button></div><p class="fi-dica">' + ms('swipe') + 'Arraste a tela para o lado para ver tudo.</p><div class="dt-ap"><div class="fi-tela" role="application" aria-label="Relatórios de demonstração"></div></div></div>' +
    '<div class="dt-ex"><ol class="dt-ps">' + PASSOS.map(function (s, i) { return '<li data-passo="' + i + '"><b>' + s[0] + '</b><div><p>' + s[1] + '</p><p class="ac"><span class="ms f">touch_app</span><span>' + s[2] + '</span></p></div></li>'; }).join('') + '</ol>' +
    '<p class="dt-nota">Todos os números, produtos e centros de custo são de demonstração. As telas seguem o DRE Analítico e o relatório Produtos de Venda da Retaguarda, com os filtros simplificados; a aba Centro de Custo e o gráfico da curva ABC são montagens.</p></div>';
  var tela = raiz.querySelector('.fi-tela'), tAv;
  function aviso(t) { st.aviso = t; clearTimeout(tAv); tAv = setTimeout(function () { st.aviso = ''; var a = tela.querySelector('.fi-av'); if (a) a.classList.remove('on'); }, 2400); }
  var moldura = function (h, rola) { return '<div class="fi-top"><i>VU<br>CA</i><b>SUA CASA</b><span>' + ms('monitoring') + ms('settings') + ms('account_circle') + '</span></div><div class="fi-sd">' + ['storefront', 'menu_book', 'paid', 'shopping_basket', 'receipt_long', 'groups', 'restaurant', 'two_wheeler', 'monitoring'].map(function (i, k) { return '<span class="' + (k === 8 ? 'on' : '') + '">' + ms(i) + '</span>'; }).join('') + '</div><div class="fi-c' + (rola ? ' rl-sc' : '') + '" data-sc>' + h + '</div>'; };

  /* valores do DRE para uma coluna: base = receita bruta, fat = fatores por linha, parte = fração (centro de custo) */
  function coluna(base, fat, parte) {
    var out = [], rb = base * parte, acum = 0;
    DRE.forEach(function (l, i) {
      if (l[1] === 't') { out.push({ v: acum, f: [] }); return; }
      var k = fat[i] * (st.modo && l[1] === 'd' ? PAG[i] : 1);
      var f = l[2].map(function (c) { return rb * c[1] / 100 * k; }), v = f.reduce(function (a, b) { return a + b; }, 0);
      acum += l[1] === 'r' ? v : -v; out.push({ v: v, f: f });
    });
    return out;
  }
  function dre() {
    var cols = [];
    if (st.aba === 1) CC.forEach(function (c) { cols.push([c[0], coluna(MESES.nov[1], MESES.nov[2], c[1])]); });
    else (st.dois ? ['out', 'nov'] : ['nov']).forEach(function (m) { cols.push([MESES[m][0], coluna(MESES[m][1], MESES[m][2], 1)]); });
    var cel = function (v, rb, cls) { return '<span class="' + cls + '">' + N(v) + '</span><em>' + (rb ? (v / rb * 100).toFixed(2).replace('.', ',') : '0,00') + '%</em>'; };
    var h = '<small class="fi-cr">Relatórios &nbsp;›&nbsp; DRE Analítico</small><div class="rl-tb"><button class="' + (st.aba === 0 ? 'on' : '') + '" data-aba="0">DRE</button><button class="' + (st.aba === 1 ? 'on' : '') + '" data-aba="1">Centro de Custo</button></div>' +
      '<div class="fi-fil rl-f"><em>FILTROS <u>7</u></em><div><span class="op"><button class="' + (!st.dois ? 'on' : '') + '" data-dois="0">NOVEMBRO até NOVEMBRO</button><button class="' + (st.dois ? 'on' : '') + '" data-dois="1">OUTUBRO até NOVEMBRO</button></span><span class="st">2026</span><span class="op"><button class="' + (!st.modo ? 'on' : '') + '" data-modo="0">DATA COMPETÊNCIA</button><button class="' + (st.modo ? 'on' : '') + '" data-modo="1">DATA PAGAMENTO</button></span><span class="st"><i>SUA CASA ×</i></span></div></div>' +
      '<div class="fi-bx rl-dre"><div class="rl-l h"><span></span>' + cols.map(function (c) { return '<b>' + (st.aba === 1 ? 'Novembro' : c[0]) + '<u>' + (st.aba === 1 ? c[0] : 'SUA CASA') + '</u></b>'; }).join('') + '</div>';
    DRE.forEach(function (l, i) {
      var ab = st.ab[i] && l[2];
      h += '<div class="rl-l t-' + l[1] + (l[2] ? ' cl' : '') + '"' + (l[2] ? ' data-linha="' + i + '"' : '') + '><span><i></i>' + l[0] + (l[2] ? ms(ab ? 'expand_less' : 'expand_more') : '') + '</span>' + cols.map(function (c) { return '<b>' + cel(c[1][i].v, c[1][0].v, 'v') + '</b>'; }).join('') + '</div>';
      if (ab) l[2].forEach(function (f, j) { h += '<div class="rl-l sub"><span>' + f[0] + '</span>' + cols.map(function (c) { return '<b>' + cel(c[1][i].f[j], c[1][0].v, 'v') + '</b>'; }).join('') + '</div>'; });
    });
    return h + '</div>';
  }
  function prod() {
    var k = PER[st.per][1], L = P.map(function (p) { var a = Math.round(p[3] * k), b = Math.round(p[4] * k); return { n: p[0], c: p[1], pr: p[2], lo: a, de: b, cmv: p[5] }; });
    var S = function (f) { return L.reduce(function (t, p) { return t + f(p); }, 0); };
    var rl = S(function (p) { return p.lo * p.pr; }), rd = S(function (p) { return p.de * p.pr; }), il = S(function (p) { return p.lo; }), id = S(function (p) { return p.de; });
    var cl = S(function (p) { return p.lo * p.pr * p.cmv / 100; }), cd = S(function (p) { return p.de * p.pr * (p.cmv + 3) / 100; }), rt = rl + rd, ad = rt * .012;
    var q = function (p) { return st.canal === 1 ? p.lo : st.canal === 2 ? p.de : p.lo + p.de; };
    var top = L.slice().sort(function (a, b) { return q(b) - q(a); }).slice(0, 5);
    var porRec = L.slice().sort(function (a, b) { return (b.lo + b.de) * b.pr - (a.lo + a.de) * a.pr; }), ac = 0, n80 = 0;
    porRec.forEach(function (p) { if (ac < rt * .8) { ac += (p.lo + p.de) * p.pr; n80++; } });
    var mg = L.slice().sort(function (a, b) { return (b.lo + b.de) * b.pr * (1 - b.cmv / 100) - (a.lo + a.de) * a.pr * (1 - a.cmv / 100); })[0];
    var pc = function (v) { return (v * 100).toFixed(1).replace('.', ',') + '%'; };
    var abas = ['Produtos de Venda', 'Produtos/Dia', 'Engenharia de Cardápio', 'Cancelamentos Loja', 'Vendas Loja por Vendedor', 'Vendas Delivery por Vendedor'];
    var acum = 0, pts = porRec.map(function (p, i) { acum += (p.lo + p.de) * p.pr; return (8 + i * (284 / (porRec.length - 1))).toFixed(1) + ',' + (64 - acum / rt * 58).toFixed(1); }).join(' ');
    var mx = (porRec[0].lo + porRec[0].de) * porRec[0].pr;
    return '<small class="fi-cr">Relatórios &nbsp;›&nbsp; Produtos &nbsp;›&nbsp; Produtos de Venda</small><div class="rl-tb">' + abas.map(function (a, i) { return '<button class="' + (i ? '' : 'on') + '" data-' + (i ? 'na' : 'x') + '>' + a + '</button>'; }).join('') + '</div>' +
      '<div class="fi-fil rl-f"><em>FILTROS <u>5</u></em><div><span class="st">' + PER[st.per][2] + '</span><span class="op">' + PER.map(function (p, i) { return '<button class="' + (i === st.per ? 'on' : '') + '" data-per="' + i + '">' + p[0] + '</button>'; }).join('') + '</span><span class="st"><i>SUA CASA ×</i></span></div></div>' +
      '<div class="rl-cs"><div><small>RECEITA DE PRODUTOS</small><b>' + mil(rt) + '</b><p>' + (il + id) + ' itens · adicionais ' + mil(ad) + ' (1,2%)</p><i style="--p:' + (rl / rt * 100).toFixed(0) + '%"></i></div>' +
      '<div><small><u class="az"></u>LOJA</small><b>' + mil(rl) + ' <em>' + pc(rl / rt) + '</em></b><p><span>Itens vendidos</span>' + il + '</p><p><span>Preço médio por item</span>R$ ' + N(rl / il) + '</p><p><span>CMV</span>' + pc(cl / rl) + '</p></div>' +
      '<div><small><u class="la"></u>DELIVERY</small><b>' + mil(rd) + ' <em>' + pc(rd / rt) + '</em></b><p><span>Itens vendidos</span>' + id + '</p><p><span>Preço médio por item</span>R$ ' + N(rd / id) + '</p><p><span>CMV</span>' + pc(cd / rd) + '</p></div>' +
      '<div class="vd"><small>MARGEM DE CONTRIBUIÇÃO</small><b>' + mil(rt - cl - cd) + '</b><p>CMV de ' + pc((cl + cd) / rt) + '</p></div>' +
      '<div><small>CANCELADOS COM DESPERDÍCIO</small><b>' + Math.round(6 * k) + ' <em>itens</em></b><p>' + mil(148 * k) + ' · ' + pc(6 * k / (il + id)) + ' dos itens</p></div></div>' +
      '<div class="fi-cd bl rl-at"><em>O que merece atenção</em><div><p><u class="s-PC">CONCENTRAÇÃO</u><b>' + n80 + ' de ' + L.length + ' produtos</b> fazem 80% da receita. É neles que preço, foto e ruptura mais pesam.</p><p><u class="s-PG">QUEM MAIS DEIXA DINHEIRO</u><b>' + mg.n.toUpperCase() + '</b> deixou ' + mil((mg.lo + mg.de) * mg.pr * (1 - mg.cmv / 100)) + ' de margem, com ' + (mg.lo + mg.de) + ' vendas.</p></div></div>' +
      '<div class="fi-2c rl-2"><div class="fi-cd bl"><em>Mais vendidos<span class="op">' + ['Todos', 'Loja', 'Delivery'].map(function (c, i) { return '<button class="' + (i === st.canal ? 'on' : '') + '" data-canal="' + i + '">' + c + '</button>'; }).join('') + '</span></em>' + top.map(function (p, i) { return '<div class="rl-mv"><i>' + (i + 1) + '</i><span><b>' + p.n.toUpperCase() + '</b><small>' + p.c + '</small></span><b>' + q(p) + '</b></div>'; }).join('') + '</div>' +
      '<div><div class="fi-cd bl"><em>Como estou em cada canal</em><div class="rl-bar"><i style="width:' + (rl / rt * 100).toFixed(0) + '%"></i></div><div class="rl-cn h"><span>CANAL</span><span>RECEITA</span><span>% DA RECEITA</span><span>ITENS</span><span>PREÇO MÉDIO</span><span>CMV</span></div><div class="rl-cn"><span><u class="az"></u>Loja</span><span>' + mil(rl) + '</span><span>' + pc(rl / rt) + '</span><span>' + il + '</span><span>R$ ' + N(rl / il) + '</span><span>' + pc(cl / rl) + '</span></div><div class="rl-cn"><span><u class="vm"></u>VUCA Food</span><span>' + mil(rd) + '</span><span>' + pc(rd / rt) + '</span><span>' + id + '</span><span>R$ ' + N(rd / id) + '</span><span>' + pc(cd / rd) + '</span></div></div>' +
      '<div class="fi-cd bl"><em>Curva ABC: onde está a receita</em><svg viewBox="0 0 300 70" class="rl-abc">' + porRec.map(function (p, i) { var hh = (p.lo + p.de) * p.pr / mx * 56; return '<rect x="' + (4 + i * (284 / (porRec.length - 1))).toFixed(1) + '" y="' + (66 - hh).toFixed(1) + '" width="8" height="' + hh.toFixed(1) + '" fill="#b5b5b5"/>'; }).join('') + '<line x1="0" x2="300" y1="17.6" y2="17.6" stroke="#f59e0b" stroke-dasharray="3 2" stroke-width=".6"/><polyline points="' + pts + '" fill="none" stroke="#22c55e" stroke-width="1.4"/><text x="296" y="15" text-anchor="end" font-size="5" fill="#d97706">80% da receita</text></svg></div></div></div>';
  }
  function painel() {
    var f = st.fez, cur = !f.linha ? 0 : !f.modo ? 1 : !f.cc ? 2 : !f.per ? 3 : 4, fim = cur === 4 && f.canal;
    [].forEach.call(raiz.querySelectorAll('[data-passo]'), function (li, i) { li.className = (i < cur || fim ? 'ok ' : '') + (i === (st.ver === null ? cur : st.ver) ? 'on' : ''); });
    [].forEach.call(raiz.querySelectorAll('.rl-abas button'), function (b) { b.className = b.dataset.vai === st.v ? 'on' : ''; });
  }
  function mostra(guarda) {
    var sc = tela.querySelector('[data-sc]'), y = guarda && sc ? sc.scrollTop : 0;
    tela.innerHTML = moldura(st.v === 'dre' ? dre() : prod(), true) + '<div class="fi-av' + (st.aviso ? ' on' : '') + '">' + st.aviso + '</div>';
    if (y) tela.querySelector('[data-sc]').scrollTop = y;
    painel();
  }
  raiz.addEventListener('click', function (e) {
    var t = e.target.closest('button,[data-passo],[data-linha]'); if (!t || !raiz.contains(t)) return;
    var d = t.dataset;
    if ('passo' in d) { st.ver = +d.passo; painel(); return; }
    st.ver = null; var g = true;
    if ('vai' in d) { st.v = d.vai; g = false; }
    else if ('linha' in d) { st.ab[d.linha] = !st.ab[d.linha]; st.fez.linha = 1; }
    else if ('aba' in d) { st.aba = +d.aba; if (st.aba) { st.fez.cc = 1; st.dois = false; } }
    else if ('modo' in d) { st.modo = +d.modo; if (st.modo) st.fez.modo = 1; }
    else if ('dois' in d) { st.dois = d.dois === '1'; if (st.dois) st.fez.modo = 1; }
    else if ('per' in d) { st.per = +d.per; if (st.per) st.fez.per = 1; }
    else if ('canal' in d) { st.canal = +d.canal; if (st.canal) st.fez.canal = 1; }
    else if ('na' in d) aviso('Esta aba existe no sistema; nesta demonstração só Produtos de Venda abre.');
    mostra(g);
  });
  function escala() { var vw = window.innerWidth, z = vw <= 1000 ? Math.max(.8, Math.min(1.3, (vw - 44) / 800)) : Math.max(.6, Math.min(1.35, (raiz.clientWidth - 36 - 350) / 800, (window.innerHeight - 220) / 450)); raiz.style.setProperty('--z', z.toFixed(3)); }
  escala(); window.addEventListener('resize', escala);
  mostra();
})();
