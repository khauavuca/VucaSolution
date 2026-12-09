/* Financeiro para mexer: Contas à Pagar da Retaguarda (lista, pagar, conciliar, conta aberta e lançar despesa), com dados de demonstração */
(function () {
  var raiz = document.querySelector('.dt[data-demo="financeiro"]');
  if (!raiz) return;
  var HOJE = '20/11';
  var PASSOS = [
    ['Veja o que venceu e o que vence hoje', 'Cada conta numa linha: código da entrada, datas, origem, plano, credor, parcela, forma, status e valor. No rodapé, os totais do período: vencido, vence hoje, a vencer, pago e pago e conciliado.', 'Toque em Vencido no rodapé para filtrar a lista.'],
    ['Pague a conta', 'No menu da linha, Pagar abre a janela com o credor, o vencimento e o valor. Você informa a data, os juros ou o desconto e de qual conta saiu o dinheiro.', 'Abra os três pontos de uma conta vencida, toque em Pagar e confirme.'],
    ['Abra a conta inteira', 'Pelo Editar, a conta mostra de qual entrada veio e a categoria contábil, que vem do item da nota e leva a despesa para o lugar certo no DRE. Lançou errado? Desfazer Pagamento volta a conta para aberta.', 'Abra os três pontos da conta paga e toque em Editar.'],
    ['Concilie', 'A conta paga fica como PG. Depois da conciliação, vira PC. Pagar e Conciliar, na janela de pagamento, já faz os dois juntos.', 'Na conta aberta, toque em Conciliar.'],
    ['Lance uma despesa', 'Conta de luz, aluguel, internet: a despesa entra com fornecedor, competência, valor e condição de pagamento, e já vira conta a pagar com as parcelas.', 'Toque em Despesa, preencha e salve.']
  ];
  var FORN = [['INTERNET EXEMPLO', 'INTERNET', 'DESPESAS ADMINISTRATIVAS / INTERNET'], ['MANUTENÇÃO EXEMPLO', 'MANUTENÇÃO', 'DESPESAS ADMINISTRATIVAS / MANUTENÇÃO'], ['CONTABILIDADE EXEMPLO', 'CONTABILIDADE', 'DESPESAS ADMINISTRATIVAS / CONTABILIDADE']];
  var FORMAS = ['BOLETO', 'PIX/TRANSF. BANC.', 'DINHEIRO'], VENCS = ['20/11', '25/11', '30/11'], BANCOS = ['COFRE', 'BANCO DA CASA'];
  var C = [
    { cod: 2101, data: '14/11', venc: '15/11', plano: 'ENERGIA ELÉTRICA', cat: 'DESPESAS ADMINISTRATIVAS / ENERGIA ELÉTRICA', credor: 'COMPANHIA DE ENERGIA EXEMPLO', parc: '8/12', forma: 'BOLETO', st: 'VE', v: 1240.5 },
    { cod: 2087, data: '11/11', venc: '18/11', plano: 'FREELANCER', cat: 'DESPESAS COM PESSOAL / FREELANCER', credor: 'FREELANCER EXEMPLO', parc: '1/1', forma: 'PIX/TRANSF. BANC.', st: 'VE', v: 380 },
    { cod: 2110, data: '05/11', venc: '20/11', plano: 'ALUGUEL', cat: 'DESPESAS ADMINISTRATIVAS / ALUGUEL', credor: 'IMOBILIÁRIA EXEMPLO', parc: '1/1', forma: 'BOLETO', st: 'VH', v: 4500 },
    { cod: 2118, data: '12/11', venc: '25/11', plano: 'MATÉRIA-PRIMA', cat: 'CUSTO DA MERCADORIA / MATÉRIA-PRIMA', credor: 'DISTRIBUIDORA EXEMPLO', parc: '2/3', forma: 'BOLETO', st: 'AV', v: 2315.8 },
    { cod: 2124, data: '16/11', venc: '28/11', plano: 'EMBALAGENS', cat: 'CUSTO DA MERCADORIA / EMBALAGENS', credor: 'EMBALAGENS EXEMPLO', parc: '1/1', forma: 'BOLETO', st: 'AV', v: 612.4 },
    { cod: 2059, data: '03/11', venc: '12/11', pag: '12/11', banco: 'COFRE', plano: 'GÁS', cat: 'CUSTO DA MERCADORIA / GÁS', credor: 'GÁS EXEMPLO', parc: '1/1', forma: 'DINHEIRO', st: 'PG', v: 640 },
    { cod: 2041, data: '01/11', venc: '10/11', pag: '10/11', banco: 'BANCO DA CASA', plano: 'CONTABILIDADE', cat: 'DESPESAS ADMINISTRATIVAS / CONTABILIDADE', credor: 'CONTABILIDADE EXEMPLO', parc: '11/12', forma: 'PIX/TRANSF. BANC.', st: 'PC', v: 900 }
  ];
  var ST = { AV: 'À VENCER', VH: 'VENCE HOJE', VE: 'VENCIDO', PG: 'PAGO', PC: 'CONCILIADO' };
  var st = { v: 'lista', f: null, menu: null, pagar: null, juros: 0, desc: 0, banco: 0, aberta: null, d: null, prox: 2131, aviso: '', ver: null, log: [], fez: {} };
  var ms = function (i) { return '<span class="ms f">' + i + '</span>'; };
  var N = function (v) { return v.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };
  var R = function (v) { return 'R$ ' + N(v); };
  var acha = function (cod) { return C.filter(function (c) { return c.cod === cod; })[0]; };
  var soma = function (s) { return C.reduce(function (t, c) { return t + (!s || c.st === s ? c.v : 0); }, 0); };
  function log(t) { st.log.unshift(t); if (st.log.length > 5) st.log.pop(); }

  raiz.classList.add('fi'); raiz.classList.add('fi-cel'); // fi-cel: versão de celular (v121)
  raiz.innerHTML =
    '<div class="fi-rol"><p class="fi-dica">' + ms('swipe') + 'Arraste a tela para o lado para ver tudo.</p><div class="dt-ap"><div class="fi-tela" role="application" aria-label="Contas a pagar de demonstração"></div></div></div>' +
    '<div class="dt-ex"><ol class="dt-ps">' + PASSOS.map(function (s, i) { return '<li data-passo="' + i + '"><b>' + s[0] + '</b><div><p>' + s[1] + '</p><p class="ac"><span class="ms f">touch_app</span><span>' + s[2] + '</span></p></div></li>'; }).join('') + '</ol>' +
    '<div class="dt-coz" hidden><small><span class="ms f">account_balance_wallet</span>O que mudou no financeiro</small><ul></ul></div>' +
    '<p class="dt-nota">Fornecedores, contas e valores são de demonstração. A lista, a janela Pagar conta e a conta aberta seguem a Retaguarda; os filtros e o formulário da despesa estão simplificados. Nada é pago nem enviado.</p></div>';
  var tela = raiz.querySelector('.fi-tela'), tAv;
  function aviso(t) { st.aviso = t; clearTimeout(tAv); tAv = setTimeout(function () { st.aviso = ''; var a = tela.querySelector('.fi-av'); if (a) a.classList.remove('on'); }, 2400); }

  var moldura = function (h) { return '<div class="fi-top"><i>VU<br>CA</i><b>SUA CASA</b><span>' + ms('monitoring') + ms('settings') + ms('account_circle') + '</span></div><div class="fi-sd">' + ['storefront', 'menu_book', 'paid', 'shopping_basket', 'receipt_long', 'groups', 'restaurant', 'two_wheeler', 'sell'].map(function (i, k) { return '<span class="' + (k === 2 ? 'on' : '') + '">' + ms(i) + '</span>'; }).join('') + '</div><div class="fi-c">' + h + '</div>'; };
  var chip = function (s) { return '<u class="s-' + s + '">' + s + '</u>'; };

  function lista() {
    var L = C.filter(function (c) { return !st.f || c.st === st.f; });
    var tot = [['VE', 'Vencido'], ['VH', 'Vence hoje'], ['AV', 'A vencer'], ['PG', 'Pago'], ['PC', 'Pago e Conciliado']];
    return '<small class="fi-cr">Financeiro &nbsp;›&nbsp; Contas à Pagar</small>' +
      '<div class="fi-bt"><button data-na>+ B2B</button><button data-na>+ Compra</button><button data-desp>+ Despesa</button><button data-na>XML/NFe Importadas</button><button data-na>' + ms('search') + 'Contas à Receber</button></div>' +
      '<div class="fi-fil"><em>FILTROS <u>5</u></em><div><label>DE<span>01/11/2026</span></label><label>ATÉ<span>30/11/2026</span></label><label>DATA DE<span>VENCIMENTO</span></label><label class="g">UNIDADES<span><i>SUA CASA ×</i></span></label></div></div>' +
      '<div class="fi-bx"><div class="fi-rg"><span>' + L.length + (L.length === 1 ? ' registro' : ' registros') + '</span>' + (st.f ? '<button data-f="">Filtro: ' + ST[st.f] + ' ×</button>' : '') + '</div>' +
      '<div class="fi-lg">STATUS ' + ['AV', 'VH', 'VE'].map(function (s) { return '<u class="s-' + s + '">' + s + ' ' + ST[s] + '</u>'; }).join('') + ' › <u class="s-PG">PG PAGO</u> › <u class="s-PC">PC CONCILIADO</u></div>' +
      '<div class="fi-th"><span>CÓD.</span><span>DATA</span><span>VENC.</span><span>PAG.</span><span>ORIGEM</span><span>PLANO</span><span>CREDOR</span><span>PARC.</span><span>FORMA</span><span>STATUS</span><span>VALOR</span><span></span></div>' +
      '<div class="fi-rows">' + (L.length ? L.map(function (c) { return '<div class="fi-r b-' + c.st + '"><span><i>' + c.cod + '</i></span><span>' + c.data + '</span><span>' + c.venc + '</span><span>' + (c.pag || '-') + '</span><span>ENTRADA</span><span>' + c.plano + '</span><span><b>' + c.credor + '</b></span><span><i>' + c.parc + '</i></span><span>' + c.forma + '</span><span>' + chip(c.st) + '</span><span class="vl">-' + N(c.v) + '</span><span><button data-menu="' + c.cod + '" aria-label="Ações">' + ms('more_vert') + '</button>' + (st.menu === c.cod ? '<div class="fi-mn">' + (c.st === 'PG' || c.st === 'PC' ? '' : '<button data-pagar="' + c.cod + '">' + ms('check') + 'Pagar</button>') + '<button data-abre="' + c.cod + '">' + ms('edit') + 'Editar</button></div>' : '') + '</span></div>'; }).join('') : '<p>Nenhuma conta com esse status no período.</p>') + '</div></div>' +
      '<div class="fi-tot">' + tot.map(function (t) { return '<button class="' + (st.f === t[0] ? 'on' : '') + '" data-f="' + t[0] + '">' + t[1] + ': <b>R$ -' + N(soma(t[0])) + '</b></button>'; }).join('') + '<button data-f="">Total: <b>R$ -' + N(soma()) + '</b></button></div>' + janela();
  }
  function janela() {
    if (!st.pagar) return '';
    var c = acha(st.pagar), v = c.v + st.juros - st.desc;
    return '<div class="fi-veu"><div class="fi-jn"><h6>Pagar conta<button data-canc aria-label="Fechar">×</button></h6><div class="g4"><label>Credor<span class="ro">' + c.credor + '</span></label><label>Vencimento<span class="ro">' + c.venc + '/2026</span></label><label>Valor a pagar<span class="ro">-' + N(v) + '</span></label><label>Data Pagamento<span>' + HOJE + '/2026</span></label></div>' +
      '<div class="g4"><label>Juros<span class="pm"><button data-juros="-10">−</button>' + N(st.juros) + '<button data-juros="10">+</button></span></label><label>Desconto<span class="pm"><button data-descv="-10">−</button>' + N(st.desc) + '<button data-descv="10">+</button></span></label><label class="g2">Banco<span class="op">' + BANCOS.map(function (b, i) { return '<button class="' + (i === st.banco ? 'on' : '') + '" data-banco="' + i + '">' + b + '</button>'; }).join('') + '</span></label></div>' +
      '<div class="bs"><button class="ok" data-conf="PG">' + ms('check') + 'Confirmar Pagamento</button><button class="ok" data-conf="PC">' + ms('check') + 'Pagar e Conciliar</button><button data-canc>Cancelar</button></div></div></div>';
  }
  function aberta() {
    var c = acha(st.aberta), pago = c.st === 'PG' || c.st === 'PC';
    return '<small class="fi-cr">Financeiro &nbsp;›&nbsp; Contas à Pagar</small>' +
      '<div class="fi-bt cl"><button data-volta>' + ms('arrow_back') + 'Voltar</button><button data-na>' + ms('info') + 'Logs</button>' + (c.st === 'PG' ? '<button data-concilia>' + ms('sync_alt') + 'Conciliar</button>' : '') + (pago ? '<button class="rd" data-desfaz>× Desfazer Pagamento</button>' : '<button class="pr" data-pagar="' + c.cod + '">' + ms('check') + 'Pagar</button>') + '</div>' +
      '<div class="fi-cd"><div>' + (pago ? '<u class="s-PG">PAGA</u>' : '<u class="s-' + c.st + '">' + ST[c.st] + '</u>') + (pago ? (c.st === 'PC' ? '<u class="s-PC">CONCILIADA</u>' : '<u class="s-VH">NÃO CONCILIADA</u>') : '') + '<u>PARCELA ' + c.parc + '</u><h6>' + c.credor + '</h6><p>' + (pago ? 'Paga em ' + c.pag + '/2026 na conta ' + c.banco + ' · ' : '') + 'competência 11/2026 · SUA CASA · <a>abrir entrada #' + c.cod + '</a></p></div><div><small>' + (pago ? 'Total pago' : 'Valor') + '</small><b>' + R(c.pagoV || c.v) + '</b><small>vencimento ' + c.venc + '/2026</small></div></div>' +
      '<div class="fi-2c"><div class="fi-cd bl"><em>CATEGORIA CONTÁBIL</em><div class="tb h"><span>Categoria</span><span>Itens da NF-e</span><span>Valor</span><span>%</span></div><div class="tb"><span>' + c.cat + '</span><span>' + c.plano + ' &nbsp;1 × ' + N(c.v) + '</span><span>' + N(c.v) + '</span><span>100%</span></div><div class="tb t"><span>Total</span><span>1 item</span><span>' + N(c.v) + '</span><span>100%</span></div><p>Vem dos itens da entrada #' + c.cod + '. Para mudar a categoria, edite a entrada.</p></div>' +
      '<div class="fi-cd bl"><em>PARCELAS</em><div class="pc"><b>' + c.parc + '</b>' + c.venc + '/2026 · ' + R(c.v) + (pago ? '<u class="s-PG">PAGA</u>' : '<u class="s-' + c.st + '">' + ST[c.st] + '</u>') + '</div><em class="m">PAGAMENTO</em><div class="pg"><label>Forma de Pagamento<span>' + c.forma + '</span></label><label>Conta de saída<span>' + (c.banco || '-') + '</span></label></div></div></div>' + janela();
  }
  function despesa() {
    var d = st.d, f = FORN[d.f], pv = d.valor / d.vezes;
    var ops = function (L, sel, k) { return '<span class="op">' + L.map(function (x, i) { return '<button class="' + (i === sel ? 'on' : '') + '" data-' + k + '="' + i + '">' + x + '</button>'; }).join('') + '</span>'; };
    return '<small class="fi-cr">Compras &nbsp;›&nbsp; Entradas &nbsp;›&nbsp; Despesas</small>' +
      '<div class="fi-bt cl"><button data-volta>' + ms('arrow_back') + 'Voltar</button><button class="pr" data-salvad>' + ms('check') + 'Salvar</button></div>' +
      '<div class="fi-cd bl fm"><em>INFORMAÇÕES DA NOTA DE ENTRADA</em><div class="g4"><label>Unidade<span class="ro">SUA CASA</span></label><label>Data da Nota (Competência)<span>' + HOJE + '/2026</span></label><label class="g2">Valor Total da Nota<span class="pm"><button data-val="-100">−</button>' + N(d.valor) + '<button data-val="100">+</button></span></label></div><label>Fornecedor' + ops(FORN.map(function (x) { return x[0]; }), d.f, 'forn') + '</label></div>' +
      '<div class="fi-cd bl fm"><em>SERVIÇO</em><div class="g4"><label class="g2">Serviço<span class="ro">' + f[1] + ' &nbsp;·&nbsp; 1 × ' + N(d.valor) + '</span></label><label class="g2">Categoria Contábil<span class="ro">' + f[2] + '</span></label></div></div>' +
      '<div class="fi-cd bl fm"><em>CONDIÇÃO DE PAGAMENTO</em><div class="g4"><label>Parcelas' + ops(['1x', '2x', '3x'], d.vezes - 1, 'vezes') + '</label><label>Primeiro vencimento' + ops(VENCS, d.venc, 'dvenc') + '</label><label class="g2">Forma' + ops(FORMAS, d.forma, 'forma') + '</label></div><div class="pcs">' + [0, 1, 2].slice(0, d.vezes).map(function (i) { return '<span><b>' + (i + 1) + '/' + d.vezes + '</b>' + (i ? VENCS[d.venc].slice(0, 2) + '/' + (i === 1 ? '12/2026' : '01/2027') : VENCS[d.venc] + '/2026') + ' · ' + R(pv) + '</span>'; }).join('') + '</div></div>';
  }
  function painel() {
    var f = st.fez, cur = !f.filtro ? 0 : !f.pagou ? 1 : !f.abriu ? 2 : !f.conc ? 3 : 4, fim = cur === 4 && f.desp;
    [].forEach.call(raiz.querySelectorAll('[data-passo]'), function (li, i) { li.className = (i < cur || fim ? 'ok ' : '') + (i === (st.ver === null ? cur : st.ver) ? 'on' : ''); });
    var c = raiz.querySelector('.dt-coz'); c.hidden = !st.log.length;
    c.querySelector('ul').innerHTML = st.log.map(function (l) { return '<li><span>' + l[0] + '</span>' + (l[1] ? '<b>' + l[1] + '</b>' : '') + '</li>'; }).join('');
  }
  var vAnt = null;
  function mostra() {
    // celular (v121): o conteúdo rola dentro da tela; na mesma página, a rolagem fica onde estava
    var sc = tela.querySelector('.fi-c'), y = sc && st.v === vAnt ? sc.scrollTop : 0; vAnt = st.v;
    tela.innerHTML = moldura(st.v === 'lista' ? lista() : st.v === 'aberta' ? aberta() : despesa()) + '<div class="fi-av' + (st.aviso ? ' on' : '') + '">' + st.aviso + '</div>';
    if (y) tela.querySelector('.fi-c').scrollTop = y;
    painel();
  }

  raiz.addEventListener('click', function (e) {
    var t = e.target.closest('button,[data-passo]');
    if (!t || !raiz.contains(t)) { if (st.menu && raiz.contains(e.target)) { st.menu = null; mostra(); } return; }
    var d = t.dataset, c;
    if ('passo' in d) { st.ver = +d.passo; painel(); return; }
    st.ver = null; var m = st.menu; st.menu = null;
    if ('na' in d) aviso('Nesta demonstração, só a Despesa abre. No sistema, este botão leva para a tela dele.');
    else if ('f' in d) { st.f = d.f && st.f !== d.f ? d.f : null; if (d.f) st.fez.filtro = 1; }
    else if ('menu' in d) st.menu = m === +d.menu ? null : +d.menu;
    else if ('pagar' in d) { st.pagar = +d.pagar; st.juros = 0; st.desc = 0; st.banco = 0; }
    else if ('canc' in d) st.pagar = null;
    else if ('juros' in d) st.juros = Math.max(0, Math.min(200, st.juros + (+d.juros)));
    else if ('descv' in d) st.desc = Math.max(0, Math.min(200, st.desc + (+d.descv)));
    else if ('banco' in d) st.banco = +d.banco;
    else if ('conf' in d) {
      c = acha(st.pagar); c.pagoV = c.v + st.juros - st.desc; c.v = c.pagoV; c.st = d.conf; c.pag = HOJE; c.banco = BANCOS[st.banco]; st.pagar = null; st.fez.pagou = 1; if (d.conf === 'PC') st.fez.conc = 1;
      log([(d.conf === 'PC' ? 'Paga e conciliada: ' : 'Paga: ') + c.credor + ' · saiu de ' + c.banco, R(c.v)]); aviso(d.conf === 'PC' ? 'Conta paga e conciliada.' : 'Conta paga. Ela aparece como PG.');
      if (st.f && st.f !== c.st) st.f = null;
    }
    else if ('abre' in d) { st.aberta = +d.abre; st.v = 'aberta'; c = acha(st.aberta); if (c.st === 'PG' || c.st === 'PC') st.fez.abriu = 1; }
    else if ('volta' in d) { st.v = 'lista'; st.pagar = null; st.aviso = ''; }
    else if ('concilia' in d) { c = acha(st.aberta); c.st = 'PC'; st.fez.conc = 1; log(['Conciliada: ' + c.credor, R(c.v)]); aviso('Conta conciliada: PG virou PC.'); }
    else if ('desfaz' in d) { c = acha(st.aberta); c.st = c.venc < HOJE ? 'VE' : c.venc === HOJE ? 'VH' : 'AV'; delete c.pag; delete c.banco; delete c.pagoV; log(['Pagamento desfeito: ' + c.credor, R(c.v)]); aviso('Pagamento desfeito. A conta voltou para aberta.'); }
    else if ('desp' in d) { st.aviso = ''; st.d = { f: 0, valor: 300, vezes: 1, venc: 1, forma: 0 }; st.v = 'desp'; }
    else if ('val' in d) st.d.valor = Math.max(100, Math.min(9900, st.d.valor + (+d.val)));
    else if ('forn' in d) st.d.f = +d.forn;
    else if ('vezes' in d) st.d.vezes = +d.vezes + 1;
    else if ('dvenc' in d) st.d.venc = +d.dvenc;
    else if ('forma' in d) st.d.forma = +d.forma;
    else if ('salvad' in d) {
      var x = st.d, f = FORN[x.f], vc = VENCS[x.venc];
      C.unshift({ cod: st.prox++, data: HOJE, venc: vc, plano: f[1], cat: f[2], credor: f[0], parc: '1/' + x.vezes, forma: FORMAS[x.forma], st: vc === HOJE ? 'VH' : 'AV', v: x.valor / x.vezes });
      st.fez.desp = 1; st.f = null; st.v = 'lista'; log(['Despesa lançada: ' + f[0] + ' em ' + x.vezes + 'x', R(x.valor)]); aviso('A despesa entrou e já virou conta a pagar.');
    }
    mostra();
  });

  function escala() { var vw = window.innerWidth, z = vw <= 1000 ? Math.max(.8, Math.min(1.3, (vw - 44) / 800)) : Math.max(.6, Math.min(1.35, (raiz.clientWidth - 36 - 350) / 800, (window.innerHeight - 170) / 450)); raiz.style.setProperty('--z', z.toFixed(3)); }
  escala(); window.addEventListener('resize', escala);
  mostra();
})();
