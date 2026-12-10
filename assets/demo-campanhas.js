/* CRM › Campanhas para mexer: a Central de campanhas e a Nova campanha em 5 passos, com dados de demonstração. Usa demo-financeiro.css (moldura) */
(function () {
  var raiz = document.querySelector('.dt[data-demo="campanhas"]');
  if (!raiz) return;
  var SEG = [['Campeões', 14, 3, 'ko'], ['Clientes Leais', 9, 2, 'kb'], ['Potenciais Leais', 22, 4, 'kb'], ['Clientes Recentes', 11, 0, 'kg'], ['Promissores', 8, 1, 'kb'], ['Precisam de Atenção', 6, 1, 'kb'], ['Prestes a Dormir', 12, 2, 'ka'], ['Em Risco', 17, 5, 'ka'], ['Não Pode Perdê-los', 5, 1, 'kb'], ['Hibernando', 31, 0, 'ka'], ['Perdidos', 9, 0, 'kr']];
  var DIM = ['RFM', 'Recência', 'Recorrência', 'Satisfação', 'Ticket', 'Turno', 'Programa de pontos', 'Dia', 'Aniversário', 'Categorias', 'Produtos'];
  var ETAPAS = ['Dados Gerais', 'Público', 'Incentivo', 'Comunicação', 'Resumo'];
  var DIAS = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'];
  var PARA = [['final', 'Cliente final'], ['parceiro', 'Parceiro'], ['food', 'Cliente VucaFood'], ['leads', 'Leads']];
  var BRINDES = ['Batata frita', 'Brownie', 'Refrigerante lata'];
  var CAMP = [
    { t: 'Volta de quem esfriou', para: 'final', s: 'ativa', onde: 'Loja', el: 120, cv: 14, desc: 196, rec: 588, ini: -10, fim: 20, inc: 'Desconto de 10%', pub: 'RFM: Em Risco, Prestes a Dormir' },
    { t: 'Aniversariantes do mês', para: 'final', s: 'ativa', onde: 'Loja e Delivery', el: 38, cv: 9, desc: 135, rec: 414, ini: -6, fim: 24, inc: 'Produto: Brownie', pub: 'Aniversário: este mês' },
    { t: 'Almoço de terça', para: 'final', s: 'pausada', onde: 'Loja', el: 210, cv: 6, desc: 54, rec: 138, ini: -40, fim: 50, inc: 'Desconto de R$ 9,00', pub: 'Turno: almoço' },
    { t: 'Primeira compra no app', para: 'food', s: 'encerrada', onde: 'Delivery', el: 95, cv: 11, desc: 165, rec: 396, ini: -75, fim: -15, inc: 'Desconto de 15%', pub: 'RFM: Clientes Recentes' }
  ];
  var PASSOS = [
    ['Cada campanha com o resultado dela', 'A Central lista as campanhas com a vigência, onde valem, as conversões, o desconto cedido, a receita e o retorno. Os números do alto somam o que está no filtro.', 'Toque na lupa de uma campanha para ver o resultado dela.'],
    ['O público sai dos segmentos da base', 'A campanha nova começa pelo nome, onde vale e a vigência. No público, cada segmento mostra quantos clientes tem, e o total se atualiza a cada marcação.', 'Toque em Nova campanha, dê um título, escolha a vigência e marque um segmento.'],
    ['Incentivo e jeito de avisar', 'O cliente ganha um desconto, em porcentagem ou em reais, ou um produto do cardápio. A campanha pode valer só no caixa, ou sair também por mensagem.', 'Ajuste o desconto e siga em Próximo até o Resumo.'],
    ['Um resumo antes de ativar', 'O resumo mostra tudo o que foi escolhido. Ao criar, a campanha já passa a valer e aparece na Central, onde dá para pausar ou encerrar.', 'Confira o resumo e toque em Criar e ativar.']
  ];
  var novo = function () { return { t: '', para: 'final', loja: true, delivery: false, acum: false, prazo: 0, dias: [1, 1, 1, 1, 1, 1, 1], seg: {}, excl: false, inc: 'desc', tipo: 'pct', valor: 10, min: '', brinde: 0, com: 'pdv' }; };
  var st = { tela: 'lista', et: 0, fs: 'todos', ft: 'todos', q: '', n: novo(), menu: null, jan: null, aviso: '', ver: null, fez: {} }, tAv;
  var ms = function (i) { return '<span class="ms f">' + i + '</span>'; };
  var esc = function (t) { return String(t).replace(/[<>&"]/g, ''); };
  var R = function (v) { return 'R$ ' + v.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };
  var dt = function (d) { var x = new Date(); x.setDate(x.getDate() + d); return ('0' + x.getDate()).slice(-2) + '/' + ('0' + (x.getMonth() + 1)).slice(-2) + '/' + x.getFullYear(); };
  var pct = function (a, b) { return b ? (a / b * 100).toFixed(1).replace('.', ',') + '%' : '—'; };
  var roi = function (c) { return c.desc ? '+' + Math.round((c.rec - c.desc) / c.desc * 100) + '%' : '—'; };
  var filtradas = function () { var q = st.q.trim().toLowerCase(); return CAMP.filter(function (c) { return (st.fs === 'todos' || c.s === st.fs) && (st.ft === 'todos' || c.para === st.ft) && (!q || c.t.toLowerCase().indexOf(q) > -1); }); };
  var publico = function () { return SEG.reduce(function (s, g, i) { return s + (st.n.seg[i] ? g[1] - (st.n.excl ? g[2] : 0) : 0); }, 0); };
  var nomesSeg = function () { return SEG.filter(function (g, i) { return st.n.seg[i]; }).map(function (g) { return g[0]; }); };
  var incTxt = function () { var n = st.n; return (n.inc === 'prod' ? 'Produto: ' + BRINDES[n.brinde] : n.tipo === 'pct' ? 'Desconto de ' + n.valor + '%' : 'Desconto de ' + R(n.valor)) + (parseFloat(n.min) > 0 ? ' · pedido mínimo de ' + R(parseFloat(n.min)) : ''); };
  var ondeTxt = function () { var n = st.n; return n.loja && n.delivery ? 'Loja e Delivery' : n.delivery ? 'Delivery' : 'Loja'; };

  raiz.classList.add('fi'); raiz.classList.add('fi-cel'); // fi-cel: versão de celular (v121)
  raiz.innerHTML =
    '<div class="fi-rol"><p class="fi-dica">' + ms('swipe') + 'Arraste a tela para o lado para ver tudo.</p><div class="dt-ap"><div class="fi-tela cp" role="application" aria-label="Tela de demonstração de Campanhas"></div></div></div>' +
    '<div class="dt-ex"><ol class="dt-ps">' + PASSOS.map(function (s, i) { return '<li data-passo="' + i + '"><b>' + s[0] + '</b><div><p>' + s[1] + '</p><p class="ac"><span class="ms f">touch_app</span><span>' + s[2] + '</span></p></div></li>'; }).join('') + '</ol>' +
    '<p class="dt-nota">As campanhas, os segmentos e todos os números são de demonstração. A tela segue CRM › Campanhas da Retaguarda. Aqui, só a aba RFM do público funciona; no sistema, as outras dimensões e o recorte salvo também montam o público. A janela de resultado e o menu de ações foram resumidos. Nenhuma mensagem é enviada nesta demonstração.</p></div>';
  var tela = raiz.querySelector('.fi-tela');
  function aviso(t) { st.aviso = t; clearTimeout(tAv); tAv = setTimeout(function () { st.aviso = ''; var a = tela.querySelector('.fi-av'); if (a) a.classList.remove('on'); }, 3600); }

  function vig(c) {
    if (c.s === 'pausada') return '<b class="ka">Pausada</b>';
    if (c.s === 'encerrada') return '<b class="kc">Encerrada</b>';
    return '<b class="kg">' + (c.fim <= 0 ? 'Vence hoje' : c.fim === 1 ? 'Falta 1 dia' : 'Faltam ' + c.fim + ' dias') + '</b>';
  }
  function resultado() {
    var l = filtradas(), S = function (k) { return l.reduce(function (s, c) { return s + c[k]; }, 0); }, el = S('el'), cv = S('cv'), ds = S('desc'), rc = S('rec');
    var K = [['CAMPANHAS ATIVAS', l.filter(function (c) { return c.s === 'ativa'; }).length, ''], ['RESGATES', cv, 'kg'], ['ELEGÍVEIS', el, ''], ['TAXA DE CONVERSÃO', pct(cv, el), 'kg'], ['DESCONTO CEDIDO', R(ds), ''], ['RECEITA EXTRA', R(rc), ''], ['ROI', ds ? '+' + Math.round((rc - ds) / ds * 100) + '%' : '—', 'kg']];
    return '<div class="kp">' + K.map(function (k) { return '<span><small>' + k[0] + '</small><b class="' + k[2] + '">' + k[1] + '</b></span>'; }).join('') + '</div>' +
      '<p class="qt"><b>' + l.length + (l.length === 1 ? ' campanha' : ' campanhas') + '</b></p>' +
      '<div class="tb"><div class="th"><span>CAMPANHA</span><span>VIGÊNCIA</span><span>ONDE</span><span>ENVIADOS</span><span>CONVERSÕES</span><span>CONVERSÃO</span><span>DESCONTO</span><span>RECEITA</span><span>ROI</span><span>AÇÕES</span></div>' +
      (l.length ? l.map(function (c) { var i = CAMP.indexOf(c); return '<div class="tr' + (c.nova ? ' nv' : '') + '"><span><b><i class="pt ' + c.s + '"></i>' + esc(c.t) + (c.para === 'leads' ? '<u>LEADS</u>' : c.para === 'food' ? '<u>VUCAFOOD</u>' : c.para === 'parceiro' ? '<u>PARCEIRO</u>' : '') + '</b><small>SUA CASA · criada em ' + dt(c.ini) + '</small></span><span>' + vig(c) + '<small>' + dt(c.ini) + ' — ' + dt(c.fim) + '</small></span><span>' + c.onde + '</span><span>' + (c.env ? c.env : '—') + '</span><span>' + (c.cv || '—') + '</span><span><b>' + pct(c.cv, c.el) + '</b><small>' + c.cv + ' / ' + c.el + '</small></span><span>' + (c.desc ? R(c.desc) : '—') + '</span><span>' + (c.rec ? R(c.rec) : '—') + '</span><span><b class="kg">' + roi(c) + '</b></span><span><button class="lu" data-jan="' + i + '" aria-label="Ver o resultado de ' + esc(c.t) + '">' + ms('search') + '</button><button data-menu="' + i + '" aria-label="Ações de ' + esc(c.t) + '">' + ms('arrow_drop_down') + '</button>' +
          (st.menu === i ? '<div class="mu">' + (c.s === 'encerrada' ? '<button data-fora="fim">' + ms('info') + 'Campanha encerrada</button>' : '<button data-pausa="' + i + '">' + ms(c.s === 'pausada' ? 'play_arrow' : 'pause') + (c.s === 'pausada' ? 'Retomar' : 'Pausar') + '</button><button data-encerra="' + i + '">' + ms('stop') + 'Encerrar</button>') + '</div>' : '') + '</span></div>'; }).join('') : '<p class="vz">Nenhuma campanha com esses filtros.</p>') + '</div>';
  }
  function central() {
    var op = function (l, v) { return l.map(function (o) { return '<option value="' + o[0] + '"' + (v === o[0] ? ' selected' : '') + '>' + o[1].toUpperCase() + '</option>'; }).join(''); };
    return '<div class="tp"><button class="nb" data-nova>' + ms('add') + 'Nova campanha</button><span class="sv"><i></i>Serviço de Campanhas Contratado</span></div>' +
      '<div class="fl"><label>UNIDADES<span><u>SUA CASA ×</u></span></label><label>STATUS<select class="cp-fs" aria-label="Status">' + op([['todos', 'Todos'], ['ativa', 'Ativa'], ['pausada', 'Pausada'], ['encerrada', 'Encerrada']], st.fs) + '</select></label><label>TIPO<select class="cp-ft" aria-label="Tipo">' + op([['todos', 'Todos']].concat(PARA), st.ft) + '</select></label><label>BUSCAR<input class="cp-bu" placeholder="NOME DA CAMPANHA" value="' + esc(st.q) + '" aria-label="Buscar campanha"></label></div>' +
      '<div class="cp-r">' + resultado() + '</div>';
  }
  function etapa() {
    var n = st.n, e = st.et, h = '';
    var tg = function (k, r) { return '<button class="cpt' + (n[k] ? ' on' : '') + '" data-tg="' + k + '" role="switch" aria-checked="' + !!n[k] + '"><i></i>' + r + '</button>'; };
    if (e === 0) {
      h = '<div class="c2"><div><h6>IDENTIFICAÇÃO</h6><label class="cm">TÍTULO DA CAMPANHA *<input class="cp-ti" maxlength="40" placeholder="Ex.: Volta de quem sumiu" value="' + esc(n.t) + '"></label>' +
        '<p class="rt">VOLTADA PARA</p><div class="rd">' + PARA.map(function (p) { return '<button class="' + (n.para === p[0] ? 'on' : '') + '" data-para="' + p[0] + '"><i></i>' + p[1] + '</button>'; }).join('') + '</div>' +
        '<p class="rt">ONDE A CAMPANHA VALE</p><div class="rd">' + tg('loja', 'Loja') + tg('delivery', 'Delivery') + '</div>' +
        '<p class="rt">ACUMULATIVA</p><div class="rd">' + tg('acum', 'Permite combinar com outras campanhas') + '</div></div>' +
        '<div><h6>UNIDADES</h6><p class="un"><u>' + ms('storefront') + 'Todas as unidades (1)</u><small class="kg">1 unidade selecionada</small></p>' +
        '<h6>VIGÊNCIA E ATIVAÇÃO</h6><p class="ob">Você define um período (início e fim) e ativa a campanha manualmente.</p><div class="vg"><label class="cm">INÍCIO *<span>' + dt(0) + '</span></label><label class="cm">FIM *<span class="' + (n.prazo ? '' : 'vz2') + '">' + (n.prazo ? dt(n.prazo) : 'DD/MM/AAAA') + '</span></label></div>' +
        '<div class="at">' + [15, 30, 60, 90].map(function (d) { return '<button class="' + (n.prazo === d ? 'on' : '') + '" data-prazo="' + d + '">' + d + ' dias</button>'; }).join('') + '</div>' +
        '<h6>DIAS E HORÁRIOS APLICÁVEIS</h6><div class="ds">' + DIAS.map(function (d, i) { return '<button class="' + (n.dias[i] ? 'on' : '') + '" data-dia="' + i + '"><i>' + (n.dias[i] ? ms('check') : '') + '</i>' + d + '</button>'; }).join('') + '</div></div></div>';
    } else if (e === 1) {
      var p = publico(), ns = nomesSeg();
      h = '<div class="pb' + (p ? ' on' : '') + '"><i>' + ms('groups') + '</i><span><b>' + p + '<small>NO PÚBLICO DA CAMPANHA</small></b><small>' + (ns.length ? ns.join(' + ') : 'Selecione ao menos um segmento') + '</small></span></div>' +
        '<button class="ck' + (n.excl ? ' on' : '') + '" data-tg="excl"><i>' + (n.excl ? ms('check') : '') + '</i><span>Excluir clientes que já participam de campanha ativa<small>Quem já está no público de outra campanha ativa fica de fora desta, e o mesmo cliente não acumula ofertas.</small></span></button>' +
        '<h6>COMO MONTAR O PÚBLICO</h6><div class="at"><button class="on">Por dimensões</button><button data-fora="recorte">Usar recorte salvo</button></div>' +
        '<h6>SELECIONE OS SEGMENTOS <i>dentro da aba, soma · entre abas, só quem está em todas</i></h6><div class="dm">' + DIM.map(function (d, i) { return '<button class="' + (i ? '' : 'on') + '"' + (i ? ' data-fora="dim"' : '') + '>' + d + (!i && ns.length ? '<u>' + ns.length + '</u>' : '') + '</button>'; }).join('') + '</div>' +
        '<div class="sg">' + SEG.map(function (g, i) { return '<button class="' + (n.seg[i] ? 'on' : '') + '" data-seg="' + i + '"><i>' + (n.seg[i] ? ms('check') : '') + '</i><span>' + g[0] + '<b class="' + g[3] + '">' + (g[1] - (n.excl ? g[2] : 0)) + '</b></span></button>'; }).join('') + '</div>';
    } else if (e === 2) {
      h = '<h6>O QUE O CLIENTE GANHA?</h6><div class="cpo"><button class="' + (n.inc === 'desc' ? 'on' : '') + '" data-inc="desc">' + ms('sell') + '<b>Desconto</b><small>% ou R$ fixo</small></button><button class="' + (n.inc === 'prod' ? 'on' : '') + '" data-inc="prod">' + ms('redeem') + '<b>Produto</b><small>brinde do cardápio</small></button></div>' +
        (n.inc === 'desc' ? '<p class="rt">TIPO DO DESCONTO *</p><div class="at"><button class="' + (n.tipo === 'pct' ? 'on' : '') + '" data-tipo="pct">Desconto (%)</button><button class="' + (n.tipo === 'rs' ? 'on' : '') + '" data-tipo="rs">Dinheiro (R$)</button></div>' +
          '<div class="vl"><label class="cm">VALOR DO DESCONTO *<span class="rg"><input type="range" class="cp-rg" min="1" max="50" value="' + Math.min(50, n.valor) + '" aria-label="Valor do desconto"><input type="number" class="cp-vl" min="1" max="' + (n.tipo === 'pct' ? 100 : 500) + '" value="' + n.valor + '" aria-label="Valor"><em>' + (n.tipo === 'pct' ? '%' : 'R$') + '</em></span></label>'
          : '<div class="vl"><label class="cm">PRODUTO BRINDE *<select class="cp-br" aria-label="Produto brinde">' + BRINDES.map(function (b, i) { return '<option value="' + i + '"' + (n.brinde === i ? ' selected' : '') + '>' + b + '</option>'; }).join('') + '</select></label>') +
        '<label class="cm">PEDIDO MÍNIMO<span class="rg"><em>R$</em><input type="number" class="cp-pm" min="0" placeholder="0,00" value="' + esc(n.min) + '" aria-label="Pedido mínimo"></span></label></div>' +
        '<p class="ob">' + ms('info') + 'A validade do incentivo segue o período da campanha definido no passo 1.</p>';
    } else if (e === 3) {
      h = '<h6>COMO O CLIENTE RECEBE ESTA CAMPANHA?</h6><div class="cpo g"><button class="' + (n.com === 'pdv' ? 'on' : '') + '" data-com="pdv">' + ms('point_of_sale') + '<b>Apenas no PDV</b><small>O cliente se identifica no restaurante e o operador aplica o incentivo.</small></button><button class="' + (n.com === 'msg' ? 'on' : '') + '" data-com="msg">' + ms('send') + '<b>PDV + Mensagem ativa</b><small>Avisa o cliente por mensagem. Ele também pode resgatar no PDV.</small></button></div>';
    } else {
      var L = [['TÍTULO', esc(n.t)], ['VOLTADA PARA', PARA.filter(function (x) { return x[0] === n.para; })[0][1] + ' · campanha manual'], ['ONDE VALE', ondeTxt()], ['UNIDADES', 'Todas (1)'], ['PERÍODO', dt(0) + ' até ' + dt(n.prazo) + ' (' + n.prazo + ' dias)'], ['PÚBLICO', 'RFM: ' + nomesSeg().join(', ') + ' · <b>' + publico() + ' no público</b>'], ['INCENTIVO', incTxt()], ['ACUMULATIVA', n.acum ? 'Sim, combina com outras campanhas' : 'Não, exclusiva na comanda'], ['COMUNICAÇÃO', n.com === 'pdv' ? 'Apenas no PDV' : 'PDV + Mensagem ativa']];
      h = '<h6>RESUMO DA CAMPANHA</h6><div class="rm">' + L.map(function (l) { return '<p><small>' + l[0] + '</small><span>' + l[1] + '</span></p>'; }).join('') + '</div><p class="inf">' + ms('info') + 'Ao clicar em Criar e ativar, a campanha já passa a valer. Você pode pausar ou encerrar depois pela Central de campanhas.</p>';
    }
    return '<div class="wz"><p class="wt"><b>NOVA CAMPANHA</b><span><b>' + e * 25 + '%</b> concluído</span></p>' +
      '<div class="et">' + ETAPAS.map(function (t, i) { return '<button class="' + (i < e ? 'ok' : i === e ? 'on' : '') + '"' + (i < e ? ' data-et="' + i + '"' : ' disabled') + '><i>' + (i < e ? ms('check') : i + 1) + '</i>' + t + '</button>'; }).join('') + '</div>' +
      '<div class="cn">' + h + '</div><div class="rp"><button class="vt" data-volta>← Voltar</button>' + (e === 4 ? '<button class="cpc" data-cria>Criar e ativar</button>' : '<button class="px" data-prox>Próximo →</button>') + '</div></div>';
  }
  function janela() {
    if (st.jan === null) return '';
    var c = CAMP[st.jan];
    return '<div class="cp-veu" data-fecha><div class="cp-jn"><button class="x" data-fecha aria-label="Fechar">' + ms('close') + '</button><p class="nm"><i class="pt ' + c.s + '"></i><span><b>' + esc(c.t) + '</b><small>' + dt(c.ini) + ' — ' + dt(c.fim) + ' · ' + c.onde + ' · ' + (c.s === 'ativa' ? 'ativa' : c.s) + '</small></span></p>' +
      '<div class="kp"><span><small>ELEGÍVEIS</small><b>' + c.el + '</b></span><span><small>RESGATES</small><b class="kg">' + c.cv + '</b></span><span><small>TAXA DE CONVERSÃO</small><b class="kg">' + pct(c.cv, c.el) + '</b></span><span><small>DESCONTO CEDIDO</small><b>' + R(c.desc) + '</b></span><span><small>RECEITA EXTRA</small><b>' + R(c.rec) + '</b></span><span><small>ROI</small><b class="kg">' + roi(c) + '</b></span></div>' +
      '<p class="pp"><small>PÚBLICO</small>' + c.pub + '</p><p class="pp"><small>INCENTIVO</small>' + c.inc + '</p>' +
      '<p class="ob">Taxa de conversão: resgates sobre clientes elegíveis. ROI: resultado da campanha sobre o desconto cedido.</p></div></div>';
  }
  function mostra(guarda) {
    var m = tela.querySelector('.cp-m'), y = guarda && m ? m.scrollTop : 0;
    tela.innerHTML = '<div class="cp-rl"><b>VU<br>CA</b>' + ['storefront', 'receipt_long', 'payments', 'shopping_basket', 'groups', 'two_wheeler', 'verified', 'loyalty'].map(function (i, k) { return '<i class="' + (k === 7 ? 'on' : '') + '">' + ms(i) + '</i>'; }).join('') + '</div>' +
      '<div class="cp-b"><div class="cp-bc">CRM <span>›</span> Campanhas' + (st.tela === 'nova' ? ' <span>›</span> Nova campanha' : '') + '</div><div class="cp-ab">' + ['Dashboard', 'Inteligência da Base', 'Clientes', 'Campanhas', 'Pontos', 'Leads', 'Reservas'].map(function (a) { return '<button class="' + (a === 'Campanhas' ? 'on' : '') + '" data-aba="' + a + '">' + a + '</button>'; }).join('') + '</div>' +
      '<div class="cp-m">' + (st.tela === 'nova' ? etapa() : central()) + '</div></div>' + janela() + '<div class="fi-av' + (st.aviso ? ' on' : '') + '">' + st.aviso + '</div>';
    m = tela.querySelector('.cp-m'); if (y) m.scrollTop = y;
    passos();
  }
  function passos() {
    var f = st.fez, cur = f.resumo ? 3 : f.pub ? 2 : (f.jan || f.nova) ? 1 : 0, fim = f.cria;
    [].forEach.call(raiz.querySelectorAll('[data-passo]'), function (li, i) { li.className = (i < cur || fim ? 'ok ' : '') + (i === (st.ver === null ? cur : st.ver) ? 'on' : ''); });
  }
  function avanca() {
    var n = st.n;
    if (st.et === 0) {
      if (!n.t.trim()) return aviso('Dê um título à campanha para continuar.');
      if (!n.prazo) return aviso('Escolha a vigência: 15, 30, 60 ou 90 dias.');
      if (!n.loja && !n.delivery) return aviso('Marque onde a campanha vale: Loja, Delivery ou os dois.');
      if (!n.dias.some(Boolean)) return aviso('Deixe ao menos um dia da semana marcado.');
    }
    if (st.et === 1 && !publico()) return aviso('Marque ao menos um segmento para montar o público.');
    if (st.et === 2 && n.inc === 'desc' && !(n.valor > 0)) return aviso('Informe o valor do desconto.');
    st.et++; if (st.et === 4) st.fez.resumo = 1;
  }
  raiz.addEventListener('click', function (e) {
    var t = e.target.closest('button,[data-passo],[data-fecha]'); if (!t || !raiz.contains(t) || t.disabled) return;
    var d = t.dataset, n = st.n, guarda = true;
    if ('passo' in d) { st.ver = +d.passo; passos(); return; }
    st.ver = null;
    var eraMenu = st.menu; st.menu = null; st.aviso = '';
    if ('nova' in d) { st.tela = 'nova'; st.et = 0; st.n = novo(); st.fez.nova = 1; guarda = false; }
    else if ('jan' in d) { st.jan = +d.jan; st.fez.jan = 1; }
    else if ('fecha' in d) { if (e.target.closest('.cp-jn') && !e.target.closest('.x')) return; st.jan = null; }
    else if ('menu' in d) st.menu = eraMenu === +d.menu ? null : +d.menu;
    else if ('pausa' in d) { var c = CAMP[+d.pausa]; c.s = c.s === 'pausada' ? 'ativa' : 'pausada'; aviso(c.s === 'pausada' ? 'Campanha pausada. O incentivo deixa de valer até você retomar.' : 'Campanha retomada.'); }
    else if ('encerra' in d) { CAMP[+d.encerra].s = 'encerrada'; aviso('Campanha encerrada. O resultado continua na Central.'); }
    else if ('para' in d) n.para = d.para;
    else if ('tg' in d) n[d.tg] = !n[d.tg];
    else if ('prazo' in d) n.prazo = +d.prazo;
    else if ('dia' in d) n.dias[+d.dia] = n.dias[+d.dia] ? 0 : 1;
    else if ('seg' in d) { n.seg[d.seg] = !n.seg[d.seg]; if (publico()) st.fez.pub = 1; }
    else if ('inc' in d) n.inc = d.inc;
    else if ('tipo' in d) n.tipo = d.tipo;
    else if ('com' in d) { n.com = d.com; if (d.com === 'msg') aviso('No sistema, a mensagem ativa é um serviço à parte. Nesta demonstração nada é enviado.'); }
    else if ('et' in d) { st.et = +d.et; guarda = false; }
    else if ('prox' in d) { var a = st.et; avanca(); guarda = a === st.et; }
    else if ('volta' in d) { if (st.et) st.et--; else st.tela = 'lista'; guarda = false; }
    else if ('cria' in d) {
      CAMP.forEach(function (c) { c.nova = 0; });
      CAMP.unshift({ t: n.t.trim(), para: n.para, s: 'ativa', onde: ondeTxt(), el: publico(), cv: 0, desc: 0, rec: 0, ini: 0, fim: n.prazo, inc: incTxt(), pub: 'RFM: ' + nomesSeg().join(', '), nova: 1 });
      st.tela = 'lista'; st.fs = 'todos'; st.ft = 'todos'; st.q = ''; st.fez.cria = 1; guarda = false;
      aviso('Campanha criada e ativa. Ela já vale para ' + CAMP[0].el + ' clientes.');
    }
    else if ('aba' in d) { if (d.aba !== 'Campanhas') aviso(d.aba + ' existe no CRM. Esta demonstração fica em Campanhas.'); else if (st.tela === 'nova') { st.tela = 'lista'; guarda = false; } }
    else if ('fora' in d) aviso(d.fora === 'recorte' ? 'No sistema, o recorte salvo na Base de Clientes vira o público. Aqui, use os segmentos.' : d.fora === 'dim' ? 'No sistema, esta dimensão também filtra o público. Aqui, use a aba RFM.' : 'Campanha encerrada não volta a valer. O resultado fica guardado.');
    mostra(guarda);
  });
  raiz.addEventListener('input', function (e) {
    var c = e.target.classList, n = st.n;
    if (c.contains('cp-bu')) { st.q = e.target.value; tela.querySelector('.cp-r').innerHTML = resultado(); }
    else if (c.contains('cp-ti')) n.t = e.target.value;
    else if (c.contains('cp-rg')) { n.valor = +e.target.value; tela.querySelector('.cp-vl').value = n.valor; }
    else if (c.contains('cp-vl')) { var mx = n.tipo === 'pct' ? 100 : 500; n.valor = Math.max(0, Math.min(mx, Math.round(parseFloat(e.target.value) || 0))); tela.querySelector('.cp-rg').value = Math.min(50, n.valor); }
    else if (c.contains('cp-pm')) n.min = e.target.value;
  });
  raiz.addEventListener('change', function (e) {
    var c = e.target.classList;
    if (c.contains('cp-fs')) { st.fs = e.target.value; mostra(true); }
    else if (c.contains('cp-ft')) { st.ft = e.target.value; mostra(true); }
    else if (c.contains('cp-br')) st.n.brinde = +e.target.value;
    else if (c.contains('cp-vl')) e.target.value = st.n.valor;
  });
  function escala() { var vw = window.innerWidth, z = vw <= 1000 ? Math.max(.8, Math.min(1.3, (vw - 44) / 800)) : Math.max(.6, Math.min(1.35, (raiz.clientWidth - 36 - 350) / 800, (window.innerHeight - 220) / 450)); raiz.style.setProperty('--z', z.toFixed(3)); }
  escala(); window.addEventListener('resize', escala);
  mostra();
})();
