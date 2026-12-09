/* Produção para mexer: Ordem de Produção, Separação de Produtos e Produção da Retaguarda, com produtos e insumos de demonstração. Usa a moldura de demo-financeiro.css */
(function () {
  var raiz = document.querySelector('.dt[data-demo="producao"]');
  if (!raiz) return;
  var PASSOS = [
    ['Planejar o que produzir no dia', 'Cada produto de produção própria aparece com o estoque atual, o mínimo e o máximo e a sugestão do sistema. Ao informar a quantidade, a tela já confere se os insumos dão: SUFICIENTE ou NÃO SUFICIENTE.', 'Em Produzir por, toque em Sugestão de Produção. Depois diminua o Molho da Casa até a situação virar SUFICIENTE.'],
    ['Fechar a ordem do dia', 'O botão Produzir resume o fechamento: quantas ordens vão ser produzidas e o que fica de fora por falta de insumo.', 'Toque em Produzir e depois em Produzir e ir para Separação.'],
    ['Separar os insumos', 'A lista dos insumos vem pronta, por setor da cozinha. Você informa o que separou de verdade, mesmo que seja diferente do pedido, e é isso que sai do estoque.', 'Marque os insumos de um setor e toque em Separar.'],
    ['Lançar o que foi produzido', 'Em Produção, cada setor vira um cartão com o percentual do dia. O lançamento pode ser feito aos poucos, e cada um fica registrado com a data, a quantidade e quem lançou.', 'Toque em Produção, abra o setor pela lupa, toque no produto e lance a quantidade.'],
    ['Concluir e devolver a sobra', 'Ao concluir o setor, a tela pergunta o que sobrou de matéria-prima. A sobra volta para o estoque, e o produto pronto entra no estoque.', 'Toque em Concluir, informe a sobra se houver e toque em Finalizar.']
  ];
  var ms = function (i) { return '<span class="ms f">' + i + '</span>'; };
  var Q = function (v, d) { return v.toFixed(d === undefined ? 3 : d).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };
  var ar = function (v) { return Math.round(v * 1000) / 1000; };
  var HOJE = '20/11/2026', SET = ['AÇOUGUE', 'PADARIA', 'MOLHOS'];
  /* insumo: nome, unidade, estoque */
  var I = [['CARNE MOÍDA', 'kg', 80], ['TEMPERO HAMBÚRGUER', 'kg', 6], ['FARINHA DE TRIGO', 'kg', 50], ['MANTEIGA', 'kg', 9], ['OVO', 'und', 180], ['MAIONESE', 'kg', 8], ['MOSTARDA', 'kg', 4], ['KETCHUP', 'kg', 6]];
  var UN = { kg: 'Kilo (kg)', und: 'Unidade (und)' };
  /* produto: nome, setor, unidade, estoque, mín, máx, receita mínima, passo do +/−, composição [insumo, qtd por unidade] */
  var P = [
    ['HAMBÚRGUER 150G', 0, 'und', 40, 120, 400, 50, 10, [[0, .15], [1, .002]]],
    ['HAMBÚRGUER SMASH 80G', 0, 'und', 520, 200, 500, 50, 10, [[0, .08], [1, .001]]],
    ['PÃO BRIOCHE', 1, 'und', 60, 150, 600, 40, 10, [[2, .045], [3, .008], [4, .2]]],
    ['MOLHO DA CASA', 2, 'kg', 2, 5, 20, 5, 1, [[5, .7], [6, .1], [7, .2]]]
  ];
  var st = { v: 'ordem', por: 0, ord: [0, 0, 0, 0], fechada: false, of: [], sep: {}, mk: {}, ab: null, jn: null, lq: 0, sobra: null, fim: {}, aviso: '', ver: null, fez: {} };
  var sug = function (p) { return Math.max(0, P[p][5] - P[p][3]); };
  function precisa(lista) { var n = {}; lista.forEach(function (o) { P[o.p][8].forEach(function (c) { n[c[0]] = ar((n[c[0]] || 0) + c[1] * o.q); }); }); return n; }
  function sit(p) {
    if (st.sitF) return st.sitF[p];
    if (!st.ord[p]) return ['DESNECESSÁRIO', 'AV'];
    var n = precisa(st.ord.map(function (q, k) { return { p: k, q: q }; }));
    return P[p][8].some(function (c) { return n[c[0]] > I[c[0]][2]; }) ? ['NÃO SUFICIENTE', 'VE'] : ['SUFICIENTE', 'PG'];
  }
  var doSetor = function (s) { return st.of.filter(function (o) { return P[o.p][1] === s; }); };
  var setores = function () { return SET.map(function (_, s) { return s; }).filter(function (s) { return doSetor(s).length; }); };
  var feito = function (o) { return o.lan.reduce(function (t, l) { return t + l.q; }, 0); };
  function pct(s) { var a = 0, b = 0; doSetor(s).forEach(function (o) { a += Math.min(feito(o), o.q); b += o.q; }); return b ? Math.round(a / b * 100) : 0; }

  raiz.classList.add('fi'); raiz.classList.add('pd'); raiz.classList.add('fi-cel'); // fi-cel: versão de celular (v121)
  raiz.innerHTML =
    '<div class="fi-rol"><div class="pd-abas"><button data-vai="ordem">' + ms('list_alt') + 'Ordem de Produção</button><button data-vai="sep">' + ms('inventory') + 'Separação</button><button data-vai="prod">' + ms('soup_kitchen') + 'Produção</button></div><p class="fi-dica">' + ms('swipe') + 'Arraste a tela para o lado para ver tudo.</p><div class="dt-ap"><div class="fi-tela" role="application" aria-label="Produção de demonstração"></div></div></div>' +
    '<div class="dt-ex"><ol class="dt-ps">' + PASSOS.map(function (s, i) { return '<li data-passo="' + i + '"><b>' + s[0] + '</b><div><p>' + s[1] + '</p><p class="ac"><span class="ms f">touch_app</span><span>' + s[2] + '</span></p></div></li>'; }).join('') + '</ol>' +
    '<p class="dt-nota">Produtos, insumos, quantidades e o nome do operador são de demonstração. As telas seguem Ordem de Produção, Separação de Produtos e Produção da Retaguarda, com os filtros simplificados. No sistema as quantidades são digitadas; aqui você usa os botões de mais e menos. Os pedidos das unidades e a aba Matéria Prima existem no sistema e não abrem nesta demonstração.</p></div>';
  var tela = raiz.querySelector('.fi-tela'), tAv;
  function aviso(t) { st.aviso = t; clearTimeout(tAv); tAv = setTimeout(function () { st.aviso = ''; var a = tela.querySelector('.fi-av'); if (a) a.classList.remove('on'); }, 2800); }
  var moldura = function (h) { return '<div class="fi-top"><i>VU<br>CA</i><b>SUA CASA</b><span>' + ms('monitoring') + ms('settings') + ms('account_circle') + '</span></div><div class="fi-sd">' + ['storefront', 'menu_book', 'paid', 'shopping_basket', 'receipt_long', 'groups', 'restaurant', 'two_wheeler', 'monitoring'].map(function (i, k) { return '<span class="' + (k === 6 ? 'on' : '') + '">' + ms(i) + '</span>'; }).join('') + '</div><div class="fi-c pd-sc' + (st.v === 'ordem' ? ' rd' : '') + '" data-sc>' + h + '</div>'; };
  var pm = function (a, k, v, ro) { return '<span class="pm' + (ro ? ' ro' : '') + '"><button data-' + a + 'm="' + k + '" aria-label="Menos">−</button><i>' + v + '</i><button data-' + a + 'p="' + k + '" aria-label="Mais">+</button></span>'; };
  function conta() { var c = { p: 0, s: 0, n: 0, d: 0 }; P.forEach(function (_, k) { var s = sit(k)[0]; if (s === 'DESNECESSÁRIO') c.d++; else { c.p++; if (s === 'SUFICIENTE') c.s++; else c.n++; } }); return c; }

  function ordem() {
    var c = conta();
    return '<small class="fi-cr">Produção &nbsp;›&nbsp; Ordem de Produção</small>' +
      '<div class="fi-fil pd-f"><em>FILTROS <u>2</u></em><div><label>UNIDADE DE PRODUÇÃO<span>SUA CASA</span></label><label>DATA DE PRODUÇÃO<span>' + HOJE + '</span></label><label>SETOR PRODUÇÃO<span>-</span></label><label>PRODUZIR POR<span class="op">' + ['Nenhum', 'Sugestão de Produção', 'Pedidos da Unidade'].map(function (t, k) { return '<button class="' + (st.por === k ? 'on' : '') + '" data-por="' + k + '">' + t + '</button>'; }).join('') + '</span></label></div></div>' +
      '<div class="fi-bx pd-bx"><div class="pd-ch"><b>' + c.p + ' itens a produzir</b><span>' + c.s + ' suficientes</span><span class="vm">' + c.n + ' não suficientes</span><span>0 pedidos das unidades em aberto</span><span>' + c.d + ' desnecessários</span></div>' +
      '<p class="pd-inf">' + ms('info') + '<span>Produzir por <b>Nenhum</b>: as quantidades da coluna Ordem de Produção são informadas à mão. Escolher <b>Sugestão de Produção</b> ou <b>Pedidos da Unidade</b> preenche todos os itens e sobrescreve o que foi informado.</span></p></div>' +
      (st.fechada ? '<p class="pd-ok">' + ms('check_circle') + 'A ordem de ' + HOJE + ' já foi fechada. Siga para Separação e Produção.</p>' : '') +
      SET.map(function (nome, s) {
        var ps = P.map(function (_, k) { return k; }).filter(function (k) { return P[k][1] === s; }), ap = ps.filter(function (k) { return st.ord[k]; }).length;
        return '<div class="fi-bx pd-bx"><h6 class="pd-h">' + nome + '<small>' + ps.length + (ps.length > 1 ? ' itens' : ' item') + ' · ' + ap + ' a produzir</small></h6><div class="pd-l h"><span>PRODUTO PRODUÇÃO PRÓPRIA</span><span>ESTOQUE ATUAL</span><span>SUGESTÃO DE PRODUÇÃO</span><span>PEDIDOS DAS UNIDADES</span><span>ORDEM DE PRODUÇÃO</span><span>SITUAÇÃO</span></div>' +
          ps.map(function (k) {
            var p = P[k], s2 = sit(k), bx = p[3] < p[4], ac = p[3] > p[5], q = st.ord[k];
            return '<div class="pd-l"><span><b>' + p[0] + '</b><small>Receita mínima: ' + Q(p[6]) + ' ' + p[2] + '</small></span><span class="' + (bx ? 'vm' : '') + '">' + Q(p[3], 2) + ' ' + p[2] + '<small>' + (bx || ac ? '<i class="' + (bx ? 'b' : 'a') + '"></i>' + (bx ? 'Abaixo do mínimo' : 'Acima do máximo') + ' · ' : '') + 'Mín/Máx ' + p[4] + ' / ' + p[5] + '</small></span><span>' + Q(sug(k), 2) + ' ' + p[2] + '</span><span>-</span><span>' + pm('o', k, Q(q) + ' ' + p[2], st.fechada) + (q ? '<small>' + Q(q / p[6], 2) + ' receita</small>' : '') + '</span><span><u class="s-' + s2[1] + '">' + s2[0] + '</u></span></div>';
          }).join('') + '</div>';
      }).join('');
  }
  function rodape() {
    if (st.v !== 'ordem' || st.fechada) return '';
    var c = conta();
    return '<div class="fi-tot pd-rd"><span><b>' + c.s + '</b> itens a produzir · 0 pedidos das unidades em aberto · ' + c.n + ' itens Não Suficiente ficam de fora</span><button class="on" data-produzir>' + ms('check') + 'Produzir</button></div>';
  }
  function janela() {
    if (st.jn === 'fechar') {
      var c = conta();
      return '<div class="fi-veu"><div class="fi-jn pd-jn"><h6>FECHAR PRODUÇÃO DE ' + HOJE + '<button data-canc aria-label="Fechar">×</button></h6><div class="pd-ch j"><b>' + c.s + ' ordens</b><span class="vm">' + c.n + ' ficam de fora</span><span>0 pedidos das unidades</span></div><div class="pd-l pj h"><span>DATA</span><span>UNIDADE</span><span>ITENS</span></div><p class="pd-vz">Nenhum pedido foi solicitado.</p><div class="bs"><button class="ok" data-fechar>' + ms('check') + 'Produzir e ir para Separação</button><button data-canc>× Cancelar</button></div></div></div>';
    }
    var o = st.of[st.jn], p = P[o.p], f = feito(o);
    return '<div class="fi-veu"><div class="fi-jn pd-jn g"><h6>' + p[0] + '<button data-canc aria-label="Fechar">×</button></h6><div class="pd-lq"><label>Ordem de Produção<b>' + Q(o.q) + ' ' + p[2] + '</b></label><label>Qtd. Produzida' + pm('l', 0, Q(st.lq) + ' ' + p[2]) + '</label><button class="td" data-lt>o que falta</button><button class="mais" data-lanca aria-label="Lançar">+</button></div>' +
      '<div class="pd-l lj h"><span>DATA</span><span>QUANTIDADE</span><span>COLABORADOR</span><span></span></div>' + (o.lan.length ? o.lan.map(function (l, k) { return '<div class="pd-l lj"><span>' + HOJE + ' ' + l.h + '</span><span>' + Q(l.q) + ' ' + p[2] + '</span><span>OPERADOR EXEMPLO</span><span><button class="x" data-tira="' + k + '" aria-label="Remover lançamento">×</button></span></div>'; }).join('') : '<p class="pd-vz">Nenhum lançamento ainda. Produzido: ' + Q(f) + ' ' + p[2] + '.</p>') +
      '<h5>Composição</h5><div class="pd-l cj h"><span>PRODUTO</span><span>QTDE.</span></div>' + p[8].map(function (c) { return '<div class="pd-l cj"><span>' + I[c[0]][0] + '</span><span>' + Q(c[1] * o.q) + ' ' + I[c[0]][1] + '</span></div>'; }).join('') + '</div></div>';
  }
  function sep() {
    var topo = '<small class="fi-cr">Produção &nbsp;›&nbsp; Separação de Produtos</small><div class="fi-fil pd-f s"><em>FILTROS <u>2</u></em><div><label>DATA DE PRODUÇÃO<span>' + HOJE + '</span></label><label>UNIDADE DE PRODUÇÃO<span>SUA CASA</span></label><label>SETOR PRODUÇÃO<span>-</span></label><label>&nbsp;<span class="bts"><button class="cz" data-imp aria-label="Imprimir">' + ms('print') + '</button><button class="az" data-vai="prod">→ Produção</button></span></label></div></div>';
    if (!st.fechada) return topo + '<div class="fi-bx pd-bx"><p class="pd-vz">Nenhuma ordem de produção realizada para esta data!</p></div>';
    return topo + setores().map(function (s) {
      var ok = st.sep[s], n = precisa(doSetor(s)), ks = Object.keys(n).map(Number), todos = ks.every(function (i) { return st.mk[i]; });
      return '<div class="fi-bx pd-bx"><h6 class="pd-h c">' + SET[s] + '</h6><div class="fi-bt"><button data-separar="' + s + '"' + (ok ? ' class="ro"' : '') + '>Separar</button></div><div class="pd-l sp h"><span>PRODUTO</span><span>ORIGEM DA ORDEM</span><span>UNIDADE MEDIDA</span><span>ESTOQUE ATUAL</span><span>ORDEM DE PRODUÇÃO</span><span>QTD SEPARAÇÃO</span><span>' + (ok ? '' : '<button class="pd-ck' + (todos ? ' on' : '') + '" data-mkt="' + s + '" aria-label="Marcar todos"></button>') + '</span></div>' +
        ks.map(function (i) { var q = ok ? ok[i] : (st.qs[i] === undefined ? n[i] : st.qs[i]); return '<div class="pd-l sp' + (ok ? ' vdl' : '') + '"><span><b>' + I[i][0] + '</b></span><span>Ordem de Produção</span><span>' + UN[I[i][1]] + '</span><span>' + Q(I[i][2]) + ' ' + I[i][1] + '</span><span>' + Q(n[i]) + ' ' + I[i][1] + '</span><span>' + pm('s', i, Q(q) + ' ' + I[i][1], ok) + '</span><span>' + (ok ? '' : '<button class="pd-ck' + (st.mk[i] ? ' on' : '') + '" data-mk="' + i + '" aria-label="Marcar"></button>') + '</span></div>'; }).join('') + '</div>';
    }).join('');
  }
  function prod() {
    var topo = '<small class="fi-cr">Produção &nbsp;›&nbsp; Produção</small>' + (st.ab !== null ? '<div class="fi-bt cl"><button data-volta>' + ms('arrow_back') + 'Voltar</button></div>' : '') + '<div class="fi-fil pd-f p"><em>FILTROS <u>2</u></em><div><label>UNIDADE DE PRODUÇÃO<span>SUA CASA</span></label><label>DATA<span>' + HOJE + '</span></label></div></div>';
    if (!st.fechada) return topo + '<div class="fi-bx pd-bx"><p class="pd-vz">Nenhuma ordem de produção realizada para esta data!</p></div>';
    var barra = function (v) { return '<div class="pd-br"><i style="width:' + v + '%"></i><em>' + v + '%</em>' + ms('search') + '</div>'; };
    if (st.ab === null) return topo + '<div class="pd-cs">' + setores().map(function (s) { var n = doSetor(s).length; return '<button class="pd-cd" data-abre="' + s + '"><b>' + SET[s] + (st.fim[s] ? '<span class="ms f ok">check_circle</span>' : '') + '</b><small>' + n + ' itens</small>' + barra(pct(s)) + '</button>'; }).join('') + '</div>';
    var s = st.ab;
    if (st.sobra) {
      var n = precisa(doSetor(s));
      return topo + '<div class="fi-bt"><button class="vd" data-finalizar>' + ms('check') + 'Finalizar</button></div><h4 class="pd-t">' + SET[s] + '</h4><div class="fi-bx pd-bx"><p class="pd-q">O que sobrou?</p><div class="pd-l so h"><span>PRODUTO</span><span>UNIDADE MEDIDA</span><span>ESTOQUE ATUAL</span><span>ORDEM DE PRODUÇÃO</span><span>QTD SEPARAÇÃO</span><span>SOBRA</span></div>' +
        Object.keys(n).map(Number).map(function (i) { return '<div class="pd-l so"><span><b>' + I[i][0] + '</b></span><span>' + UN[I[i][1]] + '</span><span>' + Q(I[i][2]) + ' ' + I[i][1] + '</span><span>' + Q(n[i]) + ' ' + I[i][1] + '</span><span>' + Q(st.sep[s] ? st.sep[s][i] : 0) + ' ' + I[i][1] + '</span><span>' + pm('b', i, Q(st.sobra[i] || 0)) + '</span></div>'; }).join('') + '</div>';
    }
    return topo + '<p class="pd-sn">' + SET[s] + '</p><div class="pd-tb"><button class="on">Produção</button><button data-na>Matéria Prima</button></div>' +
      (st.fim[s] ? '<p class="pd-ok">' + ms('check_circle') + 'Setor concluído: o produto entrou no estoque e os insumos saíram.</p>' : '<div class="fi-bt"><button class="vd" data-concluir>Concluir ' + ms('arrow_forward') + '</button></div>') +
      '<div class="pd-cs">' + st.of.map(function (o, k) { if (P[o.p][1] !== s) return ''; var f = feito(o); return '<button class="pd-cd" data-item="' + k + '"><b>' + P[o.p][0] + '</b><small>Ordem de Produção: ' + Q(o.q) + ' ' + P[o.p][2] + '</small><small>Produzido: ' + Q(f) + ' ' + P[o.p][2] + '</small>' + barra(Math.min(100, Math.round(f / o.q * 100))) + '</button>'; }).join('') + '</div>';
  }
  function painel() {
    var f = st.fez, cur = !f.ord ? 0 : !f.fech ? 1 : !f.sep ? 2 : !f.prod ? 3 : 4, fim = cur === 4 && f.fim;
    [].forEach.call(raiz.querySelectorAll('[data-passo]'), function (li, i) { li.className = (i < cur || fim ? 'ok ' : '') + (i === (st.ver === null ? cur : st.ver) ? 'on' : ''); });
    [].forEach.call(raiz.querySelectorAll('.pd-abas button'), function (b) { b.className = b.dataset.vai === st.v ? 'on' : ''; });
  }
  function mostra(guarda) {
    var sc = tela.querySelector('[data-sc]'), y = guarda && sc ? sc.scrollTop : 0;
    tela.innerHTML = moldura(st.v === 'ordem' ? ordem() : st.v === 'sep' ? sep() : prod()) + rodape() + (st.jn !== null ? janela() : '') + '<div class="fi-av' + (st.aviso ? ' on' : '') + '">' + st.aviso + '</div>';
    if (y) tela.querySelector('[data-sc]').scrollTop = y;
    painel();
  }
  st.qs = {};
  raiz.addEventListener('click', function (e) {
    var t = e.target.closest('button,[data-passo]'); if (!t || !raiz.contains(t)) return;
    var d = t.dataset, g = true, k, s, o, n;
    if ('passo' in d) { st.ver = +d.passo; painel(); return; }
    st.ver = null;
    if ('vai' in d) { st.v = d.vai; st.ab = null; st.sobra = null; st.jn = null; st.aviso = ''; g = false; }
    else if ('por' in d) {
      if (st.fechada) aviso('A ordem de hoje já foi fechada.');
      else if (+d.por === 2) aviso('Nesta demonstração não há pedido das unidades em aberto.');
      else { st.por = +d.por; if (st.por === 1) { st.ord = P.map(function (_, p) { return sug(p); }); st.fez.ord = 1; aviso('Quantidades preenchidas pela sugestão.'); } }
    }
    else if ('om' in d || 'op' in d) {
      k = +(d.om || d.op);
      if (st.fechada) aviso('A ordem de hoje já foi fechada.');
      else { st.ord[k] = Math.max(0, st.ord[k] + P[k][7] * ('op' in d ? 1 : -1)); if (st.ord[k]) st.fez.ord = 1; }
    }
    else if ('produzir' in d) { if (!conta().s) aviso(conta().n ? 'Nenhum item com insumo suficiente para produzir.' : 'Informe a quantidade na coluna Ordem de Produção.'); else st.jn = 'fechar'; }
    else if ('canc' in d) st.jn = null;
    else if ('fechar' in d) {
      var sf = P.map(function (_, p) { return sit(p); });
      st.of = []; P.forEach(function (_, p) { if (sit(p)[0] === 'SUFICIENTE') st.of.push({ p: p, q: st.ord[p], lan: [] }); });
      st.sitF = sf; st.fechada = true; st.jn = null; st.v = 'sep'; st.fez.fech = 1; g = false; aviso('Ordem do dia fechada: ' + st.of.length + (st.of.length > 1 ? ' ordens' : ' ordem') + ' para separar.');
    }
    else if ('sm' in d || 'sp' in d) {
      k = +(d.sm || d.sp); s = setores().filter(function (x) { return precisa(doSetor(x))[k] !== undefined; })[0]; n = precisa(doSetor(s))[k];
      var at = st.qs[k] === undefined ? n : st.qs[k], ps = I[k][1] === 'und' ? 1 : .1;
      st.qs[k] = ar(Math.max(0, Math.min(I[k][2], at + ps * ('sp' in d ? 1 : -1))));
    }
    else if ('mk' in d) st.mk[d.mk] = !st.mk[d.mk];
    else if ('mkt' in d) { n = Object.keys(precisa(doSetor(+d.mkt))); var td = n.every(function (i) { return st.mk[i]; }); n.forEach(function (i) { st.mk[i] = !td; }); }
    else if ('separar' in d) {
      s = +d.separar; n = precisa(doSetor(s)); var ks = Object.keys(n).map(Number).filter(function (i) { return st.mk[i]; });
      if (st.sep[s]) aviso('Os insumos deste setor já foram separados.');
      else if (ks.length < Object.keys(n).length) aviso('Marque os insumos que você separou.');
      else { st.sep[s] = {}; ks.forEach(function (i) { var q = st.qs[i] === undefined ? n[i] : st.qs[i]; st.sep[s][i] = q; I[i][2] = ar(I[i][2] - q); }); st.fez.sep = 1; aviso('Separado: os insumos saíram do estoque para a produção.'); }
    }
    else if ('imp' in d) aviso('No sistema, este botão imprime a lista para levar à cozinha.');
    else if ('abre' in d) { st.ab = +d.abre; g = false; }
    else if ('volta' in d) { if (st.sobra) st.sobra = null; else st.ab = null; g = false; }
    else if ('item' in d) { if (st.fim[st.ab]) aviso('Este setor já foi concluído.'); else { st.jn = +d.item; st.lq = 0; } }
    else if ('lm' in d || 'lp' in d) { o = st.of[st.jn]; st.lq = Math.max(0, st.lq + P[o.p][7] * ('lp' in d ? 1 : -1)); }
    else if ('lt' in d) { o = st.of[st.jn]; st.lq = Math.max(0, ar(o.q - feito(o))); }
    else if ('lanca' in d) { o = st.of[st.jn]; if (!st.lq) aviso('Informe a quantidade produzida.'); else { o.lan.push({ q: st.lq, h: '1' + (4 + o.lan.length) + ':' + (10 + o.lan.length * 7) }); st.lq = 0; st.fez.prod = 1; aviso('Lançamento registrado.'); } }
    else if ('tira' in d) st.of[st.jn].lan.splice(+d.tira, 1);
    else if ('concluir' in d) {
      if (!doSetor(st.ab).some(function (x) { return feito(x) > 0; })) aviso('Lance primeiro o que foi produzido: toque no produto.');
      else { st.sobra = {}; g = false; }
    }
    else if ('bm' in d || 'bp' in d) { k = +(d.bm || d.bp); var mx = st.sep[st.ab] ? st.sep[st.ab][k] : 0; st.sobra[k] = ar(Math.max(0, Math.min(mx, (st.sobra[k] || 0) + (I[k][1] === 'und' ? 1 : .1) * ('bp' in d ? 1 : -1)))); if ('bp' in d && !mx) aviso('Só sobra o que foi separado para a produção.'); }
    else if ('finalizar' in d) {
      s = st.ab; Object.keys(st.sobra).forEach(function (i) { I[i][2] = ar(I[i][2] + st.sobra[i]); });
      doSetor(s).forEach(function (x) { P[x.p][3] = ar(P[x.p][3] + feito(x)); });
      st.fim[s] = true; st.sobra = null; st.ab = null; st.fez.fim = 1; g = false; aviso('Produção finalizada: o produto entrou no estoque.');
    }
    else if ('na' in d) aviso('Esta aba existe no sistema; nesta demonstração ela não abre.');
    mostra(g);
  });
  function escala() { var vw = window.innerWidth, z = vw <= 1000 ? Math.max(.8, Math.min(1.3, (vw - 44) / 800)) : Math.max(.6, Math.min(1.35, (raiz.clientWidth - 36 - 350) / 800, (window.innerHeight - 220) / 450)); raiz.style.setProperty('--z', z.toFixed(3)); }
  escala(); window.addEventListener('resize', escala);
  mostra();
})();
