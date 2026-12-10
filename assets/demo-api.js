/* VUCA API para mexer: Parâmetros › Vuca API (contratação) e a documentação, com unidades e chave de demonstração. Usa a moldura de demo-financeiro.css */
(function () {
  var raiz = document.querySelector('.dt[data-demo="api"]');
  if (!raiz) return;
  var PASSOS = [
    ['Escolher o plano e as unidades', 'Cada plano tem um limite de consultas por mês e de requisições por minuto, e todos trazem todos os módulos de dados. A primeira unidade está inclusa; cada unidade a mais acresce 10% do valor base.', 'Toque em Contratar, escolha um plano e marque as unidades.'],
    ['Contratar e guardar a chave', 'A mensalidade entra na fatura da unidade pagadora. Ao contratar, a chave da API aparece uma única vez: é ela que o seu BI ou sistema usa para consultar.', 'Marque o aceite, toque em Contratar e copie a chave.'],
    ['Achar a consulta na documentação', 'A documentação é aberta e separada por área do VUCA: Frente de Loja, Delivery, Fiscal, Financeiro, Estoque, Clientes, Produtos e Cardápio. Cada consulta vem com o exemplo pronto.', 'Toque em Documentação, abra uma área e escolha uma consulta.'],
    ['Testar a consulta', 'O botão Test Request roda o exemplo. Com a chave, a resposta é 200; sem chave válida, 401. A API é somente leitura: consulta os dados, não mexe na operação.', 'Toque em Test Request.'],
    ['Acompanhar o consumo', 'A consulta de consumo mostra a quota do mês, o que já foi usado e o que resta, e ela mesma não conta na quota. Ao atingir a quota, o acesso é bloqueado até o ciclo seguinte, sem cobrança de excedente.', 'Em Usage, abra Consumo do mês corrente e toque em Test Request.']
  ];
  var ms = function (i) { return '<span class="ms f">' + i + '</span>'; };
  var R = function (v) { return 'R$ ' + v.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };
  var mil = function (v) { return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };
  /* plano: nome, valor, consultas/mês, requisições/min */
  var PL = [['STARTER', 49.99, 100, 10], ['ESSENCIAL', 149.99, 10000, 30], ['PROFISSIONAL', 249.99, 50000, 60], ['ENTERPRISE', 0, 0, 0]];
  var UN = ['SUA CASA CENTRO', 'SUA CASA SHOPPING', 'SUA CASA NORTE'];
  var CHAVE = 'vuca_demo_0000000000000000';
  var L = function (t, p) { return [t, p, 'l']; }, A = function (t, p) { return [t, p, 'a']; }, D = function (t, p) { return [t, p, 'd']; };
  /* área: nome, texto, consultas [título, caminho, tipo] */
  var DOC = [
    ['Usage', '', [['Consumo do mês corrente', '/v1/usage', 'u'], A('Histórico mensal (últimos 12 meses)', '/v1/usage/historico')]],
    ['Frente de Loja', '', [L('Lista de comandas (venda de salão)', '/v1/frentedeloja/comandas'), A('Agregado diário de comandas', '/v1/frentedeloja/comandas/resumo'), D('Detalhe da comanda (itens + pagamentos)', '/v1/frentedeloja/comandas/{id}'), L('Lista de turnos de caixa (salão)', '/v1/frentedeloja/caixas'), A('Agregado diário de caixas (salão)', '/v1/frentedeloja/caixas/resumo'), D('Detalhe de um caixa (salão)', '/v1/frentedeloja/caixas/{id}'), A('Taxa de serviço por garçom (tempo real)', '/v1/frentedeloja/taxa-servico')]],
    ['Delivery', '', [L('Lista de pedidos de delivery', '/v1/delivery/pedidos'), A('Agregado diário de pedidos de delivery', '/v1/delivery/pedidos/resumo'), D('Detalhe do pedido (cliente, entrega, itens e pagamentos)', '/v1/delivery/pedidos/{id}'), L('Lista de turnos de caixa do delivery', '/v1/delivery/caixas'), A('Faturamento de delivery por canal no período', '/v1/delivery/caixas/resumo'), D('Detalhe de um caixa de delivery (faturamento por canal)', '/v1/delivery/caixas/{id}')]],
    ['Fiscal', '', null],
    ['Financeiro', 'Contas a pagar e contas a receber (lançamentos do fluxo financeiro). Privacidade: a API não expõe folha de colaboradores nem aportes e retiradas de sócios.', [L('Lista de contas a pagar', '/v1/financeiro/contas-a-pagar'), A('Agregado de contas a pagar (totais por status e por categoria)', '/v1/financeiro/contas-a-pagar/resumo'), D('Detalhe de uma conta a pagar', '/v1/financeiro/contas-a-pagar/{id}'), L('Lista de contas a receber', '/v1/financeiro/contas-a-receber'), A('Agregado de contas a receber', '/v1/financeiro/contas-a-receber/resumo'), D('Detalhe de uma conta a receber', '/v1/financeiro/contas-a-receber/{id}')]],
    ['Estoque', '', null], ['Clientes', '', null], ['Produtos', '', null], ['Cardápio', '', null]
  ];
  var st = { v: 'lista', pl: null, un: {}, pag: null, ac: false, ass: null, jn: false, cop: false, ar: 1, ep: null, ab: { 1: true }, resp: null, usada: 0, aviso: '', ver: null, fez: {} };
  var sel = function () { return UN.map(function (_, k) { return k; }).filter(function (k) { return st.un[k]; }); };
  var total = function () { var n = sel().length; return st.pl === null || !n ? 0 : PL[st.pl][1] * (1 + .1 * (n - 1)); };

  raiz.classList.add('fi'); raiz.classList.add('fi-cel'); // fi-cel: versão de celular (v121)
  var celular = function () { return window.matchMedia('(max-width:700px)').matches; };
  raiz.innerHTML =
    '<div class="fi-rol"><div class="ap-abas"><button data-vai="lista">' + ms('key') + 'Contratar</button><button data-vai="docs">' + ms('description') + 'Documentação</button></div><p class="fi-dica">' + ms('swipe') + 'Arraste a tela para o lado para ver tudo.</p><div class="dt-ap"><div class="fi-tela" role="application" aria-label="VUCA API de demonstração"></div></div></div>' +
    '<div class="dt-ex"><ol class="dt-ps">' + PASSOS.map(function (s, i) { return '<li data-passo="' + i + '"><b>' + s[0] + '</b><div><p>' + s[1] + '</p><p class="ac"><span class="ms f">touch_app</span><span>' + s[2] + '</span></p></div></li>'; }).join('') + '</ol>' +
    '<p class="dt-nota">Unidades, chave e números de consumo são de demonstração: nada é contratado nem cobrado, e a chave mostrada não funciona. Planos, valores, limites e os caminhos das consultas são os da tela Parâmetros › Vuca API e da documentação. No sistema, a contratação pede o nome e o CPF do responsável; aqui isso foi retirado. A janela da chave e as respostas do Test Request foram montadas para a demonstração, e os campos de cada resposta estão resumidos.</p></div>';
  var tela = raiz.querySelector('.fi-tela'), tAv;
  function aviso(t) { st.aviso = t; clearTimeout(tAv); tAv = setTimeout(function () { st.aviso = ''; var a = tela.querySelector('.fi-av'); if (a) a.classList.remove('on'); }, 2800); }
  var moldura = function (h) { return '<div class="fi-top"><i>VU<br>CA</i><b>SUA CASA</b><span>' + ms('monitoring') + ms('settings') + ms('account_circle') + '</span></div><div class="fi-sd">' + ['storefront', 'menu_book', 'paid', 'shopping_basket', 'receipt_long', 'groups', 'restaurant', 'two_wheeler', 'monitoring'].map(function (i) { return '<span>' + ms(i) + '</span>'; }).join('') + '</div><div class="fi-c ap-sc' + (st.v === 'form' ? ' rd' : '') + '" data-sc>' + h + '</div>'; };

  function lista() {
    var a = st.ass;
    return '<small class="fi-cr">Parâmetros &nbsp;›&nbsp; Vuca API</small><div class="fi-bt"><button data-contratar>+ Contratar</button><button class="br" data-vai="docs">' + ms('description') + 'Documentação</button></div>' +
      '<div class="fi-fil ap-f"><em>FILTROS</em><div><label>UNIDADE<span>Todas as unidades</span></label></div></div>' +
      '<div class="fi-bx ap-bx"><div class="ap-l h"><span>ASSINATURA</span><span>VALOR MENSAL</span></div>' +
      (a ? '<div class="ap-l"><span><b><i></i>' + a.pl + '</b><small>' + a.un.map(function (u) { return '<u>' + ms('storefront') + UN[u] + '</u>'; }).join('') + 'criada em 20/11/2026</small></span><span><b>' + R(a.v) + '</b></span></div>' : '<p class="ap-vz">Nenhuma assinatura ainda. Toque em Contratar para começar.</p>') + '</div>';
  }
  function form() {
    var s = sel();
    return '<small class="fi-cr">Parâmetros &nbsp;›&nbsp; Vuca API</small><div class="fi-bt cl"><button data-volta>' + ms('arrow_back') + 'Voltar</button></div>' +
      '<div class="fi-bx ap-bx"><h6 class="ap-h">ESCOLHA O PLANO</h6><p class="ap-p">Acesse os dados da sua operação (comandas, delivery, fiscal e clientes) por API, para integrar com BI, ERP e automações. A contratação gera <b>cobrança mensal recorrente</b> na fatura da sua conta.</p><div class="ap-pls">' +
      PL.map(function (p, k) { var e = !p[1]; return '<button class="ap-pl' + (st.pl === k ? ' on' : '') + '" data-pl="' + k + '"><small>' + p[0] + '</small><b>' + (e ? 'Sob consulta' : R(p[1]) + '<i>/mês</i>') + '</b>' + (e ? ['Quota sob medida', 'Rate limit sob medida', 'Condições negociadas'] : [mil(p[2]) + ' consultas/mês', p[3] + ' requisições/min', 'Todos os módulos de dados']).concat(['Multi-unidade (+10%/un. extra)']).map(function (t) { return '<span>' + ms('check') + t + '</span>'; }).join('') + '</button>'; }).join('') + '</div></div>' +
      '<div class="fi-bx ap-bx"><h6 class="ap-h">SELECIONE A(S) UNIDADE(S)</h6><p class="ap-p">Selecione as unidades que a API vai enxergar. A 1ª está inclusa no plano; cada adicional acresce <b>+10% do valor base</b>.</p><div class="ap-g2"><div class="lb">Unidades<div class="ap-ch">' + UN.map(function (u, k) { return '<button class="' + (st.un[k] ? 'on' : '') + '" data-un="' + k + '">' + ms(st.un[k] ? 'check_box' : 'check_box_outline_blank') + u + '</button>'; }).join('') + '</div></div>' +
      '<div class="lb">Unidade pagadora<div class="ap-ch">' + (s.length ? s.map(function (k) { return '<button class="' + (st.pag === k ? 'on' : '') + '" data-pag="' + k + '">' + ms(st.pag === k ? 'radio_button_checked' : 'radio_button_unchecked') + UN[k] + '</button>'; }).join('') : '<em>SELECIONE AS UNIDADES PRIMEIRO</em>') + '</div><small>A mensalidade entra na fatura desta unidade.</small></div></div><label class="ap-cx">Nome da primeira chave<span>CHAVE PRINCIPAL</span></label></div>' +
      '<div class="fi-bx ap-bx"><h6 class="ap-h">TERMOS DE CONTRATAÇÃO <small>VERSÃO 1.0</small></h6><ol class="ap-tm"><li><b>Objeto.</b> Acesso <b>somente leitura</b> aos dados das unidades vinculadas, por meio de chaves de API.</li><li><b>Cobrança.</b> Mensal e recorrente, junto à fatura da sua conta Vuca, com vencimento todo dia 10.</li><li><b>Unidades.</b> A 1ª unidade está inclusa; cada adicional acresce 10% do valor base do plano.</li><li><b>Limites.</b> Ao atingir a quota, o acesso é bloqueado até o início do ciclo seguinte: não há cobrança de excedente.</li></ol>' +
      '<button class="ap-ac' + (st.ac ? ' on' : '') + '" data-ac>' + ms(st.ac ? 'check_box' : 'check_box_outline_blank') + '<span><b>Li e aceito os termos de contratação (versão 1.0)</b>, estou ciente da cobrança mensal recorrente no valor indicado.</span></button></div>';
  }
  function rodape() {
    if (st.v !== 'form') return '';
    var n = sel().length, t = total(), e = st.pl === 3;
    return '<div class="fi-tot ap-rd"><span>' + (st.pl === null || !n ? 'Escolha um plano e selecione as unidades.' : e ? 'Enterprise: valor sob consulta.' : PL[st.pl][0] + ' · ' + n + (n > 1 ? ' unidades' : ' unidade') + (n > 1 ? ' (+' + (n - 1) * 10 + '%)' : '')) + '</span><b>' + (t ? R(t) + ' /mês' : '-') + '</b><button class="on" data-fecha>' + ms('check') + 'Contratar</button></div>';
  }
  function janela() {
    return '<div class="fi-veu"><div class="fi-jn ap-jn"><h6>Chave da API criada<button data-okj aria-label="Fechar">×</button></h6><p>Esta chave aparece <b>uma única vez</b>. Copie e guarde: é ela que o seu sistema usa para consultar.</p><div class="ap-kv"><code>' + CHAVE + '</code><button data-copia>' + ms(st.cop ? 'check' : 'content_copy') + (st.cop ? 'Copiada' : 'Copiar') + '</button></div><div class="bs"><button class="ok" data-okj>' + ms('check') + 'Já guardei a chave</button></div></div></div>';
  }
  var cor = function (j) { return j.replace(/&/g, '&amp;').replace(/("[^"]*")(\s*:)?|\b(\d+(?:\.\d+)?)\b/g, function (m, s, c, n) { return s ? (c ? '<i class="k">' + s + '</i>:' : '<i class="s">' + s + '</i>') : '<i class="n">' + n + '</i>'; }); };
  function resposta(e) {
    var r = st.resp;
    if (!r) return '<div class="ap-rs"><div class="t"><b>200</b><span>401</span><span>429</span></div><pre class="vz">Toque em Test Request para ver a resposta.</pre></div>';
    var j;
    if (r === 401) return '<div class="ap-rs"><div class="t"><span>200</span><b class="e">401</b><span>429</span></div><pre class="vz">401 · Chave inválida ou revogada</pre></div>';
    if (e[2] === 'u') { var a = st.ass, p = PL.filter(function (x) { return x[0] === a.pl.toUpperCase(); })[0]; j = '{\n  "data": {\n    "anoMes": "2026-11",\n    "plano": "' + a.pl.toLowerCase() + '",\n    "quotaLimite": ' + p[2] + ',\n    "quotaUsada": ' + st.usada + ',\n    "quotaRestante": ' + (p[2] - st.usada) + ',\n    "percentualUso": ' + (st.usada / p[2] * 100).toFixed(2) + '\n  }\n}'; }
    else if (e[2] === 'l') j = '{\n  "paginacao": {\n    "page": 1,\n    "per_page": 1,\n    "total": 1,\n    "total_paginas": 1\n  },\n  "data": [ ... ]\n}';
    else j = '{\n  "data": { ... }\n}';
    return '<div class="ap-rs"><div class="t"><' + (r === 200 ? 'b' : 'span') + '>200</' + (r === 200 ? 'b' : 'span') + '><' + (r === 401 ? 'b class="e"' : 'span') + '>401</' + (r === 401 ? 'b' : 'span') + '><span>429</span></div><pre>' + cor(j) + '</pre>' + (r === 200 && e[2] !== 'u' ? '<small>Resposta resumida: os campos de cada item estão na documentação.</small>' : '') + '</div>';
  }
  function docs() {
    var ar = DOC[st.ar], e = st.ep === null ? null : ar[2][st.ep];
    var lado = '<div class="ap-ds"><p class="bs">' + ms('search') + 'Search</p>' + DOC.map(function (a, k) { var ab = st.ab[k] && a[2]; return '<button class="ar' + (st.ar === k && st.ep === null ? ' on' : '') + '" data-ar="' + k + '">' + a[0] + ms(ab ? 'expand_more' : 'chevron_right') + '</button>' + (ab ? a[2].map(function (x, i) { return '<button class="ep' + (st.ar === k && st.ep === i ? ' on' : '') + '" data-ep="' + k + '-' + i + '"><span>' + x[0] + '</span><i>GET</i></button>'; }).join('') : ''); }).join('') + '</div>';
    var corpo;
    if (!e) corpo = '<h4>' + ar[0] + '</h4>' + (ar[1] ? '<p>' + ar[1] + '</p>' : '') + '<div class="ap-op"><small>Operations</small>' + ar[2].map(function (x, i) { return '<button data-ep="' + st.ar + '-' + i + '"><i>GET</i>' + x[1] + '</button>'; }).join('') + '</div>';
    else corpo = '<button class="ap-vt" data-vdoc>' + ms('arrow_back') + ar[0] + '</button><div class="ap-d2"><div><h4>' + e[0] + '</h4>' + (e[2] === 'u' ? '<p>Não conta na quota.</p><h5>Responses</h5><p class="rp"><b>200</b> Consumo atual</p><p class="rp"><b>401</b> Chave inválida ou revogada</p><p class="rp"><b>429</b> Rate limit por minuto ou quota mensal excedida</p>' : e[2] === 'l' ? '<h5>Query Parameters</h5><p class="qp"><b>data_inicio</b> string · date<small>YYYY-MM-DD. Default 7 dias atrás. Intervalo máx. 31 dias.</small></p><p class="qp"><b>data_fim</b> string · date<small>YYYY-MM-DD. Default hoje.</small></p><p class="qp"><b>page</b> integer · min: 1</p><p class="qp"><b>per_page</b> integer · min: 1 · max: 500</p>' : '<p class="au">' + ms('lock') + 'Auth Required</p>') + '</div>' +
      '<div><div class="ap-cl"><p><i>GET</i> ' + e[1] + '<span>Shell Curl</span></p><pre>curl \'https://api.vucasolution.com.br' + e[1] + '\' \\\n  --header \'Authorization: Bearer ' + (st.ass ? CHAVE : 'YOUR_SECRET_TOKEN') + '\'</pre><button data-teste>' + ms('play_arrow') + 'Test Request</button></div>' + resposta(e) + '</div></div>';
    // celular (v121): com uma consulta aberta, a lista de áreas some e aparece o botão de voltar (.ap-vt)
    return '<div class="ap-dc' + (e ? ' ep' : '') + '" data-sc>' + lado + '<div class="ap-dm">' + corpo + '</div></div>';
  }
  function painel() {
    var f = st.fez, cur = !f.plano ? 0 : !f.contr ? 1 : !f.doc ? 2 : !f.teste ? 3 : 4, fim = cur === 4 && f.uso;
    [].forEach.call(raiz.querySelectorAll('[data-passo]'), function (li, i) { li.className = (i < cur || fim ? 'ok ' : '') + (i === (st.ver === null ? cur : st.ver) ? 'on' : ''); });
    [].forEach.call(raiz.querySelectorAll('.ap-abas button'), function (b) { b.className = (b.dataset.vai === 'docs') === (st.v === 'docs') ? 'on' : ''; });
  }
  function mostra(guarda) {
    var sc = tela.querySelector('[data-sc]'), y = guarda && sc ? sc.scrollTop : 0, ds = tela.querySelector('.ap-ds'), y2 = guarda && ds ? ds.scrollTop : 0, dm = tela.querySelector('.ap-dm'), y3 = guarda && dm && celular() ? dm.scrollTop : 0;
    tela.innerHTML = (st.v === 'docs' ? docs() : moldura(st.v === 'form' ? form() : lista()) + rodape() + (st.jn ? janela() : '')) + '<div class="fi-av' + (st.aviso ? ' on' : '') + '">' + st.aviso + '</div>';
    if (y) tela.querySelector('[data-sc]').scrollTop = y;
    if (y2 && tela.querySelector('.ap-ds')) tela.querySelector('.ap-ds').scrollTop = y2;
    if (y3 && tela.querySelector('.ap-dm')) tela.querySelector('.ap-dm').scrollTop = y3; // celular: a resposta do Test Request fica à vista
    painel();
  }
  raiz.addEventListener('click', function (e) {
    var t = e.target.closest('button,[data-passo]'); if (!t || !raiz.contains(t)) return;
    var d = t.dataset, g = true, k;
    if ('passo' in d) { st.ver = +d.passo; painel(); return; }
    st.ver = null;
    if ('vai' in d) { st.v = d.vai === 'docs' ? 'docs' : 'lista'; st.aviso = ''; g = false; }
    else if ('contratar' in d) { if (st.ass) aviso('Nesta demonstração, o restaurante já tem uma assinatura.'); else { st.v = 'form'; g = false; } }
    else if ('volta' in d) { st.v = 'lista'; g = false; }
    else if ('pl' in d) { st.pl = +d.pl; if (sel().length) st.fez.plano = 1; }
    else if ('un' in d) { st.un[d.un] = !st.un[d.un]; var s = sel(); if (s.indexOf(st.pag) < 0) st.pag = s.length ? s[0] : null; if (s.length && st.pl !== null) st.fez.plano = 1; }
    else if ('pag' in d) st.pag = +d.pag;
    else if ('ac' in d) st.ac = !st.ac;
    else if ('fecha' in d) {
      if (st.pl === null || !sel().length) aviso('Escolha um plano e selecione as unidades.');
      else if (st.pl === 3) aviso('O Enterprise é sob consulta: fale com o time VUCA.');
      else if (!st.ac) aviso('Marque o aceite dos termos de contratação.');
      else { k = PL[st.pl][0]; st.ass = { pl: k.charAt(0) + k.slice(1).toLowerCase(), un: sel(), v: total() }; st.v = 'lista'; st.jn = true; st.cop = false; st.fez.contr = 1; g = false; }
    }
    else if ('copia' in d) { st.cop = true; aviso('Chave de demonstração copiada.'); }
    else if ('okj' in d) st.jn = false;
    else if ('ar' in d) { k = +d.ar; if (!DOC[k][2]) aviso('Esta área está na documentação; nesta demonstração ela não abre.'); else { st.ab[k] = st.ar === k && st.ep === null ? !st.ab[k] : true; st.ar = k; st.ep = null; st.resp = null; } }
    else if ('ep' in d) { k = d.ep.split('-'); st.ar = +k[0]; st.ep = +k[1]; st.ab[st.ar] = true; st.resp = null; st.fez.doc = 1; }
    else if ('vdoc' in d) { st.ep = null; st.resp = null; g = false; }
    else if ('teste' in d) {
      var ep = DOC[st.ar][2][st.ep];
      if (!st.ass) { st.resp = 401; aviso('Sem chave válida, a resposta é 401. Contrate para gerar a chave.'); }
      else { st.resp = 200; if (ep[2] === 'u') st.fez.uso = 1; else st.usada++; st.fez.teste = 1; }
    }
    mostra(g);
  });
  function escala() { var vw = window.innerWidth, z = vw <= 1000 ? Math.max(.8, Math.min(1.3, (vw - 44) / 800)) : Math.max(.6, Math.min(1.35, (raiz.clientWidth - 36 - 350) / 800, (window.innerHeight - 220) / 450)); raiz.style.setProperty('--z', z.toFixed(3)); }
  escala(); window.addEventListener('resize', escala);
  mostra();
})();
