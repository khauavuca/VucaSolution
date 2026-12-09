/* RH para mexer: Colaboradores, Calendário e Férias da Retaguarda, com pessoas de demonstração. Usa a moldura de demo-financeiro.css */
(function () {
  var raiz = document.querySelector('.dt[data-demo="rh"]');
  if (!raiz) return;
  var PASSOS = [
    ['A ficha de cada pessoa da equipe', 'A lista de Colaboradores mostra o cargo, o regime, onde e em que turno a pessoa trabalha, o aniversário e o status. Em Contrato / Exame, quantos dias faltam para o fim da experiência e para o próximo exame.', 'Filtre por status ou por cargo.'],
    ['Contratar sem preencher a ficha inteira', 'Adicionar abre a ficha completa. O Cadastro Rápido pede só o básico e a pessoa já entra na lista.', 'Toque em Cadastro Rápido e salve.'],
    ['A escala do mês, dia a dia', 'No Calendário, quem trabalha em cada dia. As cores seguem a legenda: escala, folga, atestado, falta, férias, trabalhado e freelancer. Folga, trabalho e atestado são lançados direto daqui.', 'Toque em Calendário, no alto, e lance uma folga.'],
    ['Férias vencidas antes de virar problema', 'Em Férias, o filtro separa as vencidas, as programadas e as que já foram enviadas ao financeiro.', 'Toque em Férias, no alto, e marque vencidas.'],
    ['Programar as férias', 'Cada férias fica com o início, o fim e os dias de gozo.', 'Toque em Adicionar, escolha o colaborador e as datas e salve.']
  ];
  var ms = function (i) { return '<span class="ms f">' + i + '</span>'; };
  /* id, nome, cargo, regime, turno, nasc, dias p/ fim da experiência (0 = efetivo), dias p/ exame, status */
  var C = [
    [101, 'ANA EXEMPLO', 'GERENTE', 'CLT', 'INTERMEDIÁRIO', '14/03', 0, 212, 'ATIVO'],
    [102, 'BRUNO EXEMPLO', 'GARÇOM', 'CLT', 'NOITE', '02/08', 0, 95, 'ATIVO'],
    [103, 'CARLA EXEMPLO', 'GARÇOM', 'CLT', 'NOITE', '27/11', 38, 327, 'ATIVO'],
    [104, 'DIEGO EXEMPLO', 'COZINHEIRO', 'CLT', 'NOITE', '19/01', 0, 12, 'ATIVO'],
    [105, 'ELISA EXEMPLO', 'COZINHEIRO', 'CLT', 'DIA', '06/06', 0, 150, 'LICENÇA'],
    [106, 'FÁBIO EXEMPLO', 'CAIXA', 'CLT', 'NOITE', '30/09', 71, 294, 'ATIVO'],
    [107, 'GABI EXEMPLO', 'GARÇOM', 'FREELANCER', 'NOITE', '11/12', 0, 0, 'ATIVO'],
    [108, 'HUGO EXEMPLO', 'CAIXA', 'CLT', 'DIA', '23/05', 0, 0, 'INATIVO']
  ];
  var TIPOS = { E: ['ESCALA', '#5b5b5b'], F: ['FOLGA', '#c9c9c9'], A: ['ATESTADO', '#f59e0b'], X: ['FALTA', '#ef1c1c'], R: ['FÉRIAS', '#7e0f86'], T: ['TRABALHADO', '#0f7a12'], L: ['FREELANCER', '#f312e6'] };
  var ESC = [0, 1, 2, 3, 5].map(function (k) { return C[k]; });
  var st = { v: 'col', fs: 'ATIVO', fc: '', jn: null, f: {}, cal: {}, fer: 'programadas', aviso: '', ver: null, fez: {},
    ferias: [['DIEGO EXEMPLO', '07/12/2026', '21/12/2026', 15, 'programadas'], ['ANA EXEMPLO', '04/01/2027', '02/02/2027', 30, 'programadas'], ['BRUNO EXEMPLO', '', '', 0, 'vencidas', 'período vencido há 42 dias'], ['FÁBIO EXEMPLO', '03/11/2026', '17/11/2026', 15, 'enviadas']] };

  raiz.classList.add('fi'); raiz.classList.add('rh'); raiz.classList.add('fi-cel'); // fi-cel: versão de celular (v121)
  raiz.innerHTML =
    '<div class="fi-rol"><div class="rh-abas"><button data-vai="col">' + ms('badge') + 'Colaboradores</button><button data-vai="cal">' + ms('calendar_month') + 'Calendário</button><button data-vai="fer">' + ms('beach_access') + 'Férias</button></div><p class="fi-dica">' + ms('swipe') + 'Arraste a tela para o lado para ver tudo.</p><div class="dt-ap"><div class="fi-tela" role="application" aria-label="RH de demonstração"></div></div></div>' +
    '<div class="dt-ex"><ol class="dt-ps">' + PASSOS.map(function (s, i) { return '<li data-passo="' + i + '"><b>' + s[0] + '</b><div><p>' + s[1] + '</p><p class="ac"><span class="ms f">touch_app</span><span>' + s[2] + '</span></p></div></li>'; }).join('') + '</ol>' +
    '<p class="dt-nota">Todas as pessoas, datas e escalas são de demonstração. As telas seguem Colaboradores, Calendário e Férias da Retaguarda, com os filtros simplificados; as janelas de Cadastro Rápido, de lançamento no calendário e de programar férias foram montadas com botões no lugar dos campos.</p></div>';
  var tela = raiz.querySelector('.fi-tela'), tAv;
  function aviso(t) { st.aviso = t; clearTimeout(tAv); tAv = setTimeout(function () { st.aviso = ''; var a = tela.querySelector('.fi-av'); if (a) a.classList.remove('on'); }, 2400); }
  var op = function (itens, sel, attr) { return '<span class="op">' + itens.map(function (x) { return '<button class="' + (x[0] === sel ? 'on' : '') + '" data-' + attr + '="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</span>'; };
  var moldura = function (h) { return '<div class="fi-top"><i>VU<br>CA</i><b>SUA CASA</b><span>' + ms('monitoring') + ms('settings') + ms('account_circle') + '</span></div><div class="fi-sd">' + ['storefront', 'menu_book', 'paid', 'shopping_basket', 'receipt_long', 'groups', 'restaurant', 'two_wheeler', 'monitoring'].map(function (i, k) { return '<span class="' + (k === 5 ? 'on' : '') + '">' + ms(i) + '</span>'; }).join('') + '</div><div class="fi-c rh-sc" data-sc>' + h + '</div>'; };

  function col() {
    var L = C.filter(function (c) { return c[8] === st.fs && (!st.fc || c[2] === st.fc); });
    return '<small class="fi-cr">RH &nbsp;›&nbsp; Colaboradores</small><div class="rh-tb">' + ['Colaboradores', 'Salário Base', 'Avaliações LQ', 'Avaliações 360', 'Anexos Gerais', 'Avisos', 'Atestados'].map(function (a, i) { return '<button class="' + (i ? '' : 'on') + '" data-' + (i ? 'na' : 'x') + '>' + a + '</button>'; }).join('') + '</div>' +
      '<div class="fi-bt"><button data-na2>+ Adicionar</button><button class="esc" data-abre="rap">+ Cadastro Rápido</button></div>' +
      '<div class="fi-fil rh-f"><em>FILTROS <u>2</u></em><div><label>UNIDADE REGISTRO<span><i>SUA CASA ×</i></span></label><label>STATUS' + op([['ATIVO', 'ATIVO'], ['INATIVO', 'INATIVO'], ['LICENÇA', 'LICENÇA']], st.fs, 'fs') + '</label><label>CARGO' + op([['', 'TODOS'], ['GARÇOM', 'GARÇOM'], ['COZINHEIRO', 'COZINHEIRO'], ['CAIXA', 'CAIXA']], st.fc, 'fc') + '</label></div></div>' +
      '<div class="fi-bx rh-bx"><div class="fi-rg"><span>' + L.length + (L.length === 1 ? ' colaborador' : ' colaboradores') + '</span></div><div class="rh-l h"><span>ID</span><span>FOTO</span><span>COLABORADOR</span><span>CARGO</span><span>TRABALHA</span><span>NASC.</span><span>CONTRATO / EXAME</span><span>STATUS</span><span>AÇÕES</span></div>' +
      (L.length ? L.map(function (c) { return '<div class="rh-l"><span><i>' + c[0] + '</i></span><span><u class="ft">' + c[1][0] + '</u></span><span><b>' + c[1] + '</b></span><span>' + c[2] + '<small>' + c[3] + '</small></span><span>SUA CASA<small>' + c[4] + '</small></span><span>' + c[5] + '</span><span>' + (c[6] ? '<em class="' + (c[6] < 45 ? 'al' : '') + '">' + ms('work_history') + c[6] + ' dias de experiência</em>' : '') + (c[7] ? '<em class="' + (c[7] < 30 ? 'al' : '') + '">' + ms('medical_services') + c[7] + ' dias para o exame</em>' : '') + (!c[6] && !c[7] ? '-' : '') + '</span><span><u class="s-' + (c[8] === 'ATIVO' ? 'PG' : c[8] === 'LICENÇA' ? 'AV' : 'VE') + '">' + c[8] + '</u></span><span>' + ms('more_vert') + '</span></div>'; }).join('') : '<p class="rh-vz">Nenhum colaborador com este filtro.</p>') + '</div>';
  }
  function tipoDia(c, d) {
    var k = c[0] + '-' + d; if (st.cal[k]) return st.cal[k];
    var dow = (d - 1) % 7, i = ESC.indexOf(c);
    if (c[0] === 104 && d >= 23) return 'R';
    if (dow === (i + 1) % 7) return 'F';
    if (d < 20) return c[0] === 103 && d === 12 ? 'X' : c[0] === 102 && (d === 17 || d === 18) ? 'A' : 'T';
    return 'E';
  }
  function cal() {
    var h = '<small class="fi-cr">Gerenciamento &nbsp;›&nbsp; Calendário</small><div class="fi-fil rh-f"><em>FILTROS <u>2</u></em><div><label>UNIDADE<span><i>SUA CASA ×</i></span></label><label>TURNO<span>SELECIONE</span></label><label>CARGO<span>SELECIONE</span></label></div>' +
      '<p class="rh-lg">Legenda: ' + Object.keys(TIPOS).map(function (k) { return '<u style="background:' + TIPOS[k][1] + '">' + TIPOS[k][0] + '</u>'; }).join('') + '</p></div>' +
      '<div class="fi-bt"><button data-abre="F">+ Folga</button><button data-abre="T">+ Trabalho</button><button data-abre="A">+ Atestado</button></div>' +
      '<div class="fi-bx rh-bx"><h6 class="rh-mes">novembro de 2026</h6><div class="rh-cal">' + ['dom.', 'seg.', 'ter.', 'qua.', 'qui.', 'sex.', 'sáb.'].map(function (d) { return '<b>' + d + '</b>'; }).join('');
    for (var d = 1; d <= 35; d++) {
      h += '<div class="' + (d === 20 ? 'hj' : '') + (d > 30 ? ' fo' : '') + '">';
      if (d <= 30) {
        h += '<i>' + d + '</i>' + ESC.map(function (c) { var t = tipoDia(c, d); return '<u style="background:' + TIPOS[t][1] + '"' + (t === 'F' ? ' class="cz"' : '') + '>' + c[1].split(' ')[0] + '</u>'; }).join('');
        if ((d - 1) % 7 >= 5) h += '<u style="background:' + TIPOS.L[1] + '">GABI</u>';
      }
      h += '</div>';
    }
    return h + '</div></div>';
  }
  function fer() {
    var L = st.ferias.filter(function (f) { return f[4] === st.fer; });
    return '<small class="fi-cr">RH &nbsp;›&nbsp; Férias</small><div class="fi-bt"><button data-abre="fer">+ Adicionar</button></div>' +
      '<div class="fi-fil rh-f"><em>FILTROS <u>4</u></em><div><label>BUSCA<span></span></label><label>UNIDADE<span>SUA CASA</span></label><label>FÉRIAS<span class="rh-rd">' + [['vencidas', 'vencidas'], ['programadas', 'programadas'], ['enviadas', 'enviadas ao financeiro']].map(function (x) { return '<button class="' + (st.fer === x[0] ? 'on' : '') + '" data-fer="' + x[0] + '"><i></i>' + x[1] + '</button>'; }).join('') + '</span></label></div></div>' +
      '<div class="fi-bx rh-bx"><div class="fi-rg"><span>' + L.length + (L.length === 1 ? ' registro' : ' registros') + '</span></div><div class="rh-l fe h"><span>COLABORADOR</span><span>UNIDADE</span><span>INÍCIO</span><span>FIM</span><span>GOZO</span><span>OBSERVAÇÕES</span><span>AÇÕES</span></div>' +
      (L.length ? L.map(function (f) { return '<div class="rh-l fe am"><span><b>' + f[0] + '</b></span><span>SUA CASA</span><span>' + (f[1] || '-') + '</span><span>' + (f[2] || '-') + '</span><span>' + (f[3] ? f[3] + ' dias' : '-') + '</span><span>' + (f[5] || '') + '</span><span class="ac">' + ms('add') + ms('edit') + ms('close') + '</span></div>'; }).join('') : '<p class="rh-vz">Nenhum registro.</p>') + '</div>';
  }
  var chips = function (rot, campo, itens) { return '<label>' + rot + '<span class="op">' + itens.map(function (x) { return '<button class="' + (st.f[campo] === x ? 'on' : '') + '" data-cp="' + campo + '" data-v="' + x + '">' + x + '</button>'; }).join('') + '</span></label>'; };
  function janela() {
    var j = st.jn, t, c;
    if (j === 'rap') { t = 'Cadastro Rápido'; c = '<label>Nome<span class="ro">IGOR EXEMPLO</span></label>' + chips('Cargo', 'cargo', ['GARÇOM', 'COZINHEIRO', 'CAIXA']) + chips('Turno', 'turno', ['DIA', 'NOITE']) + chips('Regime de contratação', 'reg', ['CLT', 'FREELANCER']); }
    else if (j === 'fer') { t = 'Programar férias'; c = chips('Colaborador', 'quem', ['BRUNO EXEMPLO', 'CARLA EXEMPLO', 'FÁBIO EXEMPLO']) + chips('Início', 'ini', ['01/12/2026', '15/12/2026', '04/01/2027']) + chips('Dias de gozo', 'dias', ['10', '15', '20', '30']); }
    else { t = 'Lançar ' + TIPOS[j][0].toLowerCase(); c = chips('Colaborador', 'quem', ESC.map(function (x) { return x[1]; })) + chips('Dia', 'dia', ['21/11', '22/11', '23/11', '24/11', '25/11', '26/11', '27/11']); }
    return '<div class="fi-veu"><div class="fi-jn rh-jn"><h6>' + t + '<button data-canc aria-label="Fechar">×</button></h6><div class="rh-cp">' + c + '</div><div class="bs"><button class="ok" data-salva>' + ms('check') + 'Salvar</button><button data-canc>Cancelar</button></div></div></div>';
  }
  function painel() {
    var f = st.fez, cur = !f.fil ? 0 : !f.rap ? 1 : !f.cal ? 2 : !f.venc ? 3 : 4, fim = cur === 4 && f.fer;
    [].forEach.call(raiz.querySelectorAll('[data-passo]'), function (li, i) { li.className = (i < cur || fim ? 'ok ' : '') + (i === (st.ver === null ? cur : st.ver) ? 'on' : ''); });
    [].forEach.call(raiz.querySelectorAll('.rh-abas button'), function (b) { b.className = b.dataset.vai === st.v ? 'on' : ''; });
  }
  function mostra(guarda) {
    var sc = tela.querySelector('[data-sc]'), y = guarda && sc ? sc.scrollTop : 0;
    tela.innerHTML = moldura(st.v === 'col' ? col() : st.v === 'cal' ? cal() : fer()) + (st.jn ? janela() : '') + '<div class="fi-av' + (st.aviso ? ' on' : '') + '">' + st.aviso + '</div>';
    if (y) tela.querySelector('[data-sc]').scrollTop = y;
    painel();
  }
  function salva() {
    var j = st.jn, f = st.f;
    if (j === 'rap') {
      if (!f.cargo || !f.turno || !f.reg) return aviso('Escolha o cargo, o turno e o regime.');
      if (C.some(function (c) { return c[0] === 109; })) return aviso('IGOR EXEMPLO já está na lista.');
      C.push([109, 'IGOR EXEMPLO', f.cargo, f.reg, f.turno, '-', f.reg === 'CLT' ? 90 : 0, 0, 'ATIVO']); st.fs = 'ATIVO'; st.fc = ''; st.fez.rap = 1; aviso('IGOR EXEMPLO entrou na lista de colaboradores.');
    } else if (j === 'fer') {
      if (!f.quem || !f.ini || !f.dias) return aviso('Escolha o colaborador, o início e os dias.');
      var p = f.ini.split('/'), dt = new Date(+p[2], +p[1] - 1, +p[0] + (+f.dias) - 1), z = function (n) { return (n < 10 ? '0' : '') + n; };
      st.ferias = st.ferias.filter(function (x) { return !(x[0] === f.quem && x[4] === 'vencidas'); });
      st.ferias.push([f.quem, f.ini, z(dt.getDate()) + '/' + z(dt.getMonth() + 1) + '/' + dt.getFullYear(), +f.dias, 'programadas']); st.fer = 'programadas'; st.fez.fer = 1; aviso('Férias de ' + f.quem + ' programadas.');
    } else {
      if (!f.quem || !f.dia) return aviso('Escolha o colaborador e o dia.');
      var c = C.filter(function (x) { return x[1] === f.quem; })[0]; st.cal[c[0] + '-' + (+f.dia.slice(0, 2))] = j; st.fez.cal = 1; aviso(TIPOS[j][0][0] + TIPOS[j][0].slice(1).toLowerCase() + ' de ' + f.quem + ' lançada em ' + f.dia + '.');
    }
    st.jn = null;
  }
  raiz.addEventListener('click', function (e) {
    var t = e.target.closest('button,[data-passo]'); if (!t || !raiz.contains(t)) return;
    var d = t.dataset;
    if ('passo' in d) { st.ver = +d.passo; painel(); return; }
    st.ver = null; var g = true;
    if ('vai' in d) { st.v = d.vai; st.jn = null; st.aviso = ''; g = false; }
    else if ('fs' in d) { st.fs = d.fs; if (d.fs !== 'ATIVO') st.fez.fil = 1; }
    else if ('fc' in d) { st.fc = d.fc; if (d.fc) st.fez.fil = 1; }
    else if ('abre' in d) { st.jn = d.abre; st.f = {}; }
    else if ('cp' in d) st.f[d.cp] = d.v;
    else if ('canc' in d) st.jn = null;
    else if ('salva' in d) salva();
    else if ('fer' in d) { st.fer = d.fer; if (d.fer === 'vencidas') st.fez.venc = 1; }
    else if ('na' in d) aviso('Esta aba existe no sistema; nesta demonstração só Colaboradores abre.');
    else if ('na2' in d) aviso('Adicionar abre a ficha completa; aqui, use o Cadastro Rápido.');
    mostra(g);
  });
  function escala() { var vw = window.innerWidth, z = vw <= 1000 ? Math.max(.8, Math.min(1.3, (vw - 44) / 800)) : Math.max(.6, Math.min(1.35, (raiz.clientWidth - 36 - 350) / 800, (window.innerHeight - 220) / 450)); raiz.style.setProperty('--z', z.toFixed(3)); }
  escala(); window.addEventListener('resize', escala);
  mostra();
})();
