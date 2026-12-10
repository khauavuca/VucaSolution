/* NPS e avaliação para mexer: a pesquisa no celular do cliente e o relatório Avaliações da Retaguarda, com visitas de demonstração. Usa a moldura de demo-financeiro.css */
(function () {
  var raiz = document.querySelector('.dt[data-demo="nps"]');
  if (!raiz) return;
  var PASSOS = [
    ['O cliente avalia no celular dele', 'No fim da visita, o cliente abre a pesquisa pelo QR Avaliação da Visita. São oito perguntas, uma por vez, com estrelas: atendimento, bebida, loja, agilidade, comida, produto e recepção.', 'Dê as estrelas de cada pergunta e toque em Próxima.'],
    ['Um comentário que só o restaurante lê', 'A última pergunta é aberta: o cliente conta o que quiser, e só o restaurante lê. É onde a reclamação chega para você, e não para a nota pública.', 'Escolha um comentário e toque em Continuar.'],
    ['A visita cai no relatório', 'Em Relatórios › Gerenciamento › Avaliações, cada visita avaliada é uma linha: cliente, mesa, turno, pagamento, a média das notas e quantas vezes ele já veio.', 'Toque em O restaurante lê e ache a visita que você acabou de avaliar.'],
    ['Achar quem saiu insatisfeito', 'O filtro Tipo separa propagadores, passivos e detratores. Detratores são as notas baixas, que pedem um retorno ao cliente.', 'Em Tipo, toque em Detratores.'],
    ['Dar o retorno e deixar registrado', 'A lupa da linha abre a visita, com as notas e o comentário. Ali você registra o retorno, e a coluna Retorno Avaliação passa de NÃO para SIM.', 'Toque na lupa de uma visita e em Registrar retorno.']
  ];
  var ms = function (i) { return '<span class="ms f">' + i + '</span>'; };
  var N = function (v) { return v.toFixed(2).replace('.', ','); };
  var TEMAS = ['Atendimento', 'Bebida', 'Loja', 'Agilidade', 'Comida', 'Produto', 'Recepção'];
  var COM = ['A comida demorou para chegar.', 'Atendimento ótimo, voltaremos.', 'O ambiente estava barulhento.'];
  /* visita: data, hora, cliente, tipo, mesa, pessoas, turno, pagamento, notas por tema, qtd de visitas, retorno, comentário */
  var V = [
    ['20/11', '12:40', 'CLIENTE EXEMPLO 1', 'MESA', '12', 2, 'DIA', 186.3, [5, 5, 5, 5, 5, 5, 5], 14, false, ''],
    ['19/11', '21:15', 'CLIENTE EXEMPLO 2', 'MESA', '4', 4, 'NOITE', 412.8, [3, 3, 4, 1, 2, 3, 2], 3, false, 'Esperamos 50 minutos pelo prato principal.'],
    ['19/11', '20:02', 'CLIENTE EXEMPLO 3', 'MESA', '9', 2, 'NOITE', 158, [4, 4, 5, 4, 4, 4, 4], 6, false, ''],
    ['18/11', '20:44', 'CLIENTE EXEMPLO 4', 'MESA', '7', 3, 'NOITE', 271.5, [4, 2, 3, 3, 4, 3, 3], 1, true, 'A bebida chegou quente.'],
    ['18/11', '13:10', 'CLIENTE EXEMPLO 5', 'BALCÃO', '-', 1, 'DIA', 24, [5, 5, 5, 5, 5, 5, 5], 22, false, ''],
    ['17/11', '19:30', 'CLIENTE EXEMPLO 6', 'MESA', '2', 2, 'NOITE', 143.9, [5, 5, 5, 4, 5, 5, 5], 9, false, 'Atendimento ótimo.']
  ];
  var st = { v: 'cli', q: 0, nt: [0, 0, 0, 0, 0, 0, 0], com: null, env: false, tipo: '', ab: null, aviso: '', ver: null, fez: {} };
  var media = function (n) { return n.reduce(function (a, b) { return a + b; }, 0) / n.length; };
  var tipo = function (m) { return m >= 4.5 ? 'P' : m >= 3.5 ? 'N' : 'D'; };

  raiz.classList.add('fi'); raiz.classList.add('np'); raiz.classList.add('fi-cel'); // fi-cel: versão de celular (v121)
  raiz.innerHTML =
    '<div class="fi-rol"><div class="np-abas"><button data-vai="cli">' + ms('star') + 'O cliente avalia</button><button data-vai="rel">' + ms('table_rows') + 'O restaurante lê</button></div><p class="fi-dica">' + ms('swipe') + 'Arraste a tela para o lado para ver tudo.</p><div class="dt-ap"><div class="fi-tela" role="application" aria-label="Avaliação de demonstração"></div></div></div>' +
    '<div class="dt-ex"><ol class="dt-ps">' + PASSOS.map(function (s, i) { return '<li data-passo="' + i + '"><b>' + s[0] + '</b><div><p>' + s[1] + '</p><p class="ac"><span class="ms f">touch_app</span><span>' + s[2] + '</span></p></div></li>'; }).join('') + '</ol>' +
    '<p class="dt-nota">Clientes, visitas, notas e comentários são de demonstração. A pesquisa segue a que abre no celular do cliente, e a lista segue o relatório Avaliações da Retaguarda, com os filtros simplificados. No sistema o cliente escreve o comentário; aqui você escolhe um pronto. Três pontos foram montados para a demonstração: a tela de agradecimento, a janela da visita com o botão de retorno, e o corte entre propagadores, passivos e detratores (média a partir de 4,5; de 3,5 a 4,4; abaixo de 3,5).</p></div>';
  var tela = raiz.querySelector('.fi-tela'), tAv;
  function aviso(t) { st.aviso = t; clearTimeout(tAv); tAv = setTimeout(function () { st.aviso = ''; var a = tela.querySelector('.fi-av'); if (a) a.classList.remove('on'); }, 2800); }
  var moldura = function (h) { return '<div class="fi-top"><i>VU<br>CA</i><b>SUA CASA</b><span>' + ms('monitoring') + ms('settings') + ms('account_circle') + '</span></div><div class="fi-sd">' + ['storefront', 'menu_book', 'paid', 'shopping_basket', 'receipt_long', 'groups', 'restaurant', 'two_wheeler', 'monitoring'].map(function (i, k) { return '<span class="' + (k === 8 ? 'on' : '') + '">' + ms(i) + '</span>'; }).join('') + '</div><div class="fi-c np-sc" data-sc>' + h + '</div>'; };

  function cliente() {
    var q = st.q, ult = q === 7, n = st.nt[q];
    var topo = '<div class="np-tp"><i>VU<br>CA</i><span><b>SUA CASA</b><small>Visita ao salão · sex., 20/11 · 13h55</small></span><button data-reinicia aria-label="Recomeçar">×</button></div>';
    if (st.env) return '<div class="np-fd"><div class="np-cd">' + topo + '<div class="np-fim">' + ms('check_circle') + '<h5>Avaliação enviada</h5><p>Média desta visita: <b>' + media(st.nt).toFixed(1).replace('.', ',') + '</b>. Ela já está no relatório do restaurante.</p><button class="pr" data-vai="rel">Ver no relatório do restaurante</button><button class="sc" data-reinicia>Avaliar outra visita</button></div></div></div>';
    var pts = '<div class="np-pt">' + [0, 1, 2, 3, 4, 5, 6, 7].map(function (k) { return '<i class="' + (k < q ? 'ok' : k === q ? 'on' : '') + '">' + (k < q && k < 7 ? st.nt[k] + '★' : k + 1) + '</i>'; }).join('') + '</div>';
    if (ult) return '<div class="np-fd"><div class="np-cd">' + topo + pts + '<small class="np-k">ÚLTIMA PERGUNTA</small><h5>Quer contar mais?</h5><div class="np-cm">' + COM.map(function (c, k) { return '<button class="' + (st.com === k ? 'on' : '') + '" data-com="' + k + '">' + c + '</button>'; }).join('') + '</div><small class="np-so">Só o restaurante lê</small><div class="np-bt"><button class="sc" data-ant>Anterior</button><button class="pr" data-envia>Continuar</button></div></div></div>';
    return '<div class="np-fd"><div class="np-cd">' + topo + pts + '<small class="np-k">PERGUNTA ' + (q + 1) + ' DE 8</small><h5>' + TEMAS[q] + '</h5><div class="np-es">' + [1, 2, 3, 4, 5].map(function (k) { return '<button class="' + (k <= n ? 'on' : '') + '" data-nota="' + k + '" aria-label="' + k + ' estrelas">' + ms('star') + '</button>'; }).join('') + '</div><small class="np-so">' + (!n ? 'Toque nas estrelas' : n === 5 ? 'Excelente!' : n + ' de 5 estrelas') + '</small><div class="np-bt">' + (q ? '<button class="sc" data-ant>Anterior</button>' : '') + '<button class="pr' + (n ? '' : ' ro') + '" data-prox>Próxima</button></div></div></div>';
  }
  function rel() {
    var l = V.filter(function (v) { return !st.tipo || tipo(media(v[8])) === st.tipo; }), tp = 0, pe = 0;
    l.forEach(function (v) { tp += v[7]; pe += v[5]; });
    return '<small class="fi-cr">Relatórios &nbsp;›&nbsp; Gerenciamento &nbsp;›&nbsp; Avaliações</small><div class="np-tb">' + ['Gorjeta', 'Fila de Espera', 'PLP', 'Avaliações', 'Estoque', 'Vendas Loja', 'Vendas Delivery', 'Tempo Médio', 'Checklist', 'Auditoria'].map(function (t) { return '<button class="' + (t === 'Avaliações' ? 'on' : '') + '"' + (t === 'Avaliações' ? '' : ' data-na') + '>' + t + '</button>'; }).join('') + '</div>' +
      '<div class="fi-fil np-f"><em>FILTROS <u>4</u></em><div><label>DATA DE<span>16/11/2026 00:00</span></label><label>DATA ATÉ<span>20/11/2026 23:59</span></label><label>DATA TIPO<span>DATA ABERTURA</span></label><label>UNIDADE<span><i>SUA CASA ×</i></span></label><label class="g2">TIPO<span class="op">' + [['', 'Todos'], ['P', 'Propagadores'], ['N', 'Passivos'], ['D', 'Detratores']].map(function (o) { return '<button class="' + (st.tipo === o[0] ? 'on' : '') + '" data-tipo="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</span></label><label class="g2">MOTIVOS NOTA BAIXA<span>SELECIONE</span></label></div></div>' +
      '<div class="fi-bx np-bx"><div class="fi-rg"><span>' + l.length + (l.length === 1 ? ' visita' : ' visitas') + '</span><span>Total Pagamentos: ' + N(tp) + '</span><span>Total Pessoas: ' + pe + '</span></div>' +
      '<div class="np-l h"><span>DATA</span><span>CLIENTE</span><span>TIPO</span><span>MESA</span><span>PESSOAS</span><span>TURNO</span><span>PAGAMENTO</span><span>NOTAS</span><span>AVALIAÇÃO</span><span>QTD. VISITA</span><span>RETORNO AVALIAÇÃO</span><span>OBS</span><span>AÇÕES</span></div>' +
      (l.length ? l.map(function (v) { var k = V.indexOf(v), m = media(v[8]), t = tipo(m); return '<div class="np-l' + (v[12] ? ' nv' : '') + '"><span>' + v[0] + '<small>' + v[1] + '</small></span><span><b>' + v[2] + '</b><small>00000000000</small></span><span>' + v[3] + '</span><span>' + v[4] + '</span><span>' + v[5] + '</span><span>' + v[6] + '</span><span>' + N(v[7]) + '</span><span class="lj">' + v[8].length + '</span><span><u class="a' + t + '">' + m.toFixed(1) + '</u></span><span>' + v[9] + '</span><span><u class="s-' + (v[10] ? 'PG' : 'VE') + '">' + (v[10] ? 'SIM' : 'NÃO') + '</u></span><span>' + (v[11] ? '<i class="ob">' + ms('chat') + '</i>' : '-') + '</span><span><button class="np-lp" data-abre="' + k + '" aria-label="Abrir visita">' + ms('search') + '</button></span></div>'; }).join('') : '<p class="np-vz">Nenhuma visita com esse filtro.</p>') + '</div>';
  }
  function janela() {
    var v = V[st.ab], m = media(v[8]);
    return '<div class="fi-veu"><div class="fi-jn np-jn"><h6>Visita de ' + v[2] + '<button data-fx aria-label="Fechar">×</button></h6><p class="np-rs"><span>' + v[0] + ' ' + v[1] + '</span><span>' + v[3] + (v[4] !== '-' ? ' ' + v[4] : '') + '</span><span>' + v[5] + (v[5] > 1 ? ' pessoas' : ' pessoa') + '</span><span>' + v[9] + 'ª visita</span><span>Média <b>' + m.toFixed(1) + '</b></span></p><div class="np-ts">' + TEMAS.map(function (t, k) { var n = v[8][k]; return '<div><span>' + t + '</span><i class="' + (n <= 2 ? 'bx' : '') + '">' + '★★★★★'.slice(0, n) + '<em>' + '★★★★★'.slice(n) + '</em></i></div>'; }).join('') + '</div>' +
      (v[11] ? '<p class="np-ob">' + ms('chat') + '<span>' + v[11] + '</span></p>' : '') + '<div class="bs">' + (v[10] ? '<span class="np-ok">' + ms('check_circle') + 'Retorno registrado</span>' : '<button class="ok" data-ret>' + ms('reply') + 'Registrar retorno</button>') + '<button data-fx>Fechar</button></div></div></div>';
  }
  function painel() {
    var f = st.fez, cur = !f.notas ? 0 : !f.env ? 1 : !f.rel ? 2 : !f.det ? 3 : 4, fim = cur === 4 && f.ret;
    [].forEach.call(raiz.querySelectorAll('[data-passo]'), function (li, i) { li.className = (i < cur || fim ? 'ok ' : '') + (i === (st.ver === null ? cur : st.ver) ? 'on' : ''); });
    [].forEach.call(raiz.querySelectorAll('.np-abas button'), function (b) { b.className = b.dataset.vai === st.v ? 'on' : ''; });
  }
  function mostra(guarda) {
    var sc = tela.querySelector('[data-sc]'), y = guarda && sc ? sc.scrollTop : 0;
    tela.innerHTML = (st.v === 'cli' ? cliente() : moldura(rel()) + (st.ab !== null ? janela() : '')) + '<div class="fi-av' + (st.aviso ? ' on' : '') + '">' + st.aviso + '</div>';
    if (y && tela.querySelector('[data-sc]')) tela.querySelector('[data-sc]').scrollTop = y;
    painel();
  }
  raiz.addEventListener('click', function (e) {
    var t = e.target.closest('button,[data-passo]'); if (!t || !raiz.contains(t)) return;
    var d = t.dataset, g = true;
    if ('passo' in d) { st.ver = +d.passo; painel(); return; }
    st.ver = null;
    if ('vai' in d) { st.v = d.vai; st.ab = null; st.aviso = ''; g = false; if (d.vai === 'rel' && st.fez.env) st.fez.rel = 1; }
    else if ('nota' in d) st.nt[st.q] = +d.nota;
    else if ('prox' in d) { if (!st.nt[st.q]) aviso('Toque nas estrelas para responder.'); else { st.q++; if (st.q === 7) st.fez.notas = 1; } }
    else if ('ant' in d) st.q = Math.max(0, st.q - 1);
    else if ('com' in d) st.com = st.com === +d.com ? null : +d.com;
    else if ('envia' in d) {
      st.env = true; st.fez.env = 1;
      V.unshift(['20/11', '13:55', 'VOCÊ (DEMONSTRAÇÃO)', 'MESA', '15', 2, 'DIA', 164.9, st.nt.slice(), 1, false, st.com === null ? '' : COM[st.com], true]);
    }
    else if ('reinicia' in d) { st.q = 0; st.nt = [0, 0, 0, 0, 0, 0, 0]; st.com = null; st.env = false; }
    else if ('tipo' in d) { st.tipo = d.tipo; if (d.tipo === 'D') st.fez.det = 1; }
    else if ('abre' in d) st.ab = +d.abre;
    else if ('fx' in d) st.ab = null;
    else if ('ret' in d) { V[st.ab][10] = true; st.fez.ret = 1; aviso('Retorno registrado nesta visita.'); }
    else if ('na' in d) aviso('Este relatório existe no sistema; nesta demonstração ele não abre.');
    mostra(g);
  });
  function escala() { var vw = window.innerWidth, z = vw <= 1000 ? Math.max(.8, Math.min(1.3, (vw - 44) / 800)) : Math.max(.6, Math.min(1.35, (raiz.clientWidth - 36 - 350) / 800, (window.innerHeight - 220) / 450)); raiz.style.setProperty('--z', z.toFixed(3)); }
  escala(); window.addEventListener('resize', escala);
  mostra();
})();
