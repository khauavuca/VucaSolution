/* VUCA Atendente para mexer: conversa de exemplo no celular do cliente, com as opções de configuração do sistema. Respostas prontas, não é a IA. Usa demo-zap.css */
(function () {
  var raiz = document.querySelector('.dt[data-demo="atendente"]');
  if (!raiz) return;
  var PASSOS = [
    ['Responde na hora o que sempre perguntam', 'Horário e endereço vêm do cadastro da unidade. Para o pedido, o atendente informa a etapa registrada no VUCA, sem chutar previsão.', 'No celular, toque em Abre até que horas? e em Cadê meu pedido?'],
    ['Com a cara do restaurante', 'O atendente tem nome próprio, e o restaurante escolhe o tom (formal, feliz ou brincalhão) e o uso de emojis (não usar, moderado ou sempre).', 'Na faixa tracejada, troque o Tom e os Emojis e faça uma pergunta de novo.'],
    ['Pedido pela conversa segue a sua regra', 'Quando o cliente tenta pedir pela conversa, o restaurante decide: só pelo link, insistir no link e chamar alguém na 3ª tentativa, na 2ª, ou sempre chamar alguém.', 'Toque em Quero pedir mais de uma vez. Depois troque a regra e repita.'],
    ['Reclamação vai para uma pessoa', 'Em reclamação, ou quando o cliente pede uma pessoa, a IA pausa e a conversa fica marcada com o selo Humano até a equipe reativar.', 'Toque em Meu pedido veio errado.']
  ];
  /* v127: no celular os ajustes abrem dentro do próprio celular da demonstração, para não precisar rolar a página entre ajustar e perguntar */
  var CEL = window.matchMedia('(max-width:900px)').matches;
  if (CEL) PASSOS[1][2] = 'Toque em Ajustes, no alto da conversa, troque o Tom e os Emojis e faça uma pergunta de novo.';
  var ms = function (i) { return '<span class="ms f">' + i + '</span>'; };
  var CFG = [
    ['tom', 'Tom', [['formal', 'Formal'], ['feliz', 'Feliz'], ['brinca', 'Brincalhão']]],
    ['emo', 'Emojis', [['0', 'Não usar'], ['1', 'Moderado'], ['2', 'Sempre']]],
    ['ped', 'Pedido pela conversa', [['link', 'Só pelo link'], ['3', 'Pessoa na 3ª tentativa'], ['2', 'Pessoa na 2ª tentativa'], ['ja', 'Sempre uma pessoa']]]
  ];
  var PERG = [['hora', 'Abre até que horas?'], ['end', 'Qual o endereço?'], ['ped', 'Quero pedir'], ['onde', 'Cadê meu pedido?'], ['recl', 'Meu pedido veio errado'], ['gente', 'Quero falar com uma pessoa']];
  /* resposta por tom; {x} é emoji */
  var R = {
    hora: { formal: 'Boa noite. Hoje funcionamos até as 23h.{🕙}', feliz: 'Oi! Hoje a gente fica aberto até as 23h.{😊} Quer ver o cardápio?{🍔}', brinca: 'Opa! Hoje a cozinha só para às 23h,{🔥} dá tempo de sobra.{😄}' },
    end: { formal: 'Estamos na Rua Exemplo, 100, Centro.{📍}', feliz: 'A gente fica na Rua Exemplo, 100, no Centro.{📍} Te esperamos!{😊}', brinca: 'Anota aí: Rua Exemplo, 100, Centro.{📍} É só chegar!{😄}' },
    onde: { formal: 'Seu pedido está na etapa Em rota de entrega. Saiu da loja às 19:22.{🛵}', feliz: 'Achei aqui!{😊} Seu pedido está Em rota de entrega, saiu da loja às 19:22.{🛵}', brinca: 'Já está na rua!{🛵} Seu pedido está Em rota de entrega, saiu da loja às 19:22.{😄}' },
    link: { formal: 'Os pedidos são feitos pelo nosso cardápio. Por lá o senhor monta o pedido e escolhe o pagamento:{👇}', feliz: 'Por aqui você monta o pedido e escolhe o pagamento:{😊}{👇}', brinca: 'Bora pedir?{😄} É rapidinho por aqui:{👇}' },
    link2: { formal: 'Por esta conversa não consigo registrar pedidos. Peço que utilize o cardápio:{👇}', feliz: 'Por aqui eu não consigo anotar o pedido,{🙏} mas pelo cardápio é bem rápido:{👇}', brinca: 'Aqui eu só converso, quem anota é o cardápio.{😅} Dá uma olhada:{👇}' },
    hum: { formal: 'Vou chamar uma pessoa da equipe para continuar o atendimento.{🙏}', feliz: 'Vou chamar alguém da equipe para continuar com você, tá?{😊}', brinca: 'Deixa comigo: já estou chamando alguém da equipe.{🙌}' },
    recl: { formal: 'Lamento pelo ocorrido. Vou chamar uma pessoa da equipe para resolver.{🙏}', feliz: 'Poxa, sinto muito por isso.{😔} Vou chamar alguém da equipe agora para resolver.{🙏}', brinca: 'Eita, isso não era para acontecer.{😔} Já estou chamando alguém da equipe para resolver.{🙏}' }
  };
  var st = { tom: 'feliz', emo: '1', ped: '3', msgs: [], tent: 0, hum: false, h: 19 * 60 + 28, aviso: '', ver: null, fez: {}, mudou: false, aj: false };
  var hora = function () { return ('0' + Math.floor(st.h / 60)).slice(-2) + ':' + ('0' + st.h % 60).slice(-2); };
  function fala(k) {
    var n = 0;
    return R[k][st.tom].replace(/\{(.+?)\}/g, function (m, e) { n++; return st.emo === '2' || (st.emo === '1' && n === 1) ? ' ' + e : ''; });
  }
  raiz.classList.add('zp'); raiz.classList.add('atd');
  raiz.innerHTML =
    '<div class="zp-col"><div class="zp-dm"><p>' + ms('science') + 'Demonstração: como o restaurante configurou</p><div class="at-cf"></div></div>' +
    '<div class="dt-ap"><div class="zp-tela" role="application" aria-label="Conversa de demonstração com o atendente"><div class="zp-cx"></div></div></div></div>' +
    '<div class="dt-ex"><ol class="dt-ps">' + PASSOS.map(function (s, i) { return '<li data-passo="' + i + '"><b>' + s[0] + '</b><div><p>' + s[1] + '</p><p class="ac"><span class="ms f">touch_app</span><span>' + s[2] + '</span></p></div></li>'; }).join('') + '</ol>' +
    '<p class="dt-nota">Esta é uma conversa de exemplo, com respostas prontas: não é a IA respondendo, e as frases do atendente de verdade mudam a cada conversa. As opções de tom, emojis e pedido pela conversa são as que existem na configuração do VUCA Atendente; a tela de configuração e o simulador do sistema não estão reproduzidos aqui. Nome, endereço, horário e pedido são de demonstração. Nenhuma mensagem é enviada.</p></div>';
  var cx = raiz.querySelector('.zp-cx'), cf = raiz.querySelector('.at-cf'), tAv;
  function aviso(t) { st.aviso = t; clearTimeout(tAv); tAv = setTimeout(function () { st.aviso = ''; var a = cx.querySelector('.zp-av'); if (a) a.classList.remove('on'); }, 3200); }
  function mostra(novo) {
    var cfH = CFG.map(function (g) { return '<small>' + g[1] + '</small>' + g[2].map(function (o) { return '<button class="' + (st[g[0]] === o[0] ? 'sel' : '') + '" data-cfg="' + g[0] + '" data-v="' + o[0] + '">' + o[1] + '</button>'; }).join(''); }).join('');
    cf.innerHTML = cfH;
    cx.innerHTML = '<div class="zp-top">' + ms('arrow_back') + '<i>SC</i><div><b>Lia · Sua Casa</b><small>atendente com IA</small></div>' + (CEL ? '<button class="at-aj" data-aj>' + ms('tune') + 'Ajustes</button>' : '') + '<u class="at-selo' + (st.hum ? ' h' : '') + '">' + (st.hum ? 'Humano' : 'IA') + '</u></div>' +
      '<div class="zp-ch" data-sc>' + (st.msgs.length ? '<em>HOJE</em>' + st.msgs.map(function (m, k) {
        var nv = novo && k >= st.msgs.length - novo ? ' nv' : '';
        return m.t === 's' ? '<p class="at-sis' + nv + '">' + ms('support_agent') + m.x + '</p>' : '<div class="zp-m at-' + m.t + nv + '"><span>' + m.x + '</span>' + (m.bt ? '<b class="at-bt">' + ms('menu_book') + 'Ver cardápio</b>' : '') + '<small>' + m.h + '</small></div>';
      }).join('') + (st.hum ? '<button class="at-re" data-reativa>' + ms('restart_alt') + 'Demonstração: a equipe reativa a IA</button>' : '') : '<p class="zp-vz">' + ms('chat') + 'Nenhuma mensagem ainda.<br>Toque em uma pergunta abaixo para o cliente começar a conversa.</p>') + '</div>' +
      '<div class="at-pg"><small>O cliente escreve:</small><div>' + PERG.map(function (p) { return '<button data-perg="' + p[0] + '">' + p[1] + '</button>'; }).join('') + '</div></div>' + (st.aj ? '<button class="zp-veu" data-ajx aria-label="Fechar ajustes"></button><div class="zp-fl at-fl"><h6>Como o restaurante configurou<button data-ajx aria-label="Fechar">' + ms('close') + '</button></h6><div class="at-cf">' + cfH + '</div><button class="at-ok" data-ajx>Pronto, voltar para a conversa</button></div>' : '') + '<div class="zp-av' + (st.aviso ? ' on' : '') + '">' + st.aviso + '</div>';
    var sc = cx.querySelector('[data-sc]'); sc.scrollTop = sc.scrollHeight;
    var f = st.fez, cur = !(f.hora && f.onde) ? 0 : !f.cara ? 1 : !f.ped ? 2 : 3, fim = cur === 3 && f.hum;
    [].forEach.call(raiz.querySelectorAll('[data-passo]'), function (li, i) { li.className = (i < cur || fim ? 'ok ' : '') + (i === (st.ver === null ? cur : st.ver) ? 'on' : ''); });
  }
  function ia(x, bt) { st.msgs.push({ t: 'ia', x: x, h: hora(), bt: bt }); }
  function pessoa(k) { ia(fala(k)); st.msgs.push({ t: 's', x: 'IA pausada. A conversa ficou marcada com o selo Humano para a equipe.' }); st.hum = true; }
  raiz.addEventListener('click', function (e) {
    var t = e.target.closest('button,[data-passo]'); if (!t || !raiz.contains(t)) return;
    var d = t.dataset, novo = 0;
    if ('passo' in d) { st.ver = +d.passo; mostra(); return; }
    st.ver = null;
    if ('aj' in d) { st.aj = true; mostra(); return; }
    if ('ajx' in d) { st.aj = false; mostra(); return; }
    if ('cfg' in d) {
      if (st[d.cfg] !== d.v) { st[d.cfg] = d.v; if (d.cfg === 'ped') st.tent = 0; else st.mudou = true; aviso('Configuração alterada: vale para as próximas respostas.'); }
    }
    else if ('reativa' in d) { st.hum = false; st.tent = 0; st.msgs.push({ t: 's', x: 'A equipe reativou a IA nesta conversa.' }); novo = 1; }
    else if ('perg' in d) {
      if (st.hum) aviso('A IA está pausada nesta conversa: agora quem responde é a equipe.');
      else {
        var k = d.perg, n0 = st.msgs.length;
        st.h += 2; st.msgs.push({ t: 'cl', x: PERG.filter(function (p) { return p[0] === k; })[0][1], h: hora() });
        if (k === 'hora' || k === 'end' || k === 'onde') { ia(fala(k)); st.fez[k] = 1; }
        else if (k === 'recl') { pessoa('recl'); st.fez.hum = 1; }
        else if (k === 'gente') { pessoa('hum'); st.fez.hum = 1; }
        else {
          st.tent++; st.fez.ped = st.fez.ped || st.tent > 1 || st.ped === 'ja';
          var lim = st.ped === 'ja' ? 1 : st.ped === 'link' ? 99 : +st.ped;
          if (st.tent >= lim) pessoa('hum'); else ia(fala(st.tent === 1 ? 'link' : 'link2'), true);
          if (st.fez.ped) st.fez.ped = 1;
        }
        if (st.mudou) st.fez.cara = 1;
        novo = st.msgs.length - n0;
      }
    }
    mostra(novo);
  });
  function escala() { var w = Math.min(window.innerWidth - 56, 440), z = window.innerWidth <= 900 ? Math.min(1, w / 360) : Math.min(1.12, Math.max(.8, (window.innerHeight - 176) / 640)); raiz.style.setProperty('--z', z.toFixed(3));
    if (window.innerWidth <= 900) raiz.style.setProperty('--th', Math.round(Math.max(440, Math.min(640, (window.innerHeight - 150) / z))) + 'px'); else raiz.style.removeProperty('--th'); }
  escala(); window.addEventListener('resize', escala);
  mostra();
})();
