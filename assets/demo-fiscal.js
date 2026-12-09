/* Fiscal para mexer: Configurações, Produtos e Notas Fiscais da Retaguarda, com dados de demonstração. Usa a moldura de demo-financeiro.css */
(function () {
  var raiz = document.querySelector('.dt[data-demo="fiscal"]');
  if (!raiz) return;
  var PASSOS = [
    ['Cinco passos, e o que falta em cada um', 'Em Configurações, a unidade fica pronta para emitir nota em cinco passos. O sinal ao lado mostra o que está pronto, e o passo diz o que falta. O certificado A1 assina cada nota: o passo avisa quando ele vence.', 'Abra o passo 3 e envie o certificado novo.'],
    ['Produto com dado pendente, antes de travar a nota', 'Em Produtos, o sistema avisa quantos produtos estão com dado fiscal pendente. Editar em massa acerta a categoria de imposto, o NCM e o CEST de vários de uma vez.', 'Toque em Produtos, no alto, marque os pendentes e toque em Editar em massa.'],
    ['A situação de cada nota', 'Em Notas Fiscais, cada linha é um pagamento, com a comanda, o tipo de venda, a mesa, a forma de pagamento e o valor. As colunas NFCe e NFe mostram se a nota foi emitida ou está aguardando.', 'Toque em Notas, no alto, e abra o menu de uma linha.'],
    ['Emitir várias notas de uma vez', 'Marque os pagamentos e emita pela barra do rodapé. Os cartões somam o valor aprovado e o que ainda aguarda.', 'Marque alguns pagamentos e toque em Emitir NFCe.']
  ];
  var ms = function (i) { return '<span class="ms f">' + i + '</span>'; };
  var N = function (v) { return v.toFixed(2).replace('.', ','); };
  /* passos de configuração: título, descrição, ok, o que falta */
  var CF = [
    ['Dados da empresa', 'Inscrições estadual e municipal usadas na nota', false, 'Falta preencher: inscrição estadual'],
    ['Configurações fiscais gerais', 'Simples Nacional', true, ''],
    ['Certificado digital A1', 'Sem o certificado o sistema não consegue assinar a nota', false, 'Vencido em 21/03/2026'],
    ['Categorias de impostos', 'Tributação aplicada aos produtos na venda', true, '12 de 12 categorias configuradas'],
    ['Emissão', 'Numeração das notas, ambiente e quais documentos a unidade emite', true, 'NFC-e em produção · série 1']
  ];
  /* produto: código, categoria, título, preço, cat. imposto, ncm, cest */
  var PR = [
    [1101, 'BURGERS', 'BURGER PICANHA', 42, 'HAMBURGUERES/SALADAS', '21069090', '0000000'],
    [1102, 'BURGERS', 'BURGER CHURRASCO', 36, 'HAMBURGUERES/SALADAS', '21069090', '0000000'],
    [1201, 'PORÇÕES', 'BATATA FRITA', 25, 'HAMBURGUERES/SALADAS', '21069090', '0000000'],
    [1301, 'BEBIDAS', 'REFRIGERANTE LATA', 7, 'BEBIDA NÃO ALCOÓLICA', '22021000', '0301000'],
    [1302, 'BEBIDAS', 'CHÁ GELADO', 9, '', '', ''],
    [1303, 'BEBIDAS', 'SUCO NATURAL', 12, '', '', ''],
    [1401, 'SOBREMESAS', 'BROWNIE', 22, 'HAMBURGUERES/SALADAS', '19059090', '0000000']
  ];
  /* nota: comanda (data hora), tipo, mesa, visita, forma, valor, situação (A aguardando, E emitida) */
  var NT = [
    ['20/11', '14:20', 'Mesa', 'SALÃO › 31', 263616, 'Dinheiro', 20.9, 'A'], ['20/11', '14:18', 'Mesa', 'SALÃO › 12', 263615, 'Crédito', 142.9, 'A'],
    ['20/11', '13:52', 'Balcão', '-', 263604, 'Pix', 45.1, 'A'], ['20/11', '13:40', 'Mesa', 'VARANDA › 4', 263598, 'Débito', 96, 'E'],
    ['20/11', '13:33', 'Balcão', '-', 263581, 'Dinheiro', 36, 'A'], ['20/11', '13:16', 'Mesa', 'SALÃO › 7', 263573, 'Vale Refeição', 58, 'E'],
    ['20/11', '12:58', 'Cartão', '80', 263547, 'Crédito', 107.25, 'A'], ['20/11', '12:41', 'Mesa', 'SALÃO › 16', 263536, 'Pix', 73.7, 'E']
  ];
  var st = { v: 'cfg', p: 0, ie: false, mk: {}, mn: {}, menu: null, jn: false, f: {}, fl: '', aviso: '', ver: null, fez: {} };

  raiz.classList.add('fi'); raiz.classList.add('fs'); raiz.classList.add('fi-cel'); // fi-cel: versão de celular (v121)
  raiz.innerHTML =
    '<div class="fi-rol"><div class="fs-abas"><button data-vai="cfg">' + ms('checklist') + 'Configurações</button><button data-vai="prod">' + ms('edit_note') + 'Produtos</button><button data-vai="notas">' + ms('receipt_long') + 'Notas</button></div><p class="fi-dica">' + ms('swipe') + 'Arraste a tela para o lado para ver tudo.</p><div class="dt-ap"><div class="fi-tela" role="application" aria-label="Fiscal de demonstração"></div></div></div>' +
    '<div class="dt-ex"><ol class="dt-ps">' + PASSOS.map(function (s, i) { return '<li data-passo="' + i + '"><b>' + s[0] + '</b><div><p>' + s[1] + '</p><p class="ac"><span class="ms f">touch_app</span><span>' + s[2] + '</span></p></div></li>'; }).join('') + '</ol>' +
    '<p class="dt-nota">Empresa, produtos, códigos fiscais e pagamentos são de demonstração, e nenhuma nota é emitida de verdade. As telas seguem Configurações, Produtos e Notas Fiscais da Retaguarda, com os filtros simplificados; o envio do certificado e a janela de Editar em massa foram montados com botões no lugar dos campos.</p></div>';
  var tela = raiz.querySelector('.fi-tela'), tAv;
  function aviso(t) { st.aviso = t; clearTimeout(tAv); tAv = setTimeout(function () { st.aviso = ''; var a = tela.querySelector('.fi-av'); if (a) a.classList.remove('on'); }, 2600); }
  var moldura = function (h) { return '<div class="fi-top"><i>VU<br>CA</i><b>SUA CASA</b><span>' + ms('monitoring') + ms('settings') + ms('account_circle') + '</span></div><div class="fi-sd">' + ['storefront', 'menu_book', 'paid', 'shopping_basket', 'receipt_long', 'groups', 'restaurant', 'two_wheeler', 'monitoring'].map(function (i, k) { return '<span class="' + (k === 4 ? 'on' : '') + '">' + ms(i) + '</span>'; }).join('') + '</div><div class="fi-c fs-sc" data-sc>' + h + '</div>'; };
  var campo = function (r, v, cls) { return '<label class="' + (cls || '') + '">' + r + '<span' + (v ? '' : ' class="vz"') + '>' + (v || '') + '</span></label>'; };
  var pend = function (p) { return !p[4] || !p[5]; };
  var certOk = function () { return CF[2][2]; };

  function cfg() {
    var p = st.p, c = CF[p], d = '';
    if (p === 0) d = '<div class="fs-tb"><button class="on">Dados</button><button data-na>Endereço</button></div>' + campo('RAZÃO SOCIAL', 'EMPRESA DEMONSTRAÇÃO LTDA', 'g2') + campo('CNPJ', '00.000.000/0001-00') + campo('E-MAIL', 'demonstracao@empresa.com.br') + '<label>INSCRIÇÃO ESTADUAL<span class="' + (st.ie ? '' : 'vz') + '">' + (st.ie ? '000.000.000.000' : '<button data-ie>Preencher com a inscrição de demonstração</button>') + '</span></label>' + campo('INSCRIÇÃO MUNICIPAL', '') + '<div class="fs-sv"><button data-sv>Salvar</button></div>';
    else if (p === 1) d = campo('TIPO DE CONTRIBUINTE', 'CONTRIBUINTE ICMS') + campo('SIMPLES NACIONAL', 'SIM') + campo('REGIME TRIBUTÁRIO', 'SIMPLES NACIONAL', 'g2') + campo('ID DO CÓDIGO CSC', '000001') + campo('CÓDIGO CSC', '••••••••••••••••') + '<p class="fs-ob g2">O código CSC é fornecido pela Sefaz para emitir a NFC-e. Ele é secreto.</p>';
    else if (p === 2) d = '<div class="fs-ct g2 ' + (certOk() ? 'ok' : '') + '">' + ms(certOk() ? 'verified' : 'warning') + '<div><b>' + (certOk() ? 'Certificado válido até 20/11/2027' : 'Certificado vencido em 21/03/2026') + '</b><small>O certificado A1 assina cada nota. Sem ele, nenhuma nota sai.</small></div></div>' + (certOk() ? '' : '<label class="g2">ARQUIVO DO CERTIFICADO (.PFX) E SENHA<span class="vz"><button data-cert>Enviar o certificado de demonstração</button></span></label>');
    else if (p === 3) d = '<p class="fs-ob g2">A tributação de cada grupo de produtos.</p>' + ['HAMBURGUERES/SALADAS', 'BEBIDA NÃO ALCOÓLICA', 'BEBIDA ALCOÓLICA', 'SOBREMESAS'].map(function (x) { return '<div class="fs-cat g2"><b>' + x + '</b><u class="s-PG">CONFIGURADA</u></div>'; }).join('') + '<p class="fs-ob g2">e mais 8 categorias.</p>';
    else d = campo('NFC-E', 'ATIVADA · PRODUÇÃO') + campo('NF-E', 'DESATIVADA') + campo('SÉRIE', '1') + campo('NÚMERO DA PRÓXIMA NOTA', '4.218') + '<p class="fs-ob al g2">Atenção ao número de série e ao número da próxima nota: se ele bater com uma nota já emitida em outro sistema, a Sefaz rejeita.</p>';
    return '<small class="fi-cr">Fiscal &nbsp;›&nbsp; Configurações</small><div class="fs-cfg"><div class="fs-ps">' + CF.map(function (x, i) { return '<button class="' + (i === p ? 'on' : '') + '" data-p="' + i + '"><i class="' + (x[2] ? 'ok' : i === 2 ? 'al' : '') + '">' + (x[2] ? ms('check') : i === 2 ? ms('warning') : i + 1) + '</i><span><b>' + x[0] + '</b><small>' + x[1] + '</small>' + (x[3] ? '<em class="' + (x[2] ? '' : 'al') + '">' + x[3] + '</em>' : '') + '</span>' + ms('chevron_right') + '</button>'; }).join('') + '</div><div class="fs-pn"><h6>' + (p + 1) + ' · ' + c[0] + '</h6><div class="fs-g">' + d + '</div></div></div>';
  }
  function prod() {
    var np = PR.filter(pend).length, nm = Object.keys(st.mk).filter(function (k) { return st.mk[k]; }).length;
    return '<small class="fi-cr">Fiscal &nbsp;›&nbsp; Produtos</small>' + (np ? '<p class="fs-bn">' + ms('warning') + 'Você possui <b>' + np + ' produtos</b> com dados <b>pendentes</b></p>' : '<p class="fs-bn ok">' + ms('check_circle') + 'Nenhum produto com dado pendente</p>') +
      '<div class="fi-bx fs-bx"><div class="fi-bt"><button data-massa>' + ms('edit') + 'Editar em massa' + (nm ? ' (' + nm + ')' : '') + '</button></div><div class="fs-l h"><span></span><span>CÓDIGO</span><span>CATEGORIA</span><span>TÍTULO</span><span>PREÇO</span><span>SITUAÇÃO</span><span>CAT. IMPOSTO</span><span>NCM</span><span>CEST</span><span>CFOP</span><span>CSOSN</span><span>PIS</span><span>COFINS</span></div>' +
      PR.map(function (p) { var pe = pend(p); return '<div class="fs-l"><span><button class="fs-ck' + (st.mk[p[0]] ? ' on' : '') + '" data-mk="' + p[0] + '" aria-label="Marcar"></button></span><span>' + p[0] + '</span><span>' + p[1] + '</span><span><b>' + p[2] + '</b></span><span>R$ ' + N(p[3]) + '</span><span><u class="s-' + (pe ? 'VE' : 'PG') + '">' + (pe ? 'PENDENTE' : 'OK') + '</u></span><span><i class="' + (p[4] ? '' : 'vz') + '">' + (p[4] || 'Selecione') + '</i></span><span><i class="' + (p[5] ? '' : 'vz') + '">' + (p[5] || '&nbsp;') + '</i></span><span><i class="' + (p[6] ? '' : 'vz') + '">' + (p[6] || '&nbsp;') + '</i></span><span>' + (pe ? '-' : '5102') + '</span><span>' + (pe ? '-' : '102') + '</span><span>' + (pe ? '-' : '49') + '</span><span>' + (pe ? '-' : '49') + '</span></div>'; }).join('') + '</div>';
  }
  function notas() {
    var S = function (k) { return NT.reduce(function (t, n) { return t + (n[7] === k ? n[6] : 0); }, 0); }, L = NT.filter(function (n) { return !st.fl || n[7] === st.fl; });
    var nm = Object.keys(st.mn).filter(function (k) { return st.mn[k]; }).length;
    return '<small class="fi-cr">Financeiro &nbsp;›&nbsp; Fiscal &nbsp;›&nbsp; Loja &nbsp;›&nbsp; NFCe</small><div class="fs-tb"><button class="on">Loja</button>' + ['Delivery', 'B2B', 'B2B Avulso', 'Inutilizações'].map(function (a) { return '<button data-na>' + a + '</button>'; }).join('') + '</div>' +
      '<div class="fi-bt"><button data-avulsa>+ Criar nota avulsa</button></div>' +
      '<div class="fi-fil fs-f"><em>FILTROS <u>4</u></em><div><label>DATA DE<span>20/11/2026 00:00</span></label><label>DATA ATÉ<span>20/11/2026 23:59</span></label><label>UNIDADE<span><i>SUA CASA ×</i></span></label><label>STATUS NFCE<span class="op">' + [['', 'TODAS'], ['A', 'AGUARDANDO'], ['E', 'APROVADAS']].map(function (x) { return '<button class="' + (st.fl === x[0] ? 'on' : '') + '" data-fl="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</span></label></div></div>' +
      '<div class="fi-bx fs-bx"><div class="fi-rg"><span>' + L.length + ' pagamentos</span></div><p class="fs-rt">NFCE</p><div class="fs-cs"><div><small>APROVADAS</small><b class="vd">R$ ' + N(S('E')) + '</b></div><div><small>AGUARDANDO</small><b class="az">R$ ' + N(S('A')) + '</b></div><div><small>REPROVADO</small><b class="vm">R$ 0,00</b></div><div><small>CANCELADAS</small><b class="vm">R$ 0,00</b></div></div>' +
      (certOk() ? '' : '<p class="fs-bn vm">' + ms('error') + 'Sua Casa — Certificado A1 vencido</p>') +
      '<div class="fs-l nt h"><span></span><span>COMANDA</span><span>TIPO</span><span>MESA</span><span>VISITA</span><span>FORMAS DE PAGAMENTO</span><span>VALOR</span><span>NFCE</span><span>NFE</span><span>AÇÕES</span></div>' +
      L.map(function (n) { var e = n[7] === 'E'; return '<div class="fs-l nt"><span>' + (e ? '' : '<button class="fs-ck' + (st.mn[n[4]] ? ' on' : '') + '" data-mn="' + n[4] + '" aria-label="Marcar"></button>') + '</span><span>' + n[0] + '<small>' + n[1] + '</small></span><span>' + n[2] + '</span><span>' + n[3] + '</span><span><i>' + n[4] + '</i></span><span>' + n[5] + '</span><span>' + N(n[6]) + '</span><span class="' + (e ? 'vd' : 'az') + '" title="' + (e ? 'Emitida' : 'Aguardando') + '">' + ms(e ? 'check_circle' : 'hourglass_top') + '</span><span class="cz">' + ms('hourglass_empty') + '</span><span class="mn"><button data-menu="' + n[4] + '" aria-label="Ações">' + ms('more_vert') + '</button>' + (st.menu === n[4] ? '<div class="fi-mn fs-mn"><button data-vis>' + ms('search') + 'Visualizar</button>' + (e ? '' : '<button data-um="' + n[4] + '">' + ms('receipt') + 'NFCe</button>') + '<button data-nfe>' + ms('description') + 'NFe</button></div>' : '') + '</span></div>'; }).join('') + '</div>';
  }
  function rodape() { var nm = Object.keys(st.mn).filter(function (k) { return st.mn[k]; }).length; return st.v === 'notas' && (nm ? '<div class="fi-tot fs-rd"><span>' + nm + (nm > 1 ? ' pagamentos marcados' : ' pagamento marcado') + '</span><button class="on" data-lote>' + ms('receipt_long') + 'Emitir NFCe</button></div>' : '') }
  function janela() {
    var ch = function (r, cp, it) { return '<label>' + r + '<span class="op">' + it.map(function (x) { return '<button class="' + (st.f[cp] === x ? 'on' : '') + '" data-cp="' + cp + '" data-v="' + x + '">' + x + '</button>'; }).join('') + '</span></label>'; };
    var n = Object.keys(st.mk).filter(function (k) { return st.mk[k]; }).length;
    return '<div class="fi-veu"><div class="fi-jn fs-jn"><h6>Editar em massa · ' + n + (n > 1 ? ' produtos' : ' produto') + '<button data-canc aria-label="Fechar">×</button></h6><div class="fs-cp">' + ch('Categoria de imposto', 'cat', ['BEBIDA NÃO ALCOÓLICA', 'BEBIDA ALCOÓLICA', 'HAMBURGUERES/SALADAS']) + ch('NCM', 'ncm', ['22021000', '20098990', '21069090']) + ch('CEST', 'cest', ['0301000', '1701000', '0000000']) + '</div><div class="bs"><button class="ok" data-aplica>' + ms('check') + 'Aplicar</button><button data-canc>Cancelar</button></div></div></div>';
  }
  function painel() {
    var f = st.fez, cur = !f.cert ? 0 : !f.massa ? 1 : !f.menu ? 2 : 3, fim = cur === 3 && f.lote;
    [].forEach.call(raiz.querySelectorAll('[data-passo]'), function (li, i) { li.className = (i < cur || fim ? 'ok ' : '') + (i === (st.ver === null ? cur : st.ver) ? 'on' : ''); });
    [].forEach.call(raiz.querySelectorAll('.fs-abas button'), function (b) { b.className = b.dataset.vai === st.v ? 'on' : ''; });
  }
  function mostra(guarda) {
    var sc = tela.querySelector('[data-sc]'), y = guarda && sc ? sc.scrollTop : 0;
    tela.innerHTML = moldura(st.v === 'cfg' ? cfg() : st.v === 'prod' ? prod() : notas()) + (rodape() || '') + (st.jn ? janela() : '') + '<div class="fi-av' + (st.aviso ? ' on' : '') + '">' + st.aviso + '</div>';
    if (y) tela.querySelector('[data-sc]').scrollTop = y;
    painel();
  }
  function emite(ids) {
    if (!certOk()) return aviso('Certificado A1 vencido: nenhuma nota sai. Resolva no passo 3 de Configurações.');
    NT.forEach(function (n) { if (ids.indexOf(String(n[4])) > -1) n[7] = 'E'; });
    st.mn = {}; aviso(ids.length + (ids.length > 1 ? ' notas emitidas' : ' nota emitida') + ' nesta demonstração.'); return true;
  }
  raiz.addEventListener('click', function (e) {
    var t = e.target.closest('button,[data-passo]'); if (!t || !raiz.contains(t)) return;
    var d = t.dataset;
    if ('passo' in d) { st.ver = +d.passo; painel(); return; }
    st.ver = null; var g = true, m = st.menu; st.menu = null;
    if ('vai' in d) { st.v = d.vai; st.jn = false; st.aviso = ''; g = false; }
    else if ('p' in d) st.p = +d.p;
    else if ('ie' in d) st.ie = true;
    else if ('sv' in d) { if (st.ie) { CF[0][2] = true; CF[0][3] = ''; aviso('Dados da empresa salvos.'); } else aviso('Falta preencher: inscrição estadual.'); }
    else if ('cert' in d) { CF[2][2] = true; CF[2][3] = 'Válido até 20/11/2027'; st.fez.cert = 1; aviso('Certificado enviado. Válido até 20/11/2027.'); }
    else if ('mk' in d) st.mk[d.mk] = !st.mk[d.mk];
    else if ('massa' in d) { if (Object.keys(st.mk).some(function (k) { return st.mk[k]; })) { st.jn = true; st.f = {}; } else aviso('Marque os produtos que quer editar.'); }
    else if ('cp' in d) st.f[d.cp] = d.v;
    else if ('canc' in d) st.jn = false;
    else if ('aplica' in d) {
      if (!st.f.cat || !st.f.ncm || !st.f.cest) aviso('Escolha a categoria de imposto, o NCM e o CEST.');
      else { PR.forEach(function (p) { if (st.mk[p[0]]) { p[4] = st.f.cat; p[5] = st.f.ncm; p[6] = st.f.cest; } }); st.mk = {}; st.jn = false; st.fez.massa = 1; aviso('Produtos atualizados de uma vez.'); }
    }
    else if ('fl' in d) st.fl = d.fl;
    else if ('menu' in d) { st.menu = m === +d.menu ? null : +d.menu; st.fez.menu = 1; }
    else if ('mn' in d) st.mn[d.mn] = !st.mn[d.mn];
    else if ('um' in d) emite([d.um]);
    else if ('lote' in d) { if (emite(Object.keys(st.mn).filter(function (k) { return st.mn[k]; }))) st.fez.lote = 1; }
    else if ('vis' in d) aviso('Visualizar abre o pagamento; nesta demonstração ele não abre.');
    else if ('nfe' in d) aviso('NFe emite a nota fiscal eletrônica, quando o cliente pede. Aqui ela não é emitida.');
    else if ('avulsa' in d) aviso('Criar nota avulsa emite a nota de uma venda que não passou pelo caixa.');
    else if ('na' in d) aviso('Esta aba existe no sistema; nesta demonstração ela não abre.');
    mostra(g);
    // celular (v121): o passo aberto fica embaixo da lista; rola até ele
    if ('p' in d && window.matchMedia('(max-width:700px)').matches) { var pn = tela.querySelector('.fs-pn'); if (pn) tela.querySelector('[data-sc]').scrollTo({ top: pn.offsetTop - 8, behavior: 'smooth' }); }
  });
  function escala() { var vw = window.innerWidth, z = vw <= 1000 ? Math.max(.8, Math.min(1.3, (vw - 44) / 800)) : Math.max(.6, Math.min(1.35, (raiz.clientWidth - 36 - 350) / 800, (window.innerHeight - 220) / 450)); raiz.style.setProperty('--z', z.toFixed(3)); }
  escala(); window.addEventListener('resize', escala);
  mostra();
})();
