/* Fila e reserva para mexer: fluxo da Fila de Espera e das Reservas da Frente de Loja, com clientes e mesas de demonstração */
(function () {
  var raiz = document.querySelector('.dt[data-demo="fila"]');
  if (!raiz) return;
  var PASSOS = [
    ['Pôr o cliente na fila', 'Chegou e não tem mesa? O caixa pede o WhatsApp e quantas pessoas são. Quem já veio antes aparece com o cadastro. No rodapé, as mesas por situação e a fila por tamanho de grupo.', 'Toque no + do canto, no campo do WhatsApp e em salvar.'],
    ['Chamar pelo WhatsApp', 'Mesa quase pronta? Chamar cliente avisa pelo WhatsApp, e ele tem dez minutos para chegar. Ninguém precisa ficar na porta esperando.', 'Toque no aviãozinho de um cliente da fila.'],
    ['Sentar na mesa certa', 'Sentar mostra só as mesas livres, com os lugares de cada uma. O cliente sai da fila e a mesa passa a ocupada.', 'Toque na cadeira, escolha a mesa e confirme.'],
    ['Lançar uma reserva', 'Dia, hora, quanto tempo a mesa fica reservada, celular, nome e quantas pessoas vêm. A reserva entra na lista como a confirmar.', 'Toque em Nova reserva, no campo do celular e em Salvar.'],
    ['Confirmar e acompanhar', 'No alto, quantas pessoas são esperadas e quantas reservas faltam confirmar. Quando o cliente confirma, um toque muda o status. No dia, Sentar leva ele para a mesa.', 'Toque em Confirmar na reserva nova.']
  ];
  var ms = function (n, f) { return '<span class="ms' + (f ? ' f' : '') + '">' + n + '</span>'; };
  var q = function (s) { return raiz.querySelector(s); };
  var lim = function (t) { return String(t).replace(/[<>"&]/g, ''); };
  var t0 = Date.now();
  var F = [
    { nome: 'Ana', qtd: 2, min: 18, cham: 0, nota: '5' },
    { nome: 'Bruno', qtd: 4, min: 11, cham: 0, nota: '4.9' },
    { nome: 'Carla', qtd: 2, min: 6, cham: 0, nota: '' }
  ];
  var ST = { li: ['Limpa', 'check_circle'], oc: ['Ocupada', 'restaurant'], fe: ['Fechando', 'hourglass_top'], su: ['Suja', 'cleaning_services'] };
  var M = [[1, 4, 'fe'], [2, 2, 'oc'], [3, 4, 'oc'], [4, 4, 'su'], [5, 2, 'li'], [6, 4, 'oc'], [7, 6, 'oc'], [8, 4, 'li'], [9, 2, 'oc'], [10, 8, 'fe'], [11, 4, 'oc'], [12, 6, 'li']].map(function (x) { return { n: x[0], lug: x[1], st: x[2], cli: x[2] === 'oc' ? 'Cliente' : '-' }; });
  var hoje = new Date(), dd = function (n) { return (n < 10 ? '0' : '') + n; };
  var DATA = dd(hoje.getDate()) + '/' + dd(hoje.getMonth() + 1) + '/' + hoje.getFullYear();
  var RS = [
    { h: '19:30', nome: 'DIEGO', obs: '', p: 4, mesa: 'Mesa 12', st: 'ok' },
    { h: '20:00', nome: 'ELISA', obs: 'aniversário', p: 6, mesa: 'sem mesa', st: 'ok' }
  ];
  var st = { aba: 'fila', v: 'fila', jan: null, novo: {}, sentar: null, mesa: null, exc: 0, res: {}, passo: null, feitos: [], log: [], aviso: '' };
  var espera = function (c) { return c.min + Math.floor((Date.now() - (c.t || t0)) / 60000); };
  function log(t) { st.log.unshift(t); if (st.log.length > 6) st.log.pop(); }

  raiz.classList.add('fl');
  raiz.innerHTML =
    '<div class="fl-rol"><p class="fl-dica">' + ms('swipe') + 'Arraste a tela para o lado para ver tudo.</p><div class="dt-ap"><div class="fl-tela" role="application" aria-label="Fila de espera de demonstração"></div></div></div>' +
    '<div class="dt-ex"><ol class="dt-ps">' + PASSOS.map(function (s, i) { return '<li data-passo="' + i + '"><b>' + s[0] + '</b><div><p>' + s[1] + '</p><p class="ac"><span class="ms f">touch_app</span><span>' + s[2] + '</span></p></div></li>'; }).join('') + '</ol>' +
      '<div class="dt-coz" hidden><small><span class="ms f">receipt_long</span>O que aconteceu na porta</small><ul></ul></div>' +
      '<p class="dt-nota">Clientes, mesas e reservas são de demonstração. A fila e as reservas seguem a tela da Frente de Loja; a escolha da mesa ao sentar é uma montagem simplificada. Nenhuma mensagem é enviada.</p></div>';
  var tela = q('.fl-tela');

  var topo = function (imp) { return '<div class="fl-top"><button class="fl-vt" data-volta aria-label="Voltar">' + ms('chevron_left') + '</button><div class="fl-lg"><i>VU<br>CA</i>SUA CASA</div>' + (imp ? '<span class="cz">' + ms('print') + '</span>' : '') + '<span class="ci">Sair (F12)' + ms('logout') + '</span><span class="ci">' + ms('menu') + '</span></div>'; };
  function fila() {
    var c = { li: 0, oc: 0, fe: 0, su: 0 }; M.forEach(function (m) { c[m.st]++; });
    var g = { 2: 0, 4: 0, 6: 0, 8: 0 }; F.forEach(function (f) { var k = f.qtd <= 2 ? 2 : f.qtd <= 4 ? 4 : f.qtd <= 6 ? 6 : 8; g[k]++; });
    var s = st.sentar != null ? F[st.sentar] : null;
    var mesas = M.filter(function (m) { return !s || m.st === 'li'; });
    return topo() + '<div class="fl-cx" data-aba="' + st.aba + '">' +
      // celular: fila e mesas viram abas
      '<div class="fl-abas"><button data-aba="fila" class="' + (st.aba === 'fila' ? 'on' : '') + '">' + ms('groups') + 'Fila<span class="n">' + F.length + '</span></button><button data-aba="mesas" class="' + (st.aba === 'mesas' ? 'on' : '') + '">' + ms('table_restaurant') + 'Mesas<span class="n">' + mesas.length + '</span></button></div>' +
      '<div class="fl-cab"><h6>Fila de Espera</h6><small>' + ms('hourglass_top') + (F.length ? espera(F[0]) : 0) + ' min</small><button data-qr>' + ms('qr_code_2') + 'QR da fila</button><button data-nova>' + ms('event') + 'Nova reserva</button><button data-exc>' + ms('filter_list') + 'excluídos <i>' + st.exc + '</i></button></div>' +
      '<div class="fl-ls">' + (F.length ? F.map(function (f, i) {
        return '<div class="fl-l' + (st.sentar === i ? ' sel' : '') + '"><div class="n"><small>CLIENTE</small><b>' + (i + 1) + 'º ' + f.nome + (f.nota ? ' <em>★ ' + f.nota + '</em>' : '') + (f.pri ? ' <u>Prioritário</u>' : '') + '</b></div><div class="q"><small>QTD</small><b>' + f.qtd + '</b></div><div class="e"><small>ESPERA</small><b>' + espera(f) + ' min</b></div><div class="bs">' +
          '<button data-sentar="' + i + '" title="Sentar" class="' + (st.sentar === i ? 'on' : '') + '">' + ms('chair') + '</button><button data-info="pedido" title="Fazer pedido na fila">' + ms('restaurant') + '</button><button data-info="transf" title="Transferir">' + ms('swap_horiz') + '</button><button data-chama="' + i + '" title="Chamar cliente" class="' + (f.cham ? 'on' : '') + '">' + ms('send') + '<sup>' + f.cham + '</sup></button><button data-info="zap" title="WhatsApp">' + ms('chat') + '</button><button class="x" data-desiste="' + i + '" title="Desistiu">' + ms('cancel', 1) + '</button></div></div>';
      }).join('') : '<p class="fl-vz">Ninguém esperando mesa agora.</p>') + '</div>' +
      '<div class="fl-cab m2"><h6>' + (s ? 'Mesas livres para ' + s.nome + ' (' + s.qtd + ')' : 'Mesas') + '</h6>' + (s ? '<button data-cancela>cancelar</button>' : '<button data-nada>' + ms('filter_list') + 'desativadas <i>1</i></button>') + '</div>' +
      '<div class="fl-ms">' + mesas.map(function (m) {
        return '<div class="fl-l"><div class="a"><small>MESA</small><b>' + ms('table_restaurant', 1) + m.n + '</b></div><div class="a"><small>PESSOAS</small><b>' + ms('group', 1) + m.lug + '</b></div><div class="s s-' + m.st + '"><small>STATUS</small><b>' + ms(ST[m.st][1]) + ST[m.st][0] + '</b></div><div class="c"><small>CLIENTE</small><b>' + m.cli + '</b></div><div class="bs">' +
          (s ? '<button class="sl alvo" data-mesa="' + m.n + '">selecionar</button>' : m.st === 'fe' ? '<button data-nada><b>$</b></button>' : m.st === 'su' ? '<button data-limpa="' + m.n + '" title="Limpar mesa">' + ms('cleaning_services') + '</button>' : '') + '</div></div>';
      }).join('') + '</div></div>' +
      '<div class="fl-pe"><div class="on"><b>' + M.length + '</b><small>MESAS</small></div><div><b>' + c.li + '</b>' + ms('check_circle', 1) + '</div><div class="b2"><b>' + c.oc + '</b>' + ms('restaurant', 1) + '</div><div class="b3"><b>' + c.fe + '</b>' + ms('hourglass_top', 1) + '</div><div class="b3"><b>' + c.su + '</b>' + ms('cleaning_services', 1) + '</div>' +
        '<div class="on"><b>' + F.length + '</b><small>FILA</small></div>' + [2, 4, 6, 8].map(function (k) { return '<div class="b5"><b>' + g[k] + '</b><small>' + ms('table_restaurant', 1) + k + '</small></div>'; }).join('') + '<button class="mais' + (st.feitos[0] ? '' : ' alvo') + '" data-add aria-label="Pôr cliente na fila">' + ms('person_add', 1) + '</button></div>';
  }
  function reservas() {
    var at = RS.filter(function (r) { return r.st !== 'sentou'; }), pes = at.reduce(function (s, r) { return s + r.p; }, 0), ac = RS.filter(function (r) { return r.st === 'ac'; }).length, cf = RS.filter(function (r) { return r.st === 'ok'; }).length, sn = RS.filter(function (r) { return r.st === 'sentou'; }).length;
    var kp = function (t, v, s, c) { return '<div><small>' + t + '</small><b' + (c ? ' class="lj"' : '') + '>' + v + '</b><span>' + s + '</span></div>'; };
    return topo(1) + '<div class="fl-cx"><div class="fl-rc"><div><h6>Reservas</h6><small>' + DATA.slice(0, 5) + ' · ' + RS.length + ' reservas</small></div><button data-nova>' + ms('add') + 'Nova reserva</button></div>' +
      '<div class="fl-kp">' + kp('PESSOAS ESPERADAS', pes, at.length ? '~' + Math.round(pes / at.length) + ' por reserva' : '—') + kp('RESERVAS', RS.length, sn + ' sentaram · ' + cf + ' confirmadas') + kp('A CONFIRMAR', ac, 'aguardando resposta', 1) + kp('COMPARECIMENTO', '86<i>%</i>', 'últimos 30 dias') + '</div>' +
      '<div class="fl-ab"><b>Hoje <i>' + RS.length + '</i></b><span>Amanhã <i>0</i></span><span>Próximas <i>0</i></span><span>Histórico <i>0</i></span></div>' +
      '<div class="fl-th"><small>HORÁRIO</small><small>CLIENTE</small><small>PESSOAS</small><small>MESA</small><small>STATUS</small></div>' +
      '<div class="fl-rl">' + RS.map(function (r, i) {
        return '<div><b class="h">' + r.h + '</b><div><b>' + r.nome + (r.obs ? ' <em>· ' + r.obs + '</em>' : '') + '</b><small>(00) 00000-0000</small></div><span>' + r.p + ' pessoas</span><span>' + r.mesa + '</span><u class="s-' + r.st + '">' + (r.st === 'ac' ? 'A CONFIRMAR' : r.st === 'ok' ? 'CONFIRMADA' : 'SENTOU') + '</u>' +
          (r.st === 'ac' ? '<button class="alvo" data-confirma="' + i + '">Confirmar</button>' : r.st === 'ok' ? '<button data-rsenta="' + i + '">Sentar</button>' : '<i></i>') + '<button data-nada>Reserva</button></div>';
      }).join('') + '</div></div>';
  }
  function form() {
    var r = st.res;
    return topo(1) + '<div class="fl-cx"><div class="fl-fc"><button data-lista>' + ms('chevron_left') + 'Voltar</button><button class="sv' + (r.cel ? ' alvo' : '') + '" data-salvares>' + ms('check') + 'Salvar</button></div>' +
      '<div class="fl-fm"><small>AGENDAMENTO</small><div class="g"><label>Data *<span>' + DATA + ' 21:00</span></label><label>Duração *<span class="sel" data-dur role="button">' + (r.dur || 90) + ' minutos' + ms('expand_more') + '</span></label></div>' +
      '<small>CLIENTE</small><div class="g"><label>Celular *<input' + (r.cel ? '' : ' class="alvo"') + ' data-rcel readonly placeholder="toque aqui" value="' + (r.cel || '') + '" aria-label="Celular"></label><label class="w2">Nome *<input data-rnome value="' + lim(r.nome || '') + '" maxlength="24" aria-label="Nome"></label><label>E-mail<span></span></label></div>' +
      '<small>DETALHES</small><div class="g"><label>Mesa<span class="sel">Selecione' + ms('expand_more') + '</span></label><label>Pessoas<span class="stp"><button data-rp="-1" aria-label="Menos">' + ms('remove') + '</button><b>' + (r.p || 4) + '</b><button data-rp="1" aria-label="Mais">' + ms('add') + '</button></span></label><label class="w2">Observações<input data-robs value="' + lim(r.obs || '') + '" maxlength="30" placeholder="ex.: aniversário" aria-label="Observações"></label></div></div></div>';
  }
  function janela() {
    if (st.jan === 'novo') {
      var n = st.novo;
      return '<div class="fl-fu"></div><div class="fl-jn"><h6>Novo Cliente</h6><button class="x" data-fj aria-label="Fechar"></button>' +
        '<label>Número WhatsApp</label><input class="c1' + (n.zap ? '' : ' alvo') + '" data-zapnovo readonly placeholder="toque aqui" value="' + (n.zap || '') + '" aria-label="Número WhatsApp">' +
        '<label>Nome</label><input data-nome value="' + lim(n.nome || '') + '" maxlength="22" aria-label="Nome">' +
        '<div class="du"><div><label>Pessoas</label><span class="stp"><button data-np="-1" aria-label="Menos">' + ms('remove') + '</button><b>' + (n.qtd || 2) + '</b><button data-np="1" aria-label="Mais">' + ms('add') + '</button></span></div><div><label>Qtd. de Visitas</label><input readonly tabindex="-1" value="' + (n.zap ? '7' : '') + '" aria-label="Visitas"></div></div>' +
        '<button class="ck" data-pri><i class="' + (n.pri ? 'on' : '') + '">' + (n.pri ? ms('check') : '') + '</i>Prioritário</button><button class="sv' + (n.zap ? ' alvo' : '') + '" data-salva>salvar</button></div>';
    }
    if (st.jan === 'conf') {
      var f = F[st.sentar], m = M[st.mesa - 1];
      return '<div class="fl-fu"></div><div class="fl-cf"><p>Encaminhar o cliente ' + f.nome + ' para a mesa ' + m.n + ' (x' + m.lug + ')?</p><div><button data-fj>Cancelar</button><button class="ok alvo" data-encaminha>OK</button></div></div>';
    }
    return '';
  }
  function mostra() {
    // celular: guarda a rolagem da lista quando a tela é redesenhada
    var cx = q('.fl-cx'), y = cx ? cx.scrollTop : 0, k = st.v + st.aba, mesma = k === mostra.k; mostra.k = k;
    tela.innerHTML = (st.v === 'fila' ? fila() : st.v === 'reservas' ? reservas() : form()) + janela() + '<div class="fl-av' + (st.aviso ? ' on' : '') + '">' + st.aviso + '</div>';
    cx = q('.fl-cx'); if (cx && mesma && y) cx.scrollTop = y;
    painel();
  }
  function painel() {
    var g = st.passo != null ? st.passo : st.jan === 'novo' ? 0 : st.sentar != null ? 2 : st.v === 'form' ? 3 : st.v === 'reservas' ? 4 : (function () { var i = 0; while (i < 4 && st.feitos[i]) i++; return i; })();
    [].forEach.call(raiz.querySelectorAll('[data-passo]'), function (li, i) { li.className = (i === g ? 'on' : '') + (st.feitos[i] && i !== g ? ' ok' : ''); });
    var c = q('.dt-coz'); c.hidden = !st.log.length;
    c.querySelector('ul').innerHTML = st.log.map(function (l) { return '<li><span>' + l + '</span></li>'; }).join('');
  }
  var tA;
  function aviso(t) { st.aviso = t; var e = q('.fl-av'); if (e) { e.textContent = t; e.classList.add('on'); } clearTimeout(tA); tA = setTimeout(function () { st.aviso = ''; var x = q('.fl-av'); if (x) x.classList.remove('on'); }, 2400); }
  var INFO = { pedido: 'No restaurante, abre o cardápio para o cliente pedir ainda na fila', transf: 'No restaurante, transfere o cliente da fila para outra comanda', zap: 'No restaurante, abre a conversa com o cliente no WhatsApp' };

  raiz.addEventListener('input', function (e) {
    var d = e.target.dataset;
    if (d.nome !== undefined) st.novo.nome = lim(e.target.value);
    if (d.rnome !== undefined) st.res.nome = lim(e.target.value);
    if (d.robs !== undefined) st.res.obs = lim(e.target.value);
  });
  raiz.addEventListener('click', function (e) {
    var t = e.target.closest('button,[data-passo],[data-zapnovo],[data-rcel],[data-dur]');
    if (!t || !raiz.contains(t)) return;
    var d = t.dataset, f;
    if (d.passo !== undefined) { st.passo = +d.passo; return painel(); }
    st.passo = null;
    if (d.nada !== undefined) return;
    if (d.aba !== undefined) { st.aba = d.aba; return mostra(); }
    if (d.fj !== undefined) { st.jan = null; return mostra(); }
    if (d.volta !== undefined) { if (st.v !== 'fila') { st.v = st.v === 'form' ? 'reservas' : 'fila'; st.jan = null; mostra(); } return; }
    if (d.info !== undefined) return aviso(INFO[d.info]);
    if (d.qr !== undefined) return aviso('No restaurante, abre o QR para o cliente entrar na fila pelo celular');
    if (d.exc !== undefined) return aviso(st.exc ? st.exc + ' cliente(s) saíram da fila hoje' : 'Ninguém saiu da fila ainda');
    if (d.add !== undefined) { st.jan = 'novo'; st.novo = { qtd: 2 }; st.sentar = null; st.aba = 'fila'; return mostra(); }
    if (d.zapnovo !== undefined) { if (!st.novo.zap) { st.novo.zap = '(00) 90000-0000'; st.novo.nome = 'Cliente Exemplo'; mostra(); aviso('Cliente já cadastrado: o nome veio sozinho'); } return; }
    if (d.np !== undefined) { st.novo.qtd = Math.max(1, Math.min(12, (st.novo.qtd || 2) + +d.np)); return mostra(); }
    if (d.pri !== undefined) { st.novo.pri = !st.novo.pri; return mostra(); }
    if (d.salva !== undefined) {
      if (F.length >= 6) { st.jan = null; mostra(); return aviso('Sente ou chame alguém antes de pôr mais gente na fila'); }
      f = { nome: (st.novo.nome || '').trim() || 'Cliente Exemplo', qtd: st.novo.qtd || 2, min: 0, t: Date.now(), cham: 0, nota: '', pri: st.novo.pri };
      F.push(f); st.jan = null; st.feitos[0] = 1; log('Fila · ' + f.nome + ' entrou, ' + f.qtd + ' pessoas'); mostra(); return aviso(f.nome + ' entrou na fila');
    }
    if (d.chama !== undefined) { f = F[+d.chama]; f.cham++; st.feitos[1] = 1; log('WhatsApp · aviso de mesa quase pronta para ' + f.nome); mostra(); return aviso('Aviso no WhatsApp: ele tem dez minutos para chegar'); }
    if (d.sentar !== undefined) {
      if (!M.some(function (m) { return m.st === 'li'; })) return aviso('Nenhuma mesa livre agora: limpe uma mesa suja');
      st.sentar = st.sentar === +d.sentar ? null : +d.sentar; if (st.sentar != null) st.aba = 'mesas'; return mostra();
    }
    if (d.cancela !== undefined) { st.sentar = null; st.aba = 'fila'; return mostra(); }
    if (d.mesa !== undefined) { st.mesa = +d.mesa; st.jan = 'conf'; return mostra(); }
    if (d.encaminha !== undefined) {
      f = F.splice(st.sentar, 1)[0]; var m = M[st.mesa - 1]; m.st = 'oc'; m.cli = f.nome; st.sentar = null; st.jan = null; st.feitos[2] = 1;
      log('Mesa ' + m.n + ' · ' + f.nome + ' sentou depois de ' + espera(f) + ' min'); mostra(); return aviso(f.nome + ' saiu da fila: mesa ' + m.n + ' ocupada');
    }
    if (d.desiste !== undefined) { f = F.splice(+d.desiste, 1)[0]; st.exc++; st.sentar = null; log('Fila · ' + f.nome + ' desistiu'); mostra(); return aviso(f.nome + ' saiu da fila'); }
    if (d.limpa !== undefined) { M[+d.limpa - 1].st = 'li'; mostra(); return aviso('Mesa ' + d.limpa + ' limpa'); }
    if (d.nova !== undefined) { st.v = 'form'; st.res = { dur: 90, p: 4 }; st.sentar = null; st.jan = null; return mostra(); }
    if (d.lista !== undefined) { st.v = 'reservas'; return mostra(); }
    if (d.rcel !== undefined) { if (!st.res.cel) { st.res.cel = '(00) 90000-0000'; st.res.nome = 'Cliente Exemplo'; mostra(); } return; }
    if (d.dur !== undefined) { st.res.dur = { 30: 60, 60: 90, 90: 120, 120: 30 }[st.res.dur || 90]; return mostra(); }
    if (d.rp !== undefined) { st.res.p = Math.max(1, Math.min(20, (st.res.p || 4) + +d.rp)); return mostra(); }
    if (d.salvares !== undefined) {
      if (!st.res.cel) return aviso('Toque no campo do celular');
      if (RS.length >= 6) RS.splice(2, 1);
      var r = { h: '21:00', nome: ((st.res.nome || '').trim() || 'Cliente Exemplo').toUpperCase(), obs: (st.res.obs || '').trim(), p: st.res.p || 4, mesa: 'sem mesa', st: 'ac' };
      RS.push(r); st.v = 'reservas'; st.feitos[3] = 1; log('Reserva · ' + ((st.res.nome || '').trim() || 'Cliente Exemplo') + ', 21:00, ' + r.p + ' pessoas'); mostra(); return aviso('Reserva lançada: a confirmar');
    }
    if (d.confirma !== undefined) { RS[+d.confirma].st = 'ok'; st.feitos[4] = 1; log('Reserva · ' + RS[+d.confirma].h + ' confirmada'); mostra(); return aviso('Reserva confirmada'); }
    if (d.rsenta !== undefined) { RS[+d.rsenta].st = 'sentou'; log('Reserva · ' + RS[+d.rsenta].h + ' sentou'); mostra(); return aviso('Cliente da reserva encaminhado para a mesa'); }
  });
  setInterval(function () { if (st.v === 'fila' && !st.jan && !document.hidden) [].forEach.call(raiz.querySelectorAll('.fl-ls .e b'), function (b, i) { if (F[i]) b.textContent = espera(F[i]) + ' min'; }); }, 15000);

  function escala() { var vw = window.innerWidth, z = vw <= 1000 ? Math.max(.8, Math.min(1.3, (vw - 44) / 800)) : Math.max(.6, Math.min(1.35, (raiz.clientWidth - 36 - 350) / 800, (window.innerHeight - 170) / 450)); raiz.style.setProperty('--z', z.toFixed(3)); }
  escala(); window.addEventListener('resize', escala);
  mostra();
})();
