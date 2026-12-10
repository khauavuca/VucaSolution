/* Marketplace VUCA Food para mexer: o app no celular do cliente, com casas de demonstração. Usa demo-papafila.css */
(function () {
  var raiz = document.querySelector('.dt[data-demo="marketplace"]');
  if (!raiz) return;
  var H = [
    { id: 'h', nome: 'Sua Casa', cat: 'Burger', ico: 'lunch_dining', img: 'img/churrasco.jpg', tags: 'burger smash hamburguer batata almoco rapido', nota: 4.9, av: 36, seg: 128, min: 35, gratis: false, promo: true, del: true, ab: true, x: 215, y: 330 },
    { id: 'pz', nome: 'Pizzaria Exemplo', cat: 'Pizza', ico: 'local_pizza', img: '', tags: 'pizza massa fresca', nota: 4.7, av: 52, seg: 210, min: 30, gratis: true, promo: false, del: true, ab: true, x: 120, y: 240 },
    { id: 'jp', nome: 'Japonês Exemplo', cat: 'Japonesa', ico: 'set_meal', img: '', tags: 'sushi rodizio japones temaki', nota: 4.8, av: 41, seg: 175, min: 45, gratis: false, promo: false, del: true, ab: true, x: 285, y: 200 },
    { id: 'cf', nome: 'Cafeteria Exemplo', cat: 'Cafeteria', ico: 'local_cafe', img: 'img/shake.jpg', tags: 'cafe sobremesa bolo almoco rapido', nota: 4.6, av: 28, seg: 94, min: 20, gratis: false, promo: true, del: true, ab: true, x: 70, y: 380 },
    { id: 'ch', nome: 'Churrascaria Exemplo', cat: 'Churrasco', ico: 'outdoor_grill', img: 'img/casas/churrascaria.jpg', tags: 'carne rodizio picanha churrasco', nota: 4.5, av: 63, seg: 301, min: 0, gratis: false, promo: false, del: false, ab: true, x: 300, y: 470 },
    { id: 'dc', nome: 'Doceria Exemplo', cat: 'Confeitaria', ico: 'cake', img: 'img/brownie.jpg', tags: 'sobremesa doce bolo torta', nota: 4.9, av: 19, seg: 66, min: 25, gratis: true, promo: false, del: true, ab: true, x: 150, y: 500 },
    { id: 'br', nome: 'Bar Exemplo', cat: 'Bar', ico: 'sports_bar', img: '', tags: 'happy hour chope petisco drinks', nota: 4.3, av: 47, seg: 152, min: 0, gratis: false, promo: true, del: false, ab: true, x: 240, y: 110 },
    { id: 'rg', nome: 'Regional Exemplo', cat: 'Brasileira', ico: 'restaurant', img: '', tags: 'almoco rapido prato feito comida regional brasileira', nota: 4.4, av: 33, seg: 88, min: 40, gratis: false, promo: false, del: true, ab: false, x: 60, y: 130 }
  ];
  var ENDS = [['Rua Exemplo, 100', 'Centro', 180, 300], ['Av. Modelo, 500', 'Setor Exemplo', 95, 160]];
  var FIL = [['todos', 'Todos'], ['gratis', 'Entrega grátis'], ['30', 'Até 30 min'], ['promo', 'Promoções'], ['nota', 'Nota 4,5+']];
  var VON = ['Smash burger', 'Rodízio japonês', 'Massa fresca', 'Sobremesa', 'Almoço rápido', 'Happy hour'];
  var VIT = [['img/picanha.jpg', 'Mais vendidos'], ['img/gorgon.jpg', 'Sugestões do chef'], ['img/brownie.jpg', 'Sobremesas campeãs']];
  var DIAS = ['Bom domingo', 'Boa segunda', 'Boa terça', 'Boa quarta', 'Boa quinta', 'Boa sexta', 'Bom sábado'];
  var PASSOS = [
    ['Quem está perto vê a seu restaurante primeiro', 'Abertos agora lista os restaurantes abertas pela distância do endereço do cliente. Quando ele troca o endereço no alto, a lista inteira muda.', 'Toque no endereço, no alto do celular, e escolha o outro.'],
    ['O cliente busca pela vontade', 'A busca aceita restaurante, prato ou vontade. Os filtros separam entrega grátis, até 30 minutos, promoções e nota 4,5 ou mais.', 'Toque em Restaurante, prato ou vontade e escolha uma vontade ou digite burger.'],
    ['A seu restaurante vira um ponto no mapa', 'Ver mapa mostra os restaurantes em volta do cliente, cada uma com o ícone do tipo de comida. Tocando no ícone, ele vê o restaurante e abre o perfil.', 'Volte ao início, toque em Ver mapa e depois num ícone.'],
    ['O perfil apresenta o restaurante', 'Capa, nota, avaliações, seguidores, destaques, cardápio, reserva e fila de espera ficam num lugar só. Quem segue o restaurante passa a ver as novidades dela no início.', 'Abra o perfil de um restaurante e toque em Seguir.']
  ];
  var st = { v: 'home', modo: 'salao', end: 0, sheet: false, q: '', fil: 'todos', pin: null, casa: 'h', seg: {}, story: null, aviso: '', ver: null, fez: {} };
  var ms = function (i) { return '<span class="ms f">' + i + '</span>'; };
  var nt = function (v) { return v.toFixed(1).replace('.', ','); };
  var acha = function (id) { return H.filter(function (h) { return h.id === id; })[0]; };
  var km = function (h) { var e = ENDS[st.end]; return Math.sqrt(Math.pow(h.x - e[2], 2) + Math.pow(h.y - e[3], 2)) / 60; };
  var kmt = function (h) { return nt(km(h)) + ' km'; };
  var limpa = function (t) { return t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); };
  var lg = function (h, c) { return '<i class="pf-lg ' + (c || '') + '">' + (h.id === 'h' ? 'SUA<br>CASA' : ms(h.ico)) + '</i>'; };
  var ft = function (h) { return h.img ? '<img src="' + h.img + '" alt="">' : '<span class="mk-ic">' + ms(h.ico) + '</span>'; };
  var perto = function () { return H.filter(function (h) { return st.modo === 'salao' || h.del; }).sort(function (a, b) { return km(a) - km(b); }); };
  var sub = function (h) { return st.modo === 'delivery' ? h.min + ' min · ' + (h.gratis ? 'entrega grátis' : kmt(h)) : h.cat + ' · ' + kmt(h); };

  raiz.classList.add('mkp');
  raiz.innerHTML =
    '<div class="dt-ap"><div class="pf-tela" role="application" aria-label="Celular de demonstração com o Marketplace VUCA Food"><div class="pf-cx"></div></div></div>' +
    '<div class="dt-ex"><ol class="dt-ps">' + PASSOS.map(function (s, i) { return '<li data-passo="' + i + '"><b>' + s[0] + '</b><div><p>' + s[1] + '</p><p class="ac"><span class="ms f">touch_app</span><span>' + s[2] + '</span></p></div></li>'; }).join('') + '</ol>' +
    '<p class="dt-nota">Casas, endereços, notas, seguidores, distâncias e prazos são de demonstração. A tela segue o app VUCA Food; o mapa aqui é desenhado, e no app é o mapa de verdade da cidade. Os ícones das categorias também foram redesenhados. A demonstração cobre o início, a busca, o mapa e o perfil do restaurante: cardápio, reserva, fila, presentes e vídeos abrem só um aviso.</p></div>';
  var cx = raiz.querySelector('.pf-cx'), tAv;
  function aviso(t) { st.aviso = t; clearTimeout(tAv); tAv = setTimeout(function () { st.aviso = ''; var a = cx.querySelector('.mk-av'); if (a) a.classList.remove('on'); }, 3200); }

  var modo = function () { return '<div class="mk-md"><button class="' + (st.modo === 'salao' ? 'on' : '') + '" data-modo="salao">Salão' + ms('restaurant') + '</button><button class="' + (st.modo === 'delivery' ? 'on' : '') + '" data-modo="delivery">Delivery' + ms('two_wheeler') + '</button></div>'; };
  var nav = function (a) {
    return '<nav class="mk-nv"><button class="' + (a === 'home' ? 'on' : '') + '" data-home>' + ms('home') + 'Início</button><button data-fora="Experiências">' + ms('confirmation_number') + 'Experiências</button><button class="fb" data-busca aria-label="Buscar">' + ms('search') + '</button><button data-fora="Presentes">' + ms('redeem') + 'Presentes</button><button data-fora="Você">' + ms('account_circle') + 'Você</button></nav>';
  };
  function ruas() {
    var s = '<svg class="mk-mp" width="360" height="640" viewBox="0 0 360 640" aria-hidden="true"><rect width="360" height="640" fill="#eceef1"/>' +
      '<path d="M0 560q60-40 130-20t110 60v40H0z" fill="#d9ecd6"/><ellipse cx="300" cy="320" rx="46" ry="34" fill="#d9ecd6"/><ellipse cx="60" cy="250" rx="34" ry="24" fill="#cfe3f5"/><rect x="150" y="20" width="60" height="44" rx="10" fill="#d9ecd6"/>';
    var l = ['M-10 90H370', 'M-10 180H370', 'M-10 270H370', 'M-10 360H370', 'M-10 450H370', 'M-10 540H370', 'M40-10V650', 'M130-10V650', 'M220-10V650', 'M310-10V650', 'M-10 40L370 300', 'M-10 620L260-10'];
    s += l.map(function (d, i) { return '<path d="' + d + '" stroke="#fff" stroke-width="' + (i > 9 ? 9 : i % 3 === 0 ? 8 : 5) + '" fill="none"/>'; }).join('');
    return s + '<text x="150" y="286" class="tx">CENTRO</text><text x="52" y="110" class="tx">SETOR EXEMPLO</text><text x="236" y="560" class="tx">BAIRRO MODELO</text></svg>';
  }
  function pinos(inter) {
    var e = ENDS[st.end];
    return perto().map(function (h) { return '<' + (inter ? 'button data-pin="' + h.id + '" aria-label="' + h.nome + '"' : 'i') + ' class="mk-pn' + (st.pin === h.id && inter ? ' on' : '') + (h.id === 'h' ? ' eu' : '') + '" style="left:' + h.x + 'px;top:' + h.y + 'px">' + ms(h.ico) + '</' + (inter ? 'button' : 'i') + '>'; }).join('') + '<i class="mk-vc" style="left:' + e[2] + 'px;top:' + e[3] + 'px"></i>';
  }
  function tile(h) { return '<button class="mk-tl" data-casa="' + h.id + '">' + ft(h) + '<u>ABERTO</u><span><b>' + h.nome + '</b><small>' + sub(h) + '</small></span></button>'; }
  function home() {
    var e = ENDS[st.end], ab = perto().filter(function (h) { return h.ab; }).slice(0, 6), sg = H.filter(function (h) { return st.seg[h.id]; }), top = H.slice().sort(function (a, b) { return b.nota - a.nota || b.av - a.av; }).slice(0, 4);
    return '<div class="pf-top mk-top"><i class="mk-lo">VU<br>CA<small>FOOD</small></i><button class="mk-en" data-end>Endereço salvo · ' + e[1] + ms('expand_more') + '</button><button data-fora="Vídeos" aria-label="Vídeos">' + ms('play_arrow') + '</button><button data-fora="Menu" aria-label="Menu">' + ms('menu') + '</button></div>' +
      '<div class="pf-sc mk-sc" data-sc><div class="mk-oi"><div><b>' + DIAS[new Date().getDay()] + ', Cliente</b><small>Fome de algo específico para hoje?</small></div><i>' + ms('person') + '</i></div>' +
      '<button class="mk-bq" data-busca>' + ms('search') + 'Restaurante, prato ou vontade</button>' + modo() +
      '<button class="mk-bn" data-casa="h"><img src="img/churrasco.jpg" alt=""><span><small>Destaque</small><b>Sua Casa</b></span></button>' +
      '<div class="mk-at"><button data-fora="Fila de espera">' + ms('hourglass_bottom') + 'Fila de Espera</button><button data-fora="Reservar mesa">' + ms('calendar_month') + 'Reservar mesa</button></div>' +
      (sg.length ? '<div class="mk-h"><div><b>Seguindo</b><small>Veja as novidades de seus favoritos</small></div></div><div class="mk-sg">' + sg.map(function (h) { return '<button data-casa="' + h.id + '">' + lg(h) + '<span>' + h.nome + '</span></button>'; }).join('') + '</div>' : '') +
      '<button class="mk-rv" data-fora="VUCA Review"><small>' + ms('forum') + 'COMUNIDADE</small><b>VUCA Review</b><span>Veja o que estão falando' + ms('chevron_right') + '</span></button>' +
      '<div class="mk-ct">' + H.map(function (h) { return '<button data-cat="' + h.cat + '"><i>' + ms(h.ico) + '</i>' + h.cat + '</button>'; }).join('') + '</div>' +
      '<div class="mk-h"><div><b>Abertos agora</b><small>perto de mim</small></div><button data-busca>Ver mais' + ms('chevron_right') + '</button></div>' +
      '<div class="mk-gr">' + ab.map(tile).join('') + '</div>' +
      '<div class="mk-h"><div><b>Perto de você</b></div><button class="vm" data-mapa>Ver mapa' + ms('chevron_right') + '</button></div>' +
      '<button class="mk-mm" data-mapa aria-label="Abrir o mapa"><span style="transform:translate(' + (164 - e[2]) + 'px,' + (88 - e[3]) + 'px)">' + ruas() + pinos(false) + '</span></button>' +
      '<div class="mk-h"><div><b>Em vídeo</b><small>os pratos que mais chamam atenção</small></div></div>' +
      '<div class="mk-vt">' + VIT.map(function (v) { return '<button data-fora="' + v[1] + '"><img src="' + v[0] + '" alt=""><b>' + v[1] + '</b></button>'; }).join('') + '</div>' +
      '<div class="mk-h"><div><b>Os mais bem avaliados</b></div></div>' +
      '<div class="mk-ba">' + top.map(function (h) { return '<button data-casa="' + h.id + '">' + ft(h) + '' + lg(h) + '<b>' + h.nome + '</b><small>' + ms('star') + nt(h.nota) + ' · ' + h.cat + ' · ' + kmt(h) + '</small></button>'; }).join('') + '</div></div>' + nav('home') +
      (st.sheet ? '<div class="pf-veu" data-fx><div class="pf-sh mk-sh"><h5>Onde você está?</h5><button class="pf-x" data-fx aria-label="Fechar">' + ms('close') + '</button>' + ENDS.map(function (x, i) { return '<button class="mk-ed' + (i === st.end ? ' on' : '') + '" data-e="' + i + '">' + ms('location_on') + '<span><b>' + x[0] + '</b><small>' + x[1] + '</small></span>' + (i === st.end ? ms('check_circle') : '') + '</button>'; }).join('') + '</div></div>' : '');
  }
  function resultados() {
    var q = limpa(st.q.trim()), l = H.filter(function (h) {
      var hay = limpa(h.nome + ' ' + h.cat + ' ' + h.tags); if (q && !q.split(/\s+/).every(function (w) { return hay.indexOf(w) > -1; })) return false;
      return st.fil === 'todos' || (st.fil === 'gratis' && h.gratis) || (st.fil === '30' && h.del && h.min <= 30) || (st.fil === 'promo' && h.promo) || (st.fil === 'nota' && h.nota >= 4.5);
    }).sort(function (a, b) { return km(a) - km(b); });
    if (!q && st.fil === 'todos') return '<h6>VONTADES DE HOJE</h6><div class="mk-vo">' + VON.map(function (v) { return '<button data-von="' + v + '">' + v + '</button>'; }).join('') + '</div><h6>CATEGORIAS</h6><div class="mk-cg">' + H.map(function (h) { return '<button data-cat="' + h.cat + '">' + ms(h.ico) + h.cat + '</button>'; }).join('') + '</div>';
    return '<p class="mk-nr">' + l.length + (l.length === 1 ? ' resultado' : ' resultados') + (q ? ' para “' + st.q.trim().replace(/[<>&"]/g, '') + '”' : '') + '</p>' +
      (l.length ? l.map(function (h) { return '<button class="mk-re" data-casa="' + h.id + '">' + lg(h) + '<span><b>' + h.nome + '</b><small>' + ms('star') + '<em>' + nt(h.nota) + '</em> · ' + h.cat + ' · ' + kmt(h) + '</small><small class="' + (h.ab ? 'ab' : 'fe') + '">' + (h.ab ? 'Aberto' + (h.del ? ' · ' + h.min + ' min' + (h.gratis ? ' · entrega grátis' : '') : ' · só no salão') : 'Fechado agora') + '</small></span>' + ms('chevron_right') + '</button>'; }).join('') : '<p class="pf-vz">Nenhuma casa com esse filtro. Toque em Todos.</p>');
  }
  function busca() {
    return '<div class="pf-top"><button data-home aria-label="Voltar">' + ms('chevron_left') + '</button><b>Buscar</b><button data-fora="Vídeos" aria-label="Vídeos">' + ms('play_arrow') + '</button><button data-fora="Menu" aria-label="Menu">' + ms('menu') + '</button></div>' +
      '<div class="pf-sc mk-sc mk-bs" data-sc><label class="mk-bq">' + ms('search') + '<input class="pf-bi" placeholder="Restaurante, prato ou vontade" value="' + st.q.replace(/[<>&"]/g, '') + '" aria-label="Restaurante, prato ou vontade">' + (st.q ? '<button data-limpa aria-label="Limpar">' + ms('close') + '</button>' : '') + '</label>' +
      '<div class="mk-fi">' + FIL.map(function (f) { return '<button class="' + (st.fil === f[0] ? 'on' : '') + '" data-fil="' + f[0] + '">' + f[1] + '</button>'; }).join('') + '</div><div class="mk-rs">' + resultados() + '</div></div>' + nav('busca');
  }
  function mapa() {
    var h = st.pin && acha(st.pin);
    return '<div class="mk-mf"><span>' + ruas() + pinos(true) + '</span><button class="x" data-home aria-label="Fechar o mapa">' + ms('close') + '</button><button class="ls" data-busca>' + ms('menu') + 'Lista</button>' + modo() +
      (h ? '<div class="mk-pc">' + ft(h) + '<span><b>' + h.nome + '</b><small>' + ms('star') + nt(h.nota) + ' · ' + h.cat + ' · ' + kmt(h) + '</small><button data-casa="' + h.id + '">Ver perfil' + ms('chevron_right') + '</button></span></div>' : '<p class="dc">Toque num ícone para ver o restaurante</p>') + '</div>';
  }
  function perfil() {
    var h = acha(st.casa), s = st.seg[h.id];
    return '<div class="pf-top"><button data-volta aria-label="Voltar">' + ms('chevron_left') + '</button><b>' + h.nome + '</b><button data-fora="Vídeos" aria-label="Vídeos">' + ms('play_arrow') + '</button><button data-fora="Menu" aria-label="Menu">' + ms('menu') + '</button></div>' +
      '<div class="pf-sc mk-sc mk-pf" data-sc><div class="cp">' + ft(h) + '<span><button data-fora="Sobre o restaurante" aria-label="Sobre o restaurante">' + ms('info') + '</button><button data-fora="Compartilhar" aria-label="Compartilhar">' + ms('send') + '</button><button data-fora="Conversar com o restaurante" aria-label="Conversar com o restaurante">' + ms('chat') + '</button></span></div>' +
      '<div class="id">' + lg(h) + '<div><h5>' + h.nome + ms('verified') + '</h5><p><span class="' + (h.ab ? 'pf-ab' : 'pf-ab fe') + '">' + (h.ab ? 'Aberto até 23h' : 'Fechado agora') + '</span>' + h.cat + '</p></div><button class="sg' + (s ? ' on' : '') + '" data-seg aria-label="' + (s ? 'Deixar de seguir' : 'Seguir') + '">' + ms(s ? 'how_to_reg' : 'person_add') + '</button></div>' +
      '<div class="nu"><span><b>' + ms('star') + nt(h.nota) + '</b><small>' + h.av + ' avaliações</small></span><span><b>' + (h.seg + (s ? 1 : 0)) + '</b><small>seguidores</small></span><span><b>' + kmt(h) + '</b><small>de você</small></span></div>' +
      '<div class="bt"><button class="p" data-fora="Ver cardápio">' + ms('menu_book') + 'Ver cardápio</button><button data-fora="Como chegar">' + ms('location_on') + 'Como chegar</button></div>' +
      '<div class="ds">' + [['Ambiente', ''], ['Produto', h.id === 'h' ? 'img/picanha.jpg' : h.img], ['Bastidores', ''], ['Clientes', '']].map(function (d, i) { return '<button data-st="' + i + '"' + (d[1] ? ' class="tem"' : '') + '><i>' + (d[1] ? '<img src="' + d[1] + '" alt="">' : ms(i === 3 ? 'groups' : 'photo_camera')) + '</i>' + d[0] + '</button>'; }).join('') + '</div>' +
      '<button class="ln" data-fora="Reservar mesa"><i>' + ms('calendar_month') + '</i><span><b>Reservar mesa</b><small>Escolha o dia e o horário pelo app</small></span>' + ms('chevron_right') + '</button>' +
      '<button class="ln" data-fora="Fila de espera"><i>' + ms('hourglass_bottom') + '</i><span><b>Fila de espera</b><small><em>Fila aberta</em> · 3 grupos na frente</small></span>' + ms('chevron_right') + '</button>' +
      '<button class="pr" data-fora="Presentes"><i>' + ms('redeem') + '</i><span><b>2 presentes para você</b><small>Cupons e cortesias desta casa, prontos para usar</small></span></button>' +
      '<div class="mk-h"><div><b>Avaliações · ' + h.av + '</b></div></div><div class="avs">' + [5, 5, 4.5].map(function (n, i) { return '<span>' + (h.id === 'h' ? '<img src="' + ['img/picanha.jpg', 'img/shake.jpg', 'img/gorgon.jpg'][i] + '" alt="">' : ft(h)) + '<em><b>Cliente Exemplo</b><small>' + ms('star') + nt(n) + '</small></em></span>'; }).join('') + '</div></div>' + nav('perfil') +
      (st.story !== null ? '<button class="mk-st" data-fst aria-label="Fechar o destaque"><img src="' + (st.story === 1 && h.id === 'h' ? 'img/picanha.jpg' : h.img) + '" alt=""><span class="g"></span><span class="c">' + lg(h) + '<b>' + h.nome + '<small>' + ['Ambiente', 'Produto'][st.story] + '</small></b>' + ms('close') + '</span><em>Toque para fechar</em></button>' : '');
  }
  function mostra(guarda) {
    var sc = cx.querySelector('[data-sc]'), y = guarda && sc ? sc.scrollTop : 0;
    cx.innerHTML = (st.v === 'busca' ? busca() : st.v === 'mapa' ? mapa() : st.v === 'perfil' ? perfil() : home()) + '<div class="mk-av' + (st.aviso ? ' on' : '') + '">' + st.aviso + '</div>';
    sc = cx.querySelector('[data-sc]'); if (y && sc) sc.scrollTop = y;
    passos();
  }
  function passos() {
    var f = st.fez, cur = !f.end ? 0 : !f.busca ? 1 : !f.pin ? 2 : 3, fim = cur === 3 && f.seg;
    [].forEach.call(raiz.querySelectorAll('[data-passo]'), function (li, i) { li.className = (i < cur || fim ? 'ok ' : '') + (i === (st.ver === null ? cur : st.ver) ? 'on' : ''); });
  }
  var FORA = {
    'Ver cardápio': 'No app, abre o cardápio do restaurante, com as fotos e os preços.',
    'Reservar mesa': 'No app, o cliente escolhe o dia e o horário da reserva.',
    'Fila de espera': 'No app, o cliente entra na fila de espera e acompanha a vez dele.',
    'Presentes': 'No app, ficam aqui os cupons e as cortesias que o cliente ganhou.',
    'VUCA Review': 'No app, abre as avaliações dos restaurantes, como um feed de vídeos.',
    'Como chegar': 'No app, abre o caminho até o restaurante.',
    'Conversar com o restaurante': 'No app, abre a conversa com o restaurante.'
  };
  var volta = 'home';
  raiz.addEventListener('click', function (e) {
    var t = e.target.closest('button,[data-passo],[data-fx]'); if (!t || !raiz.contains(t)) return;
    var d = t.dataset, guarda = true, foco = false;
    if ('passo' in d) { st.ver = +d.passo; mostra(true); return; }
    st.ver = null;
    if ('end' in d) st.sheet = true;
    else if ('e' in d) { st.sheet = false; if (st.end !== +d.e) { st.end = +d.e; st.fez.end = 1; aviso('Endereço trocado para ' + ENDS[st.end][1] + ': as distâncias e a ordem dos restaurantes mudaram.'); } }
    else if ('fx' in d) { if (e.target.closest('.pf-sh') && !e.target.closest('.pf-x')) return; st.sheet = false; }
    else if ('modo' in d) { st.modo = d.modo; if (st.pin && !acha(st.pin).del && st.modo === 'delivery') st.pin = null; }
    else if ('home' in d) { st.v = 'home'; st.pin = null; guarda = false; }
    else if ('busca' in d) { st.v = 'busca'; st.pin = null; guarda = false; foco = t.classList.contains('mk-bq'); }
    else if ('von' in d) { st.q = d.von; st.fez.busca = 1; }
    else if ('cat' in d) { st.q = d.cat; st.fil = 'todos'; st.v = 'busca'; st.fez.busca = 1; guarda = false; }
    else if ('fil' in d) { st.fil = d.fil; if (st.fil !== 'todos') st.fez.busca = 1; }
    else if ('limpa' in d) { st.q = ''; foco = true; }
    else if ('mapa' in d) { st.v = 'mapa'; guarda = false; }
    else if ('pin' in d) { st.pin = d.pin; st.fez.pin = 1; }
    else if ('casa' in d) { volta = st.v === 'perfil' ? volta : st.v; st.casa = d.casa; st.v = 'perfil'; st.story = null; guarda = false; }
    else if ('volta' in d) { st.v = volta; guarda = false; }
    else if ('seg' in d) { var h = acha(st.casa); st.seg[h.id] = !st.seg[h.id]; if (st.seg[h.id]) { st.fez.seg = 1; aviso('Você segue ' + h.nome + '. As novidades do restaurante aparecem no início.'); } else aviso('Você deixou de seguir ' + h.nome + '.'); }
    else if ('st' in d) { if (+d.st === 1 && acha(st.casa).img) st.story = 1; else aviso('O restaurante ainda não publicou este destaque.'); }
    else if ('fst' in d) st.story = null;
    else if ('fora' in d) aviso(FORA[d.fora] || d.fora + ' existe no app. Esta demonstração fica no início, na busca, no mapa e no perfil do restaurante.');
    mostra(guarda);
    if (foco) { var i = cx.querySelector('.pf-bi'); if (i) i.focus({ preventScroll: true }); }
  });
  raiz.addEventListener('input', function (e) {
    if (!e.target.classList.contains('pf-bi')) return;
    st.q = e.target.value; if (st.q.trim().length > 2 && !st.fez.busca) { st.fez.busca = 1; passos(); }
    cx.querySelector('.mk-rs').innerHTML = resultados();
  });
  function escala() { var w = Math.min(window.innerWidth - 56, 440), z = window.innerWidth <= 900 ? Math.min(1, w / 360) : Math.min(1.12, Math.max(.8, (window.innerHeight - 176) / 640)); raiz.style.setProperty('--z', z.toFixed(3)); }
  escala(); window.addEventListener('resize', escala);
  mostra();
})();
