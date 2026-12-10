/* Gestão ao vivo para mexer: o app VUCA Gestão num celular, com números de demonstração */
(function () {
  var raiz = document.querySelector('.dt[data-demo="aovivo"]');
  if (!raiz) return;
  var PASSOS = [
    ['Quanto já entrou hoje, por canal', 'A tela Ao vivo mostra o que já foi recebido, o que está lançado e ainda não foi pago e o total do dia. Compara com a média do mesmo dia da semana e projeta em quanto o dia fecha.', 'Toque em Delivery, Salão ou Balcão para ver um canal só.'],
    ['Vendas contra o período anterior', 'Hoje, ontem, 7 dias ou o mês, sempre comparado com o período anterior: faturamento por dia, pedidos, ticket médio, delivery cancelado, meta do mês e o horário em que o restaurante mais vende.', 'Toque em Vendas, embaixo, e troque o período.'],
    ['As contas da semana, dia a dia', 'Em Despesas, o que vence hoje e nos próximos 7 dias, o maior dia de vencimento e uma frase que o app escreve sobre a semana.', 'Toque em Despesas e depois em Vencidas.'],
    ['O ranking dos garçons', 'Em Equipe, quem tem o maior ticket por cliente, quem mais pede avaliação e o ranking por vendas, ticket médio, nota ou avaliações.', 'Toque em Equipe e troque o ranking para Ticket médio ou Nota.'],
    ['O que pede atenção em cada área', 'Em Gestão, um cartão por área (financeiro, CRM, avaliações, checklist, RH e estoque), cada um com o seu alerta.', 'Toque em Gestão e abra Avaliações.']
  ];
  var ms = function (i) { return '<span class="ms">' + i + '</span>'; };
  var pt = function (v, d) { return v.toFixed(d).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };
  var R = function (v) { return 'R$ ' + pt(v, 2); }, Ri = function (v) { return 'R$ ' + pt(Math.round(v), 0); };
  var CAN = [['Salão', 4423, 880, '#1f5593', 38, 'mesas abertas'], ['Balcão', 152, 0, '#7797c2', 4, 'comandas'], ['Delivery', 3050.84, 46.98, '#aabfdb', 5, 'em andamento']];
  var PER = [
    ['Hoje', 'Hoje, 20/11 · contra ontem · dia em andamento', 8552.82, -2.0, 13, 71, 1, '3,4', 'ontem', 'h'],
    ['Ontem', '19/11 · contra 18/11', 9870.4, 4.1, 13, 82, 0, '0,0', 'anteontem', 'h'],
    ['7 dias', '14 a 20/11 · contra 7 a 13/11', 68420, 3.2, 7, 561, 6, '2,7', '7 dias anteriores', 'd'],
    ['Mês', '1 a 20/11 · contra 1 a 20/10 · mês em andamento, 20 dias', 121600, 2.6, 20, 1012, 9, '2,2', 'Mesmos 20 dias de outubro', 'd']
  ];
  var DIAS = [['sáb 21/11', 2, 1180], ['dom 22/11', 1, 240], ['seg 23/11', 3, 1890], ['ter 24/11', 2, 760], ['qua 25/11', 4, 4100], ['qui 26/11', 1, 420], ['sex 27/11', 1, 1280]];
  var VENC = [['FORNECEDOR DE CARNES EXEMPLO', 'venceu 15/11', 2890], ['DISTRIBUIDORA EXEMPLO', 'venceu 18/11', 1240.5], ['GÁS EXEMPLO', 'venceu 19/11', 380]];
  var PAGAS = [['ALUGUEL', 'paga 05/11', 10944], ['ENERGIA ELÉTRICA', 'paga 10/11', 3648], ['HORTIFRUTI EXEMPLO', 'paga 12/11', 1820], ['INTERNET', 'paga 12/11', 547.2]];
  /* garçom: unidade, vendas, ticket, nota, avaliações */
  var G = [['Garçom 1', 'CENTRO', 18940, 74.78, 5, 212], ['Garçom 2', 'NORTE', 17355, 68.2, 4.97, 240], ['Garçom 3', 'SUL', 16360, 71.4, 4.91, 198], ['Garçom 4', 'CENTRO', 15180, 66.9, 4.94, 176], ['Garçom 5', 'CENTRO', 14147, 62.3, 4.97, 151], ['Garçom 6', 'NORTE', 13065, 69.8, 4.89, 0], ['Garçom 7', 'SUL', 12367, 64.1, 4.96, 133]];
  var RK = [['Vendas', 2, function (v) { return Ri(v); }], ['Ticket médio', 3, function (v) { return R(v); }], ['Nota', 4, function (v) { return pt(v, 2); }], ['Avaliações', 5, function (v) { return pt(v, 0); }]];
  var AREAS = [
    ['fin', 'account_balance', 'Financeiro', '3 contas vencidas', 'Pede atenção', 1, ['Resultado', 'Caixas', 'Contas a pagar hoje, em 7 dias e vencidas']],
    ['crm', 'favorite', 'CRM', 'Clientes, campanhas e pontos', 'Em dia', 0, ['Clientes', 'Campanhas', 'Pontos']],
    ['aval', 'star', 'Avaliações', '95,8% de avaliação no mês', 'Abrir', 0, null],
    ['chk', 'checklist', 'Checklist', '2 checklists pendentes', 'Pede atenção', 1, ['Geradas e finalizadas', 'Tarefas feitas e tempo para concluir', 'Fotos enviadas, por tipo e por cargo']],
    ['rh', 'groups', 'RH', '14 trabalhando agora', 'Em dia', 0, ['Calendário', 'Faltas e atrasos', 'Freelancers', 'Escalados, sem ponto e vagas a contratar']],
    ['est', 'inventory_2', 'Estoque', 'LIMÃO subiu 17% no custo', 'Pede atenção', 1, ['Saldo atual e última contagem', 'Divergência', 'Desperdício', 'Custo em alta (previsto no mês)']]
  ];
  var ALERTAS = [['Vendas', 'trending_down', 'Vendas 2% abaixo da média das últimas sextas até agora.'], ['Estoque', 'inventory_2', 'LIMÃO subiu 17% no custo.'], ['Financeiro', 'receipt_long', '3 contas vencidas.'], ['Equipe', 'groups', 'Fila de espera passou de 20 min na Unidade Centro.']];
  var st = { t: 'vivo', can: 0, per: 3, dsp: 0, rk: 0, pr: 0, g: null, ab: {}, al: false, aviso: '', ver: null, fez: {} };

  raiz.innerHTML =
    '<div class="dt-ap"><div class="gv-tela" role="application" aria-label="App VUCA Gestão de demonstração"><div class="gv-cx"></div></div></div>' +
    '<div class="dt-ex"><ol class="dt-ps">' + PASSOS.map(function (s, i) { return '<li data-passo="' + i + '"><b>' + s[0] + '</b><div><p>' + s[1] + '</p><p class="ac"><span class="ms f">touch_app</span><span>' + s[2] + '</span></p></div></li>'; }).join('') + '</ol>' +
    '<p class="dt-nota">Todos os números, unidades e pessoas são de demonstração. As telas Ao vivo, Vendas, Despesas, Equipe e Avaliações seguem o app VUCA Gestão; a parte de baixo de cada tela, as abas Vencidas e Pagas, o painel de Gestão e a lista de alertas foram montados a partir da estrutura do app. O app só consulta: nada muda na operação por ele.</p></div>';
  var cx = raiz.querySelector('.gv-cx'), tAv;
  function aviso(t) { st.aviso = t; clearTimeout(tAv); tAv = setTimeout(function () { st.aviso = ''; var a = cx.querySelector('.gv-av'); if (a) a.classList.remove('on'); }, 2400); }
  var seg = function (itens, sel, attr, cls) { return '<div class="gv-seg ' + (cls || '') + '">' + itens.map(function (x, i) { return '<button class="' + (i === sel ? 'on' : '') + '" data-' + attr + '="' + i + '">' + x + '</button>'; }).join('') + '</div>'; };
  var tri = function (a, b, c) { return '<div class="gv-cd gv-3">' + [a, b, c].map(function (x) { return '<div><small>' + x[0] + '</small><b class="' + (x[3] || '') + '">' + x[1] + '</b><span>' + x[2] + '</span></div>'; }).join('') + '</div>'; };

  function vivo() {
    var L = st.can ? [CAN[[2, 0, 1][st.can - 1]]] : CAN;
    var rec = L.reduce(function (t, c) { return t + c[1]; }, 0), lan = L.reduce(function (t, c) { return t + c[2]; }, 0), tot = rec + lan, med = tot * 1.02, fim = tot * 2.64;
    return '<div class="gv-h"><div><h5>Ao vivo agora</h5><p>Todas as 3 unidades · Atualizado 16:39</p></div><em><i></i>Ao vivo</em></div>' +
      seg(['Tudo', 'Delivery', 'Salão', 'Balcão'], st.can, 'can') +
      '<div class="gv-cd"><h6>Vendas de hoje</h6><small>RECEBIDO HOJE</small><b class="gv-g az">' + R(rec) + '</b><div class="gv-2"><div><small>LANÇADO, NÃO PAGO</small><b class="vd">' + R(lan) + '</b></div><div><small>TOTAL DO DIA</small><b class="vd">' + R(tot) + '</b></div></div>' +
      '<p class="gv-p">Nos caixas abertos agora, por canal</p><div class="gv-bar">' + L.map(function (c) { return '<i style="flex:' + Math.max(c[1] / rec * 100, 1.5).toFixed(1) + ';background:' + c[3] + '"></i>'; }).join('') + '</div>' +
      '<div class="gv-cn">' + L.map(function (c) { return '<div><small><i style="background:' + c[3] + '"></i>' + c[0] + '</small><b>' + Ri(c[1]) + '</b><span>' + Math.round(c[1] / rec * 100) + '% do recebido</span></div>'; }).join('') + '</div>' +
      '<div class="gv-mt"><i style="width:78%"></i><u style="left:80%"></u></div><p class="gv-p">contra a média das últimas 4 sextas até 16:39: <b class="vd">' + Ri(med) + '</b></p><span class="gv-ch vm">−2% · ' + Ri(med - tot) + ' abaixo</span>' +
      '<hr><p class="gv-p pr">No ritmo de agora, o dia fecha em</p><b class="gv-g az">' + Ri(fim) + '</b><p class="gv-p">faixa provável: <b class="vd">' + Ri(fim * .92) + '</b> a <b class="vd">' + Ri(fim * 1.08) + '</b></p></div>' +
      '<div class="gv-cd"><h6>Precisa de atenção</h6><div class="gv-li"><span class="vm">' + ms('hourglass_top') + '</span><div><b>Fila de espera acima de 20 min</b><small>Unidade Centro · 3 grupos esperando</small></div></div><div class="gv-li"><span class="la">' + ms('table_restaurant') + '</span><div><b>4 mesas abertas há mais de 2 h</b><small>Unidade Centro e Unidade Sul</small></div></div></div>' +
      '<div class="gv-cd"><h6>Canais agora</h6><div class="gv-cn bx">' + L.map(function (c) { return '<div><small>' + c[0] + '</small><b class="vd">' + c[4] + '</b><span>' + c[5] + '</span></div>'; }).join('') + '</div></div>' +
      (st.can === 0 || st.can === 2 ? '<div class="gv-cd"><h6>Fila de espera</h6>' + tri(['GRUPOS', '3', 'esperando'], ['MAIOR ESPERA', '24 min', 'Unidade Centro', 'vm'], ['ATENDIDOS', '11', 'hoje']).replace('gv-cd gv-3', 'gv-3') + '<p class="gv-p">O app avisa quando a espera passar de 20 min.</p></div>' +
        '<div class="gv-cd"><h6>Mesas abertas há mais de 2 h</h6><div class="gv-pt">' + [0, 0, 1, 2].map(function (k) { return '<i class="k' + k + '"></i>'; }).join('') + '</div><p class="gv-p"><i class="gv-lg k0"></i>2 a 3 h &nbsp; <i class="gv-lg k1"></i>3 a 4 h &nbsp; <i class="gv-lg k2"></i>mais de 4 h</p></div>' : '');
  }
  function barras(n, tipo) {
    var v = [], a = [], i, mx = 0;
    for (i = 0; i < n; i++) {
      var x = tipo === 'h' ? [.2, .7, 1, .6, .25, .15, .2, .35, .7, 1, .95, .6, .3][i] : [.5, .55, .6, .95, 1, .9, .45][(i + 6) % 7];
      v.push(x * (.9 + ((i * 37) % 10) / 50)); a.push(x * (.86 + ((i * 53) % 10) / 40));
    }
    if (st.per === 0) for (i = 6; i < n; i++) v[i] = 0;
    v.concat(a).forEach(function (y) { mx = Math.max(mx, y); });
    var w = 300 / n, X = function (k) { return (k * w + w / 2).toFixed(1); }, Y = function (y) { return (64 - y / mx * 58).toFixed(1); };
    return '<svg viewBox="0 0 300 66" class="gv-gr">' + v.map(function (y, k) { return y ? '<rect x="' + (k * w + w * .22).toFixed(1) + '" y="' + Y(y) + '" width="' + (w * .56).toFixed(1) + '" height="' + (y / mx * 58).toFixed(1) + '" rx="1.5" fill="#7fb0f0"/>' : ''; }).join('') + '<polyline fill="none" stroke="#5fd38d" stroke-width="1.3" stroke-dasharray="3 3" points="' + a.map(function (y, k) { return X(k) + ',' + Y(y); }).join(' ') + '"/></svg>';
  }
  function vendas() {
    var p = PER[st.per], h = '';
    var D = ['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'], d, hh;
    for (d = 0; d < 7; d++) { h += '<span>' + D[d] + '</span>'; for (hh = 11; hh < 24; hh++) { var f = Math.max(Math.exp(-Math.pow(hh - 12.5, 2) / 2), Math.exp(-Math.pow(hh - 21, 2) / 4.5)) * [.5, .5, .55, .7, .9, 1, .8][d] * (hh > 17 && d > 3 ? 1 : .8); h += '<i style="opacity:' + Math.max(.06, f).toFixed(2) + '"' + (d === 5 && hh === 21 ? ' class="mx"' : '') + '></i>'; } }
    var PR = [[['Refrigerante lata', '1.100 un.'], ['Batata frita', '590 un.'], ['Burger picanha', '550 un.']], [['Burger gorgonzola', '+18%'], ['Chá gelado', '+12%'], ['Brownie', '+9%']], [['Anéis de cebola', '−14%'], ['Sorvete', '−11%'], ['Suco natural', '−6%']]][st.pr];
    return '<div class="gv-h"><div><h5>Vendas</h5><p>Todas as 3 unidades · todos os canais</p></div>' + ms('tune') + '</div>' +
      seg(['Hoje', 'Ontem', '7 dias', 'Mês', 'Datas'], st.per, 'per', 'b') + '<p class="gv-p sub">' + p[1] + '</p>' +
      '<div class="gv-cd esc"><small>FATURAMENTO' + (st.per === 0 || st.per === 3 ? ' · hoje parcial' : '') + '</small><b class="gv-g"><em>R$</em> ' + pt(p[2], 0) + '</b><p><span class="gv-ch ' + (p[3] < 0 ? 'vm' : 'azc') + '">' + (p[3] < 0 ? '↘ −' : '↗ +') + pt(Math.abs(p[3]), 1) + '%</span> contra ' + p[8].toLowerCase().replace('mesmos', 'os mesmos') + '</p>' +
      '<p class="gv-p">Faturamento por ' + (p[9] === 'h' ? 'hora · melhor hora: 21h' : 'dia · melhor dia: sáb 14/11') + '</p>' + barras(p[4], p[9]) + '<p class="gv-p lg"><i></i>' + p[0] + ' &nbsp; <i class="vd"></i>' + p[8] + '</p></div>' +
      tri(['PEDIDOS', pt(p[5], 0), st.per > 1 ? 'no período' : 'no dia', 'vd'], ['TICKET MÉDIO', R(p[2] / p[5]), 'por pedido', 'vd'], ['DELIVERY CANCELADO', p[6] + (p[6] === 1 ? ' pedido' : ' pedidos'), p[7] + '% do delivery', 'vm']) +
      '<div class="gv-cd"><h6>' + ms('target') + 'Meta do mês</h6><div class="gv-mt vd"><i style="width:64%"></i></div><p class="gv-p"><b>R$ 121.600</b> de R$ 190.000 · 64% da meta em 20 dias</p></div>' +
      '<div class="gv-cd"><h6>Quando você vende</h6><p class="gv-p">Sábado às 21h é o melhor horário.</p><div class="gv-hm">' + h + '<span></span>' + [11, '', 13, '', 15, '', 17, '', 19, '', 21, '', 23].map(function (x) { return '<em>' + (x ? x + 'h' : '') + '</em>'; }).join('') + '</div></div>' +
      '<div class="gv-cd"><h6>Produtos</h6>' + seg(['Mais vendidos', 'Em alta', 'Em queda'], st.pr, 'pr') + PR.map(function (x, i) { return '<div class="gv-rw"><i>' + (i + 1) + '</i><span>' + x[0] + '</span><b class="' + (st.pr === 2 ? 'vm' : st.pr === 1 ? 'vd' : '') + '">' + x[1] + '</b></div>'; }).join('') + '</div>' +
      '<div class="gv-cd"><h6>Formas de pagamento</h6>' + [['Crédito', 41], ['Pix', 27], ['Débito', 21], ['Dinheiro', 7], ['Vale-refeição', 4]].map(function (x) { return '<div class="gv-fp"><span>' + x[0] + '</span><div><i style="width:' + x[1] / 41 * 100 + '%"></i></div><b>' + x[1] + '%</b></div>'; }).join('') + '</div>';
  }
  function desp() {
    var h = '<div class="gv-h"><div><h5>Despesas</h5><p>Todas as 3 unidades · contas a pagar e resultado</p></div></div>' + seg(['A vencer', 'Vencidas', 'Pagas'], st.dsp, 'dsp') + '<p class="gv-p sub">Posição de hoje (20/11).</p>';
    if (st.dsp === 0) {
      var tot = DIAS.reduce(function (t, d) { return t + d[2]; }, 0), n = DIAS.reduce(function (t, d) { return t + d[1]; }, 0), mx = 4100;
      return h + tri(['HOJE', 'R$ 1.240', '<u>3 contas</u>', 'vm'], ['PRÓX. 7 DIAS', Ri(tot), '<u>' + n + ' contas</u>', 'vm'], ['MAIOR DIA', '25/11', '<u>R$ 4.100</u>', 'vm']) +
        '<div class="gv-cd"><h6>Por dia de vencimento<small>21 a 27/11</small></h6>' + DIAS.map(function (d) { return '<div class="gv-dv"><b>' + d[0] + '</b><span>' + d[1] + (d[1] > 1 ? ' contas' : ' conta') + '</span><em>' + Ri(d[2]) + '</em>' + ms('chevron_right') + '<div><i style="width:' + (d[2] / mx * 100).toFixed(0) + '%"></i></div></div>'; }).join('') +
        '<p class="gv-p fr">Uma conta de <b class="vm">R$ 3.500,00</b> responde por <b class="vm">' + Math.round(3500 / tot * 100) + '%</b> da semana.</p></div>' +
        '<div class="gv-cd"><h6>Novembro de 2026</h6><div class="gv-cal">' + ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map(function (x) { return '<em>' + x + '</em>'; }).join('') + Array.apply(null, Array(30)).map(function (_, i) { var d = i + 1, f = DIAS.filter(function (x) { return +x[0].slice(4, 6) === d; })[0]; return '<i class="' + (d === 20 ? 'hj' : f ? (f[2] > 2000 ? 'k2' : f[2] > 900 ? 'k1' : 'k0') : '') + '">' + d + '</i>'; }).join('') + '</div><p class="gv-p"><i class="gv-lg k0"></i>até R$ 900 &nbsp; <i class="gv-lg k1"></i>até R$ 2.000 &nbsp; <i class="gv-lg k2"></i>acima</p></div>';
    }
    var L = st.dsp === 1 ? VENC : PAGAS, t = L.reduce(function (s, c) { return s + c[2]; }, 0);
    return h + '<div class="gv-cd"><small>' + (st.dsp === 1 ? 'VENCIDAS' : 'PAGAS EM NOVEMBRO') + '</small><b class="gv-g ' + (st.dsp === 1 ? 'vm' : 'vd') + '">' + R(t) + '</b><p class="gv-p">' + L.length + ' contas</p></div>' +
      '<div class="gv-cd"><h6>Contas</h6>' + L.map(function (c) { return '<div class="gv-ct"><div><b>' + c[0] + '</b><small>' + c[1] + '</small></div><em class="' + (st.dsp === 1 ? 'vm' : '') + '">' + R(c[2]) + '</em></div>'; }).join('') + '</div>';
  }
  function equipe() {
    var k = RK[st.rk], L = G.slice().sort(function (a, b) { return b[k[1]] - a[k[1]]; }), mx = L[0][k[1]];
    return '<div class="gv-h"><div><h5>Equipe</h5><p>Todas as 3 unidades</p></div>' + ms('info') + '</div>' + seg(['Hoje', 'Ontem', '7 dias', 'Mês', 'Datas'], 3, 'pe', 'b') + '<p class="gv-p sub">1 a 20/11 · contra 1 a 20/10 · mês em andamento, 20 dias</p>' +
      tri(['MAIOR TICKET POR CLIENTE', 'Garçom 1', 'R$ 74,78', 'vd'], ['MAIS PEDE AVALIAÇÃO', 'Garçom 2', '88% das mesas'], ['PEDE POUCO', 'Garçom 6', '0% das mesas']).replace('gv-3', 'gv-3 nm') +
      '<div class="gv-cd"><h6>Ranking de garçons</h6><p class="gv-p">' + k[0] + ' · maior para menor</p>' + seg(RK.map(function (x) { return x[0]; }), st.rk, 'rk', 'pt') +
      L.map(function (g, i) { return '<div class="gv-rk"><i>' + (i + 1) + '</i><div><b>' + g[0] + ' <small>· ' + g[1] + '</small></b><span><u style="width:' + (g[k[1]] / mx * 100).toFixed(0) + '%;opacity:' + (1 - i * .09).toFixed(2) + '"></u></span></div><em>' + k[2](g[k[1]]) + '</em>' + (st.rk === 2 ? '' : '<s>' + pt(g[4], 2) + '</s>') + '</div>'; }).join('') + '</div>';
  }
  function gestao() {
    if (st.g === 'aval') return '<div class="gv-h vt"><button data-volta>' + ms('chevron_left') + '</button><h5>Avaliações</h5>' + ms('info') + '</div>' + seg(['Hoje', 'Ontem', '7 dias', 'Mês', 'Datas'], 3, 'pe', 'b') + '<p class="gv-p sub">1 a 20/11 · contra 1 a 20/10 · mês em andamento, 20 dias</p>' +
      '<div class="gv-cd"><small>AVALIAÇÃO PLP · 1/11 A 20/11</small><b class="gv-g az">95,8%</b><p class="gv-p">3 unidades</p><div class="gv-bar"><i style="flex:95.8;background:#1f5593"></i><i style="flex:3.4;background:#1e7a45"></i><i style="flex:.8;background:#d32020"></i></div>' + tri(['PROMOTORES', '1.047', 'média 4,5 ou mais', 'az'], ['PASSIVOS', '37', 'de 3,1 a 4,4', 'vd'], ['DETRATORES', '9', 'média até 3', 'vm']).replace('gv-cd gv-3', 'gv-3') + '<span class="gv-ch vm">−1,5 pp vs. 1/10 a 20/10</span><p class="gv-p">1.093 respostas · 1.085 salão · 8 delivery</p></div>' +
      seg(['Resumo', 'Temas', 'Ruins', 'Elogios'], 0, 'na') +
      '<div class="gv-cd"><h6>Resumo do período<small>Mês</small></h6>' + tri(['RESPOSTAS', '1.093', '▼ 19% vs. ant.'], ['NOTAS BAIXAS', '4', '▲ vs. ant.', 'vm'], ['ELOGIOS', '74', 'no mês', 'az']).replace('gv-cd gv-3', 'gv-3') + '</div>';
    return '<div class="gv-h"><div><h5>Gestão</h5><p>O que pede atenção em cada área · 30 dias</p></div></div>' +
      AREAS.map(function (a) { var ab = st.ab[a[0]]; return '<button class="gv-ar" data-area="' + a[0] + '"><span>' + ms(a[1]) + '</span><div><b>' + a[2] + '</b><small>' + a[3] + '</small></div><em class="' + (a[5] ? 'vm' : '') + '">' + a[4] + '</em>' + ms(a[6] ? (ab ? 'expand_less' : 'expand_more') : 'chevron_right') + '</button>' + (ab && a[6] ? '<ul class="gv-sub">' + a[6].map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' : ''); }).join('');
  }
  function painel() {
    var f = st.fez, cur = !f.can ? 0 : !f.per ? 1 : !f.dsp ? 2 : !f.rk ? 3 : 4, fim = cur === 4 && f.aval;
    [].forEach.call(raiz.querySelectorAll('[data-passo]'), function (li, i) { li.className = (i < cur || fim ? 'ok ' : '') + (i === (st.ver === null ? cur : st.ver) ? 'on' : ''); });
  }
  function mostra(guarda) {
    var sc = cx.querySelector('.gv-sc'), y = guarda && sc ? sc.scrollTop : 0;
    cx.innerHTML = '<div class="gv-top"><i>VU<br>CA</i><div><b>Todas as unidades ' + ms('expand_more') + '</b><small>Sua Casa</small></div><button data-al aria-label="Alertas">' + ms('notifications') + '<u>4</u></button><em>SC</em></div>' +
      '<div class="gv-sc">' + (st.t === 'vivo' ? vivo() : st.t === 'vendas' ? vendas() : st.t === 'desp' ? desp() : st.t === 'equipe' ? equipe() : gestao()) + '</div>' +
      '<div class="gv-dk">' + [['vendas', 'bar_chart', 'Vendas'], ['desp', 'account_balance_wallet', 'Despesas'], ['vivo', 'bolt', 'Ao vivo'], ['equipe', 'group', 'Equipe'], ['gestao', 'dashboard', 'Gestão']].map(function (d) { return '<button class="' + (d[0] === st.t ? 'on' : '') + (d[0] === 'vivo' ? ' ct' : '') + '" data-t="' + d[0] + '">' + ms(d[1]) + '<span>' + d[2] + '</span></button>'; }).join('') + '</div>' +
      (st.al ? '<div class="gv-fd" data-fecha></div><div class="gv-sh"><h6>Alertas<button data-fecha>' + ms('close') + '</button></h6><p class="gv-p">4 não lidos · você escolhe o que avisar, por tipo e por unidade.</p>' + ALERTAS.map(function (a) { return '<div class="gv-li"><span class="vm">' + ms(a[1]) + '</span><div><small>' + a[0].toUpperCase() + '</small><b>' + a[2] + '</b></div></div>'; }).join('') + '</div>' : '') +
      '<div class="gv-av' + (st.aviso ? ' on' : '') + '">' + st.aviso + '</div>';
    if (y) cx.querySelector('.gv-sc').scrollTop = y;
    painel();
  }
  raiz.addEventListener('click', function (e) {
    var t = e.target.closest('button,[data-passo],[data-fecha]'); if (!t || !raiz.contains(t)) return;
    var d = t.dataset;
    if ('passo' in d) { st.ver = +d.passo; painel(); return; }
    st.ver = null; var g = true;
    if ('t' in d) { g = st.t === d.t; st.t = d.t; st.g = null; st.al = false; }
    else if ('al' in d) st.al = true;
    else if ('fecha' in d) st.al = false;
    else if ('can' in d) { st.can = +d.can; if (st.can) st.fez.can = 1; }
    else if ('per' in d) { if (+d.per === 4) aviso('Em Datas você escolhe o período; nesta demonstração ele não abre.'); else { st.per = +d.per; st.fez.per = 1; } }
    else if ('pe' in d) aviso('Nesta demonstração esta tela mostra só o mês.');
    else if ('pr' in d) st.pr = +d.pr;
    else if ('dsp' in d) { st.dsp = +d.dsp; if (st.dsp) st.fez.dsp = 1; }
    else if ('rk' in d) { st.rk = +d.rk; if (st.rk) st.fez.rk = 1; }
    else if ('area' in d) { if (d.area === 'aval') { st.g = 'aval'; st.fez.aval = 1; g = false; } else st.ab[d.area] = !st.ab[d.area]; }
    else if ('volta' in d) { st.g = null; g = false; }
    else if ('na' in d) aviso('Temas, Ruins e Elogios existem no app; aqui só o Resumo abre.');
    mostra(g);
  });
  function escala() { var w = Math.min(window.innerWidth - 56, 440), z = window.innerWidth <= 900 ? Math.min(1, w / 360) : Math.min(1.12, Math.max(.8, (window.innerHeight - 176) / 640)); raiz.style.setProperty('--z', z.toFixed(3)); }
  escala(); window.addEventListener('resize', escala);
  mostra();
})();
