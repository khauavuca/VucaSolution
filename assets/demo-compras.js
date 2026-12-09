/* Compras para mexer: Compras, Cotação e Lista de Compras da Retaguarda, com produtos e fornecedores de demonstração. Usa a moldura de demo-financeiro.css */
(function () {
  var raiz = document.querySelector('.dt[data-demo="compras"]');
  if (!raiz) return;
  var PASSOS = [
    ['O que precisa comprar, pelo estoque', 'Cada produto do estoque aparece com o estoque atual, o mínimo e o máximo que a loja quer ter e o menor preço já pago. O status avisa: NECESSIDADE quando o estoque está abaixo do mínimo, ABASTECIDO quando está em dia.', 'Marque os produtos em necessidade e toque em Cotar/Comprar.'],
    ['Cada fornecedor responde o preço', 'A cotação é criada com um link para cada fornecedor que vende o produto. Ele responde o preço por ali. Preencher Sugestão põe as quantidades pelo mínimo e máximo, e Marcar Menor Valor escolhe o mais barato de cada produto.', 'Simule a resposta dos fornecedores, toque em Preencher Sugestão e em Marcar Menor Valor.'],
    ['Fechar a compra', 'Com os itens marcados e a data de entrega prevista de cada fornecedor, a cotação é fechada e vira uma compra por fornecedor.', 'Escolha a data de entrega e toque em Comprar.'],
    ['Conferir o que chegou', 'Na Lista de Compras, a compra fica EM TRÂNSITO até a mercadoria chegar. Ao abrir, você confere cada item: chegou tudo, a linha fica verde; faltou, fica vermelha.', 'Abra uma compra pela lupa e informe o recebido.'],
    ['A nota entra e o estoque sobe', 'A nota da compra é lançada em Entradas já com o fornecedor, os itens e os valores preenchidos. O estoque do produto sobe e as parcelas viram contas a pagar no Financeiro.', 'Toque em Lançar a nota desta compra.']
  ];
  var ms = function (i) { return '<span class="ms f">' + i + '</span>'; };
  var Q = function (v, d) { return v.toFixed(d === undefined ? 3 : d).replace('.', ','); }, R = function (v) { return 'R$ ' + v.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };
  /* produto: nome, unidade, estoque, mín, máx, menor preço pago, última contagem */
  var P = [['FRANGO FILÉ', 'kg', 3.2, 8, 20, 18.9, '19/11'], ['CARNE MOÍDA', 'kg', 5, 10, 25, 32.9, '19/11'], ['QUEIJO CHEDDAR FATIA', 'kg', 1.1, 2, 6, 46, '19/11'], ['BATATA PALITO', 'kg', 18, 10, 30, 13.5, '19/11'], ['ÓLEO DE SOJA', 'lt', 22, 10, 40, 8.7, '12/11'], ['PÃO BRIOCHE', 'und', 96, 40, 150, 1.7, '19/11']];
  var F = ['FRIGORÍFICO EXEMPLO', 'DISTRIBUIDORA EXEMPLO', 'LATICÍNIOS EXEMPLO'];
  /* quem vende o quê: produto -> [fornecedor, preço que ele responde] */
  var VENDE = { 0: [[0, 19.5], [1, 18.2]], 1: [[0, 31.9], [1, 33.4]], 2: [[1, 47], [2, 44.5]] };
  var DATAS = ['23/11/2026', '25/11/2026', '27/11/2026'];
  var st = { v: 'compras', sel: {}, cot: null, compras: [], ab: null, nCot: 4, nCom: 2, aviso: '', ver: null, fez: {} };

  raiz.classList.add('fi'); raiz.classList.add('cp'); raiz.classList.add('fi-cel'); // fi-cel: versão de celular (v121)
  raiz.innerHTML =
    '<div class="fi-rol"><div class="cp-abas"><button data-vai="compras">' + ms('shopping_cart') + 'Compras</button><button data-vai="lista">' + ms('local_shipping') + 'Lista de Compras</button></div><p class="fi-dica">' + ms('swipe') + 'Arraste a tela para o lado para ver tudo.</p><div class="dt-ap"><div class="fi-tela" role="application" aria-label="Compras de demonstração"></div></div></div>' +
    '<div class="dt-ex"><ol class="dt-ps">' + PASSOS.map(function (s, i) { return '<li data-passo="' + i + '"><b>' + s[0] + '</b><div><p>' + s[1] + '</p><p class="ac"><span class="ms f">touch_app</span><span>' + s[2] + '</span></p></div></li>'; }).join('') + '</ol>' +
    '<p class="dt-nota">Produtos, fornecedores, preços e datas são de demonstração, e nenhum link é enviado. As telas seguem Compras, Cotações e Lista de Compras da Retaguarda, com os filtros simplificados. As duas faixas tracejadas não existem no sistema: uma simula a resposta dos fornecedores, que chega pelo link, e a outra resume o lançamento da nota, que no sistema é feito em Compras › Entradas.</p></div>';
  var tela = raiz.querySelector('.fi-tela'), tAv;
  function aviso(t) { st.aviso = t; clearTimeout(tAv); tAv = setTimeout(function () { st.aviso = ''; var a = tela.querySelector('.fi-av'); if (a) a.classList.remove('on'); }, 2600); }
  var moldura = function (h) { return '<div class="fi-top"><i>VU<br>CA</i><b>SUA CASA</b><span>' + ms('monitoring') + ms('settings') + ms('account_circle') + '</span></div><div class="fi-sd">' + ['storefront', 'menu_book', 'paid', 'shopping_basket', 'receipt_long', 'groups', 'restaurant', 'two_wheeler', 'monitoring'].map(function (i, k) { return '<span class="' + (k === 3 ? 'on' : '') + '">' + ms(i) + '</span>'; }).join('') + '</div><div class="fi-c cp-sc" data-sc>' + h + '</div>'; };
  var sug = function (p) { return Math.ceil(P[p][4] - P[p][2]); };
  function status(p) {
    if (st.compras.some(function (c) { return !c.nota && c.itens.some(function (i) { return i.p === p; }); })) return ['EM TRÂNSITO', 'AV'];
    if (st.cot && st.cot.prods.indexOf(p) > -1) return ['EM COTAÇÃO', 'PC'];
    return P[p][2] < P[p][3] ? ['NECESSIDADE', 'VE'] : ['ABASTECIDO', 'PG'];
  }
  function compras() {
    var n = Object.keys(st.sel).filter(function (k) { return st.sel[k]; }).length;
    return '<small class="fi-cr">Compras &nbsp;›&nbsp; Compras</small><div class="fi-fil cp-f"><em>FILTROS <u>2</u></em><div><label>UNIDADE<span><i>SUA CASA ×</i></span></label><label>FORNECEDOR<span>SELECIONE</span></label><label>STATUS<span>Selecione</span></label></div></div>' +
      '<div class="fi-bx cp-bx"><div class="fi-rg"><span>' + P.length + ' registros</span><button data-cotar>' + ms('request_quote') + ' Cotar/Comprar' + (n ? ' (' + n + ')' : '') + '</button></div><div class="cp-l h"><span></span><span>PRODUTO</span><span>ÚLTIMA CONTAGEM</span><span>ESTOQUE ATUAL</span><span>MÍNIMO/MÁXIMO</span><span>MENOR PREÇO PAGO</span><span>STATUS</span></div>' +
      P.map(function (p, k) { var s = status(k), livre = s[0] === 'NECESSIDADE' || s[0] === 'ABASTECIDO'; return '<div class="cp-l pd"><span>' + (livre ? '<button class="cp-ck' + (st.sel[k] ? ' on' : '') + '" data-sel="' + k + '" aria-label="Marcar"></button>' : '') + '</span><span><b>' + p[0] + '</b></span><span>' + p[6] + '</span><span class="' + (p[2] < p[3] ? 'vm' : '') + '">' + Q(p[2]) + ' (' + p[1] + ')</span><span>' + p[3] + '/' + p[4] + '</span><span class="az">' + Q(p[5]) + '</span><span><u class="s-' + s[1] + '">' + s[0] + '</u></span></div>'; }).join('') + '</div>';
  }
  function cot() {
    var c = st.cot, forn = [];
    c.itens.forEach(function (i) { if (forn.indexOf(i.f) < 0) forn.push(i.f); });
    var tot = function (f) { return c.itens.reduce(function (t, i) { return t + (i.f === f && i.mk ? i.q * i.v : 0); }, 0); };
    return '<small class="fi-cr">Compras &nbsp;›&nbsp; Cotações</small><div class="fi-bt cl"><button data-volta>' + ms('arrow_back') + 'Voltar</button></div>' +
      '<div class="fi-fil cp-f"><em>FILTROS <u>3</u></em><div><label>DATA<span>20/11/2026 16:20</span></label><label>Nº COTAÇÃO<span>' + c.n + '</span></label><label>UNIDADE<span>SUA CASA</span></label></div></div>' +
      (c.resp ? '' : '<div class="cp-dm"><span>' + ms('science') + 'Demonstração: no sistema, o fornecedor responde o preço pelo link</span><button data-resp>' + ms('reply') + 'Simular a resposta dos fornecedores</button></div>') +
      '<div class="fi-bt cl"><button data-menor>Marcar Menor Valor</button><button data-sug>Preencher Sugestão</button><button class="pr az" data-comprar>' + ms('check') + 'Comprar</button></div>' +
      '<div class="fi-bx cp-bx"><h6 class="cp-h">LINKS DE COTAÇÃO</h6><div class="cp-l lk h"><span>FORNECEDOR</span><span>DATA ENTREGA</span><span>LINK</span><span>VALOR TOTAL</span></div>' +
      forn.map(function (f) { return '<div class="cp-l lk"><span>' + F[f] + '</span><span class="op">' + DATAS.map(function (d) { return '<button class="' + (c.ent[f] === d ? 'on' : '') + '" data-ent="' + f + '" data-d="' + d + '">' + d.slice(0, 5) + '</button>'; }).join('') + '</span><span><button class="cp-lk" data-link>' + ms('link') + 'copiar link do fornecedor</button></span><span><b>' + R(tot(f)) + '</b></span></div>'; }).join('') + '</div>' +
      c.prods.map(function (p) { return '<div class="fi-bx cp-bx"><h6 class="cp-h">' + P[p][0] + '</h6><p class="cp-rs"><b>Estoque: ' + Q(P[p][2]) + ' ' + P[p][1] + '</b><span>Menor Valor Pago: <i class="az">R$ ' + Q(P[p][5]) + '</i></span><span>Mínimo/Máximo: ' + P[p][3] + '/' + P[p][4] + '</span><span>Última Contagem: ' + P[p][6] + '/2026</span></p>' +
        '<div class="cp-l ct h"><span></span><span>FORNECEDOR</span><span>UNIDADE</span><span>SUGESTÃO DE COMPRA</span><span>QUANTIDADE</span><span>VALOR COTADO</span><span>SUBTOTAL</span><span>STATUS</span></div>' +
        c.itens.map(function (i, k) { return i.p !== p ? '' : '<div class="cp-l ct' + (i.mk ? ' mk' : '') + '"><span><button class="cp-ck' + (i.mk ? ' on' : '') + '" data-mk="' + k + '" aria-label="Marcar"></button></span><span><b>' + F[i.f] + '</b></span><span>' + P[p][1].toUpperCase() + '</span><span>' + sug(p) + '</span><span class="pm"><button data-qm="' + k + '" aria-label="Menos">−</button><i>' + Q(i.q) + '</i><button data-qp="' + k + '" aria-label="Mais">+</button></span><span><i class="cx">' + Q(i.v) + '</i></span><span>' + Q(i.q * i.v) + '</span><span class="' + (i.v ? 'vd' : 'vm') + '"><b>' + (i.v ? 'RESPONDIDO' : 'AGUARDANDO') + '</b></span></div>'; }).join('') + '</div>'; }).join('');
  }
  function lista() {
    if (st.ab !== null) {
      var c = st.compras[st.ab], t = 0, tr = 0;
      c.itens.forEach(function (i) { t += i.q * i.v; tr += i.rec * i.v; });
      return '<small class="fi-cr">Compras &nbsp;›&nbsp; Lista de Compras &nbsp;›&nbsp; Compra ' + c.n + '</small><div class="fi-bt cl"><button data-fecha>' + ms('arrow_back') + 'Voltar</button></div>' +
        '<div class="fi-fil cp-f"><em>COMPRA</em><div><label>Nº COTAÇÃO<span>' + c.cot + '</span></label><label>Nº COMPRA<span>' + c.n + '</span></label><label>FORNECEDOR<span>' + F[c.f] + '</span></label><label>DATA ENTREGA<span>' + c.ent + '</span></label></div></div>' +
        '<div class="fi-bx cp-bx"><div class="cp-l rc h"><span>PRODUTO DE COMPRA</span><span>QUANTIDADE</span><span>RECEBIDO</span><span>VALOR</span><span>TOTAL</span><span>TOTAL RECEBIDO</span></div>' +
        c.itens.map(function (i, k) { return '<div class="cp-l rc' + (i.toc ? (i.rec >= i.q ? ' vdl' : ' vml') : '') + '"><span><b>' + P[i.p][0] + '</b></span><span>' + Q(i.q) + '</span><span class="pm' + (c.nota ? ' ro' : '') + '"><button data-rm="' + k + '" aria-label="Menos">−</button><i>' + Q(i.rec) + '</i><button data-rp="' + k + '" aria-label="Mais">+</button><button class="td" data-rt="' + k + '">tudo</button></span><span>' + Q(i.v) + '</span><span>' + Q(i.q * i.v) + '</span><span>' + Q(i.rec * i.v) + '</span></div>'; }).join('') +
        '<div class="cp-l rc tt"><span>TOTAL</span><span></span><span></span><span></span><span>' + Q(t) + '</span><span>' + Q(tr) + '</span></div></div>' +
        (c.nota ? '<p class="cp-ok">' + ms('check_circle') + 'Nota lançada em Entradas: o estoque subiu e a parcela de ' + R(tr) + ' virou conta a pagar no Financeiro.</p>' : '<div class="cp-dm"><span>' + ms('science') + 'Demonstração: no sistema, a nota é lançada em Compras › Entradas, escolhendo o número da compra</span><button data-nota>' + ms('receipt_long') + 'Lançar a nota desta compra</button></div>');
    }
    return '<small class="fi-cr">Compras &nbsp;›&nbsp; Lista de Compras</small><div class="cp-tb"><button class="on">Compras</button><button data-na>HortiFruti</button><button data-na>Solicitação de Material</button></div>' +
      '<div class="fi-fil cp-f"><em>FILTROS <u>3</u></em><div><label>DATA DE<span>20/11/2026</span></label><label>DATA ATÉ<span>10/12/2026</span></label><label>DATA TIPO<span>DATA LANÇAMENTO</span></label><label>STATUS<span>Selecione</span></label></div></div>' +
      '<div class="fi-bx cp-bx"><div class="fi-rg"><span>' + st.compras.length + (st.compras.length === 1 ? ' registro' : ' registros') + '</span></div><div class="cp-l ls h"><span>DATA</span><span>Nº COTAÇÃO</span><span>Nº COMPRA</span><span>FORNECEDOR</span><span>QTD. ITENS</span><span>VALOR</span><span>DATA ENTREGA</span><span>STATUS</span><span></span></div>' +
      (st.compras.length ? st.compras.map(function (c, k) { return '<div class="cp-l ls"><span>20/11/2026</span><span>' + c.cot + '</span><span>' + c.n + '</span><span><b>' + F[c.f] + '</b></span><span>' + c.itens.length + '</span><span><b>' + Q(c.itens.reduce(function (t, i) { return t + i.q * i.v; }, 0), 2) + '</b></span><span>' + c.ent + '</span><span><u class="s-' + (c.nota ? 'PG' : 'VE') + '">' + (c.nota ? 'ABASTECIDO' : 'EM TRÂNSITO') + '</u></span><span><button class="cp-lp" data-abre="' + k + '" aria-label="Abrir compra">' + ms('search') + '</button></span></div>'; }).join('') : '<p class="cp-vz">Nenhuma compra ainda. Feche uma cotação em Compras e ela aparece aqui.</p>') + '</div>';
  }
  function painel() {
    var f = st.fez, cur = !f.cot ? 0 : !f.menor ? 1 : !f.compra ? 2 : !f.rec ? 3 : 4, fim = cur === 4 && f.nota;
    [].forEach.call(raiz.querySelectorAll('[data-passo]'), function (li, i) { li.className = (i < cur || fim ? 'ok ' : '') + (i === (st.ver === null ? cur : st.ver) ? 'on' : ''); });
    [].forEach.call(raiz.querySelectorAll('.cp-abas button'), function (b) { b.className = (b.dataset.vai === 'lista') === (st.v === 'lista') ? 'on' : ''; });
  }
  function mostra(guarda) {
    var sc = tela.querySelector('[data-sc]'), y = guarda && sc ? sc.scrollTop : 0;
    tela.innerHTML = moldura(st.v === 'compras' ? compras() : st.v === 'cot' ? cot() : lista()) + '<div class="fi-av' + (st.aviso ? ' on' : '') + '">' + st.aviso + '</div>';
    if (y) tela.querySelector('[data-sc]').scrollTop = y;
    painel();
  }
  function comprar() {
    var c = st.cot, mk = c.itens.filter(function (i) { return i.mk; });
    if (!mk.length) return aviso('Marque os itens que vai comprar.');
    if (mk.some(function (i) { return !i.v; })) return aviso('Falta o valor cotado de um item marcado.');
    if (mk.some(function (i) { return !i.q; })) return aviso('Informe a quantidade dos itens marcados.');
    if (mk.some(function (i) { return !c.ent[i.f]; })) return aviso('Escolha a data de entrega de cada fornecedor da compra.');
    var forn = []; mk.forEach(function (i) { if (forn.indexOf(i.f) < 0) forn.push(i.f); });
    forn.forEach(function (f) { st.compras.push({ n: st.nCom++, cot: c.n, f: f, ent: c.ent[f], nota: false, itens: mk.filter(function (i) { return i.f === f; }).map(function (i) { return { p: i.p, q: i.q, v: i.v, rec: 0, toc: false }; }) }); });
    st.cot = null; st.v = 'lista'; st.ab = null; st.fez.compra = 1; aviso('Cotação fechada: ' + forn.length + (forn.length > 1 ? ' compras em trânsito.' : ' compra em trânsito.'));
    return true;
  }
  raiz.addEventListener('click', function (e) {
    var t = e.target.closest('button,[data-passo]'); if (!t || !raiz.contains(t)) return;
    var d = t.dataset, c = st.cot, i, g = true;
    if ('passo' in d) { st.ver = +d.passo; painel(); return; }
    st.ver = null;
    if ('vai' in d) { st.v = d.vai === 'lista' ? 'lista' : (st.cot ? 'cot' : 'compras'); st.ab = null; st.aviso = ''; g = false; }
    else if ('sel' in d) st.sel[d.sel] = !st.sel[d.sel];
    else if ('cotar' in d) {
      var ps = Object.keys(st.sel).filter(function (k) { return st.sel[k]; }).map(Number).filter(function (p) { return VENDE[p]; });
      if (!Object.keys(st.sel).some(function (k) { return st.sel[k]; })) aviso('Marque os produtos que precisa comprar.');
      else if (!ps.length) aviso('Nesta demonstração, só os produtos em necessidade têm fornecedor para cotar.');
      else { st.cot = { n: st.nCot++, prods: ps, resp: false, ent: {}, itens: [] }; ps.forEach(function (p) { VENDE[p].forEach(function (x) { st.cot.itens.push({ p: p, f: x[0], q: 0, v: 0, mk: false }); }); }); st.sel = {}; st.v = 'cot'; st.fez.cot = 1; g = false; aviso('Cotação ' + st.cot.n + ' criada.'); }
    }
    else if ('volta' in d) { st.v = 'compras'; g = false; }
    else if ('resp' in d) { c.resp = true; c.itens.forEach(function (x) { x.v = VENDE[x.p].filter(function (y) { return y[0] === x.f; })[0][1]; }); aviso('Os fornecedores responderam os preços.'); }
    else if ('sug' in d) { c.itens.forEach(function (x) { x.q = sug(x.p); }); aviso('Quantidades preenchidas pela sugestão.'); }
    else if ('menor' in d) {
      if (!c.resp) aviso('Os fornecedores ainda não responderam o preço.');
      else { c.prods.forEach(function (p) { var m = null; c.itens.forEach(function (x) { if (x.p === p && (!m || x.v < m.v)) m = x; }); c.itens.forEach(function (x) { if (x.p === p) x.mk = x === m; }); }); st.fez.menor = 1; aviso('Marcado o menor valor de cada produto.'); }
    }
    else if ('mk' in d) c.itens[d.mk].mk = !c.itens[d.mk].mk;
    else if ('qm' in d || 'qp' in d) { i = c.itens[d.qm || d.qp]; i.q = Math.max(0, i.q + ('qp' in d ? 1 : -1)); }
    else if ('ent' in d) c.ent[d.ent] = d.d;
    else if ('link' in d) aviso('No sistema, este link vai para o fornecedor responder o preço.');
    else if ('comprar' in d) { if (comprar()) g = false; }
    else if ('abre' in d) { st.ab = +d.abre; g = false; }
    else if ('fecha' in d) { st.ab = null; g = false; }
    else if ('rm' in d || 'rp' in d || 'rt' in d) {
      var cc = st.compras[st.ab]; i = cc.itens[d.rm || d.rp || d.rt];
      if (cc.nota) aviso('A nota desta compra já foi lançada.');
      else { i.rec = 'rt' in d ? i.q : Math.max(0, Math.min(i.q, i.rec + ('rp' in d ? 1 : -1))); i.toc = true; st.fez.rec = 1; }
    }
    else if ('nota' in d) {
      var cn = st.compras[st.ab];
      if (!cn.itens.some(function (x) { return x.rec > 0; })) aviso('Informe primeiro o que chegou, em Recebido.');
      else { cn.itens.forEach(function (x) { P[x.p][2] = Math.round((P[x.p][2] + x.rec) * 1000) / 1000; }); cn.nota = true; st.fez.nota = 1; aviso('Nota lançada: o estoque subiu.'); }
    }
    else if ('na' in d) aviso('Esta aba existe no sistema; nesta demonstração ela não abre.');
    mostra(g);
  });
  function escala() { var vw = window.innerWidth, z = vw <= 1000 ? Math.max(.8, Math.min(1.3, (vw - 44) / 800)) : Math.max(.6, Math.min(1.35, (raiz.clientWidth - 36 - 350) / 800, (window.innerHeight - 220) / 450)); raiz.style.setProperty('--z', z.toFixed(3)); }
  escala(); window.addEventListener('resize', escala);
  mostra();
})();
