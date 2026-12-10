/* v139: contato que qualifica antes do WhatsApp.
   1. Todo "Agendar demonstração" abre um formulário: nome, WhatsApp, restaurante, faturamento e modo de atendimento.
      Depois o cliente escolhe o horário (Google Agenda da equipe, se configurado) ou dia e período.
   2. "Ver no meu restaurante" (home) pede o contato e mostra o VUCA com o nome do restaurante.
   3. Na página de Preços, a simulação abre depois do contato.
   O contato vai para o CRM configurado em assets/v139-config.js. */
(function () {
  var CFG = window.VUCA_CFG || { crm: { url: '' }, agenda: '', whatsapp: '5562998021164' };
  var KEY = 'vuca_lead', KNOME = 'vuca_rest';
  var FAT = ['até R$ 50 mil', '50 a 100 mil', '100 a 200 mil', '200 a 300 mil', '300 a 400 mil', 'acima de 400 mil'];
  var MODOS = [
    ['salao', 'table_restaurant', 'Salão com mesas'],
    ['balcao', 'storefront', 'Balcão e fast food'],
    ['delivery', 'two_wheeler', 'Delivery'],
    ['quilo', 'scale', 'Self-service e quilo'],
    ['bar', 'local_bar', 'Bar e balada'],
    ['cafe', 'local_cafe', 'Padaria e café']
  ];
  var RECO = {
    salao: [['pdv-mesa-v4.html#mexa', 'table_restaurant', 'Mapa de mesas', 'mesa aberta, fechando e livre na mesma tela'], ['pdv-pedir-mesa-v4.html#mexa', 'qr_code_2', 'Pedido pelo QR da mesa', 'o cliente pede sem chamar o garçom'], ['pdv-pos-v4.html#mexa', 'contactless', 'Conta na maquininha', 'dividida por pessoa, na própria mesa']],
    balcao: [['pdv-balcao-v4.html#mexa', 'storefront', 'Balcão', 'pedido, senha e cozinha no mesmo fluxo'], ['pdv-totem-v4.html#mexa', 'stay_primary_portrait', 'Totem', 'o cliente pede e paga sozinho'], ['pdv-kds-v4.html#mexa', 'soup_kitchen', 'Tela da cozinha', 'cada pedido com o prazo correndo']],
    delivery: [['delivery-integracoes-v4.html#mexa', 'hub', 'Pedidos num quadro só', 'marketplace, link e telefone juntos'], ['delivery-roteirizacao-v4.html#mexa', 'route', 'Roteirização', 'rota pronta e app do entregador'], ['food-delivery-v4.html#mexa', 'restaurant_menu', 'Delivery próprio', 'o cliente pede pelo seu link']],
    quilo: [['pdv-balanca-v4.html#mexa', 'scale', 'Balança integrada', 'o peso cai direto na comanda'], ['pdv-comanda-v4.html#mexa', 'badge', 'Comanda por pessoa', 'cartão ou pulseira de consumo'], ['pdv-balcao-v4.html#mexa', 'storefront', 'Balcão', 'fila andando no almoço']],
    bar: [['pdv-comanda-v4.html#mexa', 'badge', 'Comanda por pessoa', 'cartão, pulseira ou QR'], ['pdv-pos-v4.html#mexa', 'contactless', 'Conta na maquininha', 'o garçom fecha a conta onde estiver'], ['gestao-gorjeta-v4.html#mexa', 'payments', 'Gorjeta dividida', 'cálculo por garçom, sem planilha']],
    cafe: [['pdv-balcao-v4.html#mexa', 'storefront', 'Balcão', 'pedido e senha sem fila'], ['gestao-estoque-v4.html#mexa', 'inventory_2', 'Estoque e etiqueta', 'validade calculada em cada pote'], ['food-cardapio-v4.html#mexa', 'menu_book', 'Cardápio digital', 'foto e vídeo em cada produto']]
  };

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (t) { return String(t || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var ms = function (i) { return '<span class="ms f">' + i + '</span>'; };
  var lido = function () { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } };
  var guarda = function (l) { try { localStorage.setItem(KEY, JSON.stringify(l)); if (l.restaurante) localStorage.setItem(KNOME, l.restaurante); } catch (e) {} };
  var digitos = function (t) { return String(t || '').replace(/\D/g, ''); };
  var fone = function (t) { var d = digitos(t).slice(0, 11); if (d.length < 3) return d; if (d.length < 7) return '(' + d.slice(0, 2) + ') ' + d.slice(2); return '(' + d.slice(0, 2) + ') ' + d.slice(2, d.length - 4) + '-' + d.slice(-4); };
  var modoNome = function (k) { for (var i = 0; i < MODOS.length; i++) if (MODOS[i][0] === k) return MODOS[i][2]; return ''; };
  var pagina = function () { var h = $('h1'); return (document.title || '').split('|')[0].trim() || (h ? h.textContent.trim() : ''); };

  /* envia para o CRM; sem CRM configurado, só guarda no navegador */
  function envia(l) {
    guarda(l);
    if (!CFG.crm || !CFG.crm.url) return;
    try {
      var h = { 'Content-Type': 'application/json' }, x = CFG.crm.headers || {};
      for (var k in x) h[k] = x[k];
      fetch(CFG.crm.url, { method: 'POST', headers: h, body: JSON.stringify(l), keepalive: true }).catch(function () {});
    } catch (e) {}
  }
  function zap(txt) { return 'https://wa.me/' + CFG.whatsapp + '?text=' + encodeURIComponent(txt); }
  function resumo(l) {
    return 'Nome: ' + l.nome + '\nRestaurante: ' + l.restaurante + '\nWhatsApp: ' + l.whatsapp +
      '\nFaturamento: ' + l.faturamento + '\nAtendimento principal: ' + modoNome(l.modo) +
      (l.produto ? '\nInteresse: ' + l.produto : '');
  }

  /* ---------- janela ---------- */
  var cx, ct, onFecha = null;
  function cria() {
    cx = document.createElement('div'); cx.className = 'vc-fu'; cx.hidden = true;
    cx.innerHTML = '<div class="vc-jn" role="dialog" aria-modal="true" aria-labelledby="vcT"><button type="button" class="vc-x" aria-label="Fechar">' + ms('close') + '</button><div class="vc-ct"></div></div>';
    document.body.appendChild(cx); ct = $('.vc-ct', cx);
    cx.addEventListener('click', function (e) { if (e.target === cx || e.target.closest('.vc-x')) fecha(); });
    addEventListener('keydown', function (e) { if (e.key === 'Escape' && !cx.hidden) fecha(); });
  }
  function abre(html) { ct.innerHTML = html; cx.hidden = false; document.documentElement.classList.add('vc-on'); var f = $('input:not([type=hidden])', ct); if (f && matchMedia('(pointer:fine)').matches) setTimeout(function () { f.focus(); }, 60); }
  function fecha() { cx.hidden = true; document.documentElement.classList.remove('vc-on'); if (onFecha) { var f = onFecha; onFecha = null; f(); } }

  /* ---------- formulário de qualificação ---------- */
  function form(o) {
    var l = lido() || {};
    var rest = o.restaurante || l.restaurante || '';
    return '<p class="vc-eb">' + ms(o.icone || 'calendar_month') + esc(o.eb || 'Demonstração') + '</p>' +
      '<h3 id="vcT">' + o.titulo + '</h3><p class="vc-sub">' + o.sub + '</p>' +
      '<form class="vc-f" novalidate>' +
      '<div class="vc-2"><label>Seu nome<input name="nome" autocomplete="name" maxlength="40" value="' + esc(l.nome) + '" required></label>' +
      '<label>WhatsApp<input name="whatsapp" inputmode="tel" autocomplete="tel" placeholder="(62) 99999-9999" value="' + esc(fone(l.whatsapp)) + '" required></label></div>' +
      '<label>Nome do restaurante<input name="restaurante" autocomplete="organization" maxlength="40" value="' + esc(rest) + '" required></label>' +
      '<fieldset><legend>Quanto o restaurante fatura por mês?</legend><div class="vc-ch vc-ch3">' +
      FAT.map(function (f, i) { return '<label><input type="radio" name="faturamento" value="' + f + '"' + (l.faturamento === f ? ' checked' : '') + '><span>' + f + '</span></label>'; }).join('') + '</div></fieldset>' +
      '<fieldset><legend>Como o restaurante mais atende?</legend><div class="vc-ch vc-ch2">' +
      MODOS.map(function (m) { return '<label><input type="radio" name="modo" value="' + m[0] + '"' + (l.modo === m[0] ? ' checked' : '') + '><span>' + ms(m[1]) + m[2] + '</span></label>'; }).join('') + '</div></fieldset>' +
      '<p class="vc-er" role="alert" hidden></p>' +
      '<button class="vc-bt" type="submit">' + o.botao + ms('arrow_forward') + '</button>' +
      (o.zap ? '<a class="vc-wa" href="' + zap('Olá! Quero conhecer o VUCA.') + '" target="_blank" rel="noopener"><img src="media/vuca-icones/whatsapp-w.svg" alt="">Prefiro falar agora no WhatsApp</a>' : '') +
      '<p class="vc-pv">' + ms('lock') + 'Usamos seus dados só para falar com você sobre o VUCA.</p></form>';
  }
  function le(f) {
    var d = new FormData(f), l = {
      nome: String(d.get('nome') || '').trim(), whatsapp: digitos(d.get('whatsapp')),
      restaurante: String(d.get('restaurante') || '').trim(), faturamento: d.get('faturamento') || '', modo: d.get('modo') || ''
    };
    var er = !l.nome ? 'Escreva o seu nome.' : l.whatsapp.length < 10 ? 'Confira o WhatsApp, com DDD.' : !l.restaurante ? 'Escreva o nome do restaurante.' :
      !l.faturamento ? 'Escolha a faixa de faturamento.' : !l.modo ? 'Escolha como o restaurante mais atende.' : '';
    var p = $('.vc-er', f); p.textContent = er; p.hidden = !er;
    return er ? null : l;
  }
  function liga(f, pronto) {
    var w = $('[name=whatsapp]', f);
    w.addEventListener('input', function () { var c = w.selectionStart === w.value.length; w.value = fone(w.value); if (c) w.setSelectionRange(w.value.length, w.value.length); });
    f.addEventListener('submit', function (e) { e.preventDefault(); var l = le(f); if (l) pronto(l); });
  }

  /* ---------- agendar ---------- */
  function dias() {
    var r = [], d = new Date(), N = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
    while (r.length < 6) { d.setDate(d.getDate() + 1); if (d.getDay() === 0) continue; r.push([N[d.getDay()], d.getDate() + '/' + (d.getMonth() + 1)]); }
    return r;
  }
  function agenda(l) {
    if (CFG.agenda) {
      abre('<p class="vc-eb">' + ms('event_available') + 'Escolha o horário</p><h3 id="vcT">Quando fica bom para você, ' + esc(l.nome.split(' ')[0]) + '?</h3>' +
        '<p class="vc-sub">A demonstração é por vídeo, com o cardápio do ' + esc(l.restaurante) + '. Escolha um horário livre da equipe.</p>' +
        '<div class="vc-ag"><iframe src="' + esc(CFG.agenda) + '" title="Agenda da equipe VUCA" loading="lazy"></iframe></div>' +
        '<a class="vc-wa" href="' + zap('Olá! Acabei de pedir uma demonstração do VUCA.\n' + resumo(l)) + '" target="_blank" rel="noopener"><img src="media/vuca-icones/whatsapp-w.svg" alt="">Prefiro combinar pelo WhatsApp</a>');
      return;
    }
    var ds = dias();
    abre('<p class="vc-eb">' + ms('event_available') + 'Escolha o horário</p><h3 id="vcT">Quando fica bom para você, ' + esc(l.nome.split(' ')[0]) + '?</h3>' +
      '<p class="vc-sub">A demonstração é por vídeo, com o cardápio do ' + esc(l.restaurante) + '. A equipe confirma o horário pelo WhatsApp.</p>' +
      '<form class="vc-f vc-hr" novalidate><fieldset><legend>Dia</legend><div class="vc-ch vc-ch3">' +
      ds.map(function (x) { return '<label><input type="radio" name="dia" value="' + x[0] + ' ' + x[1] + '"><span><b>' + x[0] + '</b> ' + x[1] + '</span></label>'; }).join('') + '</div></fieldset>' +
      '<fieldset><legend>Período</legend><div class="vc-ch vc-ch3">' +
      [['Manhã', '9h às 12h'], ['Tarde', '13h às 18h'], ['Noite', '18h às 20h']].map(function (x) { return '<label><input type="radio" name="per" value="' + x[0] + ' (' + x[1] + ')"><span><b>' + x[0] + '</b> ' + x[1] + '</span></label>'; }).join('') + '</div></fieldset>' +
      '<p class="vc-er" role="alert" hidden></p><button class="vc-bt vc-bt-wa" type="submit"><img src="media/vuca-icones/whatsapp-w.svg" alt="">Confirmar pelo WhatsApp</button></form>');
    var f = $('.vc-hr', ct);
    f.addEventListener('submit', function (e) {
      e.preventDefault(); var d = new FormData(f), dia = d.get('dia'), per = d.get('per'), p = $('.vc-er', f);
      p.textContent = !dia ? 'Escolha o dia.' : !per ? 'Escolha o período.' : ''; p.hidden = !p.textContent; if (p.textContent) return;
      l.horario = dia + ', ' + per; l.origem = l.origem || 'agendar'; envia(l);
      open(zap('Olá! Quero agendar uma demonstração do VUCA.\n' + resumo(l) + '\nHorário: ' + l.horario), '_blank', 'noopener');
      abre('<div class="vc-ok">' + ms('check_circle') + '<h3 id="vcT">Pedido de horário enviado.</h3><p class="vc-sub">Ficou para <b>' + esc(l.horario) + '</b>. Se o WhatsApp não abriu, toque abaixo para mandar a mensagem.</p>' +
        '<a class="vc-bt vc-bt-wa" href="' + zap('Olá! Quero agendar uma demonstração do VUCA.\n' + resumo(l) + '\nHorário: ' + l.horario) + '" target="_blank" rel="noopener"><img src="media/vuca-icones/whatsapp-w.svg" alt="">Abrir o WhatsApp</a></div>');
    });
  }
  function agendar(produto) {
    abre(form({ titulo: 'Veja o VUCA funcionando no seu restaurante.', sub: 'Conte um pouco do restaurante e escolha o horário. A demonstração mostra o sistema com o seu cardápio.', botao: 'Escolher o horário', zap: true }));
    liga($('.vc-f', ct), function (l) { l.origem = 'agendar'; l.pagina = pagina(); l.produto = produto || ''; l.data = new Date().toISOString(); envia(l); agenda(l); });
  }

  /* ---------- "Ver no meu restaurante" ---------- */
  function personaliza(l) {
    var r = RECO[l.modo] || RECO.salao, nm = esc(l.restaurante);
    abre('<p class="vc-eb">' + ms('auto_awesome') + 'Feito para o ' + nm + '</p><h3 id="vcT">O VUCA do <span class="vc-hl">' + nm + '</span>.</h3>' +
      '<p class="vc-sub">Para ' + esc(modoNome(l.modo).toLowerCase()) + ', faturando ' + esc(l.faturamento) + ' por mês, estas são as telas que mais mudam o dia. Toque para mexer: o nome do ' + nm + ' já aparece nelas.</p>' +
      '<div class="vc-rc">' + r.map(function (x) { return '<a href="' + x[0] + '"><span class="vc-ti">' + ms(x[1]) + '</span><span><b>' + x[2] + '</b><small>' + x[3] + '</small></span>' + ms('arrow_forward') + '</a>'; }).join('') + '</div>' +
      '<button type="button" class="vc-bt" data-vc-ag>' + ms('calendar_month') + 'Agendar a demonstração do ' + nm + '</button>' +
      '<a class="vc-wa" href="' + zap('Olá! Vi o VUCA no site e quero saber mais.\n' + resumo(l)) + '" target="_blank" rel="noopener"><img src="media/vuca-icones/whatsapp-w.svg" alt="">Falar no WhatsApp</a>');
    $('[data-vc-ag]', ct).addEventListener('click', function () { agenda(l); });
    trocaNomes();
  }
  function meuRestaurante(nome, hf) {
    abre(form({ eb: 'Ver no meu restaurante', icone: 'storefront', restaurante: nome, titulo: 'Vamos montar o VUCA do ' + (nome ? '<span class="vc-hl">' + esc(nome) + '</span>' : 'seu restaurante') + '.', sub: 'Com estas respostas, mostramos as telas certas para o seu jeito de atender, já com o nome do restaurante.', botao: 'Ver no meu restaurante' }));
    liga($('.vc-f', ct), function (l) {
      l.origem = 'ver-no-meu-restaurante'; l.pagina = pagina(); l.data = new Date().toISOString(); envia(l);
      if (hf) { var i = $('input[name=nome]', hf); if (i) i.value = l.restaurante; hf.__vc = true; hf.requestSubmit ? hf.requestSubmit() : hf.dispatchEvent(new Event('submit', { cancelable: true })); hf.__vc = false; }
      personaliza(l);
    });
  }

  /* ---------- nome do restaurante nas telas para mexer ---------- */
  function trocaNomes() {
    var n = ''; try { n = localStorage.getItem(KNOME) || ''; } catch (e) {}
    n = n.trim().slice(0, 22); if (!n) return;
    var up = n.toUpperCase(), RX = /Sua Casa|SUA CASA|Sua Marca|SUA MARCA/g;
    var troca = function (raiz) {
      var w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT, null), t, lst = [];
      while ((t = w.nextNode())) if (RX.test(t.nodeValue)) lst.push(t);
      lst.forEach(function (t) { t.nodeValue = t.nodeValue.replace(RX, function (m) { return m === m.toUpperCase() ? up : n; }); });
    };
    [].forEach.call(document.querySelectorAll('[data-demo]'), function (d) {
      troca(d);
      if (d.__vcObs) return; d.__vcObs = true;
      new MutationObserver(function (ms) { ms.forEach(function (m) { if (m.type === 'characterData') { if (RX.test(m.target.nodeValue)) troca(m.target.parentNode); } else m.addedNodes.forEach(function (x) { if (x.nodeType === 1 || x.nodeType === 3) troca(x.nodeType === 3 ? x.parentNode : x); }); }); })
        .observe(d, { childList: true, subtree: true, characterData: true });
    });
  }

  /* ---------- Preços: a simulação abre depois do contato ---------- */
  function travaPrecos() {
    var calc = $('.p65-calc'); if (!calc || lido()) return;
    calc.classList.add('vc-trava');
    var cap = document.createElement('div'); cap.className = 'vc-cap';
    cap.innerHTML = '<div><span class="vc-ti">' + ms('lock_open') + '</span><b>Veja o valor para o seu restaurante</b><small>Conte o faturamento e o jeito de atender e a simulação abre na hora.</small><button type="button" class="vc-bt">Simular agora' + ms('arrow_forward') + '</button></div>';
    calc.appendChild(cap);
    $('button', cap).addEventListener('click', function () {
      abre(form({ eb: 'Simulação', icone: 'calculate', titulo: 'Quanto fica o VUCA no seu restaurante?', sub: 'Preencha e a simulação abre com a faixa do seu restaurante.', botao: 'Ver a simulação' }));
      liga($('.vc-f', ct), function (l) {
        l.origem = 'simulacao-precos'; l.pagina = pagina(); l.data = new Date().toISOString(); envia(l);
        calc.classList.remove('vc-trava'); cap.remove(); fecha();
        var b = document.querySelector('#seg [data-i="' + FAT.indexOf(l.faturamento) + '"]'); if (b) b.click();
      });
    });
  }

  /* ---------- quem abre o quê ---------- */
  function produtoDo(a) {
    var h = a.getAttribute('href') || '', m = h.match(/\(([^)]+)\)/);
    if (m) try { return decodeURIComponent(m[1]); } catch (e) {}
    var t = $('.p67-sub .p67-sn, .p67-eb'); return t ? t.textContent.trim() : '';
  }
  function ehAgendar(a) {
    if (!a || a.closest('.vc-fu') || a.closest('[data-demo]')) return false;
    var t = (a.textContent || '').replace(/\s+/g, ' ').trim(), h = a.getAttribute('href') || '';
    if (/falar no whatsapp|whatsapp/i.test(t)) return false;
    return a.id === 'navBtn' || /contato\.html/.test(h) || /^(agendar|agende)|demonstra[çc][ãa]o|^quero( esse produto)?$|pedir proposta|receber a proposta/i.test(t) || /demonstra/i.test(decodeURIComponent(h));
  }
  function inicia() {
    cria(); trocaNomes(); travaPrecos();
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a'); if (!ehAgendar(a)) return;
      e.preventDefault(); e.stopPropagation();
      var sh = document.getElementById('sheet'); if (sh && !sh.hidden && window.closeSheet) try { window.closeSheet(); } catch (x) {}
      agendar(produtoDo(a));
    }, true);
    var hf = document.getElementById('heroForm');
    if (hf) document.addEventListener('submit', function (e) {
      if (e.target !== hf || hf.__vc) return;
      e.preventDefault(); e.stopImmediatePropagation();
      var i = $('input[name=nome]', hf); meuRestaurante(i ? i.value.trim().slice(0, 40) : '', hf);
    }, true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', inicia); else inicia();
})();
