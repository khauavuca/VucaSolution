/* VUCA Zap para mexer: o celular do cliente recebendo os avisos automáticos conforme o que acontece no restaurante (base 360x640, escala por --z). Textos de exemplo. */
(function () {
  var raiz = document.querySelector('.dt[data-demo="zap"]');
  if (!raiz) return;
  var PASSOS = [
    ['Cada etapa do restaurante vira um aviso', 'O aviso sai sozinho, pelo WhatsApp do restaurante, na hora em que a etapa acontece no sistema. O primeiro é o de boas-vindas, com o link do cardápio e o da fila.', 'Em Salão, toque em Chegou no restaurante.'],
    ['A fila anda sem ninguém ligar', 'Primeiro o cliente sabe que é o próximo e fica por perto. Quando a mesa está pronta, ele é chamado. No fechamento, a mensagem traz o número de visitas dele e o link para avaliar.', 'Toque em Próximo da fila, Chamar da fila e Fechar a mesa, nessa ordem.'],
    ['O delivery avisa em três etapas', 'O cliente recebe o pedido aceito, com o resumo do que pediu, depois o aviso de produzido e o de despachado. É o que evita a ligação perguntando se já saiu.', 'Em Delivery, toque em Pedido aceito, Produzido e Despachado.'],
    ['Você escreve e liga só o que quiser', 'Cada mensagem tem uma chave Ativar e um texto que o restaurante edita, com palavras-chave que o sistema troca pelo nome do cliente, pelas visitas e pelos links.', 'Toque em uma mensagem do celular para ver o texto e a chave Ativar.']
  ];
  var ms = function (i) { return '<span class="ms f">' + i + '</span>'; };
  /* mensagem: id, grupo, botão, nome, texto com palavras-chave */
  var M = [
    ['boas', 'Salão', 'Chegou no restaurante', 'Boas-vindas', 'Olá, [nome]! Que bom ter você na Sua Casa. Nosso cardápio: [linkCardapio]. Para entrar na fila: [filaLink]'],
    ['prox', 'Salão', 'Próximo da fila', 'Chamar o próximo da fila', '[nome], você é o próximo da fila. Fique por perto!'],
    ['fila', 'Salão', 'Chamar da fila', 'Chamar cliente da fila', '[nome], a sua mesa está sendo preparada. Aguardamos você na recepção!'],
    ['fech', 'Salão', 'Fechar a mesa', 'Fechamento de mesa', 'Obrigado pela visita, [nome]! Esta foi a sua [visitas]ª visita. Conte para a gente como foi: [avaliacaoLink]'],
    ['balc', 'Balcão', 'Lanche pronto', 'Lanche do balcão pronto', '[nome], seu pedido está pronto! Pode retirar no balcão. Da próxima vez, peça pelo VucaFood.'],
    ['ace', 'Delivery', 'Pedido aceito', 'Delivery: pedido aceito', '[nome], seu pedido foi aceito! [resumoPedidoDelivery]'],
    ['prod', 'Delivery', 'Produzido', 'Delivery: pedido produzido', '[nome], seu pedido ficou pronto e já aguarda o entregador.'],
    ['desp', 'Delivery', 'Despachado', 'Delivery: pedido despachado', '[nome], seu pedido saiu para entrega.']
  ];
  var TROCA = { nome: 'Ana', visitas: '3', linkCardapio: 'suacasa.exemplo/cardapio', filaLink: 'suacasa.exemplo/fila', avaliacaoLink: 'suacasa.exemplo/avaliar', resumoPedidoDelivery: '1x Smash duplo, 1x Refrigerante lata.' };
  var st = { msgs: [], off: {}, ab: null, h: 19 * 60 + 2, aviso: '', ver: null, fez: {} };
  var esc = function (t) { return t.replace(/&/g, '&amp;').replace(/</g, '&lt;'); };
  var pronta = function (t) { return esc(t).replace(/\[(\w+)\]/g, function (m, k) { var v = TROCA[k]; return /link/i.test(k) ? '<u>' + v + '</u>' : v; }); };
  var chaves = function (t) { return esc(t).replace(/\[(\w+)\]/g, '<i>[$1]</i>'); };
  var hora = function (m) { return ('0' + Math.floor(m / 60) % 24).slice(-2) + ':' + ('0' + m % 60).slice(-2); };

  raiz.classList.add('zp');
  var grupos = ['Salão', 'Balcão', 'Delivery'];
  raiz.innerHTML =
    '<div class="zp-col"><div class="zp-dm"><p>' + ms('science') + 'Demonstração: o que acontece no restaurante</p>' + grupos.map(function (g) { return '<div><small>' + g + '</small>' + M.map(function (m, k) { return m[1] === g ? '<button data-ev="' + k + '">' + m[2] + '</button>' : ''; }).join('') + '</div>'; }).join('') + '</div>' +
    '<div class="dt-ap"><div class="zp-tela" role="application" aria-label="Celular do cliente, de demonstração"><div class="zp-cx"></div></div></div></div>' +
    '<div class="dt-ex"><ol class="dt-ps">' + PASSOS.map(function (s, i) { return '<li data-passo="' + i + '"><b>' + s[0] + '</b><div><p>' + s[1] + '</p><p class="ac"><span class="ms f">touch_app</span><span>' + s[2] + '</span></p></div></li>'; }).join('') + '</ol>' +
    '<p class="dt-nota">Esta demonstração mostra o lado do cliente: o celular dele recebendo os avisos. Ela não reproduz a tela de configuração da Retaguarda, e os botões da faixa tracejada só simulam o que acontece no restaurante. As mensagens e as etapas são as do VUCA Zap; os textos, o nome e os links são exemplos, porque cada restaurante escreve os seus. Nenhuma mensagem é enviada.</p></div>';
  var cx = raiz.querySelector('.zp-cx'), tAv;
  function aviso(t) { st.aviso = t; clearTimeout(tAv); tAv = setTimeout(function () { st.aviso = ''; var a = cx.querySelector('.zp-av'); if (a) a.classList.remove('on'); }, 2800); }
  function folha() {
    var m = M[st.ab], off = st.off[st.ab];
    return '<div class="zp-veu" data-fx></div><div class="zp-fl"><h6>' + m[3] + '<button data-fx aria-label="Fechar">' + ms('close') + '</button></h6><button class="zp-sw' + (off ? '' : ' on') + '" data-sw><i></i><span>' + (off ? 'Desligada: este aviso não é enviado' : 'Ativada: o aviso sai sozinho') + '</span></button><small>TEXTO QUE A CASA ESCREVE</small><p class="tx">' + chaves(m[4]) + '</p><small>COMO CHEGA PARA O CLIENTE</small><p class="pv">' + pronta(m[4]) + '</p></div>';
  }
  function mostra(novo) {
    cx.innerHTML = '<div class="zp-top">' + ms('arrow_back') + '<i>SC</i><div><b>Sua Casa</b><small>mensagens automáticas</small></div></div>' +
      '<div class="zp-ch" data-sc>' + (st.msgs.length ? '<em>HOJE</em>' + st.msgs.map(function (x, k) { return '<button class="zp-m' + (novo && k === st.msgs.length - 1 ? ' nv' : '') + '" data-msg="' + x.k + '"><span>' + pronta(M[x.k][4]) + '</span><small>' + x.h + '</small></button>'; }).join('') : '<p class="zp-vz">' + ms('chat') + 'Nenhuma mensagem ainda.<br>Toque em um botão da faixa acima para o restaurante disparar o primeiro aviso.</p>') + '</div>' +
      '<div class="zp-rd">' + ms('lock') + 'Avisos automáticos do restaurante</div>' + (st.ab !== null ? folha() : '') + '<div class="zp-av' + (st.aviso ? ' on' : '') + '">' + st.aviso + '</div>';
    var sc = cx.querySelector('[data-sc]'); sc.scrollTop = sc.scrollHeight;
    var f = st.fez, cur = !f.ev ? 0 : !(f.fila && f.fech) ? 1 : !f.del ? 2 : 3, fim = cur === 3 && f.txt;
    [].forEach.call(raiz.querySelectorAll('[data-passo]'), function (li, i) { li.className = (i < cur || fim ? 'ok ' : '') + (i === (st.ver === null ? cur : st.ver) ? 'on' : ''); });
    [].forEach.call(raiz.querySelectorAll('[data-ev]'), function (b) { b.className = st.off[b.dataset.ev] ? 'off' : ''; });
  }
  raiz.addEventListener('click', function (e) {
    var t = e.target.closest('button,[data-passo],[data-fx]'); if (!t || !raiz.contains(t)) return;
    var d = t.dataset, novo = false;
    if ('passo' in d) { st.ver = +d.passo; mostra(); return; }
    st.ver = null;
    if ('ev' in d) {
      var k = +d.ev, id = M[k][0];
      st.ab = null;
      if (st.off[k]) aviso('"' + M[k][3] + '" está desligada: nada foi enviado.');
      else { st.h += 3 + k * 2; st.msgs.push({ k: k, h: hora(st.h) }); novo = true; st.fez.ev = 1; if (id === 'fila') st.fez.fila = 1; if (id === 'fech') st.fez.fech = 1; if (id === 'desp') st.fez.del = 1; }
    }
    else if ('msg' in d) { st.ab = +d.msg; st.fez.txt = 1; }
    else if ('sw' in d) st.off[st.ab] = !st.off[st.ab];
    else if ('fx' in d) st.ab = null;
    mostra(novo);
  });
  function escala() { var w = Math.min(window.innerWidth - 56, 440), z = window.innerWidth <= 900 ? Math.min(1, w / 360) : Math.min(1.12, Math.max(.8, (window.innerHeight - 176) / 640)); raiz.style.setProperty('--z', z.toFixed(3)); }
  escala(); window.addEventListener('resize', escala);
  mostra();
})();
