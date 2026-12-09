/* CRM › Clientes para mexer: a Base de Clientes da Retaguarda, com clientes de demonstração. Usa demo-financeiro.css (moldura) */
(function () {
  var raiz = document.querySelector('.dt[data-demo="clientes"]');
  if (!raiz) return;
  var PRATOS = ['Burger picanha', 'Burger agridoce', 'Burger churrasco', 'Batata frita', 'Milkshake de chocolate', 'Brownie', 'Refrigerante lata', 'Anéis de cebola'];
  var seed = 7, rnd = function () { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  var C = [], i, faixas = [[1, 30, 9], [31, 60, 6], [61, 120, 9], [121, 365, 8], [366, 900, 16]];
  faixas.forEach(function (f) {
    for (i = 0; i < f[2]; i++) {
      var dias = Math.round(f[0] + rnd() * (f[1] - f[0])), r = rnd(), vis = dias > 365 ? 1 + Math.floor(rnd() * 6) : r < .25 ? 1 + Math.floor(rnd() * 3) : r < .6 ? 4 + Math.floor(rnd() * 6) : 10 + Math.floor(rnd() * 60);
      var tk = 38 + Math.round(rnd() * 9000) / 100, cr = rnd(), canal = cr < .68 ? 'loja' : cr < .82 ? 'delivery' : 'omni', login = rnd() < .3;
      C.push({ n: C.length + 1, dias: dias, vis: vis, tk: tk, canal: canal, login: login, end: canal !== 'loja' || rnd() < .1, acomp: rnd() < .15, pts: login && rnd() < .6 ? Math.round(rnd() * 90) * 10 + 50 : 0, p: [Math.floor(rnd() * 8), Math.floor(rnd() * 8)] });
    }
  });
  C.forEach(function (c) {
    var d = c.dias, v = c.vis;
    c.saude = d <= 60 ? 'Ativos' : d <= 120 ? 'Esfriando' : d <= 365 ? 'Perdidos' : 'Abandonados';
    c.rfm = d > 365 ? 'Sem segmento' : d <= 30 && v >= 20 ? 'Campeões' : d <= 60 && v >= 10 ? 'Clientes Leais' : d <= 60 && v >= 4 ? 'Potenciais Leais' : d <= 30 && v <= 1 ? 'Clientes Recentes' : d <= 60 ? 'Promissores' : d <= 120 && v >= 10 ? 'Não Pode Perdê-los' : d <= 120 && v >= 4 ? 'Precisam de Atenção' : d <= 120 ? 'Prestes a Dormir' : v >= 6 ? 'Em Risco' : d <= 250 ? 'Hibernando' : 'Perdidos';
    c.total = Math.round(c.tk * c.vis * 100) / 100;
    c.nome = 'Cliente Exemplo ' + ('0' + c.n).slice(-2);
  });
  C.sort(function (a, b) { return b.total - a.total; });
  var G = [
    ['SAÚDE', 'saude', [['Ativos', 'até 60 d', 'g'], ['Esfriando', '61 a 120 d', 'a'], ['Perdidos', '121 d a 1 ano', 'r'], ['Abandonados', 'mais de 1 ano', 'c']]],
    ['RFM', 'rfm', [['Campeões', '', 'o'], ['Clientes Leais', '', 'b'], ['Potenciais Leais', '', 'c'], ['Clientes Recentes', '', 'g'], ['Promissores', '', 'c'], ['Precisam de Atenção', '', 'g'], ['Não Pode Perdê-los', '', 'b'], ['Prestes a Dormir', '', 'a'], ['Em Risco', '', 'a'], ['Hibernando', '', 'a'], ['Perdidos', '', 'r'], ['Sem segmento', '', 'c']]],
    ['PERFIL', 'perfil', [['Login validado', 'app', 'b'], ['Com endereço', '', 'c'], ['Acompanhantes', 'entrou com outro cliente', 'c'], ['Com pontos', 'saldo > 0', 'c']]],
    ['CANAL', 'canal', [['Só loja', '', 'c'], ['Só delivery', 'nunca veio à loja', 'c'], ['Omni', 'loja e delivery', 'c']]]
  ];
  var tem = function (c, g, v) {
    if (g === 'saude') return c.saude === v; if (g === 'rfm') return c.rfm === v;
    if (g === 'perfil') return v === 'Login validado' ? c.login : v === 'Com endereço' ? c.end : v === 'Acompanhantes' ? c.acomp : c.pts > 0;
    return v === 'Só loja' ? c.canal === 'loja' : v === 'Só delivery' ? c.canal === 'delivery' : c.canal === 'omni';
  };
  var PASSOS = [
    ['A base separada por dias sem vir', 'Saúde põe cada cliente numa faixa: ativos até 60 dias, esfriando de 61 a 120, perdidos de 121 dias a 1 ano e abandonados há mais de 1 ano. Um toque no card filtra a lista.', 'Toque no card Esfriando.'],
    ['RFM, perfil e canal estreitam a lista', 'A análise de recência, frequência e valor separa campeões, leais, em risco e outros. Perfil e canal mostram quem tem login no app, endereço, pontos e onde compra. Os cards se combinam.', 'Toque em mais um card, de RFM, Perfil ou Canal.'],
    ['Cada cliente com o histórico dele', 'Na lista: o segmento, a última visita, o ritmo de volta, o ticket médio, o valor total, o canal e os pontos. A lupa abre o cliente.', 'Role a tela até a lista, embaixo dos cards, e toque na lupa de um cliente.'],
    ['O filtro vira público de campanha', 'O recorte salvo guarda só os filtros e se recalcula com os dados do dia. E o botão no alto cria a campanha para quem está na lista.', 'Toque nos três pontinhos e em Salvar recorte, ou em Criar campanha.']
  ];
  var st = { org: 'todos', q: '', f: {}, rec: null, menu: false, ficha: null, aviso: '', ver: null, fez: {} }, tAv;
  var ms = function (i) { return '<span class="ms f">' + i + '</span>'; };
  var R = function (v) { return 'R$ ' + v.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };
  var base = function () { var q = st.q.trim().toLowerCase(); return C.filter(function (c) { return (st.org === 'todos' || c.canal === st.org) && (!q || c.nome.toLowerCase().indexOf(q) > -1); }); };
  var lista = function () { return base().filter(function (c) { return G.every(function (g) { return !st.f[g[1]] || tem(c, g[1], st.f[g[1]]); }); }); };
  var nF = function () { return Object.keys(st.f).filter(function (k) { return st.f[k]; }).length; };

  raiz.classList.add('fi'); raiz.classList.add('fi-cel'); // fi-cel: versão de celular (v121)
  raiz.innerHTML =
    '<div class="fi-rol"><p class="fi-dica">' + ms('swipe') + 'Arraste a tela para o lado para ver tudo.</p><div class="dt-ap"><div class="fi-tela cl" role="application" aria-label="Tela de demonstração da Base de Clientes"></div></div></div>' +
    '<div class="dt-ex"><ol class="dt-ps">' + PASSOS.map(function (s, i) { return '<li data-passo="' + i + '"><b>' + s[0] + '</b><div><p>' + s[1] + '</p><p class="ac"><span class="ms f">touch_app</span><span>' + s[2] + '</span></p></div></li>'; }).join('') + '</ol>' +
    '<p class="dt-nota">Os ' + C.length + ' clientes, com nomes, valores, visitas e pontos, são de demonstração. A tela segue CRM › Clientes da Retaguarda. A divisão em segmentos RFM aqui usa uma regra simplificada, só para a demonstração; no sistema, o cálculo é o do CRM. A janela do cliente e o menu dos três pontinhos foram resumidos.</p></div>';
  var tela = raiz.querySelector('.fi-tela');
  function aviso(t) { st.aviso = t; clearTimeout(tAv); tAv = setTimeout(function () { st.aviso = ''; var a = tela.querySelector('.fi-av'); if (a) a.classList.remove('on'); }, 3400); }

  function visita(c) { var k = c.dias <= 60 ? 'g' : c.dias <= 120 ? 'a' : 'c'; return '<b class="' + k + '">' + (c.dias > 730 ? 'há mais de 2 anos' : c.dias > 365 ? 'há mais de 1 ano' : 'há ' + c.dias + (c.dias === 1 ? ' dia' : ' dias')) + '</b>'; }
  function miolo() {
    var b = base(), l = lista(), tot = l.reduce(function (s, c) { return s + c.total; }, 0), vis = l.reduce(function (s, c) { return s + c.vis; }, 0);
    return '<div class="rs"><p><b>' + l.length + (l.length === 1 ? ' cliente' : ' clientes') + '</b> · ' + R(tot) + ' em valor total · ticket médio ' + R(vis ? tot / vis : 0) + '</p><button class="cc" data-camp' + (l.length ? '' : ' disabled') + '>Criar campanha para ' + l.length + (l.length === 1 ? ' cliente' : ' clientes') + '</button>' + (nF() ? '<button class="lp" data-limpa>' + ms('close') + 'Limpar cards</button>' : '') + '<button class="mn" data-menu aria-label="Mais ações">' + ms('more_vert') + '</button>' +
      (st.menu ? '<div class="mu"><button data-salva>' + ms('bookmark') + 'Salvar recorte</button><button data-fora="csv">' + ms('download') + 'Exportar CSV</button><button data-fora="bl">' + ms('block') + 'Blacklist de campanhas</button></div>' : '') + '</div>' +
      '<p class="rb"><b>RESUMO DA BASE</b>clique em um card para filtrar</p>' +
      G.map(function (g) { return '<h6>' + g[0] + '</h6><div class="cds">' + (g[1] === 'saude' ? '<span class="cd"><small>TOTAL</small><b>' + b.length + '</b></span>' : '') + g[2].map(function (x) { var n = b.filter(function (c) { return tem(c, g[1], x[0]); }).length; return '<button class="cd' + (st.f[g[1]] === x[0] ? ' on' : '') + '" data-g="' + g[1] + '" data-v="' + x[0] + '"><small>' + x[0].toUpperCase() + (x[1] ? ' <i>' + x[1] + '</i>' : '') + '</small><b class="' + x[2] + '">' + n + '<i>' + (b.length ? (n / b.length * 100).toFixed(1).replace('.', ',') : '0') + '%</i></b></button>'; }).join('') + '</div>'; }).join('') +
      '<div class="tb"><div class="th"><span>CLIENTE</span><span>SEGMENTO</span><span>ÚLTIMA VISITA</span><span>RITMO</span><span>TICKET MÉDIO</span><span>VALOR TOTAL ↓</span><span>CANAL</span><span>PONTOS</span><span>AÇÕES</span></div>' +
      (l.length ? l.map(function (c) { return '<div class="tr"><span><b>' + c.nome + '</b><small>(00) 9****-00' + ('0' + c.n).slice(-2) + '</small></span><span><u class="sg' + (c.rfm === 'Sem segmento' ? ' s' : c.rfm === 'Campeões' ? ' o' : '') + '">' + c.rfm + '</u></span><span>' + visita(c) + '</span><span><b>' + c.vis + (c.vis === 1 ? ' visita' : ' visitas') + '</b><small>' + (c.vis === 1 ? 'primeira vez' : c.dias <= 365 ? 'a cada ' + Math.max(2, Math.round(400 / c.vis)) + ' dias' : '') + '</small></span><span>' + R(c.tk) + '</span><span><b>' + R(c.total) + '</b></span><span><u class="cn">' + (c.canal === 'loja' ? 'Loja' : c.canal === 'delivery' ? 'Delivery' : 'Omni') + '</u></span><span>' + (c.pts ? '<b>' + c.pts + ' pts</b>' : '0 pts') + '</span><span><button data-fora="zap" aria-label="Conversar">' + ms('chat') + '</button><button class="lu" data-ficha="' + c.n + '" aria-label="Abrir ' + c.nome + '">' + ms('search') + '</button></span></div>'; }).join('') : '<p class="vz">Nenhum cliente com esses filtros. Toque em Limpar cards.</p>') + '</div>';
  }
  function ficha() {
    if (!st.ficha) return '';
    var c = C.filter(function (x) { return x.n === st.ficha; })[0];
    return '<div class="cl-veu" data-fecha><div class="cl-jn"><button class="x" data-fecha aria-label="Fechar">' + ms('close') + '</button><p class="nm"><i>' + ms('person') + '</i><span><b>' + c.nome + '</b><small>(00) 9****-00' + ('0' + c.n).slice(-2) + ' · ' + (c.login ? 'login validado no app' : 'sem login no app') + '</small></span><u class="sg' + (c.rfm === 'Sem segmento' ? ' s' : c.rfm === 'Campeões' ? ' o' : '') + '">' + c.rfm + '</u></p>' +
      '<div class="kp"><span><small>ÚLTIMA VISITA</small>' + visita(c) + '</span><span><small>VISITAS</small><b>' + c.vis + '</b></span><span><small>TICKET MÉDIO</small><b>' + R(c.tk) + '</b></span><span><small>VALOR TOTAL</small><b>' + R(c.total) + '</b></span><span><small>CANAL</small><b>' + (c.canal === 'loja' ? 'Só loja' : c.canal === 'delivery' ? 'Só delivery' : 'Omni') + '</b></span><span><small>PONTOS</small><b>' + c.pts + ' pts</b></span></div>' +
      '<p class="pp"><small>PRATOS PREFERIDOS</small>' + PRATOS[c.p[0]] + (c.p[1] !== c.p[0] ? ' · ' + PRATOS[c.p[1]] : '') + '</p></div></div>';
  }
  function mostra(guarda) {
    var m = tela.querySelector('.cl-m'), y = guarda && m ? m.scrollTop : 0;
    var fx = [].map.call(tela.querySelectorAll('.cds'), function (c) { return c.scrollLeft; }); // celular: as faixas de cards ficam onde estavam
    tela.innerHTML = '<div class="cl-rl"><b>VU<br>CA</b>' + ['storefront', 'receipt_long', 'payments', 'shopping_basket', 'groups', 'two_wheeler', 'verified', 'loyalty'].map(function (i, k) { return '<i class="' + (k === 7 ? 'on' : '') + '">' + ms(i) + '</i>'; }).join('') + '</div>' +
      '<div class="cl-b"><div class="cl-bc">CRM <span>›</span> Base de Clientes</div><div class="cl-ab">' + ['Dashboard', 'Inteligência da Base', 'Clientes', 'Campanhas', 'Pontos', 'Leads', 'Reservas'].map(function (a) { return '<button class="' + (a === 'Clientes' ? 'on' : '') + '" data-aba="' + a + '">' + a + '</button>'; }).join('') + '</div>' +
      '<div class="cl-fi"><label>UNIDADE<span><u>SUA CASA ×</u></span></label><label class="fo">ORIGEM<select class="cl-or" aria-label="Origem">' + [['todos', 'TODOS'], ['loja', 'LOJA'], ['delivery', 'DELIVERY'], ['omni', 'OMNI']].map(function (o) { return '<option value="' + o[0] + '"' + (st.org === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label><label class="fb">BUSCAR<input class="cl-bu" placeholder="NOME, TELEFONE OU E-MAIL" value="' + st.q.replace(/[<>&"]/g, '') + '" aria-label="Buscar cliente"></label><label class="fr">RECORTE' + (st.rec ? '<span class="rc"><u>' + ms('bookmark') + st.rec + '</u></span>' : '<span><button data-fora="rec">+ Adicionar recorte</button></span>') + '</label></div>' +
      '<div class="cl-m">' + miolo() + '</div></div>' + ficha() + '<div class="fi-av' + (st.aviso ? ' on' : '') + '">' + st.aviso + '</div>';
    m = tela.querySelector('.cl-m'); if (y) m.scrollTop = y;
    [].forEach.call(tela.querySelectorAll('.cds'), function (c, i) { if (fx[i]) c.scrollLeft = fx[i]; });
    passos();
  }
  function passos() {
    var f = st.fez, cur = !f.saude ? 0 : !f.cruza ? 1 : !f.ficha ? 2 : 3, fim = cur === 3 && f.rec;
    [].forEach.call(raiz.querySelectorAll('[data-passo]'), function (li, i) { li.className = (i < cur || fim ? 'ok ' : '') + (i === (st.ver === null ? cur : st.ver) ? 'on' : ''); });
  }
  raiz.addEventListener('click', function (e) {
    var t = e.target.closest('button,[data-passo],[data-fecha]'); if (!t || !raiz.contains(t) || t.disabled) return;
    var d = t.dataset, guarda = true;
    if ('passo' in d) { st.ver = +d.passo; passos(); return; }
    st.ver = null;
    var eraMenu = st.menu; st.menu = false;
    if ('g' in d) { st.f[d.g] = st.f[d.g] === d.v ? null : d.v; if (d.g === 'saude') st.fez.saude = 1; else st.fez.cruza = 1; }
    else if ('limpa' in d) st.f = {};
    else if ('menu' in d) st.menu = !eraMenu;
    else if ('salva' in d) { var nomes = G.map(function (g) { return st.f[g[1]]; }).filter(Boolean); st.rec = (nomes.length ? nomes.join(' + ') : 'Toda a base') + ' (' + lista().length + ')'; st.fez.rec = 1; aviso('Recorte salvo. Ele guarda os filtros e se recalcula com os dados do dia.'); }
    else if ('camp' in d) { st.fez.rec = 1; aviso('No sistema, abre Nova campanha com estes ' + lista().length + ' clientes como público.'); }
    else if ('ficha' in d) { st.ficha = +d.ficha; st.fez.ficha = 1; }
    else if ('fecha' in d) { if (e.target.closest('.cl-jn') && !e.target.closest('.x')) return; st.ficha = null; }
    else if ('aba' in d) { if (d.aba !== 'Clientes') aviso(d.aba + ' existe no CRM. Esta demonstração fica em Clientes.'); }
    else if ('fora' in d) aviso(d.fora === 'csv' ? 'No sistema, baixa a lista filtrada em CSV.' : d.fora === 'bl' ? 'No sistema, abre a lista de quem não recebe campanhas.' : d.fora === 'zap' ? 'No sistema, abre a conversa com o cliente.' : 'No sistema, acrescenta mais filtros à lista. Aqui, use os cards.');
    mostra(guarda);
  });
  raiz.addEventListener('input', function (e) {
    if (!e.target.classList.contains('cl-bu')) return;
    st.q = e.target.value; tela.querySelector('.cl-m').innerHTML = miolo();
  });
  raiz.addEventListener('change', function (e) {
    if (!e.target.classList.contains('cl-or')) return;
    st.org = e.target.value; st.fez.cruza = st.fez.saude ? 1 : st.fez.cruza; mostra(true);
  });
  function escala() { var vw = window.innerWidth, z = vw <= 1000 ? Math.max(.8, Math.min(1.3, (vw - 44) / 800)) : Math.max(.6, Math.min(1.35, (raiz.clientWidth - 36 - 350) / 800, (window.innerHeight - 220) / 450)); raiz.style.setProperty('--z', z.toFixed(3)); }
  escala(); window.addEventListener('resize', escala);
  mostra();
})();
