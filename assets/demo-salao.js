/* Salão pelo VUCA Food para mexer: a visita do cliente no celular (reserva, mesa pelo QR, garçom, conta e avaliação) e o que a loja faz ao lado. Usa demo-papafila.css e demo-zap.css */
(function () {
  var raiz = document.querySelector('.dt[data-demo="salao"]');
  if (!raiz) return;
  var HORAS = ['17:30', '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30', '22:00', '22:30', '23:00', '23:30'];
  var AMB = ['ÁREA INTERNA', 'ÁREA EXTERNA'];
  var SEM = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'], SEML = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  var DIAS = [0, 1, 2, 3, 4, 5, 6].map(function (k) { var d = new Date(); d.setDate(d.getDate() + k); return { s: SEM[d.getDay()], l: SEML[d.getDay()], n: ('0' + d.getDate()).slice(-2), m: ('0' + (d.getMonth() + 1)).slice(-2) }; });
  var CARD = [['Burger picanha', 42], ['Refrigerante lata', 7], ['Batata frita', 25], ['Brownie', 22]];
  var PERG = ['Atendimento', 'Comida', 'Ambiente'];
  var PASSOS = [
    ['A mesa garantida antes de sair de casa', 'O cliente escolhe o dia, o horário, o ambiente e quantas pessoas. A reserva chega na Frente de Loja, o restaurante confirma e ele é avisado no app.', 'Monte a reserva no celular e toque em Solicitar reserva. Depois, na faixa da loja, toque em Confirmar a reserva.'],
    ['O cliente entra na mesa sozinho', 'Ele escaneia o QR da mesa e já está nela, sem o atendente digitar nada. O restaurante sabe quem sentou e convida para seguir.', 'Na faixa da loja, toque em Cliente escaneia o QR da mesa. No celular, responda ao convite.'],
    ['Garçom chamado sem levantar a mão', 'O chamado aparece na Frente de Loja com a mesa e o tempo correndo, até alguém atender. O total da mesa aparece ao vivo no celular.', 'No celular, toque em Chamar garçom. Na faixa da loja, toque em Atender.'],
    ['A conta, os pontos e a avaliação', 'O cliente pede a conta pelo celular. Com a comanda fechada, a visita gera pontos e ele recebe o convite para avaliar, pergunta por pergunta.', 'Lance um pedido pela faixa, peça a conta no celular, feche a comanda na faixa e dê as estrelas.']
  ];
  var st, tAv, tLj;
  function zera() { st = { v: 'res', dia: null, hora: null, amb: null, pes: 2, res: '', conv: false, seguiu: false, itens: [], sheet: null, cham: 0, conta: false, q: 0, notas: [0, 0, 0], aviso: '', lj: '', ver: null, fez: {} }; }
  zera();
  var R = function (v) { return 'R$ ' + v.toFixed(2).replace('.', ','); };
  var ms = function (i) { return '<span class="ms f">' + i + '</span>'; };
  var total = function () { return st.itens.reduce(function (s, i) { return s + CARD[i][1]; }, 0); };
  var quando = function () { var d = DIAS[st.dia]; return d.l + ', ' + d.n + '/' + d.m + ' · ' + st.hora; };
  var lgo = '<i class="pf-lg">SUA<br>CASA</i>';

  raiz.classList.add('zp'); raiz.classList.add('slp');
  raiz.innerHTML =
    '<div class="zp-col"><div class="zp-dm"><p>' + ms('science') + 'Demonstração: o que a loja faz</p><div class="sl-lj"></div></div>' +
    '<div class="dt-ap"><div class="pf-tela" role="application" aria-label="Celular de demonstração com o VUCA Food no salão"><div class="pf-cx"></div></div></div></div>' +
    '<div class="dt-ex"><ol class="dt-ps">' + PASSOS.map(function (s, i) { return '<li data-passo="' + i + '"><b>' + s[0] + '</b><div><p>' + s[1] + '</p><p class="ac"><span class="ms f">touch_app</span><span>' + s[2] + '</span></p></div></li>'; }).join('') + '</ol>' +
    '<p class="dt-nota">Casa, cliente, mesa, produtos, preços e pontos são de demonstração. O celular segue o app VUCA Food, com a cor desta página. A faixa tracejada faz o papel da Frente de Loja: lá, a reserva, o chamado e a conta aparecem nas telas de Reservas e do mapa de mesas. As telas de conta pedida e de pontos ganhos foram montadas para a demonstração, e a avaliação aqui tem 3 perguntas; o restaurante define as dele. Para pedir pelo celular, veja a página Pedir na mesa.</p></div>';
  var cx = raiz.querySelector('.pf-cx'), lj = raiz.querySelector('.sl-lj');
  function aviso(t) { st.aviso = t; clearTimeout(tAv); tAv = setTimeout(function () { st.aviso = ''; var a = cx.querySelector('.sl-av'); if (a) a.classList.remove('on'); }, 3400); }
  function avLoja(t) { st.lj = t; clearTimeout(tLj); tLj = setTimeout(function () { st.lj = ''; loja(); }, 4200); }
  var topo = function (t, v) { return '<div class="pf-top">' + (v ? '<button data-ir="' + v + '" aria-label="Voltar">' + ms('chevron_left') + '</button>' : '<i class="sl-vz"></i>') + '<b>' + t + '</b><button data-fora aria-label="Vídeos">' + ms('play_arrow') + '</button><button data-fora aria-label="Menu">' + ms('menu') + '</button></div>'; };
  var cab = '<div class="sl-cb">' + lgo + '<span><b>Sua Casa</b><small>Burger · <em>Aberto agora</em></small></span></div>';

  function reserva() {
    var ok = st.dia !== null && st.hora && st.amb !== null;
    return topo('Reservar mesa') + '<div class="pf-sc sl-sc" data-sc>' + cab +
      '<h6>Dia</h6><div class="sl-di">' + DIAS.map(function (d, i) { return '<button class="' + (st.dia === i ? 'on' : '') + '" data-dia="' + i + '"><small>' + d.s + '</small><b>' + d.n + '</b></button>'; }).join('') + '</div>' +
      '<h6>Horário</h6><div class="sl-ho">' + HORAS.map(function (h) { return '<button class="' + (st.hora === h ? 'on' : '') + '" data-hora="' + h + '">' + h + '</button>'; }).join('') + '</div>' +
      '<h6>Escolha o ambiente</h6>' + AMB.map(function (a, i) { return '<button class="sl-am' + (st.amb === i ? ' on' : '') + '" data-amb="' + i + '"><i></i>' + a + '</button>'; }).join('') +
      '<div class="sl-pe"><b>Pessoas</b><span><button data-pes="-1" aria-label="Menos">−</button><b>' + st.pes + '</b><button class="m" data-pes="1" aria-label="Mais">+</button></span></div>' +
      '<div class="sl-rs"><small>Resumo</small>' + (ok ? '<p>' + ms('calendar_month') + quando() + '</p><p>' + ms('group') + st.pes + (st.pes === 1 ? ' pessoa' : ' pessoas') + ' · ' + AMB[st.amb].toLowerCase() + '</p>' : '<p>Escolha o dia, o horário e o ambiente.</p>') + '</div>' +
      '<button class="sl-pri" data-conf' + (ok ? '' : ' disabled') + '>Confirmar reserva</button></div>';
  }
  function solicita() {
    return topo('Reservar mesa', 'res') + '<div class="pf-sc sl-sc" data-sc>' + cab + '<h6>Quem está solicitando?</h6>' +
      '<label class="sl-cp"><small>NOME COMPLETO</small><span>Cliente Exemplo</span></label><label class="sl-cp"><small>CELULAR</small><span>(00) 90000-0000</span></label><label class="sl-cp"><small>E-MAIL</small><span>cliente@exemplo.com</span></label>' +
      '<div class="sl-mr">' + ms('calendar_month') + '<span><b>Mesa para ' + st.pes + (st.pes === 1 ? ' pessoa' : ' pessoas') + '</b><small>' + quando() + ' · ' + AMB[st.amb].toLowerCase() + '</small></span><button data-ir="res">Alterar</button></div>' +
      '<label class="sl-cp"><small>OBSERVAÇÕES</small><span class="ob">Aniversário, cadeirinha...</span></label>' +
      '<button class="sl-pri" data-sol>Solicitar reserva</button></div>';
  }
  function enviada() {
    var c = st.res === 'conf';
    return topo('Reservar mesa') + '<div class="pf-sc sl-sc" data-sc>' + cab +
      '<div class="sl-tr"><p>' + ms('event_available') + 'Você tem 1 reserva</p><div>' + lgo + '<span><b>Sua Casa</b><small>' + quando() + ' · ' + st.pes + (st.pes === 1 ? ' pessoa' : ' pessoas') + '</small></span></div></div>' +
      '<div class="sl-ok"><i class="' + (c ? 'c' : '') + '">' + ms('check') + '</i><h5>' + (c ? 'Reserva confirmada!' : 'Reserva enviada!') + '</h5><p>' + quando() + ' · ' + st.pes + (st.pes === 1 ? ' pessoa' : ' pessoas') + ' · ' + AMB[st.amb] + ' · Sua Casa</p><small class="' + (c ? 'c' : '') + '">' + (c ? 'O restaurante confirmou. É só chegar no horário.' : 'Aguardando a confirmação do restaurante') + '</small></div>' +
      '<button class="sl-sec" data-fora>Ver perfil do restaurante</button><button class="sl-lk" data-canc>Cancelar reserva</button></div>';
  }
  function mesa() {
    var t = total(), h = '';
    if (st.conv) h = '<div class="pf-veu"><div class="pf-sh sl-sh"><span class="sl-vm">' + ms('check') + 'Você está na Mesa 16</span><div class="sl-cv"><small>' + ms('redeem') + 'PRESENTES E OFERTAS DA CASA</small><div>' + lgo + '<b>Siga a Sua Casa e ganhe primeiro</b></div><p>Quem segue recebe antes de todo mundo os presentes, as ofertas e as novidades do restaurante.</p></div><button class="sl-pri" data-segue="1">+ Seguir Sua Casa</button><button class="sl-lk n" data-segue="0">Agora não</button></div></div>';
    else if (st.sheet === 'gar') h = '<div class="pf-veu" data-fx><div class="pf-sh sl-sh"><h5>Chamar garçom</h5><button class="pf-x" data-fx aria-label="Fechar">' + ms('close') + '</button><p>O garçom recebe o aviso na Mesa 16.</p><button class="sl-sec" data-chama>Chamar garçom</button><button class="sl-pri" data-conta>Pedir a conta</button></div></div>';
    else if (st.sheet === 'garok' || st.sheet === 'contaok') h = '<div class="pf-veu" data-fx><div class="pf-sh sl-sh c"><h5>Chamar garçom</h5><button class="pf-x" data-fx aria-label="Fechar">' + ms('close') + '</button><b>' + (st.sheet === 'garok' ? 'Garçom chamado!' : 'Conta pedida!') + '</b><p>' + (st.sheet === 'garok' ? 'Aguarde, ele virá em breve.' : 'Aguarde, o garçom leva a conta até a mesa.') + '</p><button class="sl-pri" data-fx>Fechar</button></div></div>';
    else if (st.sheet === 'com') h = '<div class="pf-veu" data-fx><div class="pf-sh sl-sh"><h5>Comanda · Mesa 16</h5><button class="pf-x" data-fx aria-label="Fechar">' + ms('close') + '</button>' + (st.itens.length ? st.itens.map(function (i) { return '<div class="sl-it"><span>1x ' + CARD[i][0] + '</span><b>' + R(CARD[i][1]) + '</b></div>'; }).join('') + '<div class="sl-it t"><span>Total parcial</span><b>' + R(t) + '</b></div>' : '<p>Nenhum pedido na mesa ainda.</p>') + '</div></div>';
    return topo('Sua Casa') + '<div class="pf-sc sl-sc sl-ms" data-sc><div class="sl-cp2"><img src="img/churrasco.jpg" alt=""></div><div class="sl-id">' + lgo + '<div><h5>Sua Casa' + ms('verified') + '</h5><p><span class="pf-ab">Aberto até 23h</span>Burger</p></div>' + (st.seguiu ? '<i class="sg">' + ms('how_to_reg') + '</i>' : '') + '</div>' +
      '<div class="sl-md"><button class="on">' + ms('restaurant') + 'Salão</button><button data-fora>' + ms('two_wheeler') + 'Delivery</button><button data-fora>' + ms('shopping_bag') + 'Retirar</button></div>' +
      '<div class="sl-vv"><p><i></i>AO VIVO · <span>MESA 16</span><small>1ª visita</small></p><div><span><small>Total parcial</small><b>' + R(t) + '</b></span><button data-com>Acompanhar</button></div><em>' + (st.itens.length ? st.itens.length + (st.itens.length === 1 ? ' pedido' : ' pedidos') + ' na mesa, atualizado agora' : 'Seus pedidos aparecem aqui na hora') + '</em>' +
      '<button class="ln" data-fora="galera">' + ms('group_add') + 'Chamar a galera pra mesa' + ms('chevron_right') + '</button></div>' +
      '<div class="sl-ac"><button class="' + (st.cham || st.conta ? 'ag' : '') + '" data-gar>' + ms(st.cham || st.conta ? 'hourglass_top' : 'notifications') + (st.cham || st.conta ? 'Aguardando' : 'Chamar garçom') + '</button><button class="cm" data-com>' + ms('receipt_long') + 'Comanda</button></div>' +
      '<button class="sl-cd" data-fora="cardapio"><span><img src="img/picanha.jpg" alt=""><img src="img/shake.jpg" alt=""><img src="img/brownie.jpg" alt=""></span><span><b>Cardápio da mesa</b><small>O cliente pede pelo celular e o pedido vai direto para a cozinha</small></span>' + ms('chevron_right') + '</button></div>' + h;
  }
  function avalia() {
    var n = st.notas[st.q];
    return '<div class="pf-sc sl-sc sl-avl"><div class="sl-pt"><i>' + ms('stars') + '</i><span><b>Você ganhou ' + Math.floor(st.pago) + ' pontos</b><small>Visita na Mesa 16 · conta de ' + R(st.pago) + '</small></span></div>' +
      '<div class="sl-pg"><div class="c">' + lgo + '<span><b>SUA CASA</b><small>Visita ao salão · hoje</small></span></div><div class="b">' + PERG.map(function (p, i) { return '<i class="' + (i === st.q ? 'on' : i < st.q ? 'ok' : '') + '">' + (i + 1) + '</i>'; }).join('') + '</div>' +
      '<small>PERGUNTA ' + (st.q + 1) + ' DE ' + PERG.length + '</small><h5>' + PERG[st.q] + '</h5><div class="es">' + [1, 2, 3, 4, 5].map(function (k) { return '<button class="' + (k <= n ? 'on' : '') + '" data-nota="' + k + '" aria-label="' + k + ' estrelas">' + ms('star') + '</button>'; }).join('') + '</div><em>' + (n ? n + ' de 5' : 'Toque nas estrelas') + '</em>' +
      '<button class="sl-pri" data-prox' + (n ? '' : ' disabled') + '>' + (st.q < PERG.length - 1 ? 'Próxima' : 'Enviar avaliação') + '</button></div></div>';
  }
  function fim() {
    return '<div class="pf-sc sl-sc sl-avl"><div class="sl-ok f"><i class="c">' + ms('check') + '</i><h5>Avaliação enviada!</h5><p>Obrigado por avaliar a sua visita à Sua Casa.</p></div><div class="sl-pt"><i>' + ms('stars') + '</i><span><b>' + Math.floor(st.pago) + ' pontos nesta visita</b><small>Para trocar por presente ou desconto na conta</small></span></div><button class="sl-sec" data-zera>' + 'Recomeçar a demonstração</button></div>';
  }
  function loja() {
    var b = function (attr, txt, on, cls) { return '<button ' + attr + ' class="' + (on ? '' : 'off ') + (cls || '') + '"' + (on ? '' : ' disabled') + '>' + txt + '</button>'; };
    var naMesa = st.v === 'mesa' && !st.conv, h = '';
    if (st.cham) h += '<div class="sl-al"><b>' + ms('notifications_active') + 'Mesa 16 chamou garçom</b><small>há <span class="sl-tm">0:00</span></small><button data-atende>Atender</button></div>';
    if (st.conta) h += '<div class="sl-al"><b>' + ms('receipt_long') + 'Mesa 16 pediu a conta</b><small>' + R(total()) + '</small><button data-fecha>Fechar a comanda</button></div>';
    h += b('data-confres', 'Confirmar a reserva', st.res === 'env') +
      b('data-qr', 'Cliente escaneia o QR da mesa', st.v === 'res' || st.v === 'sol' || st.v === 'env') +
      b('data-lanca', 'Lançar um pedido na mesa', naMesa && !st.conta) +
      '<button class="rc" data-zera>' + ms('restart_alt') + 'Recomeçar</button>' + (st.lj ? '<p class="sl-lv">' + st.lj + '</p>' : '');
    lj.innerHTML = h; relogio();
  }
  function relogio() { var e = lj.querySelector('.sl-tm'); if (e && st.cham) { var s = Math.floor((Date.now() - st.cham) / 1000); e.textContent = Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); } }
  setInterval(relogio, 1000);
  function mostra(guarda) {
    var sc = cx.querySelector('[data-sc]'), y = guarda && sc ? sc.scrollTop : 0;
    cx.innerHTML = (st.v === 'sol' ? solicita() : st.v === 'env' ? enviada() : st.v === 'mesa' ? mesa() : st.v === 'aval' ? avalia() : st.v === 'fim' ? fim() : reserva()) + '<div class="sl-av' + (st.aviso ? ' on' : '') + '">' + st.aviso + '</div>';
    sc = cx.querySelector('[data-sc]'); if (y && sc) sc.scrollTop = y;
    loja();
    var f = st.fez, cur = !f.res ? 0 : !f.mesa ? 1 : !f.gar ? 2 : 3, fm = !!f.fim;
    [].forEach.call(raiz.querySelectorAll('[data-passo]'), function (li, i) { li.className = (i < cur || fm ? 'ok ' : '') + (i === (st.ver === null ? cur : st.ver) ? 'on' : ''); });
  }
  raiz.addEventListener('click', function (e) {
    var t = e.target.closest('button,[data-passo],[data-fx]'); if (!t || !raiz.contains(t) || t.disabled) return;
    var d = t.dataset, guarda = true;
    if ('passo' in d) { st.ver = +d.passo; mostra(true); return; }
    st.ver = null;
    if ('dia' in d) st.dia = +d.dia;
    else if ('hora' in d) st.hora = d.hora;
    else if ('amb' in d) st.amb = +d.amb;
    else if ('pes' in d) st.pes = Math.max(1, Math.min(12, st.pes + +d.pes));
    else if ('conf' in d) { st.v = 'sol'; guarda = false; }
    else if ('ir' in d) { st.v = d.ir; guarda = false; }
    else if ('sol' in d) { st.v = 'env'; st.res = 'env'; guarda = false; avLoja('Reserva nova em Reservas: Cliente Exemplo, ' + st.pes + (st.pes === 1 ? ' pessoa' : ' pessoas') + ', a confirmar.'); }
    else if ('canc' in d) { st.res = ''; st.v = 'res'; guarda = false; aviso('Reserva cancelada.'); }
    else if ('confres' in d) { st.res = 'conf'; st.fez.res = 1; aviso('O restaurante confirmou a sua reserva.'); }
    else if ('qr' in d) { st.v = 'mesa'; st.conv = true; st.fez.res = 1; guarda = false; avLoja('A Mesa 16 ficou ocupada no mapa, com o nome do cliente.'); }
    else if ('segue' in d) { st.conv = false; st.seguiu = d.segue === '1'; st.fez.mesa = 1; if (st.seguiu) aviso('Você segue a Sua Casa.'); }
    else if ('gar' in d) { if (st.cham || st.conta) aviso('A loja já recebeu o aviso. Na faixa da loja, toque para atender.'); else st.sheet = 'gar'; }
    else if ('chama' in d) { st.cham = Date.now(); st.sheet = 'garok'; }
    else if ('conta' in d) { if (!st.itens.length) { st.sheet = null; aviso('A mesa ainda não tem pedido. Na faixa da loja, toque em Lançar um pedido na mesa.'); } else { st.conta = true; st.sheet = 'contaok'; } }
    else if ('com' in d) st.sheet = 'com';
    else if ('fx' in d) { if (e.target.closest('.pf-sh') && !e.target.closest('.pf-x') && !t.classList.contains('sl-pri')) return; st.sheet = null; }
    else if ('atende' in d) { st.cham = 0; st.fez.gar = 1; avLoja('Cliente atendido: o chamado da Mesa 16 saiu da lista.'); }
    else if ('lanca' in d) { if (st.itens.length < CARD.length) { var i = st.itens.length; st.itens.push(i); avLoja(CARD[i][0] + ' lançado na comanda da Mesa 16.'); } else avLoja('A demonstração tem ' + CARD.length + ' pedidos de exemplo.'); }
    else if ('fecha' in d) { st.pago = total(); st.conta = false; st.cham = 0; st.sheet = null; st.fez.gar = 1; st.v = 'aval'; st.q = 0; guarda = false; avLoja('Comanda fechada e recebida. A visita gerou pontos para o cliente.'); }
    else if ('nota' in d) st.notas[st.q] = +d.nota;
    else if ('prox' in d) { if (st.q < PERG.length - 1) st.q++; else { st.v = 'fim'; st.fez.fim = 1; } }
    else if ('zera' in d) { zera(); guarda = false; }
    else if ('fora' in d) aviso(d.fora === 'galera' ? 'No app, manda o convite para os amigos entrarem na mesma mesa e pedirem na mesma conta.' : d.fora === 'cardapio' ? 'No app, abre o cardápio do salão para pedir. Veja a página Pedir na mesa.' : 'Esta demonstração fica na visita ao salão.');
    mostra(guarda);
  });
  function escala() { var w = Math.min(window.innerWidth - 56, 440), z = window.innerWidth <= 900 ? Math.min(1, w / 360) : Math.min(1.12, Math.max(.8, (window.innerHeight - 176) / 640)); raiz.style.setProperty('--z', z.toFixed(3)); }
  escala(); window.addEventListener('resize', escala);
  mostra();
})();
