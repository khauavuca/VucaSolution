/* Vitrine para mexer: Parâmetros › Vuca Food na Retaguarda, com a prévia da página ao lado. Usa demo-financeiro.css (moldura) */
(function () {
  var raiz = document.querySelector('.dt[data-demo="vitrine"]');
  if (!raiz) return;
  var CK = [['logo', 'Logo'], ['capa', 'Foto de capa'], ['titulo', 'Título'], ['texto', 'Texto de apresentação'], ['hora', 'Horário de funcionamento'], ['pag', 'Forma de pagamento ativa'], ['func', 'Funcionalidade ligada'], ['end', 'Endereço com localização'], ['frete', 'Frete configurado']];
  var FN = [['salao', 'Salão', 'Apareça no marketplace de salão', 'storefront', 0], ['card', 'Cardápio Digital', 'Veja todos os itens e preços', 'restaurant', 1], ['deliv', 'Delivery', 'Peça e receba em casa', 'local_shipping', 1], ['ret', 'Retirar na Loja', 'Retire seu pedido no balcão', 'shopping_bag', 1], ['mesa', 'Pedir na Mesa', 'Comanda digital na mesa', 'schedule', 1], ['fila', 'Fila de Espera', 'Entre na fila virtual', 'group', 1], ['papa', 'Papa Fila', 'Peça antes de chegar', 'bolt', 1], ['res', 'Reserva', 'Agende sua visita', 'calendar_today', 0]];
  var DS = [['Ambiente', 'O salão, a fachada, a mesa posta, a vista.', 'storefront', ['img/casas/churrascaria.jpg', 'img/churrasco.jpg', 'img/retro.jpg']], ['Produto', 'Os pratos e as bebidas que são a cara do restaurante.', 'shopping_bag', ['img/picanha.jpg', 'img/shake.jpg', 'img/brownie.jpg']], ['Bastidores', 'A cozinha, o preparo, a equipe.', 'photo_camera', ['img/casas/churrascaria.jpg', 'img/gorgon.jpg', 'img/agridoce.jpg']], ['Clientes', 'Quem frequenta o restaurante, com autorização.', 'groups', ['img/agridoce.jpg', 'img/shake.jpg', 'img/picanha.jpg']]];
  var MENU = ['Inicial', 'Destaques', 'Sobre', 'Horário', 'Pagamento', 'Links', 'Cardápio', 'Explorar', 'Avaliações'];
  var PASSOS = [
    ['O checklist diz o que falta para aparecer', 'No topo, os nove itens que a página precisa para entrar no app. Cada item é um atalho para o lugar onde se arruma. Se um item for apagado depois, o restaurante sai da lista sozinha.', 'Toque em Foto de capa, no checklist, e depois em Enviar foto.'],
    ['Você mexe e a prévia muda na hora', 'À direita, a página como o cliente vê. O título e a nitidez do banner mudam na prévia enquanto você mexe.', 'Troque o título do restaurante ou arraste a nitidez do banner.'],
    ['Cada chave ligada vira um botão na página', 'Salão, Cardápio Digital, Delivery, Retirar na Loja, Pedir na Mesa, Fila de Espera, Papa Fila e Reserva. Com o Salão ou o Delivery ligado e o checklist completo, o restaurante aparece no marketplace.', 'Em Funcionalidades, ligue o Salão e mais duas chaves.'],
    ['As bolinhas mostram o restaurante em fotos e vídeos', 'Ambiente, Produto, Bastidores e Clientes, com até 3 fotos ou vídeos em pé cada. A posição com mídia fica No ar.', 'No menu, toque em Destaques e depois num + para enviar.']
  ];
  var st = { v: 'Inicial', aba: 'edit', capa: false, tit: 'Sua Casa', nit: 85, f: {}, d: [0, 0, 0, 0], aviso: '', ver: null, fez: {} }, tAv;
  var ms = function (i) { return '<span class="ms f">' + i + '</span>'; };
  var esc = function (t) { return t.replace(/[<>&"]/g, ''); };
  var feito = function (k) { return k === 'capa' ? st.capa : k === 'titulo' ? !!st.tit.trim() : k === 'func' ? FN.some(function (x) { return st.f[x[0]]; }) : true; };
  var pct = function () { return Math.round(CK.filter(function (c) { return feito(c[0]); }).length / CK.length * 100); };

  raiz.classList.add('fi'); raiz.classList.add('fi-cel'); // fi-cel: versão de celular (v121)
  raiz.innerHTML =
    '<div class="fi-rol"><p class="fi-dica">' + ms('swipe') + 'Arraste a tela para o lado para ver tudo.</p><div class="dt-ap"><div class="fi-tela vt" role="application" aria-label="Tela de demonstração de Parâmetros, Vuca Food"></div></div></div>' +
    '<div class="dt-ex"><ol class="dt-ps">' + PASSOS.map(function (s, i) { return '<li data-passo="' + i + '"><b>' + s[0] + '</b><div><p>' + s[1] + '</p><p class="ac"><span class="ms f">touch_app</span><span>' + s[2] + '</span></p></div></li>'; }).join('') + '</ol>' +
    '<p class="dt-nota">Casa, fotos e textos são de demonstração. A tela segue Parâmetros › Vuca Food da Retaguarda, resumida: aqui funcionam as partes Inicial e Destaques, e a prévia mostra só o perfil. Enviar foto e o + colocam uma foto de exemplo no lugar do arquivo que você escolheria; no sistema, os destaques são sempre em pé, e o vídeo vai até 15 segundos, sem áudio.</p></div>';
  var tela = raiz.querySelector('.fi-tela');
  function aviso(t) { st.aviso = t; clearTimeout(tAv); tAv = setTimeout(function () { st.aviso = ''; var a = tela.querySelector('.fi-av'); if (a) a.classList.remove('on'); }, 3400); }

  function check() {
    return '<div class="vt-ck"><i class="pc' + (pct() === 100 ? ' ok' : '') + '">' + pct() + '%</i>' + CK.map(function (c) { var ok = feito(c[0]); return '<button class="' + (ok ? 'ok' : 'no') + '" data-ck="' + c[0] + '"><i>' + ms(ok ? 'check' : 'priority_high') + '</i>' + c[1] + '</button>'; }).join('') + '</div>';
  }
  function linhaMk(nome, chave) {
    var falta = !st.capa ? 'Falta a foto de capa.' : !st.tit.trim() ? 'Falta o título.' : !st.f[chave] ? 'Ligue a chave ' + nome + ' em Funcionalidades.' : '';
    return '<p class="mk"><b>' + nome + '</b>' + (falta ? '<u class="n">NÃO APARECE</u>' + falta : '<u>APARECE</u>Tudo pronto: aparece no marketplace de ' + nome.toLowerCase() + '.') + '</p>';
  }
  function inicial() {
    return '<section><h6>MARKETPLACE DO VUCA FOOD</h6><p class="tx">A unidade só aparece na lista de restaurantes do app, em cada canal, com tudo abaixo completo. Se algum item for apagado depois, ela sai da lista sozinha.</p><div data-mk>' + linhaMk('Salão', 'salao') + linhaMk('Delivery', 'deliv') + '</div></section>' +
      '<section data-s="titulo"><h6>TELA INICIAL DA UNIDADE</h6><div class="g2"><label>Título no Vuca Food<input class="vt-ti" value="' + esc(st.tit) + '" maxlength="28" aria-label="Título no Vuca Food"></label><label>Nitidez do banner<span class="rg"><small>DESFOCADO</small><input class="vt-ni" type="range" min="0" max="100" value="' + st.nit + '" aria-label="Nitidez do banner"><small>NÍTIDO</small><b data-nv>' + st.nit + '%</b></span><em>Arraste e veja o efeito no banner ao lado.</em></label></div></section>' +
      '<section data-s="capa"><h6>MÍDIAS</h6><div class="g2"><div class="md"><small>LOGO</small><i class="lg">SUA<br>CASA</i><p><button data-fora="midia">' + ms('sync') + 'Trocar</button></p></div><div class="md"><small>FOTO DE CAPA</small>' + (st.capa ? '<img src="img/churrasco.jpg" alt=""><p><button data-fora="midia">' + ms('sync') + 'Trocar</button><button class="r" data-capa="0">' + ms('close') + 'Remover</button></p>' : '<span class="vz">' + ms('image') + 'Sem foto</span><p><button class="pr" data-capa="1">' + ms('upload') + 'Enviar foto</button></p>') + '</div></div></section>' +
      '<section data-s="func"><h6>FUNCIONALIDADES</h6><p class="tx">Cada funcionalidade ligada vira um botão na página da unidade, como na prévia ao lado; o Salão só coloca a unidade no marketplace de salão. O QR abre em outra aba para imprimir.</p><div class="fn">' + FN.map(function (x) { var on = st.f[x[0]]; return '<div class="' + (on ? 'on' : '') + '"><button class="tg" data-fn="' + x[0] + '" role="switch" aria-checked="' + (on ? 'true' : 'false') + '" aria-label="' + x[1] + '"><i></i></button><span class="ic">' + ms(x[3]) + '</span><span class="nm"><b>' + x[1] + '</b><small>' + x[2] + '</small></span>' + (x[4] ? '<button class="qr" data-fora="qr" aria-label="QR Code de ' + x[1] + '">' + ms('qr_code_2') + '</button>' : '') + '</div>'; }).join('') + '</div></section>';
  }
  function destaques() {
    return '<section><h6>DESTAQUES: AS BOLINHAS DA SUA CASA</h6><p class="tx">No perfil da unidade no app, o cliente vê quatro bolinhas: <b>Ambiente</b>, <b>Produto</b>, <b>Bastidores</b> e <b>Clientes</b>. Aqui você monta as quatro, com até 3 fotos ou vídeos cada, sempre <b>em pé (retrato 9:16)</b>. Vídeo de até 15 segundos, sem áudio. Bolinha sem mídia não aparece.</p>' +
      DS.map(function (g, i) { return '<div class="dg"><b>' + g[0] + '</b><small>' + g[1] + '</small><div>' + [0, 1, 2].map(function (k) { return k < st.d[i] ? '<span class="on"><img src="' + g[3][k] + '" alt=""><u>NO AR</u><button data-dr="' + i + '" aria-label="Remover">' + ms('close') + '</button></span>' : k === st.d[i] ? '<button class="ad" data-da="' + i + '" aria-label="Enviar foto ou vídeo para ' + g[0] + '">+</button>' : '<span></span>'; }).join('') + '</div></div>'; }).join('') + '</section>';
  }
  function previa() {
    var f = st.f, b = '';
    var canais = [['salao', 'Salão'], ['deliv', 'Delivery'], ['ret', 'Retirar']].filter(function (c) { return f[c[0]]; });
    if (canais.length) b += '<div class="cn">' + canais.map(function (c, i) { return '<i class="' + (i ? '' : 'on') + '">' + c[1] + '</i>'; }).join('') + '</div>';
    if (f.card) b += '<i class="bt">' + ms('menu_book') + 'Ver cardápio</i>';
    [['mesa', 'restaurant', 'Pedir na mesa', 'Pelo QR da mesa'], ['res', 'calendar_month', 'Reservar mesa', 'Escolha o dia e o horário'], ['fila', 'hourglass_bottom', 'Fila de espera', 'Entre na fila pelo app'], ['papa', 'bolt', 'Papa fila', 'Peça antes de chegar']].forEach(function (r) { if (f[r[0]]) b += '<i class="ln">' + ms(r[1]) + '<span><b>' + r[2] + '</b><small>' + r[3] + '</small></span>' + ms('chevron_right') + '</i>'; });
    if (!b) b = '<p class="sem">Nenhuma funcionalidade ligada: a página fica sem botões.</p>';
    return '<aside class="vt-pv"><p><small>COMO FICA NO VUCA FOOD</small><em>abrir página →</em></p><div class="ab"><button class="on">Perfil</button><button data-fora="aba">Cardápio</button><button data-fora="aba">Sobre</button><button data-fora="aba">Marca</button></div>' +
      '<div class="ph"><div class="tp">' + ms('chevron_left') + '<b data-pt>' + esc(st.tit) + '</b>' + ms('play_arrow') + ms('menu') + '</div><div class="sc"><div class="cv">' + (st.capa ? '<img data-cv src="img/churrasco.jpg" alt="" style="filter:blur(' + ((100 - st.nit) / 25).toFixed(2) + 'px)">' : '<span>' + ms('image') + 'sem foto de capa</span>') + '</div>' +
      '<div class="id"><i class="lg">SUA<br>CASA</i><span><b><span data-pt>' + esc(st.tit) + '</span>' + ms('verified') + '</b><small>● ABERTO AGORA</small></span></div><i class="sg">+ Seguir</i>' +
      '<div class="bo">' + DS.map(function (g, i) { return '<span class="' + (st.d[i] ? 'on' : '') + '"><i>' + (st.d[i] ? '<img src="' + g[3][0] + '" alt="">' : ms(g[2])) + '</i>' + g[0] + '</span>'; }).join('') + '</div>' + b + '</div></div></aside>';
  }
  function mostra(guarda) {
    var m = tela.querySelector('.vt-m'), y = guarda && m ? m.scrollTop : 0;
    tela.innerHTML = '<div class="vt-rl"><b>VU<br>CA</b>' + ['home', 'receipt_long', 'payments', 'inventory_2', 'groups', 'two_wheeler', 'campaign', 'settings'].map(function (i, k) { return '<i class="' + (k === 7 ? 'on' : '') + '">' + ms(i) + '</i>'; }).join('') + '</div>' +
      '<div class="vt-b"><div class="vt-bc">Parâmetros <span>›</span> Vuca Food<b>' + ms('storefront') + 'SUA CASA' + ms('expand_more') + '</b></div>' + check() +
      // celular: as três colunas viram abas (Inicial, Destaques e Prévia); no computador esta barra fica escondida
      '<div class="vt-abas">' + ['Inicial', 'Destaques'].map(function (x) { return '<button class="' + (st.aba === 'edit' && st.v === x ? 'on' : '') + '" data-mn="' + x + '">' + ms(x === 'Inicial' ? 'tune' : 'auto_stories') + x + '</button>'; }).join('') + '<button class="' + (st.aba === 'prev' ? 'on' : '') + '" data-vaba="prev">' + ms('smartphone') + 'Prévia</button></div>' +
      '<div class="vt-g" data-aba="' + st.aba + '"><nav class="vt-mn"><b>Meu Vuca Food' + ms('expand_more') + '</b>' + MENU.map(function (x) { return '<button class="' + (st.v === x ? 'on' : '') + '" data-mn="' + x + '">' + x + '</button>'; }).join('') + '<b>Pedidos</b><b>Frete</b><b>Salão' + ms('chevron_right') + '</b><b>Avançado' + ms('chevron_right') + '</b></nav>' +
      '<div class="vt-m">' + (st.v === 'Destaques' ? destaques() : inicial()) + '</div>' + previa() + '</div></div><div class="fi-av' + (st.aviso ? ' on' : '') + '">' + st.aviso + '</div>';
    m = tela.querySelector('.vt-m'); if (y) m.scrollTop = y;
    passos();
  }
  function passos() {
    var f = st.fez, cur = !f.capa ? 0 : !f.prev ? 1 : !f.func ? 2 : 3, fim = cur === 3 && f.dest;
    [].forEach.call(raiz.querySelectorAll('[data-passo]'), function (li, i) { li.className = (i < cur || fim ? 'ok ' : '') + (i === (st.ver === null ? cur : st.ver) ? 'on' : ''); });
  }
  function rola(s) { var m = tela.querySelector('.vt-m'), a = tela.querySelector('[data-s="' + s + '"]'); if (m && a) m.scrollTop = a.offsetTop - m.offsetTop - 4; }
  raiz.addEventListener('click', function (e) {
    var t = e.target.closest('button,[data-passo]'); if (!t || !raiz.contains(t)) return;
    var d = t.dataset, guarda = true, ir = null;
    if ('passo' in d) { st.ver = +d.passo; passos(); return; }
    st.ver = null;
    if ('vaba' in d) { st.aba = d.vaba; guarda = false; }
    else if ('ck' in d) { st.v = 'Inicial'; st.aba = 'edit'; ir = d.ck === 'capa' || d.ck === 'logo' ? 'capa' : d.ck === 'titulo' ? 'titulo' : d.ck === 'func' ? 'func' : null; if (!ir) aviso('No sistema, este atalho leva a ' + (d.ck === 'texto' || d.ck === 'end' ? 'Sobre' : d.ck === 'hora' ? 'Horário' : d.ck === 'pag' ? 'Pagamento' : 'Frete') + '. Aqui ele já está pronto.'); }
    else if ('mn' in d) { if (d.mn === 'Inicial' || d.mn === 'Destaques') { st.v = d.mn; st.aba = 'edit'; guarda = false; } else aviso(d.mn + ' existe no sistema. Esta demonstração abre Inicial e Destaques.'); }
    else if ('capa' in d) { st.capa = d.capa === '1'; if (st.capa) { st.fez.capa = 1; aviso('Foto de capa enviada. O checklist e a prévia já mudaram.'); } }
    else if ('fn' in d) { st.f[d.fn] = !st.f[d.fn]; if (st.f.salao && FN.filter(function (x) { return st.f[x[0]]; }).length >= 3) st.fez.func = 1; }
    else if ('da' in d) { st.d[+d.da]++; st.fez.dest = 1; aviso(DS[+d.da][0] + ': mídia enviada e no ar. A bolinha apareceu na prévia.'); }
    else if ('dr' in d) st.d[+d.dr] = Math.max(0, st.d[+d.dr] - 1);
    else if ('fora' in d) aviso(d.fora === 'qr' ? 'No sistema, abre o QR Code desta funcionalidade para imprimir.' : d.fora === 'aba' ? 'No sistema, a prévia também mostra Cardápio, Sobre e Marca.' : 'No sistema, abre a escolha do arquivo.');
    mostra(guarda);
    if (ir) rola(ir);
  });
  raiz.addEventListener('input', function (e) {
    var t = e.target;
    if (t.classList.contains('vt-ti')) { st.tit = t.value; [].forEach.call(tela.querySelectorAll('[data-pt]'), function (x) { x.textContent = st.tit; }); tela.querySelector('.vt-ck').outerHTML = check(); tela.querySelector('[data-mk]').innerHTML = linhaMk('Salão', 'salao') + linhaMk('Delivery', 'deliv'); }
    else if (t.classList.contains('vt-ni')) { st.nit = +t.value; tela.querySelector('[data-nv]').textContent = st.nit + '%'; var c = tela.querySelector('[data-cv]'); if (c) c.style.filter = 'blur(' + ((100 - st.nit) / 25).toFixed(2) + 'px)'; }
    else return;
    if (!st.fez.prev) { st.fez.prev = 1; passos(); }
  });
  function escala() { var vw = window.innerWidth, z = vw <= 1000 ? Math.max(.8, Math.min(1.3, (vw - 44) / 800)) : Math.max(.6, Math.min(1.35, (raiz.clientWidth - 36 - 350) / 800, (window.innerHeight - 220) / 450)); raiz.style.setProperty('--z', z.toFixed(3)); }
  escala(); window.addEventListener('resize', escala);
  mostra();
})();
