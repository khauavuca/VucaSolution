/* v139/v140: contato que qualifica antes do WhatsApp.
   1. Todo "Agendar demonstração" abre um formulário: nome, WhatsApp, restaurante, faturamento e modo de atendimento.
      Depois o cliente escolhe um horário livre dos consultores (agenda real do SDR) e recebe a confirmação.
   2. "Ver no meu restaurante" (home) pede o contato e mostra o VUCA com o nome do restaurante.
   3. Na página de Preços, a simulação abre depois do contato.
   O contato vai para o SDR pelo intermediário /api da Vercel (assets/v139-config.js).
   Se a API não responder, o cliente escolhe dia e período e confirma pelo WhatsApp. */
(function () {
  var CFG = window.VUCA_CFG || { api: '/api', whatsapp: '5562998021164' };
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

  /* fala com o intermediário /api; qualquer falha (rede, tempo, página aberta do disco) vira status 0 */
  function api(path, opt, ms) {
    var ctl = window.AbortController ? new AbortController() : null, t = ctl ? setTimeout(function () { ctl.abort(); }, ms || 12000) : 0;
    var o = { method: opt && opt.body ? 'POST' : 'GET', headers: { 'Accept': 'application/json' }, cache: 'no-store' };
    if (opt && opt.body) { o.headers['Content-Type'] = 'application/json'; o.body = JSON.stringify(opt.body); }
    if (ctl) o.signal = ctl.signal;
    if (location.protocol === 'file:') return Promise.resolve({ status: 0, body: {} });
    return fetch((CFG.api || '/api') + path, o).then(function (r) {
      return r.json().then(function (b) { return { status: r.status, body: b || {} }; }, function () { return { status: r.status >= 500 ? r.status : 0, body: {} }; });
    }, function () { return { status: 0, body: {} }; }).then(function (x) { clearTimeout(t); return x; });
  }
  /* cria (ou acha) o contato no SDR e guarda o id; devolve a resposta para o formulário decidir */
  function envia(l) {
    guarda(l);
    var b = { nome: l.nome, whatsapp: l.whatsapp, restaurante: l.restaurante, faturamento: l.faturamento, modo: l.modo, origem: l.origem };
    if (l.produto) b.produto = String(l.produto).slice(0, 80);
    if (l.pagina) b.pagina = String(l.pagina).slice(0, 160);
    return api('/leads', { body: b }).then(function (r) {
      if ((r.status === 200 || r.status === 201) && r.body.id) { l.id = r.body.id; l.idZap = l.whatsapp; guarda(l); }
      return r;
    });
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
  /* envia o formulário: valida aqui, cria o contato no SDR e só segue se o SDR não recusar os dados */
  function liga(f, extra, pronto) {
    var w = $('[name=whatsapp]', f), bt = $('.vc-bt', f), txt = bt.innerHTML, indo = false;
    w.addEventListener('input', function () { var c = w.selectionStart === w.value.length; w.value = fone(w.value); if (c) w.setSelectionRange(w.value.length, w.value.length); });
    f.addEventListener('submit', function (e) {
      e.preventDefault(); if (indo) return;
      var l = le(f); if (!l) return;
      var ant = lido(); if (ant && ant.id && ant.idZap === l.whatsapp) { l.id = ant.id; l.idZap = ant.idZap; }
      extra(l); l.pagina = pagina(); l.data = new Date().toISOString();
      indo = true; bt.disabled = true; bt.innerHTML = '<span class="vc-gi"></span>Enviando';
      envia(l).then(function (r) {
        indo = false; bt.disabled = false; bt.innerHTML = txt;
        if (r.status === 400) { var p = $('.vc-er', f); p.textContent = r.body.mensagem || 'Confira os dados.'; p.hidden = false; return; }
        pronto(l);
      });
    });
  }

  /* ---------- agendar ---------- */
  var SEM = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'], MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  function hojeSP() { try { return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date()); } catch (e) { return new Date().toISOString().slice(0, 10); } }
  function soma(d, n) { var x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); }
  function diaNome(d) { var x = new Date(d + 'T12:00:00Z'); return [SEM[x.getUTCDay()], +d.slice(8, 10) + ' ' + MES[+d.slice(5, 7) - 1]]; }
  function quando(slot) { var n = diaNome(slot.slice(0, 10)); return n[0] + ', ' + n[1] + ' às ' + slot.slice(11, 16); }
  function cabeca(l, sub) {
    return '<p class="vc-eb">' + ms('event_available') + 'Escolha o horário</p><h3 id="vcT">Quando fica bom para você, ' + esc(l.nome.split(' ')[0]) + '?</h3>' +
      '<p class="vc-sub">' + sub + '</p>';
  }
  function zapAgenda(l, extra) { return zap('Olá! Quero agendar uma demonstração do VUCA.\n' + resumo(l) + (extra ? '\n' + extra : '')); }
  function botaoZap(l, extra, rot) { return '<a class="vc-wa" href="' + zapAgenda(l, extra) + '" target="_blank" rel="noopener"><img src="media/vuca-icones/whatsapp-w.svg" alt="">' + (rot || 'Prefiro combinar pelo WhatsApp') + '</a>'; }

  /* agenda real: horários livres dos consultores, vindos do SDR */
  function agenda(l, ini, aviso) {
    if (!l.id) return agendaZap(l);
    ini = ini || hojeSP();
    var fim = soma(ini, 13), sub = 'A demonstração é por vídeo, leva 30 minutos e mostra o sistema com o cardápio do ' + esc(l.restaurante) + '. Horários de Brasília.';
    abre(cabeca(l, sub) + '<div class="vc-ld"><span class="vc-gi"></span>Buscando os horários livres…</div>');
    api('/agenda/horarios?inicio=' + ini + '&fim=' + fim + (l.modo ? '&modo=' + encodeURIComponent(l.modo) : '')).then(function (r) {
      if (r.status === 429) return abre(cabeca(l, sub) + '<p class="vc-er">Muita gente agendando agora. Tente de novo em alguns segundos.</p><button type="button" class="vc-bt" data-vc-de-novo>' + ms('refresh') + 'Tentar de novo</button>' + botaoZap(l)), $('[data-vc-de-novo]', ct).addEventListener('click', function () { agenda(l, ini); });
      if (r.status !== 200 || !r.body || !Array.isArray(r.body.horarios)) return agendaZap(l);
      var hs = r.body.horarios.map(function (h) { return h.slot; }).filter(function (s) { return typeof s === 'string' && s.length >= 16; });
      if (!hs.length) {
        abre(cabeca(l, sub) + '<div class="vc-vz">' + ms('event_busy') + '<b>Sem horário livre até ' + diaNome(fim)[1] + '.</b><small>Veja as duas semanas seguintes ou fale com a equipe agora.</small></div>' +
          '<button type="button" class="vc-bt" data-vc-mais>Ver as próximas duas semanas' + ms('arrow_forward') + '</button>' + botaoZap(l));
        $('[data-vc-mais]', ct).addEventListener('click', function () { agenda(l, soma(fim, 1)); });
        return;
      }
      var porDia = {}, ordem = [];
      hs.forEach(function (s) { var d = s.slice(0, 10); if (!porDia[d]) { porDia[d] = []; ordem.push(d); } porDia[d].push(s); });
      ordem.sort();
      abre(cabeca(l, sub) + (aviso ? '<p class="vc-er">' + esc(aviso) + '</p>' : '') +
        '<div class="vc-ds" role="tablist" aria-label="Dias com horário livre">' + ordem.map(function (d, i) { var n = diaNome(d); return '<button type="button" role="tab" data-d="' + d + '" aria-selected="' + (i === 0) + '"><small>' + n[0] + '</small><b>' + n[1] + '</b></button>'; }).join('') + '</div>' +
        '<div class="vc-hs" role="radiogroup" aria-label="Horários"></div>' +
        '<p class="vc-er" role="alert" hidden data-vc-er></p>' +
        '<button type="button" class="vc-bt" data-vc-ok disabled>Escolha um horário</button>' + botaoZap(l));
      var grade = $('.vc-hs', ct), ok = $('[data-vc-ok]', ct), esc1 = null;
      var mostra = function (d) {
        [].forEach.call(ct.querySelectorAll('.vc-ds button'), function (b) { b.setAttribute('aria-selected', b.dataset.d === d); });
        grade.innerHTML = porDia[d].map(function (s) { return '<button type="button" role="radio" aria-checked="' + (s === esc1) + '" data-s="' + esc(s) + '">' + s.slice(11, 16) + '</button>'; }).join('');
      };
      $('.vc-ds', ct).addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) mostra(b.dataset.d); });
      grade.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return; esc1 = b.dataset.s;
        [].forEach.call(grade.children, function (x) { x.setAttribute('aria-checked', x === b); });
        ok.disabled = false; ok.innerHTML = 'Confirmar ' + quando(esc1) + ms('arrow_forward');
      });
      ok.addEventListener('click', function () {
        if (!esc1 || ok.dataset.indo) return; ok.dataset.indo = '1'; ok.disabled = true; ok.innerHTML = '<span class="vc-gi"></span>Confirmando';
        api('/agenda/agendamentos', { body: { lead_id: l.id, slot: esc1 } }, 17000).then(function (x) { confirma(l, esc1, x, ini); });
      });
      mostra(ordem[0]);
    });
  }
  function confirma(l, slot, x, ini) {
    var b = x.body || {}, e = b.erro;
    if (x.status === 201 || x.status === 200) {
      l.agendado = b.slot || slot; guarda(l);
      var s = b.slot || slot, nome = b.consultor && b.consultor.nome, link = b.link_reuniao;
      abre('<div class="vc-ok">' + ms('check_circle') + '<h3 id="vcT">Demonstração marcada.</h3><p class="vc-sub">A confirmação chega no seu WhatsApp, com o link para desmarcar ou remarcar.</p></div>' +
        '<div class="vc-cf"><div>' + ms('event') + '<span><small>Quando</small><b>' + esc(quando(s)) + '</b> (30 min, horário de Brasília)</span></div>' +
        (nome ? '<div>' + ms('person') + '<span><small>Consultor</small><b>' + esc(nome) + '</b></span></div>' : '') +
        '<div>' + ms('videocam') + '<span><small>Reunião</small>' + (link && /^https:\/\//.test(link) ? '<a href="' + esc(link) + '" target="_blank" rel="noopener">' + esc(link.replace(/^https:\/\//, '')) + '</a>' : '<b>O link chega pelo WhatsApp.</b>') + '</span></div></div>' +
        '<button type="button" class="vc-bt" data-vc-fim>Pronto</button>');
      $('[data-vc-fim]', ct).addEventListener('click', fecha);
      return;
    }
    if (x.status === 409 && e === 'horario_ocupado') return agenda(l, ini, b.mensagem || 'Alguém acabou de pegar esse horário. Escolha outro.');
    if (x.status === 409 && e === 'ja_agendado') {
      return abre('<div class="vc-ok">' + ms('event_available') + '<h3 id="vcT">Você já tem uma demonstração marcada.</h3><p class="vc-sub">' + esc(b.mensagem || 'Para mudar o horário, use o link da confirmação no WhatsApp ou fale com a equipe.') + '</p></div>' +
        '<a class="vc-bt vc-bt-wa" href="' + zap('Olá! Já tenho uma demonstração do VUCA marcada e quero falar sobre ela.\n' + resumo(l)) + '" target="_blank" rel="noopener"><img src="media/vuca-icones/whatsapp-w.svg" alt="">Falar no WhatsApp</a>');
    }
    if (x.status === 404 || (x.status === 400 && e === 'contato_invalido')) { l.id = ''; guarda(l); return agendar(l.produto); }
    if (x.status === 400) return agenda(l, ini, b.mensagem || 'Esse horário não vale mais. Escolha outro.');
    if (x.status === 429) return agenda(l, ini, 'Muita gente agendando agora. Escolha o horário de novo em alguns segundos.');
    agendaZap(l, slot);
  }

  /* sem API: dia e período, e a equipe confirma pelo WhatsApp */
  function dias() {
    var r = [], d = hojeSP();
    while (r.length < 6) { d = soma(d, 1); var n = diaNome(d); if (n[0] === 'dom') continue; r.push([n[0], n[1]]); }
    return r;
  }
  function agendaZap(l, slot) {
    if (slot) {
      return abre(cabeca(l, 'Não deu para confirmar pela agenda agora. Mande o horário pelo WhatsApp e a equipe confirma.') +
        '<a class="vc-bt vc-bt-wa" href="' + zapAgenda(l, 'Horário: ' + quando(slot)) + '" target="_blank" rel="noopener"><img src="media/vuca-icones/whatsapp-w.svg" alt="">Confirmar ' + esc(quando(slot)) + ' pelo WhatsApp</a>');
    }
    var ds = dias();
    abre(cabeca(l, 'A demonstração é por vídeo, com o cardápio do ' + esc(l.restaurante) + '. A equipe confirma o horário pelo WhatsApp.') +
      '<form class="vc-f vc-hr" novalidate><fieldset><legend>Dia</legend><div class="vc-ch vc-ch3">' +
      ds.map(function (x) { return '<label><input type="radio" name="dia" value="' + x[0] + ' ' + x[1] + '"><span><b>' + x[0] + '</b> ' + x[1] + '</span></label>'; }).join('') + '</div></fieldset>' +
      '<fieldset><legend>Período</legend><div class="vc-ch vc-ch3">' +
      [['Manhã', '9h às 12h'], ['Tarde', '13h às 18h'], ['Noite', '18h às 20h']].map(function (x) { return '<label><input type="radio" name="per" value="' + x[0] + ' (' + x[1] + ')"><span><b>' + x[0] + '</b> ' + x[1] + '</span></label>'; }).join('') + '</div></fieldset>' +
      '<p class="vc-er" role="alert" hidden></p><button class="vc-bt vc-bt-wa" type="submit"><img src="media/vuca-icones/whatsapp-w.svg" alt="">Confirmar pelo WhatsApp</button></form>');
    var f = $('.vc-hr', ct);
    f.addEventListener('submit', function (e) {
      e.preventDefault(); var d = new FormData(f), dia = d.get('dia'), per = d.get('per'), p = $('.vc-er', f);
      p.textContent = !dia ? 'Escolha o dia.' : !per ? 'Escolha o período.' : ''; p.hidden = !p.textContent; if (p.textContent) return;
      l.horario = dia + ', ' + per; guarda(l);
      var u = zapAgenda(l, 'Horário: ' + l.horario);
      open(u, '_blank', 'noopener');
      abre('<div class="vc-ok">' + ms('check_circle') + '<h3 id="vcT">Pedido de horário enviado.</h3><p class="vc-sub">Ficou para <b>' + esc(l.horario) + '</b>. Se o WhatsApp não abriu, toque abaixo para mandar a mensagem.</p>' +
        '<a class="vc-bt vc-bt-wa" href="' + u + '" target="_blank" rel="noopener"><img src="media/vuca-icones/whatsapp-w.svg" alt="">Abrir o WhatsApp</a></div>');
    });
  }
  function agendar(produto) {
    abre(form({ titulo: 'Veja o VUCA funcionando no seu restaurante.', sub: 'Conte um pouco do restaurante e escolha o horário. A demonstração mostra o sistema com o seu cardápio.', botao: 'Escolher o horário', zap: true }));
    liga($('.vc-f', ct), function (l) { l.origem = 'agendar'; l.produto = produto || ''; }, function (l) { agenda(l); });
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
    liga($('.vc-f', ct), function (l) { l.origem = 'ver-no-meu-restaurante'; }, function (l) {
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
      liga($('.vc-f', ct), function (l) { l.origem = 'simulacao-precos'; }, function (l) {
        calc.classList.remove('vc-trava'); cap.remove(); fecha();
        var b = document.querySelector('#seg [data-i="' + FAT.indexOf(l.faturamento) + '"]'); if (b) b.click();
      });
    });
  }

  /* ---------- quem abre o quê ---------- */
  function produtoDo(a) {
    var h = a.getAttribute('href') || '', m = h.match(/\(([^)]+)\)/);
    if (m) try { return decodeURIComponent(m[1]); } catch (e) {}
    var t = $('.p67-sub .p67-sn, .p67-eb'); if (!t) return '';
    var c = t.cloneNode(true); [].forEach.call(c.querySelectorAll('.ms, [class*="material"]'), function (x) { x.remove(); });
    return c.textContent.replace(/\s+/g, ' ').trim().slice(0, 80);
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
