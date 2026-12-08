/* Balança para mexer: o cadastro de Balanças na Retaguarda e o menu Balança da Frente de Loja */
(function () {
  var raiz = document.querySelector('.dt[data-demo="balanca"]');
  if (!raiz) return;
  var PASSOS = [
    ['Cadastre a balança da unidade', 'Na Retaguarda, em Parâmetros, Balanças, ficam as balanças de cada unidade. São elas que o PDV usa para vender por quilo.', 'Toque em Adicionar, dê um nome e salve.'],
    ['Ligue a balança no PDV', 'Na Frente de Loja, o menu Balança tem uma chave só: Ativar balança.', 'Abra a Frente de Loja e ligue Ativar balança.'],
    ['Escolha qual balança este caixa usa', 'Se a loja tem mais de uma, cada PDV escolhe a sua na lista. A partir daí, esse caixa vende produto por quilo com ela.', 'Escolha a balança na lista e toque em Salvar.']
  ];
  var st = { v: 'ret', bal: [{ id: 1, nome: 'BALANÇA DO BUFFET' }], prox: 2, form: null, ativa: false, esc: 0, lista: false, salvo: null, aviso: '', ver: null, log: [] };
  var ms = function (i) { return '<span class="ms f">' + i + '</span>'; };
  var esc = function (s) { return String(s).replace(/[<>&"]/g, ''); };
  var nomeDe = function (id) { var b = st.bal.filter(function (x) { return x.id === id; })[0]; return b ? b.nome : '-'; };
  function log(t) { st.log.unshift(t); if (st.log.length > 5) st.log.pop(); }

  raiz.classList.add('bq');
  raiz.innerHTML =
    '<div class="bq-rol"><div class="bq-abas"><button data-vai="ret">' + ms('settings') + 'Retaguarda</button><button data-vai="pdv">' + ms('point_of_sale') + 'Frente de Loja</button></div><p class="bq-dica">' + ms('swipe') + 'Arraste a tela para o lado para ver tudo.</p><div class="dt-ap"><div class="bq-tela" role="application" aria-label="Telas de demonstração da balança"></div></div></div>' +
    '<div class="dt-ex"><ol class="dt-ps">' + PASSOS.map(function (s, i) { return '<li data-passo="' + i + '"><b>' + s[0] + '</b><div><p>' + s[1] + '</p><p class="ac"><span class="ms f">touch_app</span><span>' + s[2] + '</span></p></div></li>'; }).join('') + '</ol>' +
    '<div class="dt-coz" hidden><small><span class="ms f">scale</span>O que ficou configurado</small><ul></ul></div>' +
    '<p class="dt-nota">Unidade e balanças são de demonstração. As duas telas seguem o sistema; a janela de cadastro da balança é uma montagem simplificada. A tela de venda por quilo não aparece aqui.</p></div>';
  var tela = raiz.querySelector('.bq-tela'), tAv;
  function aviso(t) { st.aviso = t; clearTimeout(tAv); tAv = setTimeout(function () { st.aviso = ''; var a = tela.querySelector('.bq-av'); if (a) a.classList.remove('on'); }, 2200); }

  function ret() {
    return '<div class="bq-r"><div class="bq-rt"><i>VU<br>CA</i><b>SUA CASA</b><span>' + ms('settings') + ms('account_circle') + '</span></div><div class="bq-rs">' + ['storefront', 'menu_book', 'paid', 'shopping_basket', 'groups', 'restaurant', 'two_wheeler', 'sell'].map(ms).join('') + '</div>' +
      '<div class="bq-rc"><small>Parâmetros &nbsp;›&nbsp; Balanças</small><button class="bq-add" data-novo>+ &nbsp;Adicionar</button>' +
      '<div class="bq-fil"><em>FILTROS <u>1</u></em><label>UNIDADE</label><span>SUA CASA</span></div>' +
      '<div class="bq-tb"><div class="h"><span>ID</span><span>BALANÇA</span></div>' + (st.bal.length ? st.bal.slice().reverse().map(function (b) { return '<div><span>' + b.id + '</span><b>' + esc(b.nome) + '</b><button data-ed="' + b.id + '" aria-label="Editar">' + ms('edit') + '</button><button data-del="' + b.id + '" aria-label="Remover">' + ms('close') + '</button></div>'; }).join('') : '<p>Nenhuma balança cadastrada nesta unidade.</p>') + '</div></div>' +
      (st.form ? '<div class="bq-veu"><div class="bq-jn"><h6>' + (st.form.id ? 'Editar balança' : 'Nova balança') + '</h6><label>NOME DA BALANÇA</label><input data-nome maxlength="28" value="' + esc(st.form.nome) + '"><label>UNIDADE</label><span>SUA CASA</span><div><button data-canc>Cancelar</button><button class="ok" data-salva>Salvar</button></div></div></div>' : '') + '</div>';
  }
  function pdv() {
    return '<div class="bq-p"><div class="bq-pt"><button class="vt" data-vai="ret">' + ms('chevron_left') + '</button><div class="lg"><i>SUA<br>CASA</i>SUA CASA</div><span class="cz">' + ms('print') + '</span><span class="ci">Sair (F12)' + ms('logout') + '</span><span class="ci">' + ms('menu') + '</span></div>' +
      '<h6>Balança</h6><button class="bq-ch' + (st.ativa ? ' on' : '') + '" data-ativa><i></i>Ativar balança</button>' +
      '<button class="bq-sel" data-lista><span>' + (st.esc ? esc(nomeDe(st.esc)) : '-') + '</span>' + ms('arrow_drop_down') + '</button>' +
      (st.lista ? '<div class="bq-op"><button data-esc="0">-</button>' + st.bal.map(function (b) { return '<button data-esc="' + b.id + '">' + esc(b.nome) + '</button>'; }).join('') + '</div>' : '') +
      '<button class="bq-sv" data-grava>' + ms('check') + 'Salvar</button></div>';
  }
  function painel() {
    var cur = st.bal.length < 2 && !st.salvo ? 0 : !st.ativa ? 1 : 2, fim = !!st.salvo;
    [].forEach.call(raiz.querySelectorAll('[data-passo]'), function (li, i) { li.className = (i < cur || fim ? 'ok ' : '') + (i === (st.ver === null ? cur : st.ver) ? 'on' : ''); });
    [].forEach.call(raiz.querySelectorAll('.bq-abas button'), function (b) { b.className = b.dataset.vai === st.v ? 'on' : ''; });
    var c = raiz.querySelector('.dt-coz'); c.hidden = !st.log.length;
    c.querySelector('ul').innerHTML = st.log.map(function (l) { return '<li><span>' + l + '</span></li>'; }).join('');
  }
  function mostra() {
    tela.innerHTML = (st.v === 'ret' ? ret() : pdv()) + '<div class="bq-av' + (st.aviso ? ' on' : '') + '">' + st.aviso + '</div>';
    painel();
  }

  raiz.addEventListener('click', function (e) {
    var t = e.target.closest('button,[data-passo]'); if (!t || !raiz.contains(t)) return;
    var d = t.dataset;
    if ('passo' in d) { st.ver = +d.passo; painel(); return; }
    st.ver = null;
    if ('vai' in d) { st.v = d.vai; st.form = null; st.lista = false; }
    else if ('novo' in d) st.form = { id: 0, nome: 'BALANÇA DA SOBREMESA' };
    else if ('ed' in d) st.form = { id: +d.ed, nome: nomeDe(+d.ed) };
    else if ('canc' in d) st.form = null;
    else if ('salva' in d) {
      var n = esc(st.form.nome).trim().toUpperCase().slice(0, 28);
      if (!n) { aviso('Dê um nome para a balança.'); mostra(); return; }
      if (st.form.id) { st.bal.forEach(function (b) { if (b.id === st.form.id) b.nome = n; }); log('Balança ' + st.form.id + ' renomeada: ' + n); }
      else { st.bal.push({ id: st.prox++, nome: n }); log('Balança cadastrada na unidade: ' + n); }
      st.form = null;
    }
    else if ('del' in d) {
      if (st.salvo === +d.del) aviso('Esta balança está em uso no PDV.');
      else { log('Balança removida: ' + nomeDe(+d.del)); st.bal = st.bal.filter(function (b) { return b.id !== +d.del; }); if (st.esc === +d.del) st.esc = 0; }
    }
    else if ('ativa' in d) { st.ativa = !st.ativa; if (!st.ativa) st.lista = false; }
    else if ('lista' in d) st.lista = !st.lista;
    else if ('esc' in d) { st.esc = +d.esc; st.lista = false; }
    else if ('grava' in d) {
      if (st.ativa && !st.esc) aviso('Escolha a balança na lista.');
      else if (st.ativa) { st.salvo = st.esc; log('PDV vendendo por quilo com a ' + nomeDe(st.esc)); aviso('Balança salva neste PDV.'); }
      else { if (st.salvo) log('Balança desligada neste PDV'); st.salvo = null; aviso('Balança desligada neste PDV.'); }
    }
    mostra();
  });
  raiz.addEventListener('input', function (e) { if ('nome' in e.target.dataset && st.form) st.form.nome = e.target.value; });

  function escala() { var vw = window.innerWidth, z = vw <= 1000 ? Math.max(.8, Math.min(1.3, (vw - 44) / 800)) : Math.max(.6, Math.min(1.35, (raiz.clientWidth - 36 - 350) / 800, (window.innerHeight - 220) / 450)); raiz.style.setProperty('--z', z.toFixed(3)); }
  escala(); window.addEventListener('resize', escala);
  mostra();
})();
