/* CRM › Pontos para mexer: o programa de pontos da Retaguarda (painel, configuração, recompensas e multiplicadores), com dados de demonstração. Usa demo-financeiro.css (moldura) */
(function () {
  var raiz = document.querySelector('.dt[data-demo="pontos"]');
  if (!raiz) return;
  var TICKET = 80, PPR = 10;
  var MEMB = [[1, 7400, 0, 0], [2, 6100, 0, 0], [3, 3800, 1, 0], [4, 2600, 0, 0], [5, 1900, 0, 1], [6, 1200, 1, 0], [7, 600, 0, 1], [8, 300, 0, 1]];
  var CARD = [['Refrigerante lata', ''], ['Anéis de cebola', ''], ['Burger agridoce', 'agridoce'], ['Burger churrasco', 'churrasco']];
  var DIAS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'], DIASL = ['segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado', 'domingo'];
  var CAN = [['salao', 'Salão (mesa, fila, cartão)', 'no salão'], ['balcao', 'Balcão / totem', 'no balcão'], ['food', 'Delivery pelo VUCA Food', 'no delivery']];
  var MENU = [['painel', 'Painel'], ['config', 'Configuração'], ['recomp', 'Recompensas'], ['mult', 'Multiplicadores']];
  var PASSOS = [
    ['O programa inteiro num painel', 'Membros com saldo, pontos emitidos e resgatados, a taxa de resgate, o faturamento das visitas com resgate e os pontos que vencem em 30 dias. Ao lado, as regras em vigor.', 'Na lista de membros, toque em Prontos p/ resgatar.'],
    ['A regra de pontuar e a de trocar', 'Cada real gasto vale 10 pontos, o padrão VUCA. O restaurante define o pedido mínimo, o teto por dia, a validade, os canais e quanto custa cada real de desconto. A simulação refaz a conta na hora.', 'Abra Configuração, mude quantos pontos vale R$ 1,00 de desconto e toque em Salvar programa.'],
    ['Recompensas do próprio cardápio', 'Os produtos que o cliente troca por pontos. Cada um mostra quanto o cliente precisa gastar para chegar lá.', 'Abra Recompensas, toque em Nova recompensa e publique.'],
    ['Pontos em dobro onde falta movimento', 'O multiplicador vale por dia da semana, faixa de horário, canal ou produto. Quando dois se encontram, vale só o maior.', 'Abra Multiplicadores e ponha 2x num dia da semana.']
  ];
  var st = { v: 'painel', chip: 'todos', q: '', form: false, np: 0, npts: 2000, aviso: '', ver: null, fez: {},
    c: { nome: 'Clube Sua Casa', status: 'ativo', arr: 'baixo', pmin: 20, teto: 2000, desc: true, vale: 100, rmin: 6000, rmax: 12000, val: 365, salao: true, balcao: true, food: true, aniv: true, anivp: 500, aval: false, avalp: 50 },
    rec: [['Brownie', 'brownie', 1500], ['Batata frita', '', 2500], ['Milkshake de chocolate', 'shake', 3500], ['Burger picanha', 'picanha', 6000]],
    md: [1, 1, 1, 1, 1, 1, 1], mh: 1, mc: { salao: 1, balcao: 1, food: 1 } }, tAv;
  var ms = function (i) { return '<span class="ms f">' + i + '</span>'; };
  var esc = function (t) { return String(t).replace(/[<>&"]/g, ''); };
  var N = function (v) { return Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };
  var R = function (v) { return 'R$ ' + v.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };
  var num = function (v, mx) { return Math.max(0, Math.min(mx, Math.round(parseFloat(String(v).replace(',', '.')) || 0))); };
  var ganha = function (v) { var c = st.c; if (v < c.pmin) return 0; var p = c.arr === 'baixo' ? Math.floor(v * PPR) : Math.ceil(v * PPR); return c.teto ? Math.min(c.teto, p) : p; };
  var menorRec = function () { var l = st.rec.map(function (r) { return r[2]; }); if (st.c.desc) l.push(st.c.rmin); return l.length ? Math.min.apply(null, l) : 0; };
  var nMult = function () { return st.md.filter(function (m) { return m > 1; }).length + (st.mh > 1 ? 1 : 0) + CAN.filter(function (k) { return st.mc[k[0]] > 1; }).length; };

  raiz.classList.add('fi'); raiz.classList.add('fi-cel'); // fi-cel: versão de celular (v121)
  raiz.innerHTML =
    '<div class="fi-rol"><p class="fi-dica">' + ms('swipe') + 'Arraste a tela para o lado para ver tudo.</p><div class="dt-ap"><div class="fi-tela pg" role="application" aria-label="Tela de demonstração do Programa de pontos"></div></div></div>' +
    '<div class="dt-ex"><ol class="dt-ps">' + PASSOS.map(function (s, i) { return '<li data-passo="' + i + '"><b>' + s[0] + '</b><div><p>' + s[1] + '</p><p class="ac"><span class="ms f">touch_app</span><span>' + s[2] + '</span></p></div></li>'; }).join('') + '</ol>' +
    '<p class="dt-nota">O programa, os membros, as recompensas e todos os números são de demonstração. A tela segue CRM › Pontos da Retaguarda. O painel, o cadastro de recompensa e a tela de multiplicadores foram resumidos; no sistema, os multiplicadores também valem por produto. O ticket médio de R$ 80,00 das simulações é um exemplo.</p></div>';
  var tela = raiz.querySelector('.fi-tela');
  function aviso(t) { st.aviso = t; clearTimeout(tAv); tAv = setTimeout(function () { st.aviso = ''; var a = tela.querySelector('.fi-av'); if (a) a.classList.remove('on'); }, 3600); }

  function sim1() {
    var c = st.c, g = ganha(TICKET);
    return ms('info') + '<span><b>Simulação:</b> cliente gasta ' + R(TICKET) + ' (ticket médio) → ganha <b>' + N(g) + ' pts</b>.' + (TICKET < c.pmin ? ' O pedido ficou abaixo do mínimo de ' + R(c.pmin) + ' e não pontua.' : c.teto && g === c.teto && TICKET * PPR > c.teto ? ' O teto diário segurou em ' + N(c.teto) + ' pts.' : ' Em 7 visitas acumula ' + N(g * 7) + ' pts.') + '</span>';
  }
  function sim2() {
    var c = st.c;
    if (!c.desc) return ms('info') + '<span>Desconto em R$ desligado: os pontos só são trocados por recompensas do cardápio.</span>';
    if (!c.vale) return ms('info') + '<span>Informe quantos pontos vale R$ 1,00 de desconto.</span>';
    return ms('info') + '<span><b>Simulação:</b> R$ 1,00 de desconto custa <b>' + N(c.vale) + ' pts</b>. Como o cliente ganha ' + PPR + ' pts a cada R$ 1,00 gasto, ele precisa gastar <b>' + R(c.vale / PPR) + '</b> para ter R$ 1,00 de desconto: retorno de <b>' + (PPR / c.vale * 100).toFixed(1).replace('.', ',').replace(',0', '') + '%</b>. Cada resgate vai de ' + N(c.rmin) + ' pts (' + R(c.rmin / c.vale) + ') a ' + N(c.rmax) + ' pts (' + R(c.rmax / c.vale) + ').</span>';
  }
  function tg(k, r) { return '<button class="gtg' + (st.c[k] ? ' on' : '') + '" data-tg="' + k + '" role="switch" aria-checked="' + !!st.c[k] + '"><i></i>' + r + '</button>'; }
  function cp(r, k, cls, ex) { return '<label class="gcm">' + r + '<input class="pg-in" data-k="' + k + '" inputmode="numeric" value="' + st.c[k] + '"' + (ex || '') + '></label>'; }
  function painel() {
    var c = st.c, mr = menorRec(), q = st.q.trim().toLowerCase();
    var l = MEMB.filter(function (m) { return (st.chip === 'todos' || (st.chip === 'prontos' && mr && m[1] >= mr) || (st.chip === 'exp' && m[2]) || (st.chip === 'novos' && m[3])) && (!q || ('cliente exemplo 0' + m[0]).indexOf(q) > -1); });
    var cnt = function (f) { return MEMB.filter(f).length; };
    var CH = [['todos', 'Todos', MEMB.length], ['prontos', 'Prontos p/ resgatar', cnt(function (m) { return mr && m[1] >= mr; })], ['exp', 'Expirando 30d', cnt(function (m) { return m[2]; })], ['novos', 'Novos no período', cnt(function (m) { return m[3]; })]];
    var K = [['MEMBROS COM SALDO', '8', 'kg', '+3 no período'], ['PONTOS EMITIDOS', '38.400', '', 'no período'], ['PONTOS RESGATADOS', '14.500', 'ka', '4 resgates'], ['TAXA DE RESGATE', '37,8%', '', 'resgatados sobre emitidos'], ['FATURAMENTO EXTRA', 'R$ 612,00', 'kg', 'nas visitas com resgate'], ['EXPIRAM EM 30 DIAS', '5.000', '', '2 clientes']];
    var RG = [['Cotação', PPR + ' pts / R$ 1'], ['Expiração', c.val + ' dias'], ['Pedido mín. / teto', R(c.pmin) + ' · ' + (c.teto ? N(c.teto) + ' pts' : 'sem teto')], ['Desconto em R$', c.desc ? 'R$ 1 = ' + N(c.vale) + ' pts' : 'desligado'], ['Multiplicadores', nMult() ? nMult() + ' em vigor · maior vence' : 'nenhum'], ['Bônus', (c.aniv ? 'aniversário ' + N(c.anivp) + ' pts' : '') + (c.aniv && c.aval ? ' · ' : '') + (c.aval ? 'avaliação ' + N(c.avalp) + ' pts' : '') || 'nenhum']];
    return '<p class="gln">' + PPR + ' pts por R$ 1 · expira em ' + c.val + ' dias · ' + (CAN.filter(function (k) { return c[k[0]]; }).map(function (k) { return k[1].split(' (')[0].split(' /')[0]; }).join(', ') || 'nenhum canal') + ' · 1 unidade</p>' +
      (c.status !== 'ativo' ? '<p class="gal">' + ms('warning') + '<span><b>O PDV não pontua:</b> ' + (c.status === 'rascunho' ? 'o programa está em rascunho e não aparece no PDV.' : 'o programa está pausado. O saldo aparece, sem acumular nem resgatar.') + '</span></p>' : '') +
      '<div class="kp">' + K.map(function (k) { return '<span><small>' + k[0] + '</small><b class="' + k[2] + '">' + k[1] + '</b><em>' + k[3] + '</em></span>'; }).join('') + '</div>' +
      '<div class="g2"><div class="gbx"><p class="gtt"><b>Membros do programa</b><input class="pg-bu" placeholder="BUSCAR CLIENTE..." value="' + esc(st.q) + '" aria-label="Buscar cliente"></p><div class="gch">' + CH.map(function (h) { return '<button class="' + (st.chip === h[0] ? 'on' : '') + '" data-chip="' + h[0] + '">' + h[1] + ' · ' + h[2] + '</button>'; }).join('') + '</div>' +
      '<div class="gmb"><div class="gth"><span>CLIENTE</span><span>SALDO</span><span>FALTAM P/ RESGATE</span><span>VENCE</span></div>' + (l.length ? l.map(function (m) { var f = mr ? Math.max(0, mr - m[1]) : 0; return '<div class="gtr"><span><b>Cliente Exemplo 0' + m[0] + '</b><small>(00) 9****-000' + m[0] + (m[3] ? ' · novo' : '') + '</small></span><span><b>' + N(m[1]) + ' pts</b></span><span>' + (!mr ? '—' : f ? N(f) + ' pts' : '<u>pode trocar</u>') + '</span><span>' + (m[2] ? '<b class="ka">em 30 dias</b>' : '—') + '</span></div>'; }).join('') : '<p class="gvz">Nenhum cliente neste filtro.</p>') + '</div></div>' +
      '<div class="gbx gr"><p class="gtt"><b>Regras · ' + esc(c.nome) + '</b></p>' + RG.map(function (r) { return '<p><small>' + r[0] + '</small><b>' + r[1] + '</b></p>'; }).join('') + '<button data-ir="config">' + ms('edit') + 'Editar regras</button></div></div>';
  }
  function config() {
    var c = st.c, op = function (l, v) { return l.map(function (o) { return '<option value="' + o[0] + '"' + (v === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join(''); };
    return '<div class="gbx gcf"><h6>Identidade do programa</h6><div class="gl2"><label class="gcm">Nome do programa <i>(visível ao cliente)</i><input class="pg-nm" maxlength="30" value="' + esc(c.nome) + '"></label><label class="gcm">Status<select class="pg-st">' + op([['rascunho', 'RASCUNHO (NÃO APARECE NO PDV)'], ['ativo', 'ATIVO'], ['pausado', 'PAUSADO (SALDO VISÍVEL, SEM ACÚMULO)']], c.status) + '</select></label></div>' +
      '<h6>Regra de acumulação</h6><div class="gl4"><label class="gcm">Pontos por R$ 1 gasto <i>(padrão Vuca)</i><span class="gfx"><b>10,00</b><i>igual em todas as contas</i></span></label><label class="gcm">Arredondamento<select class="pg-ar">' + op([['baixo', 'PARA BAIXO'], ['cima', 'PARA CIMA']], c.arr) + '</select></label>' + cp('Pedido mínimo para acumular <i>(R$)</i>', 'pmin') + cp('Teto diário por cliente <i>(pts)</i>', 'teto') + '</div>' +
      '<p class="gcb">Combinação de multiplicadores: <b>maior vence, aplica só o maior</b></p><p class="gsm" data-sim="1">' + sim1() + '</p>' +
      '<h6>Trocar pontos por desconto em R$ <i>(o operador digita o valor no fechamento da conta)</i></h6><div class="gl4"><div class="gcm">Permitir desconto em R$<span class="gsw">' + tg('desc', 'Ativo') + '</span></div>' + cp('R$ 1,00 de desconto vale <i>(pontos)</i>', 'vale') + cp('Mínimo por resgate <i>(pontos)</i>', 'rmin') + cp('Máximo por resgate <i>(pontos)</i>', 'rmax') + '</div><p class="gsm" data-sim="2">' + sim2() + '</p>' +
      '<h6>Validade e canais</h6><div class="gl4 gv">' + cp('Pontos expiram em <i>(dias)</i>', 'val') + '<div class="gcm">Canais que acumulam<span class="gsw">' + CAN.map(function (k) { return tg(k[0], k[1]); }).join('') + '</span></div></div>' +
      '<h6>Bônus <i>pontos extras creditados automaticamente, só para clientes com cadastro validado</i></h6><div class="gl4 gv">' + cp('Aniversário: pontos', 'anivp') + '<div class="gcm">&nbsp;<span class="gsw">' + tg('aniv', 'Creditar no dia do aniversário') + '</span></div></div><div class="gl4 gv">' + cp('Avaliação com foto: pontos', 'avalp') + '<div class="gcm">&nbsp;<span class="gsw">' + tg('aval', 'Creditar a cada visita ou pedido avaliado com foto ou vídeo no VUCA Food') + '</span></div></div>' +
      '<h6>Produtos excluídos <i>(não geram pontos)</i></h6><p class="gob">Taxa de serviço, gorjeta e taxa de entrega nunca geram pontos.</p>' +
      '<h6>Unidades participantes</h6><p class="gob"><u>' + ms('storefront') + 'SUA CASA</u> Cada unidade participa de um programa só.</p>' +
      '<button class="gsv" data-salva>' + ms('check') + 'Salvar programa</button></div>';
  }
  function foto(f) { return f ? '<i style="background-image:url(img/' + f + '.jpg)"></i>' : '<i>' + ms('restaurant') + '</i>'; }
  function recomp() {
    return '<div class="gtp"><button class="gnb" data-form>' + ms('add') + 'Nova recompensa</button><span>' + st.rec.length + (st.rec.length === 1 ? ' recompensa publicada' : ' recompensas publicadas') + '</span></div>' +
      (st.form ? '<div class="gbx gfm"><label class="gcm">Produto do cardápio<select class="pg-np">' + CARD.map(function (p, i) { return '<option value="' + i + '"' + (st.np === i ? ' selected' : '') + '>' + p[0] + '</option>'; }).join('') + '</select></label><label class="gcm">Custa <i>(pontos)</i><input class="pg-pt" inputmode="numeric" value="' + st.npts + '"></label><p class="geq" data-eq>' + eq() + '</p><button class="gsv" data-publica>Publicar</button></div>' : '') +
      '<div class="grw">' + (st.rec.length ? st.rec.slice().sort(function (a, b) { return a[2] - b[2]; }).map(function (r) { return '<div>' + foto(r[1]) + '<span><b>' + r[0] + '</b><small>o cliente chega gastando ' + R(r[2] / PPR) + '</small></span><em>' + N(r[2]) + ' pts</em><button data-tira="' + r[0] + '" aria-label="Tirar ' + r[0] + '">' + ms('delete') + '</button></div>'; }).join('') : '<p class="gvz">Nenhuma recompensa cadastrada. Comece com 5 a 8 produtos do cardápio.</p>') + '</div>';
  }
  function eq() { return st.npts ? 'O cliente chega a esta recompensa gastando <b>' + R(st.npts / PPR) + '</b>, perto de ' + Math.max(1, Math.ceil(st.npts / PPR / TICKET)) + (Math.ceil(st.npts / PPR / TICKET) > 1 ? ' visitas' : ' visita') + ' no ticket médio.' : 'Informe quantos pontos a recompensa custa.'; }
  function mult() {
    var bd = st.md.indexOf(Math.max.apply(null, st.md)), bc = CAN.slice().sort(function (a, b) { return st.mc[b[0]] - st.mc[a[0]]; })[0], m = Math.max(st.md[bd], st.mh, st.mc[bc[0]]), g = ganha(TICKET), x = function (v) { return '<b>' + v + 'x</b>'; };
    return '<div class="gbx gmt"><h6>Dia da semana</h6><div class="gdd">' + DIAS.map(function (d, i) { return '<button class="' + (st.md[i] > 1 ? 'on' : '') + '" data-md="' + i + '">' + d + x(st.md[i]) + '</button>'; }).join('') + '</div>' +
      '<h6>Faixa de horário</h6><div class="gdd"><button class="gw' + (st.mh > 1 ? ' on' : '') + '" data-mh>Das 14h às 16h' + x(st.mh) + '</button></div>' +
      '<h6>Canal</h6><div class="gdd">' + CAN.map(function (k) { return '<button class="gw' + (st.mc[k[0]] > 1 ? ' on' : '') + '" data-mc="' + k[0] + '">' + k[1].split(' (')[0] + x(st.mc[k[0]]) + '</button>'; }).join('') + '</div>' +
      '<p class="gob">Toque para alternar entre 1x, 2x e 3x. Quando dois multiplicadores se encontram, vale só o maior.</p>' +
      '<p class="gsm">' + ms('info') + '<span><b>Exemplo:</b> conta de ' + R(TICKET) + ' na ' + DIASL[bd] + ', às 15h, ' + bc[2] + ' → ' + N(g) + ' pts' + (m > 1 ? ' × ' + m + ' = <b>' + N(g * m) + ' pts</b>.' : '. Nenhum multiplicador em vigor.') + '</span></p></div>';
  }
  function mostra(guarda) {
    var m = tela.querySelector('.pg-m'), y = guarda && m ? m.scrollTop : 0, c = st.c;
    tela.innerHTML = '<div class="pg-rl"><b>VU<br>CA</b>' + ['storefront', 'receipt_long', 'payments', 'shopping_basket', 'groups', 'two_wheeler', 'verified', 'loyalty'].map(function (i, k) { return '<i class="' + (k === 7 ? 'on' : '') + '">' + ms(i) + '</i>'; }).join('') + '</div>' +
      '<div class="pg-b"><div class="pg-bc">CRM <span>›</span> Programa de Pontos' + (st.v === 'recomp' ? ' <span>›</span> Recompensas' : st.v === 'mult' ? ' <span>›</span> Multiplicadores' : '') + '</div><div class="pg-ab">' + ['Dashboard', 'Inteligência da Base', 'Clientes', 'Campanhas', 'Pontos', 'Leads', 'Reservas'].map(function (a) { return '<button class="' + (a === 'Pontos' ? 'on' : '') + '" data-aba="' + a + '">' + a + '</button>'; }).join('') + '</div>' +
      '<p class="pg-hd"><button data-fora="todos">← Todos os programas</button><b>' + esc(c.nome).toUpperCase() + '</b><u class="' + c.status + '">' + c.status.toUpperCase() + '</u><span><b>1</b> unidade participante · <b>' + st.rec.length + '</b> recompensas</span></p>' +
      '<div class="pg-cx"><div class="pg-sd">' + MENU.map(function (x) { return '<button class="' + (st.v === x[0] ? 'on' : '') + '" data-ir="' + x[0] + '">' + x[1] + (x[0] === 'recomp' ? '<i>' + st.rec.length + '</i>' : '') + '</button>'; }).join('') + '<button data-fora="rel">Relatórios</button></div>' +
      '<div class="pg-m">' + (st.v === 'painel' ? painel() : st.v === 'config' ? config() : st.v === 'recomp' ? recomp() : mult()) + '</div></div></div><div class="fi-av' + (st.aviso ? ' on' : '') + '">' + st.aviso + '</div>';
    m = tela.querySelector('.pg-m'); if (y) m.scrollTop = y;
    var ab = tela.querySelector('.pg-sd'), on = ab.querySelector('.on'); // celular: o menu vira abas que correm para o lado; a aba aberta fica à vista
    if (on && ab.scrollWidth > ab.clientWidth) ab.scrollLeft = on.offsetLeft - ab.offsetLeft - 14;
    passos();
  }
  function passos() {
    var f = st.fez, ord = ['chip', 'cfg', 'rec', 'mult'], cur = 0;
    while (cur < 4 && f[ord[cur]]) cur++;
    [].forEach.call(raiz.querySelectorAll('[data-passo]'), function (li, i) { li.className = (f[ord[i]] ? 'ok ' : '') + (i === (st.ver === null ? Math.min(cur, 3) : st.ver) ? 'on' : ''); });
  }
  raiz.addEventListener('click', function (e) {
    var t = e.target.closest('button,[data-passo]'); if (!t || !raiz.contains(t) || t.disabled) return;
    var d = t.dataset, guarda = true, ciclo = function (v) { return v >= 3 ? 1 : v + 1; };
    if ('passo' in d) { st.ver = +d.passo; passos(); return; }
    st.ver = null; st.aviso = '';
    if ('ir' in d) { st.v = d.ir; st.form = false; guarda = false; }
    else if ('chip' in d) { st.chip = d.chip; if (d.chip !== 'todos') st.fez.chip = 1; }
    else if ('tg' in d) st.c[d.tg] = !st.c[d.tg];
    else if ('salva' in d) { var c = st.c; if (!c.nome.trim()) c.nome = 'Clube Sua Casa'; if (c.rmax < c.rmin) c.rmax = c.rmin; st.fez.cfg = 1; aviso('Programa salvo. As regras já aparecem no Painel.'); }
    else if ('form' in d) st.form = !st.form;
    else if ('publica' in d) {
      var p = CARD[st.np];
      if (!st.npts) { aviso('Informe quantos pontos a recompensa custa.'); }
      else if (st.rec.some(function (r) { return r[0] === p[0]; })) aviso(p[0] + ' já é uma recompensa. Escolha outro produto.');
      else { st.rec.push([p[0], p[1], st.npts]); st.form = false; st.fez.rec = 1; aviso('Recompensa publicada. O cliente já vê quanto falta para trocar.'); }
    }
    else if ('tira' in d) st.rec = st.rec.filter(function (r) { return r[0] !== d.tira; });
    else if ('md' in d) { st.md[+d.md] = ciclo(st.md[+d.md]); st.fez.mult = 1; }
    else if ('mh' in d) { st.mh = ciclo(st.mh); st.fez.mult = 1; }
    else if ('mc' in d) { st.mc[d.mc] = ciclo(st.mc[d.mc]); st.fez.mult = 1; }
    else if ('aba' in d) { if (d.aba !== 'Pontos') aviso(d.aba + ' existe no CRM. Esta demonstração fica em Pontos.'); }
    else if ('fora' in d) aviso(d.fora === 'rel' ? 'No sistema, os relatórios mostram pontos emitidos, resgates e o custo das recompensas.' : 'No sistema, volta para a lista de programas. Cada loja participa de um programa só.');
    mostra(guarda);
  });
  raiz.addEventListener('input', function (e) {
    var t = e.target, c = st.c, s;
    if (t.classList.contains('pg-bu')) { st.q = t.value; var y = tela.querySelector('.pg-m').scrollTop; mostra(true); var b = tela.querySelector('.pg-bu'); b.focus(); b.setSelectionRange(b.value.length, b.value.length); tela.querySelector('.pg-m').scrollTop = y; }
    else if (t.classList.contains('pg-nm')) c.nome = t.value;
    else if (t.classList.contains('pg-in')) { c[t.dataset.k] = num(t.value, t.dataset.k === 'val' ? 3650 : 99999); s = tela.querySelector('[data-sim="1"]'); if (s) s.innerHTML = sim1(); s = tela.querySelector('[data-sim="2"]'); if (s) s.innerHTML = sim2(); }
    else if (t.classList.contains('pg-pt')) { st.npts = num(t.value, 99999); tela.querySelector('[data-eq]').innerHTML = eq(); }
  });
  raiz.addEventListener('change', function (e) {
    var t = e.target;
    if (t.classList.contains('pg-st')) { st.c.status = t.value; mostra(true); }
    else if (t.classList.contains('pg-ar')) { st.c.arr = t.value; mostra(true); }
    else if (t.classList.contains('pg-np')) st.np = +t.value;
    else if (t.classList.contains('pg-in')) t.value = st.c[t.dataset.k];
  });
  function escala() { var vw = window.innerWidth, z = vw <= 1000 ? Math.max(.8, Math.min(1.3, (vw - 44) / 800)) : Math.max(.6, Math.min(1.35, (raiz.clientWidth - 36 - 350) / 800, (window.innerHeight - 220) / 450)); raiz.style.setProperty('--z', z.toFixed(3)); }
  escala(); window.addEventListener('resize', escala);
  mostra();
})();
