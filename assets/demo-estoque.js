/* Estoque para mexer: Ficha Técnica, Contagem Diária e Desperdícios da Retaguarda, com insumos de demonstração. Usa a moldura de demo-financeiro.css */
(function () {
  var raiz = document.querySelector('.dt[data-demo="estoque"]');
  if (!raiz) return;
  var PASSOS = [
    ['A ficha técnica é a receita do produto', 'A composição diz quanto de cada insumo vai em uma unidade do produto. Quando o lanche é vendido, o sistema baixa cada item na quantidade da ficha.', 'Toque em Vender 1 unidade e veja o estoque de cada insumo baixar.'],
    ['O estoque que o sistema calcula', 'Na Contagem Diária, cada produto aparece com o valor unitário, o estoque que o sistema calcula e o mínimo e o máximo. Em cima, o valor em estoque e quantos produtos já foram contados.', 'Toque em Contagem, no alto.'],
    ['Contar e ver a divergência', 'Informe o que tem na prateleira e confirme. O estoque passa a ser o contado, e a coluna Divergência mostra a diferença entre o que o sistema esperava e o que havia.', 'Ajuste a contagem de um produto com − e + e confirme no visto.'],
    ['O que saiu sem venda, com o motivo', 'Em Desperdícios, o que saiu do estoque sem venda, por motivo, com o valor perdido. Registrar o desperdício é o que faz a contagem bater.', 'Toque em Desperdícios, no alto, e adicione um.']
  ];
  var ms = function (i) { return '<span class="ms f">' + i + '</span>'; };
  var Q = function (v, d) { return v.toFixed(d === undefined ? 3 : d).replace('.', ','); }, R = function (v) { return 'R$ ' + v.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };
  /* insumo: nome, tipo, unidade, valor unitário, estoque, mín, máx, última contagem */
  var I = [
    ['PÃO BRIOCHE', 'PRODUÇÃO PRÓPRIA', 'und', 1.8, 96, 40, 150, '19/11'], ['HAMBÚRGUER 150G', 'PRODUÇÃO PRÓPRIA', 'und', 6.2, 74, 40, 120, '19/11'],
    ['QUEIJO CHEDDAR FATIA', 'MATÉRIA PRIMA', 'kg', 48, 3.2, 2, 6, '19/11'], ['BACON FATIADO', 'MATÉRIA PRIMA', 'kg', 39, 2.4, 1.5, 5, '18/11'],
    ['CEBOLA ROXA', 'MATÉRIA PRIMA', 'kg', 6.5, 4.1, 2, 8, '19/11'], ['BATATA PALITO', 'MATÉRIA PRIMA', 'kg', 14, 18, 10, 30, '19/11'],
    ['ÓLEO DE SOJA', 'MATÉRIA PRIMA', 'lt', 9, 22, 10, 40, '12/11'], ['EMBALAGEM BURGER', 'EMBALAGEM', 'und', .9, 210, 100, 400, '17/11']
  ];
  var FICHA = { 'BURGER PICANHA': [[0, 1], [1, 1], [2, .04], [3, .05], [4, .02], [7, 1]], 'BATATA FRITA': [[5, .3], [6, .05]] };
  var MOT = ['PRODUTO ESTRAGADO EM ESTOQUE', 'ERRO DE PREPARO', 'VENCIDO'];
  var st = { v: 'ficha', pr: 'BURGER PICANHA', vend: 0, pisca: {}, cnt: {}, ok: {}, div: {}, jn: false, f: {}, aviso: '', ver: null, fez: {},
    desp: [['19/11', 'CEBOLA ROXA', 0.4, 'kg', MOT[0], 2.6], ['18/11', 'PÃO BRIOCHE', 6, 'und', MOT[2], 10.8], ['18/11', 'HAMBÚRGUER 150G', 2, 'und', MOT[1], 12.4]] };

  raiz.classList.add('fi'); raiz.classList.add('es'); raiz.classList.add('fi-cel'); // fi-cel: versão de celular (v121)
  raiz.innerHTML =
    '<div class="fi-rol"><div class="es-abas"><button data-vai="ficha">' + ms('menu_book') + 'Ficha técnica</button><button data-vai="cont">' + ms('fact_check') + 'Contagem</button><button data-vai="desp">' + ms('delete') + 'Desperdícios</button></div><p class="fi-dica">' + ms('swipe') + 'Arraste a tela para o lado para ver tudo.</p><div class="dt-ap"><div class="fi-tela" role="application" aria-label="Estoque de demonstração"></div></div></div>' +
    '<div class="dt-ex"><ol class="dt-ps">' + PASSOS.map(function (s, i) { return '<li data-passo="' + i + '"><b>' + s[0] + '</b><div><p>' + s[1] + '</p><p class="ac"><span class="ms f">touch_app</span><span>' + s[2] + '</span></p></div></li>'; }).join('') + '</ol>' +
    '<p class="dt-nota">Produtos, insumos, quantidades e valores são de demonstração. As telas seguem a composição do produto, a Contagem Diária e Desperdícios da Retaguarda, com os filtros simplificados. O botão Vender 1 unidade não existe no sistema: ele está aqui para simular uma venda da Frente de Loja. A contagem e o desperdício usam botões no lugar dos campos.</p></div>';
  var tela = raiz.querySelector('.fi-tela'), tAv;
  function aviso(t) { st.aviso = t; clearTimeout(tAv); tAv = setTimeout(function () { st.aviso = ''; var a = tela.querySelector('.fi-av'); if (a) a.classList.remove('on'); }, 2600); }
  var moldura = function (h) { return '<div class="fi-top"><i>VU<br>CA</i><b>SUA CASA</b><span>' + ms('monitoring') + ms('settings') + ms('account_circle') + '</span></div><div class="fi-sd">' + ['storefront', 'menu_book', 'paid', 'shopping_basket', 'receipt_long', 'groups', 'restaurant', 'two_wheeler', 'monitoring'].map(function (i, k) { return '<span class="' + (k === 3 ? 'on' : '') + '">' + ms(i) + '</span>'; }).join('') + '</div><div class="fi-c es-sc" data-sc>' + h + '</div>'; };
  var dec = function (i) { return I[i][2] === 'und' ? 0 : 3; };
  var abas = function (sel) { return '<div class="es-tb">' + ['Contagem Diária', 'Inventário', 'Desperdícios', 'Divergências', 'Comparativo Valor Unitário', 'Armazéns', 'Movimentação de Estoque'].map(function (a, i) { return '<button class="' + (i === sel ? 'on' : '') + '" data-' + (i === 0 ? 'vai="cont"' : i === 2 ? 'vai="desp"' : 'na') + '>' + a + '</button>'; }).join('') + '</div>'; };

  function ficha() {
    var F = FICHA[st.pr], custo = F.reduce(function (t, x) { return t + I[x[0]][3] * x[1]; }, 0);
    return '<small class="fi-cr">Parâmetros &nbsp;›&nbsp; Estoque &nbsp;›&nbsp; Produtos &nbsp;›&nbsp; ' + st.pr + '</small>' +
      '<div class="es-dm"><span>' + ms('science') + 'Demonstração: simule uma venda da Frente de Loja</span><button data-vende>' + ms('point_of_sale') + 'Vender 1 unidade</button><em>' + st.vend + (st.vend === 1 ? ' venda' : ' vendas') + '</em></div>' +
      '<div class="fi-bx es-bx"><div class="es-pr"><label>PRODUTO DE VENDA<span class="op">' + Object.keys(FICHA).map(function (p) { return '<button class="' + (p === st.pr ? 'on' : '') + '" data-pr="' + p + '">' + p + '</button>'; }).join('') + '</span></label><p>Custo pela ficha técnica: <b>' + R(custo) + '</b></p></div><h6 class="es-h">COMPOSIÇÃO</h6>' +
      '<div class="es-l fc h"><span>PRODUTO</span><span>TIPO</span><span>QUANTIDADE</span><span>UNIDADE DE MEDIDA</span><span>ESTOQUE ATUAL</span><span>EDITAR</span><span>EXCLUIR</span></div>' +
      F.map(function (x) { var i = I[x[0]]; return '<div class="es-l fc"><span><b>' + i[0] + '</b></span><span>' + i[1] + '</span><span>' + Q(x[1], 5) + '</span><span>' + i[2] + '</span><span class="' + (st.pisca[x[0]] ? 'pk' : '') + '">' + Q(i[4], dec(x[0])) + ' ' + i[2] + (st.pisca[x[0]] ? ' <u>−' + Q(x[1], dec(x[0]) || 0) + '</u>' : '') + '</span><span>' + ms('edit') + '</span><span>' + ms('close') + '</span></div>'; }).join('') + '</div>';
  }
  function cont() {
    var tot = I.reduce(function (t, i) { return t + i[3] * i[4]; }, 0), nc = Object.keys(st.ok).length, mp = I.reduce(function (t, i) { return t + (i[1] === 'MATÉRIA PRIMA' ? i[3] * i[4] : 0); }, 0);
    return '<small class="fi-cr">Compras &nbsp;›&nbsp; Estoque &nbsp;›&nbsp; Contagem Diária</small>' + abas(0) +
      '<div class="fi-bx es-bx"><h6 class="es-h g">Estoque por categoria</h6><div class="es-cs"><div class="on"><small>VALOR EM ESTOQUE</small><b>' + R(tot) + '</b></div><div><small>PRODUTOS</small><b>' + I.length + '</b></div><div><small>CONTADOS</small><b>' + nc + ' <em>' + Q(nc / I.length * 100, 1) + '%</em></b></div><div><small>MAIOR CATEGORIA EM VALOR</small><b>MATÉRIA PRIMA <em>' + Q(mp / tot * 100, 1) + '%</em></b></div></div>' +
      '<div class="es-l ct h"><span>PRODUTO</span><span>ÚLTIMA CONTAGEM</span><span>VALOR UNITÁRIO</span><span>VALOR TOTAL</span><span>ESTOQUE ATUAL</span><span>MIN/MÁX</span><span>CONTAGEM</span><span>DIVERGÊNCIA</span><span></span></div>' +
      I.map(function (i, k) { var c = st.cnt[k], d = st.div[k], bx = i[4] < i[5]; return '<div class="es-l ct' + (st.ok[k] ? ' okk' : '') + '"><span>' + i[0] + (st.ok[k] ? '' : '<u>PENDENTE</u>') + '</span><span>' + (st.ok[k] ? '20/11' : i[7]) + '</span><span class="az">' + Q(i[3]) + ' ' + ms('edit') + '</span><span>' + R(i[3] * i[4]) + '</span><span' + (bx ? ' class="vm"' : '') + '>' + Q(i[4], 3) + ' ' + i[2] + '</span><span>min ' + i[5] + ' · max ' + i[6] + '</span><span class="pm"><button data-menos="' + k + '" aria-label="Menos">−</button><i>' + (c === undefined ? '0,000' : Q(c, 3)) + '</i><button data-mais="' + k + '" aria-label="Mais">+</button></span><span class="' + (d < 0 ? 'vm' : d > 0 ? 'vd' : '') + '">' + (d === undefined ? '' : (d > 0 ? '+' : '') + Q(d, 3)) + '</span><span><button class="cf" data-conf="' + k + '" aria-label="Confirmar contagem">' + ms('check') + '</button></span></div>'; }).join('') + '</div>';
  }
  function desp() {
    var tot = st.desp.reduce(function (t, d) { return t + d[5]; }, 0);
    var pm = MOT.map(function (m) { return [m, st.desp.reduce(function (t, d) { return t + (d[4] === m ? d[5] : 0); }, 0)]; });
    return '<small class="fi-cr">Compras &nbsp;›&nbsp; Estoque &nbsp;›&nbsp; Desperdícios</small>' + abas(2) + '<div class="fi-bt"><button data-abre>+ Adicionar</button></div>' +
      '<div class="fi-bx es-bx"><h6 class="es-h g">Motivos</h6>' + pm.map(function (m) { return '<div class="es-mt"><span>' + m[0] + '</span><div><i style="width:' + (tot ? m[1] / tot * 100 : 0).toFixed(0) + '%"></i></div><b>' + R(m[1]) + '</b></div>'; }).join('') +
      '<p class="es-tt">Valor perdido no período: <b>' + R(tot) + '</b></p><div class="es-l dp h"><span>DATA</span><span>PRODUTO</span><span>QUANTIDADE</span><span>MOTIVO</span><span>VALOR</span></div>' +
      st.desp.map(function (d) { return '<div class="es-l dp"><span>' + d[0] + '</span><span><b>' + d[1] + '</b></span><span>' + Q(d[2], d[3] === 'und' ? 0 : 3) + ' ' + d[3] + '</span><span>' + d[4] + '</span><span class="vm">' + R(d[5]) + '</span></div>'; }).join('') + '</div>';
  }
  function janela() {
    var ch = function (r, cp, it) { return '<label>' + r + '<span class="op">' + it.map(function (x) { return '<button class="' + (st.f[cp] === x ? 'on' : '') + '" data-cp="' + cp + '" data-v="' + x + '">' + x + '</button>'; }).join('') + '</span></label>'; };
    var p = I.filter(function (i) { return i[0] === st.f.prod; })[0];
    return '<div class="fi-veu"><div class="fi-jn es-jn"><h6>Produtos do desperdício<button data-canc aria-label="Fechar">×</button></h6><div class="es-cp">' + ch('Produto', 'prod', ['QUEIJO CHEDDAR FATIA', 'BACON FATIADO', 'BATATA PALITO']) + '<label>Estoque Atual<span class="ro">' + (p ? Q(p[4], 3) + ' ' + p[2] : '-') + '</span></label>' + ch('Quantidade (kg)', 'qtd', ['0,100', '0,250', '0,500']) + ch('Motivo do Desperdício', 'mot', MOT) + '</div><div class="bs"><button class="ok" data-salva>' + ms('check') + 'Salvar</button><button data-canc>Voltar</button></div></div></div>';
  }
  function painel() {
    var f = st.fez, cur = !f.venda ? 0 : !f.vis ? 1 : !f.cont ? 2 : 3, fim = cur === 3 && f.desp;
    [].forEach.call(raiz.querySelectorAll('[data-passo]'), function (li, i) { li.className = (i < cur || fim ? 'ok ' : '') + (i === (st.ver === null ? cur : st.ver) ? 'on' : ''); });
    [].forEach.call(raiz.querySelectorAll('.es-abas button'), function (b) { b.className = b.dataset.vai === st.v ? 'on' : ''; });
  }
  function mostra(guarda) {
    var sc = tela.querySelector('[data-sc]'), y = guarda && sc ? sc.scrollTop : 0;
    tela.innerHTML = moldura(st.v === 'ficha' ? ficha() : st.v === 'cont' ? cont() : desp()) + (st.jn ? janela() : '') + '<div class="fi-av' + (st.aviso ? ' on' : '') + '">' + st.aviso + '</div>';
    if (y) tela.querySelector('[data-sc]').scrollTop = y;
    painel();
  }
  raiz.addEventListener('click', function (e) {
    var t = e.target.closest('button,[data-passo]'); if (!t || !raiz.contains(t)) return;
    var d = t.dataset, k;
    if ('passo' in d) { st.ver = +d.passo; painel(); return; }
    st.ver = null; var g = true; st.pisca = {};
    if ('vai' in d) { st.v = d.vai; st.jn = false; st.aviso = ''; g = false; if (d.vai === 'cont' && st.fez.venda) st.fez.vis = 1; }
    else if ('pr' in d) st.pr = d.pr;
    else if ('vende' in d) {
      if (FICHA[st.pr].some(function (x) { return I[x[0]][4] < x[1]; })) aviso('Faltou insumo para vender mais um.');
      else { FICHA[st.pr].forEach(function (x) { I[x[0]][4] = Math.round((I[x[0]][4] - x[1]) * 1000) / 1000; st.pisca[x[0]] = 1; }); st.vend++; st.fez.venda = 1; aviso('1 ' + st.pr + ' vendido: os insumos baixaram pela ficha.'); }
    }
    else if ('mais' in d || 'menos' in d) { k = +(d.mais || d.menos); var p = I[k][2] === 'und' ? 1 : .1, b = st.cnt[k] === undefined ? I[k][4] : st.cnt[k]; st.cnt[k] = Math.max(0, Math.round((b + ('mais' in d ? p : -p)) * 1000) / 1000); }
    else if ('conf' in d) {
      k = +d.conf;
      if (st.cnt[k] === undefined) aviso('Informe a contagem com − e + antes de confirmar.');
      else { st.div[k] = Math.round((st.cnt[k] - I[k][4]) * 1000) / 1000; I[k][4] = st.cnt[k]; st.ok[k] = 1; st.fez.cont = 1; aviso(I[k][0] + ' contado. Divergência: ' + (st.div[k] > 0 ? '+' : '') + Q(st.div[k], 3) + ' ' + I[k][2] + '.'); }
    }
    else if ('abre' in d) { st.jn = true; st.f = {}; }
    else if ('cp' in d) st.f[d.cp] = d.v;
    else if ('canc' in d) st.jn = false;
    else if ('salva' in d) {
      var f = st.f, pi = I.filter(function (i) { return i[0] === f.prod; })[0];
      if (!pi || !f.qtd || !f.mot) aviso('Escolha o produto, a quantidade e o motivo.');
      else { var q = +f.qtd.replace(',', '.'); pi[4] = Math.max(0, Math.round((pi[4] - q) * 1000) / 1000); st.desp.unshift(['20/11', pi[0], q, pi[2], f.mot, q * pi[3]]); st.jn = false; st.fez.desp = 1; aviso('Desperdício registrado: ' + R(q * pi[3]) + ' de ' + pi[0] + '.'); }
    }
    else if ('na' in d) aviso('Esta aba existe no sistema; nesta demonstração ela não abre.');
    mostra(g);
  });
  function escala() { var vw = window.innerWidth, z = vw <= 1000 ? Math.max(.8, Math.min(1.3, (vw - 44) / 800)) : Math.max(.6, Math.min(1.35, (raiz.clientWidth - 36 - 350) / 800, (window.innerHeight - 220) / 450)); raiz.style.setProperty('--z', z.toFixed(3)); }
  escala(); window.addEventListener('resize', escala);
  mostra();
})();
