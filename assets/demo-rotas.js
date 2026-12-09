/* Roteirização para mexer: Rotas › Gerenciar rotas do Delivery 2.0 e o app do entregador, com pedidos de demonstração. Usa a moldura de demo-financeiro.css */
(function () {
  var raiz = document.querySelector('.dt[data-demo="rotas"]');
  if (!raiz) return;
  var PASSOS = [
    ['A rota abre sozinha e espera', 'O primeiro pedido de entrega abre uma rota, que espera cinco minutos por outros. Um pedido do outro lado da loja não entra nela: o limite de desvio abre outra rota.', 'Na faixa tracejada, faça chegar dois pedidos.'],
    ['Cada pedido na rota que menos aumenta o caminho', 'O pedido novo entra na rota que menos cresce para recebê-lo, e não na mais antiga. O pedido distante abre a própria rota, com espera menor, e não prende os pedidos perto.', 'Faça chegar os outros três pedidos e leia o aviso de cada um.'],
    ['A rota fecha pelo máximo ou pelo tempo', 'Com o máximo de pedidos, a rota fecha na hora. As outras fecham quando a espera acaba. Fechada, as paradas ficam na ordem do melhor trajeto, contando a volta para a loja.', 'Toque em Fechar agora numa rota, ou em Passa o tempo de espera.'],
    ['O entregador recebe a rota pronta', 'A rota pronta vai para o entregador que está na fila, perto da loja. No app, ele vê as paradas na ordem do trajeto e confirma cada entrega; a loja acompanha.', 'Toque em Entregador chega na loja e, no app, confirme as entregas.']
  ];
  var ms = function (i) { return '<span class="ms f">' + i + '</span>'; };
  var KM = function (v) { return v.toFixed(1).replace('.', ','); };
  var LOJA = [236, 206], COR = ['#0284c7', '#dc2626', '#7c3aed', '#0d9488', '#ca8a04'];
  /* pedido: x, y, bairro, km sozinho, rota alvo, km da rota com ele, aviso */
  var PED = [
    [150, 176, 'Setor Exemplo Oeste', .8, 0, .8, 'O primeiro pedido abre a Rota 1. Ela espera 5 minutos por outros pedidos.'],
    [330, 150, 'Setor Exemplo Leste', 1.4, 1, 1.4, 'Fica do outro lado da loja. Juntar deixaria um cliente com o caminho muito maior: o limite de desvio abre a Rota 2.'],
    [396, 76, 'Centro Exemplo', 2.6, 1, 2.2, 'Entrou na Rota 2: é a que menos aumenta o caminho.'],
    [452, 330, 'Bairro Exemplo Distante', 5.6, 2, 5.6, 'A mais de 5 km da loja: é um pedido distante. Abre a própria rota, que espera só 2 minutos, e não prende os outros.'],
    [318, 214, 'Setor Exemplo Sul', 1.9, 1, 3.8, 'Entrou na Rota 2, que chegou a 3 pedidos, o máximo. Ela fecha na hora.']
  ];
  var ORD = { 1: [4, 1, 2] };
  var st;
  function zera() { st = { n: 0, rotas: [], ver: st ? st.ver : null, vista: 'loja', aviso: '', fez: st ? st.fez : {}, perto: false, app: null, hoje: 0, sel: null }; }
  zera();
  var num = function (k) { return 1606298 + k; };
  var rel = function (s) { return ('0' + Math.floor(s / 60)).slice(-2) + ':' + ('0' + s % 60).slice(-2); };

  raiz.classList.add('fi'); raiz.classList.add('fi-cel'); // fi-cel: versão de celular (v121)
  raiz.innerHTML =
    '<div class="fi-rol"><p class="fi-dica">' + ms('swipe') + 'Arraste a tela para o lado para ver tudo.</p><div class="dt-ap"><div class="fi-tela dq rt" role="application" aria-label="Rotas de demonstração"></div></div></div>' +
    '<div class="dt-ex"><ol class="dt-ps">' + PASSOS.map(function (s, i) { return '<li data-passo="' + i + '"><b>' + s[0] + '</b><div><p>' + s[1] + '</p><p class="ac"><span class="ms f">touch_app</span><span>' + s[2] + '</span></p></div></li>'; }).join('') + '</ol>' +
    '<p class="dt-nota">Pedidos, endereços, distâncias e taxas são de demonstração, com a regra do exemplo: máximo de 3 pedidos, espera de 5 minutos, pedido distante a partir de 5 km e fila de entregadores a até 2000 m da loja. A tela segue Rotas › Gerenciar rotas do Delivery 2.0; o mapa e o traçado são um desenho, não o mapa do sistema. A faixa tracejada não existe no sistema: ela faz o pedido chegar, o tempo passar e o entregador chegar. No app do entregador, a tela de confirmar cada parada é uma montagem.</p></div>';
  var tela = raiz.querySelector('.fi-tela'), tAv;
  function aviso(t) { st.aviso = t; clearTimeout(tAv); tAv = setTimeout(function () { st.aviso = ''; var a = tela.querySelector('.fi-av'); if (a) a.classList.remove('on'); }, 5200); }

  function fecha(r) { r.s = 'pronta'; if (ORD[r.id] && r.p.length === 3) r.p = ORD[r.id].slice(); st.fez.fechou = 1; }
  function mapa() {
    var ruas = '';
    for (var i = -3; i < 12; i++) ruas += '<path d="M' + (i * 52 - 40) + ' 0 L' + (i * 52 + 110) + ' 400"/><path d="M0 ' + (i * 46 + 30) + ' L520 ' + (i * 46 - 40) + '"/>';
    var linhas = st.rotas.filter(function (r) { return r.s !== 'esp'; }).map(function (r) {
      return '<polyline points="' + [LOJA].concat(r.p.map(function (k) { return [PED[k][0], PED[k][1]]; })).map(function (p) { return p.join(','); }).join(' ') + '" fill="none" stroke="' + COR[r.id] + '" stroke-width="' + (st.sel === r.id ? 3.2 : 2) + '" stroke-linejoin="round" stroke-dasharray="' + (r.s === 'fim' ? '3 3' : '') + '" opacity="' + (r.s === 'fim' ? .45 : 1) + '"/>';
    }).join('');
    var pinos = '';
    for (var k = 0; k < st.n; k++) {
      var r = st.rotas.filter(function (x) { return x.p.indexOf(k) > -1; })[0];
      pinos += '<g transform="translate(' + PED[k][0] + ',' + PED[k][1] + ')"><rect x="-21" y="-7" width="42" height="14" rx="3" fill="' + (r && r.ent && r.ent.indexOf(k) > -1 ? '#d4d4d8' : '#fff') + '" stroke="' + (r ? COR[r.id] : '#a1a1aa') + '" stroke-width="1.3"/><text y="2.6" text-anchor="middle" font-size="7.2" font-weight="600" fill="#27272a">' + num(k) + '</text></g>';
    }
    var moto = st.perto ? '<g transform="translate(' + (LOJA[0] + 16) + ',' + (LOJA[1] - 15) + ')"><circle r="7" fill="#0d9488"/><text y="2.6" text-anchor="middle" font-size="7" fill="#fff" font-weight="700">E</text></g>' : '';
    return '<svg viewBox="0 0 520 400" preserveAspectRatio="xMidYMid slice"><rect width="520" height="400" fill="#eef0f2"/><path d="M60 -10 Q40 200 90 410" stroke="#bcd9f5" stroke-width="9" fill="none"/><ellipse cx="300" cy="120" rx="34" ry="46" fill="#d5ecd2"/><g stroke="#fff" stroke-width="3.2">' + ruas + '</g><path d="M0 60 Q260 20 520 110" stroke="#dcdfe4" stroke-width="7" fill="none"/>' + linhas +
      '<g transform="translate(' + LOJA[0] + ',' + LOJA[1] + ')"><circle r="8" fill="#18181b"/><path d="M-4 -2h8v5h-8zM-5 -4h10v2h-10z" fill="#fff"/></g>' + moto + pinos + '</svg>';
  }
  function cartao(r) {
    var peds = '<p class="pd">' + ms('receipt_long') + r.p.map(function (k) { return '#' + num(k); }).join(', ') + '</p>';
    var pe = '<p class="km">' + ms('schedule') + r.min + 'm &nbsp;' + ms('route') + '≈ ' + KM(r.km) + ' km</p>';
    var c = '<div class="rt-cd' + (st.sel === r.id ? ' on' : '') + '" data-sel="' + r.id + '" style="--c:' + COR[r.id] + '"><div class="t"><b>Rota ' + (4093 + r.id) + '</b>';
    if (r.s === 'esp') c += '<span>' + r.p.length + ' de 3 pedidos</span></div><p class="tp">' + ms('schedule') + rel(r.t) + '</p><i class="br"><i style="width:' + Math.round(100 - r.t / r.t0 * 100) + '%"></i></i>' + peds + '<div class="pe">' + pe + '<button data-fecha="' + r.id + '">' + ms('check') + 'Fechar agora</button></div>';
    else if (r.s === 'pronta') c += '<span>' + r.p.length + (r.p.length === 1 ? ' pedido' : ' pedidos') + '</span><em>Sem entregador</em></div><u>Melhor trajeto</u><p class="al">Rota pronta · Aguardando entregador a até 2000 m da loja</p>' + peds + '<div class="pe">' + pe + ms('send') + '</div>';
    else c += '<span>' + r.p.length + (r.p.length === 1 ? ' pedido' : ' pedidos') + '</span><em class="vd">Entregador Exemplo</em></div><u>Melhor trajeto</u>' + (r.s === 'and' ? '<p class="al vd">' + r.ent.length + ' de ' + r.p.length + ' entregues</p>' : '') + peds + '<div class="pe">' + pe + '</div>';
    return c + '</div>';
  }
  function grupo(nome, l, cor) { return '<div class="rt-g"><h6>' + nome + '<b' + (cor ? ' style="background:' + cor + ';color:#fff"' : '') + '>' + l.length + '</b>' + ms('expand_less') + '</h6>' + (l.length ? l.map(cartao).join('') : '<p class="vz">Nenhuma rota por aqui.</p>') + '</div>'; }
  function loja() {
    var R = st.rotas, ag = R.filter(function (r) { return r.s === 'esp' || r.s === 'pronta'; }), an = R.filter(function (r) { return r.s === 'and'; }), fi = R.filter(function (r) { return r.s === 'fim'; });
    var semRota = st.n - R.reduce(function (a, r) { return a + r.p.length; }, 0), emR = an.reduce(function (a, r) { return a + r.p.length - r.ent.length; }, 0), fin = R.reduce(function (a, r) { return a + (r.ent ? r.ent.length : 0); }, 0);
    var ct = function (c, n, t) { return '<span><b style="background:' + c + '">' + n + '</b>' + t + '</span>'; };
    return '<div class="rt-l"><div class="ab"><button data-nao="Nova rota monta a rota à mão: escolher os pedidos no mapa, arrastar as paradas e despachar.">Nova rota</button><button class="on">Gerenciar rotas</button><button data-nao="Visão geral não está nesta demonstração.">Visão geral</button></div>' +
      '<div class="ls" data-sc><span class="pq">' + ms('search') + 'Pesquisar Nº do pedido ou cliente</span>' + grupo('Aguardando entregador', ag) + grupo('Em andamento', an, '#0d9488') + grupo('Finalizadas', fi) + '</div>' +
      '<div class="dp"><div><b>Despacho automático</b><small>Ligado</small></div><p>' + ms('sports_motorsports') + (st.perto && !an.length ? 1 : 0) + ' Disponíveis &nbsp;<i>' + an.length + '</i> Com rota</p></div></div>' +
      '<div class="rt-mp">' + mapa() + '<div class="ct">' + ct('#ea580c', st.n - emR - fin, 'Em produção') + ct('#65a30d', R.filter(function (r) { return r.s === 'pronta'; }).length, 'Aguardando entregador') + ct('#0d9488', emR, 'Em rota') + ct('#71717a', fin, 'Finalizados') + '</div></div>';
  }
  function app() {
    var r = st.app !== null ? st.rotas[st.app.r] : null, h;
    var mini = '<div class="mp"><svg viewBox="0 0 200 150" preserveAspectRatio="xMidYMid slice"><rect width="200" height="150" fill="#f1f2f4"/><g stroke="#dfe2e7" stroke-width="5"><path d="M-10 30L210 70M-10 100L210 140M40 -10L80 160M130 -10L170 160"/></g><circle cx="' + (st.perto ? 100 : 30) + '" cy="' + (st.perto ? 62 : 120) + '" r="7" fill="#1d4ed8" stroke="#fff" stroke-width="2"/><g transform="translate(108,50)"><circle r="8" fill="#18181b"/><path d="M-4 -2h8v5h-8zM-5 -4h10v2h-10z" fill="#fff"/></g></svg><span class="on">' + (!r ? '<i></i>Online · procurando rotas' : '') + '</span></div>';
    if (!r) h = mini + '<div class="fo"><h5>Procurando rotas<u>ONLINE</u></h5><p>A próxima rota chega aqui, com som e vibração.' + (st.perto ? '' : ' Agora ele está longe da loja: a fila só aceita entregador a até 2000 m.') + '</p><div class="rs"><span>Hoje<b>' + st.hoje + ' entregas</b></span><span>Taxas<b>R$ ' + (st.hoje * 3.5).toFixed(2).replace('.', ',') + '</b></span></div><div class="pa">' + ms('pause') + 'Fazer uma pausa</div></div>';
    else {
      var par = r.p.map(function (k, i) {
        var ok = r.ent.indexOf(k) > -1;
        return '<div class="pr' + (ok ? ' ok' : '') + '"><b>' + (ok ? '✓' : i + 1) + '</b><div><strong>Cliente Exemplo ' + 'ABCDE'[k] + '</strong><small>' + PED[k][2] + ' · #' + num(k) + '</small></div>' + (st.app.ok && !ok && r.p.filter(function (x) { return r.ent.indexOf(x) < 0; })[0] === k ? '<button data-ent="' + k + '">Confirmar entrega</button>' : '<i>R$ 3,50</i>') + '</div>';
      }).join('');
      h = mini + '<div class="fo"><p class="nv"><u>' + (st.app.ok ? 'ROTA EM ANDAMENTO' : 'NOVA ROTA PARA VOCÊ') + '</u><span><i></i>Vinculada pela loja</span></p><div class="pt"><small>ROTA ' + (4093 + r.id) + ' · SUA CASA</small><b>' + r.p.length + (r.p.length === 1 ? ' entrega' : ' entregas') + '</b><div><span>Trajeto<b>' + KM(r.km) + ' km</b></span><span>Até a loja<b>1 min</b></span><span>Taxas (ref.)<b>R$ ' + (r.p.length * 3.5).toFixed(2).replace('.', ',') + '</b></span></div></div><div class="ps">' + par + '</div>' + (st.app.ok ? '' : '<button class="vr" data-okrota>OK, ver a rota</button>') + '</div>';
    }
    return '<div class="rt-app"><div class="tx"><b>App do entregador</b><p>É o celular de quem entrega. A rota chega pronta, com som e vibração, quando ele está na fila da loja.</p></div><div class="cel">' + h + '</div></div>';
  }
  function corpo() {
    return '<div class="dq-sd"><i>VU<br>CA</i>' + ['dashboard', 'view_kanban', 'route', 'menu_book', 'sports_motorsports'].map(function (i, k) { return '<span class="' + (k === 2 ? 'on' : '') + '">' + ms(i) + '</span>'; }).join('') + '</div>' +
      '<div class="dq-m"><div class="dq-tp"><span>Menu &nbsp;›&nbsp; <b>Rotas</b></span><div>' + ms('chat') + ms('notifications') + '<span class="ab">Aberto</span><span class="un"><i>' + ms('storefront') + '</i>SUA CASA</span></div></div>' +
      '<div class="rt-c">' + (st.vista === 'loja' ? loja() : app()) + '</div>' +
      '<div class="dq-dm"><span>' + ms('science') + 'Demonstração:</span><button data-vem>' + ms('add') + 'Chega pedido (' + st.n + '/5)</button><button data-tempo>' + ms('timer') + 'Passa o tempo de espera</button><button data-chega>' + ms('two_wheeler') + 'Entregador chega na loja</button><span class="vs"><button class="' + (st.vista === 'loja' ? 'on' : '') + '" data-vista="loja">Loja</button><button class="' + (st.vista === 'app' ? 'on' : '') + '" data-vista="app">App do entregador</button></span><button class="rc" data-zera aria-label="Recomeçar">' + ms('restart_alt') + '</button></div></div>';
  }
  function painel() {
    var f = st.fez, cur = !f.dois ? 0 : !f.cinco ? 1 : !f.fechou ? 2 : 3, fim = cur === 3 && f.fim;
    [].forEach.call(raiz.querySelectorAll('[data-passo]'), function (li, i) { li.className = (i < cur || fim ? 'ok ' : '') + (i === (st.ver === null ? cur : st.ver) ? 'on' : ''); });
  }
  function mostra(guarda) {
    var sc = tela.querySelector('[data-sc]'), y = guarda && sc ? sc.scrollTop : 0, rc = tela.querySelector('.rt-c'), y2 = guarda && rc ? rc.scrollTop : 0;
    tela.innerHTML = corpo() + '<div class="fi-av' + (st.aviso ? ' on' : '') + '">' + st.aviso + '</div>';
    if (y && tela.querySelector('[data-sc]')) tela.querySelector('[data-sc]').scrollTop = y;
    if (y2 && tela.querySelector('.rt-c')) tela.querySelector('.rt-c').scrollTop = y2; // celular (v121): quem rola é o quadro inteiro
    painel();
  }
  function despacha() {
    if (st.app !== null || !st.perto) return false;
    var l = st.rotas.filter(function (r) { return r.s === 'pronta'; }).sort(function (a, b) { return b.p.length - a.p.length; });
    if (!l.length) return false;
    l[0].s = 'and'; l[0].ent = []; st.app = { r: l[0].id, ok: false }; st.sel = l[0].id;
    return true;
  }
  raiz.addEventListener('click', function (e) {
    var t = e.target.closest('button,[data-sel],[data-passo]'); if (!t || !raiz.contains(t)) return;
    var d = t.dataset;
    if ('passo' in d) { st.ver = +d.passo; painel(); return; }
    st.ver = null;
    if ('vem' in d) {
      if (st.n >= 5) aviso('Os cinco pedidos do exemplo já chegaram. Use o botão de recomeçar para repetir.');
      else {
        var k = st.n++, P = PED[k], r = st.rotas[P[4]], msg = P[6];
        st.rotas.forEach(function (x) { x.min++; if (x.s === 'esp') x.t = Math.max(20, x.t - 65); });
        if (r && r.s === 'esp') { r.p.push(k); r.km = P[5]; if (r.p.length === 3) fecha(r); }
        else { if (r) msg = 'A rota mais próxima já tinha fechado: este pedido abre outra.'; var t0 = P[3] > 5 ? 120 : 300; st.rotas.push({ id: st.rotas.length, p: [k], s: 'esp', t: t0, t0: t0, km: r ? P[3] : P[5], min: 0 }); }
        st.vista = 'loja'; if (st.n >= 2) st.fez.dois = 1; if (st.n === 5) st.fez.cinco = 1;
        if (despacha()) msg += ' Como o entregador já está na loja, a rota foi para ele.';
        aviso('#' + num(k) + ' · ' + msg);
      }
    }
    else if ('fecha' in d) { fecha(st.rotas[+d.fecha]); aviso(despacha() ? 'Rota fechada e enviada ao entregador que está na loja.' : 'Rota fechada: as paradas ficaram na ordem do melhor trajeto. Agora ela aguarda um entregador.'); e.stopPropagation(); }
    else if ('tempo' in d) { var l = st.rotas.filter(function (r) { return r.s === 'esp'; }); if (!l.length) aviso('Nenhuma rota esperando pedidos agora.'); else { l.forEach(fecha); st.rotas.forEach(function (x) { x.min += 3; }); st.vista = 'loja'; aviso((l.length === 1 ? 'A espera acabou: a rota fechou' : 'A espera acabou: ' + l.length + ' rotas fecharam') + (despacha() ? ' e uma foi para o entregador.' : ' e aguardam um entregador.')); } }
    else if ('chega' in d) {
      st.perto = true;
      if (st.app !== null) aviso('O entregador já está com uma rota. Veja no App do entregador.');
      else if (despacha()) { st.vista = 'app'; aviso('O entregador entrou na fila da loja e a rota pronta chegou no app dele.'); }
      else aviso('O entregador entrou na fila, mas ainda não há rota pronta. Feche uma rota.');
    }
    else if ('okrota' in d) st.app.ok = true;
    else if ('ent' in d) {
      var ro = st.rotas[st.app.r]; ro.ent.push(+d.ent);
      if (ro.ent.length === ro.p.length) { ro.s = 'fim'; st.hoje += ro.p.length; st.app = null; st.fez.fim = 1; aviso(despacha() ? 'Rota finalizada. A próxima rota pronta já chegou para ele.' : 'Rota finalizada: a loja vê em Finalizadas.'); }
      else aviso('Entrega confirmada: a loja acompanha em Em andamento.');
    }
    else if ('vista' in d) st.vista = d.vista;
    else if ('sel' in d) st.sel = st.sel === +d.sel ? null : +d.sel;
    else if ('zera' in d) { zera(); aviso('Exemplo recomeçado.'); }
    else if ('nao' in d) aviso(d.nao);
    mostra(true);
  });
  function escala() { var vw = window.innerWidth, z = vw <= 1000 ? Math.max(.8, Math.min(1.3, (vw - 44) / 800)) : Math.max(.6, Math.min(1.35, (raiz.clientWidth - 36 - 350) / 800, (window.innerHeight - 220) / 450)); raiz.style.setProperty('--z', z.toFixed(3)); }
  escala(); window.addEventListener('resize', escala);
  mostra();
})();
