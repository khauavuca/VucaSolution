/* Aplicativos operáveis do VUCA dentro dos aparelhos. Um perfil do restaurante (nome, cor, cardápio, faturamento, mesas) alimenta todos;
   os apps conversam entre si: o que é lançado na maquininha, no totem, no tablet, no WhatsApp ou no cardápio cai na cozinha e entra no app Gestão. */
(() => {
"use strict";
const $ = (s, r=document) => r.querySelector(s), $$ = (s, r=document) => [...r.querySelectorAll(s)];
const RM = matchMedia("(prefers-reduced-motion:reduce)").matches;
const FINE = matchMedia("(hover:hover) and (pointer:fine)").matches;
const R = v => "R$ " + (+v || 0).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const R0 = v => "R$ " + Math.round(+v || 0).toLocaleString("pt-BR");
const N = v => Math.round(+v || 0).toLocaleString("pt-BR");
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const num = s => { s = String(s ?? "").replace(/[^\d,.-]/g, ""); if (s.includes(",")) s = s.replace(/\./g, "").replace(",", "."); const v = parseFloat(s); return isNaN(v) ? 0 : v; };
const norm = s => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
const pad = n => String(n).padStart(2, "0");
const hr = () => { const d = new Date(); return pad(d.getHours()) + ":" + pad(d.getMinutes()); };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- perfil do restaurante ---------- */
const PHOTOS = { retro: "img/retro.jpg", picanha: "img/picanha.jpg", gorgon: "img/gorgon.jpg", agridoce: "img/agridoce.jpg", churrasco: "img/churrasco.jpg", shake: "img/shake.jpg", brownie: "img/brownie.jpg" };
const PHOTO_NAMES = { retro: "Hambúrguer", picanha: "Hambúrguer de picanha", gorgon: "Hambúrguer gourmet", agridoce: "Prato de frango", churrasco: "Churrasco", shake: "Milk-shake", brownie: "Sobremesa" };
const COLORS = ["#DC2626", "#111114", "#E8590C", "#1E6BFF", "#15803D", "#7C3AED", "#BE185D"];
const DEF = { nome: "Lifebox Burger", tipo: "Hamburgueria", cor: "#DC2626", fat: 180000, ticket: 68, mesas: 12, base: 3418, cmv: 32, gorjeta: 10, pontos: 1, prazo: 12,
  menu: [
    { id: 1, n: "Burger Retrô", d: "Blend da casa, cheddar, bacon e molho especial", p: 38, c: "Burgers", img: "retro" },
    { id: 2, n: "Picanha Premium", d: "Pão brioche, picanha 180 g e cebola caramelizada", p: 42, c: "Burgers", img: "picanha" },
    { id: 3, n: "Burger Gorgonzola", d: "Blend 180 g e creme de gorgonzola", p: 39.9, c: "Burgers", img: "gorgon" },
    { id: 4, n: "Frango agridoce", d: "Frango crocante, geleia de pimenta e arroz", p: 36, c: "Pratos", img: "agridoce" },
    { id: 5, n: "Churrasco misto", d: "Para dois, com farofa e vinagrete", p: 58, c: "Pratos", img: "churrasco" },
    { id: 6, n: "Shake de chocolate", d: "500 ml, com calda e chantilly", p: 24, c: "Bebidas", img: "shake" },
    { id: 7, n: "Brownie", d: "Com sorvete de creme", p: 16, c: "Sobremesas", img: "brownie" } ] };
const S = JSON.parse(JSON.stringify(DEF));
try { const sv = JSON.parse(localStorage.getItem("vuca-demo") || "{}"); if (sv && typeof sv === "object") Object.assign(S, sv); } catch (_) {}
if (!Array.isArray(S.menu) || !S.menu.length) S.menu = JSON.parse(JSON.stringify(DEF.menu));
const subs = new Set();
let saveT = 0;
function set(patch, src) {
  Object.assign(S, patch);
  clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem("vuca-demo", JSON.stringify(S)); } catch (_) {} }, 300);
  subs.forEach(f => f(src));
  bindTexts();
}
function bindTexts() { $$("[data-bind]").forEach(el => { const k = el.dataset.bind; if (k === "nome") el.textContent = S.nome; if (k === "nome-do") el.textContent = (/^(a|o)\s/i.test(S.nome) ? "" : "") + S.nome; if (k === "menu-n") el.textContent = S.menu.length; }); }
const itemById = id => S.menu.find(m => m.id == id);
const cats = () => [...new Set(S.menu.map(m => (m.c || "Cardápio").trim() || "Cardápio"))];
const catOf = m => (m.c || "Cardápio").trim() || "Cardápio";
const ini = () => (S.nome.trim().split(/\s+/).filter(w => w.length > 2 || /^[A-Z]/.test(w)).map(w => w[0]).join("").slice(0, 2) || S.nome[0] || "V").toUpperCase();
const photo = it => it && it.img && PHOTOS[it.img] ? `<img src="${PHOTOS[it.img]}" alt="" loading="lazy">` : `<span class="noimg" style="--c:${S.cor}">${esc(((it && it.n) || "?").trim()[0] || "?").toUpperCase()}</span>`;
const cartQ = c => c.reduce((a, i) => a + i.q, 0);
const cartT = c => c.reduce((a, i) => { const m = itemById(i.id); return a + (m ? m.p * i.q : 0); }, 0);
const listTxt = c => { const p = c.map(i => { const m = itemById(i.id); return m ? `${i.q} ${m.n}` : ""; }).filter(Boolean); return p.length > 1 ? p.slice(0, -1).join(", ") + " e " + p.at(-1) : p[0] || ""; };

/* ---------- o que acontece no dia (compartilhado) ---------- */
const LIVE = { vendas: 0, pedidos: 0, posPago: 0, abertas: 5, cozinha: 3, prontos: 0, sold: {}, canal: { salao: 0, delivery: 0, balcao: 0 }, ev: [] };
let SEQ = 1840;
const bus = new EventTarget();
const emit = (t, d) => bus.dispatchEvent(new CustomEvent(t, { detail: d }));
const listen = (t, f) => bus.addEventListener(t, e => f(e.detail));
function feed(txt, ic) { LIVE.ev.unshift({ txt, ic, t: Date.now() }); LIVE.ev.length = Math.min(LIVE.ev.length, 8); emit("live"); }
function kitchen(src, id, items) { LIVE.cozinha++; items.forEach(i => { LIVE.sold[i.n] = (LIVE.sold[i.n] || 0) + i.q; }); emit("order", { src, id, items, t0: Date.now() }); feed(`${id} chegou na cozinha (${src})`, "skillet"); }
function paid(v, how, canal) { LIVE.vendas += v; LIVE.pedidos++; LIVE.canal[canal] = (LIVE.canal[canal] || 0) + v; if (canal === "salao") LIVE.posPago += v; feed(`${R(v)} recebidos no ${how}, já no caixa`, "payments"); }
const DONE = {};
function task(app, k) { DONE[app] = DONE[app] || new Set(); if (DONE[app].has(k)) return; DONE[app].add(k); emit("task", app); }

/* números do restaurante, a partir do perfil */
const M = {
  dia: () => S.fat / 30,
  hoje: () => S.fat / 30 * .62 + LIVE.vendas,
  pedidosHoje: () => Math.round(S.fat / 30 * .62 / Math.max(1, S.ticket)) + LIVE.pedidos,
  ontem: () => S.fat / 30 * 1.04,
  despHoje: () => S.fat * .0185, despSemana: () => S.fat * .13,
  margem: m => { const k = { Bebidas: .62, Sobremesas: .8, Burgers: 1.05, Pratos: 1.15 }[catOf(m)] || 1; const custo = m.p * clamp(S.cmv * k, 5, 90) / 100; return { custo, mg: (m.p - custo) / m.p }; },
};

/* ---------- encaixe dos aparelhos ---------- */
const DEVW = { phone: 330, pos: 300, totem: 440, tab: 600, mon: 680, win: 780 };
function fitOne(box) {
  const fit = $(".fit", box), dev = fit && $(".dev", fit); if (!dev) return;
  const k = [...dev.classList].find(c => c.startsWith("dev-")).slice(4);
  const w = k === "totem" && dev.classList.contains("hd") ? 345 : DEVW[k], h = parseFloat(getComputedStyle(dev).height);
  const r = { width: box.clientWidth, height: box.clientHeight }; if (!r.width || !r.height) return;
  const crop = +box.dataset.crop || 1, mx = +box.dataset.max || 1.25;
  const s = Math.min(r.width / w, r.height / (h * crop), mx);
  fit.style.width = w + "px"; fit.style.height = h + "px"; fit.style.transform = `scale(${s})`;
}
function fitLsc(l) { const d = $(".dev", l), nw = +l.dataset.nw; if (!d || !nw || !l.clientWidth) return; const sc = l.clientWidth / nw; d.style.width = nw + "px"; d.style.height = (l.clientHeight / sc) + "px"; d.style.transform = `scale(${sc})`; }
const fitAll = () => { $$(".fitbox").forEach(fitOne); $$(".lsc[data-nw]").forEach(fitLsc); };
addEventListener("resize", fitAll); addEventListener("load", fitAll);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitAll);

/* ---------- molde de cada app ---------- */
const APPS = {};
function mount(scr) {
  const k = scr.dataset.app, A = APPS[k]; if (!A || scr._ctx) return;
  const st = A.init ? A.init() : {};
  const ds = scr.dataset; if (ds.tab != null) st.tab = +ds.tab; if (ds.modo) st.modo = ds.modo; if (ds.f) st.f = ds.f; if (ds.seg) st.seg = ds.seg; if (ds.inc) st.inc = ds.inc;
  const ctx = { scr, st, k,
    render() {
      const sc = scr.querySelector(".sc"), top = sc ? sc.scrollTop : 0;
      const ae = document.activeElement, fn = scr.contains(ae) && ae.name ? ae.name : null;
      scr.style.setProperty("--brand", S.cor);
      scr.innerHTML = A.view(st, ctx);
      if (ctx.keep) { const s2 = scr.querySelector(".sc"); if (s2) s2.scrollTop = top; }
      ctx.keep = false;
      if (fn) { const e = scr.querySelector(`[name="${fn}"]`); if (e) e.focus({ preventScroll: true }); }
      A.after && A.after(st, ctx);
    },
    toast(t) { let el = scr.querySelector(".ap .toast"); const ap = scr.querySelector(".ap"); if (!ap) return; if (!el) { el = document.createElement("div"); el.className = "toast"; ap.appendChild(el); } el.textContent = t; void el.offsetWidth; el.classList.add("on"); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove("on"), 1500); } };
  scr._ctx = ctx;
  scr.addEventListener("click", e => { const b = e.target.closest("[data-a]"); if (!b || !scr.contains(b) || b.tagName === "FORM") return; e.preventDefault(); e.stopPropagation(); A.act(b.dataset.a, b.dataset.v, st, ctx, b); });
  scr.addEventListener("submit", e => { e.preventDefault(); A.act(e.target.dataset.a, null, st, ctx, e.target); });
  scr.addEventListener("change", e => { const t = e.target; if (t.dataset.c && A.chg) A.chg(t.dataset.c, t, st, ctx); });
  subs.add(src => { if (src !== ctx && !scr.contains(document.activeElement)) { ctx.keep = true; ctx.render(); } });
  A.listen && A.listen(st, ctx);
  ctx.render();
}
const sbar = (dark) => `<div class="sbar"${dark ? ' style="color:#fff"' : ""}><span>${hr()}</span><span><span class="ms f">signal_cellular_alt</span><span class="ms f">wifi</span><span class="ms f">battery_full</span></span></div>`;

/* =========================================================== VUCA POS (maquininha) */
function posSeed() { const t = {}; [1, 3, 5, 6, 9].forEach((n, i) => { const a = S.menu[i % S.menu.length], b = S.menu[(i + 3) % S.menu.length]; t[n] = { items: [{ id: a.id, q: 1 + (i % 2), s: 1 + (i % 2) }, { id: b.id, q: 1, s: 1 }], t: Date.now() - (i + 1) * 9 * 60000 }; }); return t; }
const tabSub = t => t ? t.items.reduce((a, i) => { const m = itemById(i.id); return a + (m ? m.p * i.q : 0); }, 0) : 0;
const tabQ = t => t ? t.items.reduce((a, i) => a + i.q, 0) : 0;
APPS.pos = {
  init: () => ({ v: "mesas", m: null, tabs: posSeed(), cat: null, split: 1, tip: true, call: null, conta: null, paid: null }),
  bar: (t, s, back, right = "") => `<div class="bar">${back ? `<button class="ib" data-a="go" data-v="${back}" aria-label="Voltar"><span class="ms">arrow_back</span></button>` : ""}<span class="sp"><b>${esc(t)}</b><small>${esc(s)}</small></span>${right}</div>`,
  view(st) {
    const A = APPS.pos, T = st.tabs; Object.keys(T).forEach(k => { if (!T[k].items.length && +k !== st.m) delete T[k]; });
    const open = Object.keys(T).filter(k => T[k].items.length).length; LIVE.abertas = open;
    if (st.v === "mesas") {
      let g = "";
      for (let n = 1; n <= S.mesas; n++) { const t = T[n], tot = tabSub(t), ch = st.call == n || st.conta == n;
        g += `<button class="t ${ch ? "ch" : tot ? "oc" : ""}" data-a="mesa" data-v="${n}"><b>${pad(n)}</b>${tot ? `<em class="tn">${R0(tot)}</em>` : ""}<small>${st.conta == n ? "pediu a conta" : st.call == n ? "chamou" : tot ? "ocupada" : "livre"}</small></button>`; }
      const al = st.conta ? `<button class="alert" data-a="mesa" data-v="${st.conta}"><span class="ms">receipt_long</span>Mesa ${st.conta} pediu a conta</button>` : st.call ? `<button class="alert" data-a="mesa" data-v="${st.call}"><span class="ms">notifications_active</span>Mesa ${st.call} chamou o garçom</button>` : "";
      return `<div class="ap pos">${A.bar("Mesas", S.nome)}${al}<div class="kpi"><span><small>Recebido hoje</small><b class="tn">${R0(M.dia() * .62 * .56 + LIVE.posPago)}</b></span><span><small>Mesas abertas</small><b>${open} de ${S.mesas}</b></span></div><div class="sc"><div class="grid">${g}</div></div></div>`;
    }
    const t = T[st.m] || (T[st.m] = { items: [], t: 0 });
    if (st.v === "com") {
      const uns = t.items.reduce((a, i) => a + (i.q - (i.s || 0)), 0);
      const rows = t.items.map((i, ix) => { const m = itemById(i.id); if (!m) return ""; return `<div class="li"><span><b>${esc(m.n)}</b><small>${R(m.p)}${(i.s || 0) >= i.q ? ' <span class="sent">na cozinha</span>' : ""}</small></span><span class="qty"><button data-a="dec" data-v="${ix}" aria-label="Menos">−</button><b>${i.q}</b><button data-a="inc" data-v="${ix}" aria-label="Mais">+</button></span></div>`; }).join("");
      return `<div class="ap pos">${A.bar(`Mesa ${pad(st.m)}`, t.items.length ? `aberta há ${Math.max(1, Math.round((Date.now() - t.t) / 60000))} min` : "mesa livre", "mesas")}<div class="sc"><div class="list">${rows || `<div class="big" style="padding-top:36px"><small>Mesa livre. Toque em Adicionar itens para abrir a comanda.</small></div>`}</div></div><div class="foot"><div class="tot"><span>Total da mesa</span><b class="tn">${R(tabSub(t))}</b></div><button class="bs" data-a="go" data-v="menu"><span class="ms">add</span>Adicionar itens</button><div class="row2"><button class="bs" data-a="send" ${uns ? "" : "disabled"}><span class="ms">skillet</span>Cozinha${uns ? ` (${uns})` : ""}</button><button class="bp" data-a="close" ${t.items.length ? "" : "disabled"}>Fechar conta</button></div></div></div>`;
    }
    if (st.v === "menu") {
      const cs = cats(), c = cs.includes(st.cat) ? st.cat : cs[0];
      const its = S.menu.filter(m => catOf(m) === c).map(m => `<button class="pr" data-a="add" data-v="${m.id}"><span class="im">${photo(m)}</span><span><b>${esc(m.n)}</b><small>${R(m.p)}</small></span><span class="add"><span class="ms">add</span></span></button>`).join("");
      return `<div class="ap pos">${A.bar("Cardápio", `Mesa ${pad(st.m)}`, "com")}<div class="cats">${cs.map(x => `<button class="${x === c ? "on" : ""}" data-a="cat" data-v="${esc(x)}">${esc(x)}</button>`).join("")}</div><div class="sc"><div class="list">${its}<button class="new" data-a="go" data-v="novo"><span class="ms">add_circle</span>Cadastrar um prato seu</button></div></div><div class="foot"><button class="bp" data-a="go" data-v="com">Ver comanda (${tabQ(t)})</button></div></div>`;
    }
    if (st.v === "novo") return `<div class="ap pos">${A.bar("Novo prato", "entra em todos os aparelhos", "menu")}<div class="sc"><form class="fm" data-a="salvar"><label>Nome do prato<input name="n" required maxlength="38" placeholder="Ex.: Parmegiana da casa" autocomplete="off"></label><label>Preço (R$)<input name="p" required inputmode="decimal" placeholder="49,90" autocomplete="off"></label><label>Categoria<input name="c" list="posCats" value="${esc(cats()[0])}" autocomplete="off"><datalist id="posCats">${cats().map(x => `<option value="${esc(x)}">`).join("")}</datalist></label><button class="bp" type="submit">Salvar e lançar na mesa</button></form></div></div>`;
    if (st.v === "close") {
      const s = tabSub(t), g = st.tip ? s * S.gorjeta / 100 : 0, tot = s + g, per = tot / st.split;
      return `<div class="ap pos">${A.bar(`Fechar mesa ${pad(st.m)}`, `${tabQ(t)} itens`, "com")}<div class="sc"><div class="list"><div class="sw"><span>Subtotal</span><b class="tn">${R(s)}</b></div><button class="sw" data-a="tip"><span>Serviço de ${S.gorjeta}%</span><span class="tg ${st.tip ? "on" : ""}"></span></button><div class="sw"><span>Dividir em</span><span class="qty"><button data-a="split" data-v="-1" aria-label="Menos">−</button><b>${st.split}</b><button data-a="split" data-v="1" aria-label="Mais">+</button></span></div><div class="sw" style="background:#16161a"><span>${st.split > 1 ? `${st.split} partes de` : "Total"}</span><b class="tn" style="font-size:18px">${R(per)}</b></div><div class="pays">${[["qr_code_2", "PIX"], ["credit_card", "crédito"], ["payments", "débito"], ["confirmation_number", "voucher"]].map(([ic, l]) => `<button data-a="pay" data-v="${l}"><span class="ms">${ic}</span>${l === "PIX" ? l : l[0].toUpperCase() + l.slice(1)}</button>`).join("")}</div></div></div></div>`;
    }
    if (st.v === "pago") { const p = st.paid; return `<div class="ap pos">${A.bar("Pagamento", S.nome)}<div class="sc"><div class="big"><span class="ok"><span class="ms">check</span></span><b>Mesa ${pad(p.m)} paga</b><span class="tn" style="font-size:22px;font-weight:800">${R(p.v)}</span><small>${p.split > 1 ? `${p.split} pagamentos de ${R(p.v / p.split)} no ${p.how}` : `no ${p.how}`}</small><span class="chip"><span class="ms" style="font-size:14px">receipt_long</span>NFC-e enviada pelo WhatsApp</span></div></div><div class="foot"><button class="bp" data-a="mesas">Voltar às mesas</button></div></div>`; }
    return "";
  },
  act(a, v, st, ctx, el) {
    const t = st.m ? (st.tabs[st.m] || (st.tabs[st.m] = { items: [], t: 0 })) : null;
    switch (a) {
      case "go": st.v = v; break;
      case "mesas": st.v = "mesas"; st.m = null; break;
      case "mesa": st.m = +v; if (st.call == v) { st.call = null; feed(`Garçom atendeu a mesa ${v}`, "room_service"); } if (st.conta == v) { st.conta = null; st.v = "close"; st.split = 1; task("pos", "lancar"); ctx.render(); return; } st.v = "com"; break;
      case "cat": st.cat = v; break;
      case "add": { const m = itemById(v); const ex = t.items.find(i => i.id == v); if (ex) ex.q++; else t.items.push({ id: +v, q: 1, s: 0 }); if (!t.t) t.t = Date.now(); ctx.keep = true; ctx.render(); ctx.toast(`${m.n} na comanda`); if (tabQ(t) >= 2) task("pos", "lancar"); return; }
      case "inc": t.items[v].q++; ctx.keep = true; break;
      case "dec": { const i = t.items[v]; if (i.q > (i.s || 0)) { i.q--; if (!i.q) t.items.splice(v, 1); } else { ctx.toast("Esse já saiu para a cozinha"); return; } ctx.keep = true; break; }
      case "send": { const its = t.items.filter(i => i.q > (i.s || 0)).map(i => ({ n: itemById(i.id).n, q: i.q - (i.s || 0) })); t.items.forEach(i => i.s = i.q); kitchen("salão", `Mesa ${pad(st.m)}`, its); ctx.render(); ctx.toast("Enviado para a cozinha"); task("pos", "cozinha"); return; }
      case "close": st.v = "close"; st.split = 1; break;
      case "tip": st.tip = !st.tip; break;
      case "split": st.split = clamp(st.split + +v, 1, 20); if (st.split > 1) task("pos", "dividir"); break;
      case "pay": { const s = tabSub(t), tot = s + (st.tip ? s * S.gorjeta / 100 : 0); const uns = t.items.filter(i => i.q > (i.s || 0)); if (uns.length) kitchen("salão", `Mesa ${pad(st.m)}`, uns.map(i => ({ n: itemById(i.id).n, q: i.q - (i.s || 0) })));
        st.paid = { m: st.m, v: tot, how: v, split: st.split }; paid(tot, v, "salao"); delete st.tabs[st.m]; st.v = "pago"; task("pos", "pagar"); break; }
      case "salvar": { const f = new FormData(el), n = String(f.get("n") || "").trim(), p = num(f.get("p")), c = String(f.get("c") || "").trim() || "Cardápio";
        if (!n || !p) { ctx.toast("Coloque o nome e o preço"); return; }
        const it = { id: Date.now(), n, d: "", p, c, img: null }; set({ menu: [...S.menu, it] }, ctx); t.items.push({ id: it.id, q: 1, s: 0 }); if (!t.t) t.t = Date.now(); st.v = "com"; ctx.render(); ctx.toast(`${n} cadastrado`); task("pos", "produto"); feed(`${n} entrou no cardápio de todos os aparelhos`, "restaurant_menu"); return; }
    }
    ctx.render();
  },
  listen(st, ctx) {
    listen("call", d => { if (d.conta) st.conta = d.m; else st.call = d.m; ctx.keep = true; ctx.render(); });
    listen("mesaItems", d => { const t = st.tabs[d.m] || (st.tabs[d.m] = { items: [], t: Date.now() }); d.items.forEach(x => { const ex = t.items.find(i => i.id == x.id); if (ex) { ex.q += x.q; ex.s = (ex.s || 0) + x.q; } else t.items.push({ id: x.id, q: x.q, s: x.q }); }); if (!t.t) t.t = Date.now(); ctx.keep = true; ctx.render(); });
  },
};

/* =========================================================== VUCA Totem */
const TT = {
  pt: { sub: "Peça aqui, sem fila", start: "Toque para pedir", add: "Adicionar", cart: "Ver pedido", empty: "Escolha seus pratos", here: "Comer aqui", go: "Para levar", name: "Como podemos te chamar?", ph: "Seu nome", pay: "Como você quer pagar?", next: "Continuar", total: "Total", call: "Quando ficar pronto, a gente chama você pelo nome no painel.", again: "Fazer outro pedido", thanks: "Obrigado", opts: ["Sem cebola", "Molho à parte", "Capricha"], pays: ["PIX", "Crédito", "Débito", "Vale-refeição"], pts: "pontos no clube" },
  en: { sub: "Order here, skip the line", start: "Tap to order", add: "Add", cart: "View order", empty: "Pick your dishes", here: "Eat in", go: "Take away", name: "What's your name?", ph: "Your name", pay: "How would you like to pay?", next: "Continue", total: "Total", call: "We'll call your name on the screen when it's ready.", again: "New order", thanks: "Thank you", opts: ["No onion", "Sauce on the side", "Extra"], pays: ["PIX", "Credit", "Debit", "Meal voucher"], pts: "loyalty points" },
  es: { sub: "Pide aquí, sin fila", start: "Toca para pedir", add: "Agregar", cart: "Ver pedido", empty: "Elige tus platos", here: "Comer aquí", go: "Para llevar", name: "¿Cómo te llamamos?", ph: "Tu nombre", pay: "¿Cómo quieres pagar?", next: "Continuar", total: "Total", call: "Cuando esté listo, te llamamos por tu nombre en la pantalla.", again: "Nuevo pedido", thanks: "Gracias", opts: ["Sin cebolla", "Salsa aparte", "Bien servido"], pays: ["PIX", "Crédito", "Débito", "Vale comida"], pts: "puntos del club" } };
APPS.totem = {
  init: () => ({ v: "start", lang: "pt", cart: [], cat: null, item: null, q: 1, opt: [], modo: "here", nome: "", done: null }),
  view(st) {
    const L = TT[st.lang], n = cartQ(st.cart), tot = cartT(st.cart);
    const hdr = back => `<div class="hdr">${back ? `<button data-a="go" data-v="${back}" aria-label="Voltar" style="color:#fff"><span class="ms">arrow_back</span></button>` : ""}<span class="lg">${esc(ini())}</span><span><b>${esc(S.nome)}</b><small>${L.sub}</small></span></div>`;
    if (st.v === "start") return `<div class="ap tot"><div class="start"><span class="photo"></span><span class="lg">${esc(ini())}</span><h4>${esc(S.nome)}</h4><button class="go" data-a="go" data-v="menu">${L.start}</button><div class="langs">${[["pt", "Português"], ["en", "English"], ["es", "Español"]].map(([l, t]) => `<button class="${st.lang === l ? "on" : ""}" data-a="lang" data-v="${l}">${t}</button>`).join("")}</div></div></div>`;
    if (st.v === "menu") {
      const cs = cats(), c = cs.includes(st.cat) ? st.cat : cs[0];
      const cards = S.menu.filter(m => catOf(m) === c).map(m => { const q = st.cart.filter(i => i.id === m.id).reduce((a, i) => a + i.q, 0); return `<button class="card" data-a="item" data-v="${m.id}"><span class="im">${photo(m)}</span><span class="tx"><b>${esc(m.n)}</b><em>${R(m.p)}</em></span>${q ? `<span class="q">${q}</span>` : ""}</button>`; }).join("");
      return `<div class="ap tot">${hdr("start")}<div class="cats">${cs.map(x => `<button class="${x === c ? "on" : ""}" data-a="cat" data-v="${esc(x)}">${esc(x)}</button>`).join("")}</div><div class="sc"><div class="g2">${cards}</div></div><div class="foot"><button class="bp" data-a="go" data-v="cart" ${n ? "" : "disabled"}><span>${n ? `${L.cart} (${n})` : L.empty}</span><span class="tn">${n ? R(tot) : ""}</span></button></div></div>`;
    }
    if (st.v === "item") { const m = itemById(st.item); if (!m) { st.v = "menu"; return APPS.totem.view(st); }
      return `<div class="ap tot"><div class="det"><div class="im">${photo(m)}</div><div class="sc"><div class="tx"><h5>${esc(m.n)}</h5>${m.d ? `<p>${esc(m.d)}</p>` : ""}<div class="opts">${L.opts.map((o, i) => `<button class="${st.opt.includes(i) ? "on" : ""}" data-a="opt" data-v="${i}">${o}</button>`).join("")}</div><div class="row" style="margin-top:6px"><span class="qty"><button data-a="q" data-v="-1" aria-label="Menos">−</button><b>${st.q}</b><button data-a="q" data-v="1" aria-label="Mais">+</button></span><b class="tn" style="font-size:17px">${R(m.p * st.q)}</b></div></div></div></div><div class="foot"><button class="bp" data-a="addi"><span>${L.add}</span><span class="tn">${R(m.p * st.q)}</span></button><button class="bs" data-a="go" data-v="menu">${st.lang === "pt" ? "Voltar" : st.lang === "en" ? "Back" : "Volver"}</button></div></div>`; }
    if (st.v === "cart") return `<div class="ap tot">${hdr("menu")}<div class="seg"><button class="${st.modo === "here" ? "on" : ""}" data-a="modo" data-v="here"><span class="ms">restaurant</span>${L.here}</button><button class="${st.modo === "go" ? "on" : ""}" data-a="modo" data-v="go"><span class="ms">shopping_bag</span>${L.go}</button></div><div class="sc">${st.cart.map((i, ix) => { const m = itemById(i.id); return m ? `<div class="li"><span class="im">${photo(m)}</span><span><b>${esc(m.n)}</b><small>${i.o || ""}</small></span><span class="qty"><button data-a="cq" data-v="${ix}:-1" aria-label="Menos">−</button><b>${i.q}</b><button data-a="cq" data-v="${ix}:1" aria-label="Mais">+</button></span></div>` : ""; }).join("")}</div><div class="foot"><div class="row"><span>${L.total}</span><b class="tn" style="font-size:18px">${R(tot)}</b></div><button class="bp c" data-a="go" data-v="nome" ${n ? "" : "disabled"}>${L.next}</button></div></div>`;
    if (st.v === "nome") return `<div class="ap tot">${hdr("cart")}<form class="ask" data-a="nome"><h5>${L.name}</h5><input name="tnome" value="${esc(st.nome)}" placeholder="${L.ph}" maxlength="24" autocomplete="off"><button class="bp c" type="submit">${L.next}</button></form></div>`;
    if (st.v === "pay") return `<div class="ap tot">${hdr("nome")}<div class="ask" style="padding-bottom:6px"><h5>${L.pay}</h5><div class="row"><span style="color:#6e6e73">${L.total}</span><b class="tn" style="font-size:20px">${R(tot)}</b></div></div><div class="pays">${L.pays.map((p, i) => `<button data-a="pay" data-v="${p}"><span class="ms">${["qr_code_2", "credit_card", "payments", "badge"][i]}</span>${p}</button>`).join("")}</div></div>`;
    if (st.v === "done") { const d = st.done; return `<div class="ap tot"><div class="done"><span class="ok"><span class="ms">check</span></span><span class="num">${d.num}</span><b>${L.thanks}${d.nome ? ", " + esc(d.nome) : ""}!</b><small>${L.call}</small><span class="pill"><span class="ms f" style="font-size:15px">stars</span>+${N(d.v * S.pontos)} ${L.pts}</span><button class="bs" data-a="again" style="padding:0 16px;margin-top:8px">${L.again}</button></div></div>`; }
    return "";
  },
  act(a, v, st, ctx, el) {
    switch (a) {
      case "go": st.v = v; break;
      case "lang": st.lang = v; if (v !== "pt") task("totem", "lang"); break;
      case "cat": st.cat = v; break;
      case "item": st.item = +v; st.q = 1; st.opt = []; st.v = "item"; break;
      case "opt": { const i = +v; st.opt = st.opt.includes(i) ? st.opt.filter(x => x !== i) : [...st.opt, i]; ctx.keep = true; break; }
      case "q": st.q = clamp(st.q + +v, 1, 20); ctx.keep = true; break;
      case "addi": { const L = TT[st.lang]; st.cart.push({ id: st.item, q: st.q, o: st.opt.map(i => L.opts[i]).join(", ") }); st.v = "menu"; ctx.render(); ctx.toast(`${itemById(st.item).n} no pedido`); task("totem", "item"); return; }
      case "modo": st.modo = v; break;
      case "cq": { const [ix, d] = v.split(":").map(Number); st.cart[ix].q += d; if (st.cart[ix].q <= 0) st.cart.splice(ix, 1); ctx.keep = true; break; }
      case "nome": { st.nome = String(new FormData(el).get("tnome") || "").trim().slice(0, 24); if (st.nome) task("totem", "nome"); st.v = "pay"; break; }
      case "pay": { const tot = cartT(st.cart), id = ++SEQ; kitchen("totem", `Totem ${id}`, st.cart.map(i => ({ n: itemById(i.id).n, q: i.q }))); paid(tot, v, "balcao"); st.done = { num: id, nome: st.nome, v: tot }; st.cart = []; st.v = "done"; task("totem", "pagar"); break; }
      case "again": st.v = "start"; st.nome = ""; break;
    }
    ctx.render();
  },
};

/* =========================================================== VUCA Tablet (mesa) */
APPS.tab = {
  init: () => ({ v: "menu", cat: null, items: [], sent: [], mesa: 7, stars: 0 }),
  view(st) {
    const cs = cats(), c = cs.includes(st.cat) ? st.cat : cs[0];
    const all = [...st.sent.map(i => ({ ...i, s: 1 })), ...st.items];
    const tot = cartT(all), q = cartQ(st.items);
    if (st.v === "rate") return `<div class="ap tab"><div class="rate">${st.stars ? `<b>Obrigado pela visita!</b><small>O ${esc(S.nome)} recebeu a sua nota. A conta de ${R(st.closed)} já está com o garçom.</small><button class="bp" data-a="nova" style="padding:0 18px">Liberar a mesa</button>` : `<b>Como foi hoje no ${esc(S.nome)}?</b><small>Sua avaliação vai direto para o dono da casa.</small><div class="stars">${[1, 2, 3, 4, 5].map(n => `<button data-a="star" data-v="${n}" aria-label="${n} estrelas"><span class="ms">star</span></button>`).join("")}</div>`}</div></div>`;
    const cards = S.menu.filter(m => catOf(m) === c).map(m => { const n = all.filter(i => i.id === m.id).reduce((a, i) => a + i.q, 0); return `<button class="card" data-a="add" data-v="${m.id}"><span class="im">${photo(m)}</span><span class="tx"><b>${esc(m.n)}</b><em>${R(m.p)}</em></span>${n ? `<span class="q">${n}</span>` : ""}</button>`; }).join("");
    return `<div class="ap tab"><div class="side"><span class="lg"><span>${esc(ini())}</span><b>${esc(S.nome)}</b></span>${cs.map(x => `<button class="${x === c ? "on" : ""}" data-a="cat" data-v="${esc(x)}">${esc(x)}</button>`).join("")}<button class="call ${st.calling ? "on" : ""}" data-a="call"><span class="ms">room_service</span>${st.calling ? "Garçom a caminho" : "Chamar garçom"}</button></div><div class="main"><h6>${esc(c)}</h6><div class="g3">${cards}</div></div><div class="com"><div class="hd"><b>Mesa ${pad(st.mesa)}</b><small>${all.length ? "comanda aberta" : "toque nos pratos para pedir"}</small></div><div class="ls">${all.map((i, ix) => { const m = itemById(i.id); return m ? `<div class="r"><span>${i.q}× ${esc(m.n)}</span>${i.s ? '<em class="sent">na cozinha</em>' : `<button data-a="rm" data-v="${ix - st.sent.length}" aria-label="Tirar">✕</button>`}</div>` : ""; }).join("")}</div><div class="ft"><div class="t"><span>Total</span><b class="tn">${R(tot)}</b></div><button class="bp" data-a="send" ${q ? "" : "disabled"}>Enviar pedido${q ? ` (${q})` : ""}</button><button class="bs" data-a="conta" ${st.sent.length ? "" : "disabled"}>Pedir a conta</button></div></div></div>`;
  },
  act(a, v, st, ctx) {
    switch (a) {
      case "cat": st.cat = v; break;
      case "add": { const ex = st.items.find(i => i.id == v); if (ex) ex.q++; else st.items.push({ id: +v, q: 1 }); ctx.keep = true; ctx.render(); ctx.toast(`${itemById(v).n} na comanda`); task("tab", "add"); return; }
      case "rm": st.items.splice(+v, 1); ctx.keep = true; break;
      case "call": if (!st.calling) { st.calling = true; emit("call", { m: st.mesa }); feed(`Mesa ${st.mesa} chamou o garçom pelo tablet`, "room_service"); task("tab", "call"); setTimeout(() => { st.calling = false; ctx.keep = true; ctx.render(); }, 6000); } break;
      case "send": { const its = st.items.map(i => ({ id: i.id, q: i.q })); kitchen("tablet", `Mesa ${pad(st.mesa)}`, st.items.map(i => ({ n: itemById(i.id).n, q: i.q }))); emit("mesaItems", { m: st.mesa, items: its }); its.forEach(x => { const ex = st.sent.find(i => i.id === x.id); if (ex) ex.q += x.q; else st.sent.push({ ...x }); }); st.items = []; ctx.render(); ctx.toast("Pedido na cozinha"); task("tab", "send"); return; }
      case "conta": st.closed = cartT(st.sent); emit("call", { m: st.mesa, conta: true }); feed(`Mesa ${st.mesa} pediu a conta, ${R(st.closed)}`, "receipt_long"); st.v = "rate"; st.stars = 0; break;
      case "star": st.stars = +v; feed(`Mesa ${st.mesa} deu ${v} ${+v === 1 ? "estrela" : "estrelas"} para o ${S.nome}`, "star"); task("tab", "rate"); break;
      case "nova": st.v = "menu"; st.items = []; st.sent = []; st.stars = 0; break;
    }
    ctx.render();
  },
};

/* =========================================================== WhatsApp com o atendente */
const WN = { um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6 };
function keyWords() { const all = S.menu.map(m => norm(m.n).split(/[^a-z0-9]+/).filter(w => w.length >= 4)); return S.menu.map((m, i) => { const own = all[i].filter(w => !all.some((o, j) => j !== i && o.includes(w))); return own.length ? own : all[i].length ? all[i] : [norm(m.n)]; }); }
function parseItems(t) {
  const nt = norm(t), kw = keyWords(), allKw = new Set(kw.flat()), out = [];
  S.menu.forEach((m, i) => { const w = kw[i].find(w => nt.includes(w)); if (!w) return; const before = nt.slice(0, nt.indexOf(w)).trim().split(/\s+/); let q = 1;
    for (let k = before.length - 1; k >= Math.max(0, before.length - 3); k--) { const b = before[k]; if (/^\d+$/.test(b)) { q = +b; break; } if (WN[b]) { q = WN[b]; break; } if (b === "e" || b === "," || allKw.has(b)) break; }
    out.push({ id: m.id, q: clamp(q, 1, 30) }); });
  return out;
}
const shortName = m => { const kw = keyWords()[S.menu.indexOf(m)] || []; const w = norm(m.n).split(/\s+/); return m.n.split(/\s+/)[w.indexOf(kw[0])] || m.n; };
APPS.wa = {
  init: () => ({ msgs: [{ t: `Oi! Aqui é o atendente virtual do ${S.nome} 😊\nQuer ver o cardápio ou já sabe o que vai pedir?`, h: hr() }], cart: [], stage: "idle", typing: false, tot: 0 }),
  view(st) {
    const m0 = S.menu[0], m5 = S.menu.find(m => /bebida/i.test(catOf(m))) || S.menu[S.menu.length - 1];
    const chips = { idle: ["Vocês estão abertos?", "Ver o cardápio", `Quero 2 ${shortName(m0)} e 1 ${shortName(m5)}`], ordering: ["Só isso, é para entrega", "Vou buscar aí", `Mais 1 ${shortName(S.menu[1] || m0)}`], pay: ["Pix", "Cartão"], done: ["Obrigado!", "Quero pedir de novo"] }[st.stage] || [];
    return `<div class="ap wap">${sbar(true)}<div class="hd"><span class="av">${esc(ini())}</span><span><b>${esc(S.nome)}</b><small>${st.typing ? "digitando…" : "atendente virtual, responde na hora"}</small></span></div><div class="body">${st.msgs.map(m => `<div class="m${m.me ? " me" : ""}${m.sys ? " sys" : ""}">${esc(m.t)}${m.ord ? `<div class="ord">${m.ord}</div>` : ""}${m.sys ? "" : `<small>${m.h}</small>`}</div>`).join("")}${st.typing ? '<div class="m ty">•••</div>' : ""}</div><div class="qk">${chips.map(c => `<button data-a="q" data-v="${esc(c)}">${esc(c)}</button>`).join("")}</div><form data-a="send"><input name="wt" placeholder="Escreva como um cliente" autocomplete="off" aria-label="Mensagem"><button type="submit" aria-label="Enviar"><span class="ms">send</span></button></form></div>`;
  },
  after(st, ctx) { const b = ctx.scr.querySelector(".body"); if (b) b.scrollTop = b.scrollHeight; },
  act(a, v, st, ctx, el) {
    let t = a === "q" ? v : a === "send" ? String(new FormData(el).get("wt") || "").trim() : ""; if (!t) return;
    st.msgs.push({ me: true, t, h: hr() }); st.typing = true; ctx.render();
    setTimeout(() => { st.typing = false; APPS.wa.reply(t, st, ctx); if (st.msgs.length > 16) st.msgs.splice(0, st.msgs.length - 16); ctx.render(); }, RM ? 150 : 850);
  },
  reply(t, st, ctx) {
    const nt = norm(t), found = parseItems(t), say = (x, o) => st.msgs.push({ t: x, h: hr(), ...(o || {}) });
    if (found.length && !/^(pix|cartao)/.test(nt)) {
      found.forEach(f => { const ex = st.cart.find(c => c.id === f.id); ex ? ex.q += f.q : st.cart.push({ ...f }); }); st.stage = "ordering";
      say(`Anotei: ${listTxt(found)} ✍️\nMais alguma coisa? Se for só isso, me diz se é entrega ou se vem buscar.`); task("wa", "pedido"); return; }
    if (/cardapio|menu|opco|o que tem|tem o que/.test(nt)) { say(`Hoje tem:\n${S.menu.slice(0, 7).map(m => `• ${m.n}, ${R(m.p)}`).join("\n")}\nÉ só me dizer o que vai querer 😉`); return; }
    if (/abert|horario|funciona|fecha que horas/.test(nt)) { say(`Estamos abertos sim, até às 23h! Quer ver o cardápio?`); return; }
    if (st.cart.length && st.stage !== "pay" && /so isso|e isso|so$|pode fechar|fechar|entrega|retir|buscar|endereco|rua|pegar/.test(nt)) {
      const ent = !/retir|buscar|pegar/.test(nt), tx = ent ? 6 : 0; st.tot = cartT(st.cart) + tx; st.stage = "pay";
      say(`Fechado! ${listTxt(st.cart)}.\n${ent ? `Entrega na Rua T-25, 140, como da última vez? Taxa de ${R(tx)}.` : "Retirada no balcão, fica pronto em uns 20 minutos."}\nTotal ${R(st.tot)}. Pix ou cartão?`); task("wa", "fechar"); return; }
    if (st.stage === "pay" && /pix|cartao|credito|debito/.test(nt)) {
      const how = /pix/.test(nt) ? "PIX" : "cartão", id = ++SEQ, its = st.cart.map(c => ({ n: itemById(c.id).n, q: c.q }));
      kitchen("WhatsApp", `#${id}`, its); paid(st.tot, how, "delivery"); st.cart = []; st.stage = "done";
      say(`${how === "PIX" ? "Pix recebido" : "Pagamento aprovado"} ✅\nSeu pedido ${id} já está na cozinha. Te aviso quando sair!`, { ord: its.map(i => `${i.q}× ${esc(i.n)}`).join("<br>") + `<br><b>${R(st.tot)}</b>` }); task("wa", "pagar");
      setTimeout(() => { st.msgs.push({ t: `Seu pedido ${id} saiu para entrega com o Carlos 🛵\nChega em uns 25 minutos.`, h: hr() }); ctx.render(); }, RM ? 400 : 5000); return; }
    if (st.stage === "pay") { say(`Total ${R(st.tot)}. Prefere Pix ou cartão?`); return; }
    if (/obrigad|valeu|vlw|show|top|perfeito/.test(nt)) { say("Nós que agradecemos! Bom apetite 😋"); return; }
    if (st.stage === "done" && /de novo|outro|mais|pedir/.test(nt)) { st.stage = "idle"; say("Bora! O que vai ser dessa vez?"); return; }
    say(st.cart.length ? `Tenho anotado ${listTxt(st.cart)}. Quer mais alguma coisa ou posso fechar?` : `Posso te ajudar com o cardápio, um pedido ou o horário. Me diz o que você quer comer 😊`);
  },
  listen(st, ctx) { subs.add(() => { if (st.msgs.length === 1) { st.msgs[0].t = `Oi! Aqui é o atendente virtual do ${S.nome} 😊\nQuer ver o cardápio ou já sabe o que vai pedir?`; } }); },
};

/* =========================================================== Cardápio digital (celular do cliente) */
APPS.cdp = {
  init: () => ({ cart: [], modo: "mesa", cat: null, sheet: false, done: null }),
  view(st) {
    const cs = cats(), n = cartQ(st.cart), tot = cartT(st.cart);
    if (st.done) { const d = st.done; return `<div class="ap tot cdp">${sbar()}<div class="done"><span class="ok"><span class="ms">check</span></span><b>Pedido ${d.id} enviado</b><small>${d.modo === "mesa" ? `Mesa 07${d.nome ? ", " + esc(d.nome) : ""}. A cozinha já recebeu e o garçom leva até você.` : `Delivery${d.nome ? " para " + esc(d.nome) : ""}. Você acompanha cada etapa pelo WhatsApp.`}</small><span class="tn" style="font-size:22px;font-weight:800">${R(d.v)}</span><span class="pill"><span class="ms f" style="font-size:15px">stars</span>+${N(d.v * S.pontos)} pontos no Clube ${esc(S.nome)}</span><button class="bs" data-a="again" style="padding:0 18px;margin-top:6px">Pedir mais</button></div></div>`; }
    const sec = cs.map(c => `<div style="padding:12px 12px 2px;font-weight:700;font-size:14px;letter-spacing:-.02em">${esc(c)}</div>${S.menu.filter(m => catOf(m) === c).map(m => { const q = st.cart.filter(i => i.id === m.id).reduce((a, i) => a + i.q, 0); return `<div class="it"><span><b>${esc(m.n)}</b>${m.d ? `<small>${esc(m.d)}</small>` : ""}<em>${R(m.p)}</em></span><span class="im">${photo(m)}<button class="add ${q ? "q" : ""}" data-a="add" data-v="${m.id}" aria-label="Adicionar ${esc(m.n)}">${q ? q : '<span class="ms">add</span>'}</button></span></div>`; }).join("")}`).join("");
    return `<div class="ap tot cdp"><div class="cover"><div class="in"><span class="lg">${esc(ini())}</span><span><b>${esc(S.nome)}</b><small>${esc(S.tipo)}, aberto agora</small></span></div></div><div class="modo"><button class="${st.modo === "mesa" ? "on" : ""}" data-a="modo" data-v="mesa">Mesa 07</button><button class="${st.modo === "delivery" ? "on" : ""}" data-a="modo" data-v="delivery">Delivery</button></div><div class="sc">${sec}<div style="height:70px"></div></div>${n ? `<div class="foot" style="position:absolute;left:0;right:0;bottom:0;border:0;background:transparent;padding-bottom:22px"><button class="bp" data-a="sheet"><span>Ver pedido (${n})</span><span class="tn">${R(tot)}</span></button></div>` : ""}<div class="dim ${st.sheet ? "on" : ""}" data-a="unsheet"></div><form class="sheet ${st.sheet ? "on" : ""}" data-a="enviar"><h5>Seu pedido</h5>${st.cart.map(i => { const m = itemById(i.id); return m ? `<div class="row" style="font-size:13px"><span>${i.q}× ${esc(m.n)}</span><b class="tn">${R(m.p * i.q)}</b></div>` : ""; }).join("")}<div class="row" style="border-top:1px solid #eee;padding-top:8px"><span>Total</span><b class="tn" style="font-size:17px">${R(tot)}</b></div><input name="cnome" placeholder="Seu nome" maxlength="24" autocomplete="off" aria-label="Seu nome"><span class="pill" style="justify-self:start"><span class="ms f" style="font-size:15px">stars</span>Você ganha ${N(tot * S.pontos)} pontos</span><button class="bp c" type="submit">Enviar pedido</button></form></div>`;
  },
  act(a, v, st, ctx, el) {
    switch (a) {
      case "modo": st.modo = v; ctx.keep = true; break;
      case "add": { const ex = st.cart.find(i => i.id == v); if (ex) ex.q++; else st.cart.push({ id: +v, q: 1 }); ctx.keep = true; ctx.render(); ctx.toast(`${itemById(v).n} no pedido`); task("cdp", "add"); return; }
      case "sheet": st.sheet = true; ctx.keep = true; break;
      case "unsheet": st.sheet = false; ctx.keep = true; break;
      case "enviar": { const nome = String(new FormData(el).get("cnome") || "").trim(); if (nome) task("cdp", "nome"); const tot = cartT(st.cart), id = ++SEQ;
        kitchen(st.modo === "mesa" ? "cardápio na mesa" : "cardápio delivery", st.modo === "mesa" ? `Mesa 07 #${id}` : `#${id}`, st.cart.map(i => ({ n: itemById(i.id).n, q: i.q }))); paid(tot, "PIX", st.modo === "mesa" ? "salao" : "delivery");
        feed(`${nome || "Cliente"} ganhou ${N(tot * S.pontos)} pontos no clube`, "stars"); st.done = { id, nome, v: tot, modo: st.modo }; st.cart = []; st.sheet = false; task("cdp", "enviar"); break; }
      case "again": st.done = null; break;
    }
    ctx.render();
  },
};

/* =========================================================== VUCA CRM (janela) */
const SEGS = [["all", "Todos", 1, .1], ["g", "Campeões", .12, .22], ["f", "Frequentes", .45, .14], ["y", "Esfriando", .08, .09], ["r", "Sumidos", .35, .064]];
const PEOPLE = [["Carlos M.", "g", 1, 1.35, 31], ["Bruno L.", "g", 1, 1.3, 27], ["Marina S.", "f", 3, 1.05, 12], ["Rafael T.", "f", 2, 1.6, 9], ["Pedro A.", "y", 48, 1.05, 9], ["Lívia C.", "y", 52, .7, 7], ["Juliana R.", "r", 74, .9, 6], ["Ana P.", "r", 91, .65, 15], ["Diego F.", "r", 66, 1.1, 4]];
APPS.crm = {
  init: () => ({ seg: "r", inc: "voucher", vv: 15, prod: null, sent: false, shown: 0 }),
  calc(st) {
    const sg = SEGS.find(s => s[0] === st.seg), cnt = Math.round(S.base * sg[2]), back = Math.round(cnt * sg[3]), rec = back * S.ticket;
    const pm = itemById(st.prod) || S.menu.find(m => /sobremesa|bebida/i.test(catOf(m))) || S.menu[0];
    const cost = st.inc === "voucher" ? back * st.vv : st.inc === "prod" ? back * pm.p * .35 : back * S.ticket * .06;
    return { sg, cnt, back, rec, cost, pm, roi: (rec - cost) / Math.max(1, cost) * 100 };
  },
  view(st) {
    const c = APPS.crm.calc(st), share = k => Math.round(S.base * SEGS.find(s => s[0] === k)[2]);
    const rows = PEOPLE.filter(p => st.seg === "all" || p[1] === st.seg).slice(0, 6).map(([n, k, d, f, v]) => `<tr><td><b>${n}</b></td><td>${d === 1 ? "ontem" : `há ${d} dias`}</td><td class="tn">${R(S.ticket * f)}</td><td>${v}</td><td><span class="tag ${k}">${{ g: "campeão", f: "frequente", y: "esfriando", r: "sumiu" }[k]}</span></td></tr>`).join("");
    const incTxt = st.inc === "voucher" ? `um voucher de ${R0(st.vv)}` : st.inc === "prod" ? `um ${c.pm.n} de presente` : "pontos em dobro";
    const field = st.inc === "voucher" ? `<label>Valor do voucher (R$)<input name="vv" data-c="vv" inputmode="numeric" value="${st.vv}"></label>` : st.inc === "prod" ? `<label>Produto de presente<select name="prod" data-c="prod">${S.menu.map(m => `<option value="${m.id}"${m.id === c.pm.id ? " selected" : ""}>${esc(m.n)}</option>`).join("")}</select></label>` : `<label>Validade<select name="val" data-c="none"><option>Até domingo</option><option>7 dias</option><option>15 dias</option></select></label>`;
    return `<div class="ap crm"><div class="side"><b>VUCA CRM</b><span>Campanhas</span><span>Pontos</span><span class="on">Clientes</span><span>Segmentos</span><span>Relatórios</span></div><div class="main"><div class="col"><h6>Clientes do ${esc(S.nome)}</h6><div class="kp"><div><b class="tn">${N(S.base)}</b><small>com cadastro</small></div><div><b class="tn">${N(share("g"))}</b><small>campeões</small></div><div><b class="tn">${N(share("r"))}</b><small>sumidos há 60 dias</small></div><div><b class="tn">${R0(S.ticket)}</b><small>ticket médio</small></div></div><div class="segs">${SEGS.map(([k, n]) => `<button class="${st.seg === k ? "on" : ""}" data-a="seg" data-v="${k}">${n}</button>`).join("")}</div><table><thead><tr><th>Cliente</th><th>Última visita</th><th>Ticket</th><th>Visitas</th><th>Grupo</th></tr></thead><tbody>${rows}</tbody></table></div>
      <div class="pn"><h6>Campanha para ${c.sg[1].toLowerCase()}</h6><div class="inc">${[["voucher", "confirmation_number", "Voucher em reais"], ["prod", "redeem", "Produto de presente"], ["pts", "stars", "Pontos em dobro"]].map(([k, ic, l]) => `<button class="${st.inc === k ? "on" : ""}" data-a="inc" data-v="${k}"><span class="ms">${ic}</span>${l}</button>`).join("")}</div>${field}<div class="est"><div><span>Recebem</span><b>${N(c.cnt)}</b></div><div><span>Devem voltar</span><b>${N(c.back)}</b></div><div><span>Receita estimada</span><b>${R0(c.rec)}</b></div><div><span>Custo do incentivo</span><b>${R0(c.cost)}</b></div><div class="roi"><span>Retorno</span><b>${c.roi >= 0 ? "+" : ""}${N(c.roi)}%</b></div></div>${st.sent ? `<div class="msg">Oi, ${PEOPLE.find(p => st.seg === "all" || p[1] === st.seg)[0].split(" ")[0]}! Faz tempo que você não aparece no ${esc(S.nome)} 😢 Separamos ${incTxt} para você, vale no salão e no delivery.</div><div class="res"><span>Receita em 7 dias</span><b class="tn" data-count-to="${Math.round(c.rec)}">${R0(st.shown)}</b></div>` : `<button class="go" data-a="send"><span class="ms">send</span>Enviar pelo WhatsApp</button>`}</div></div></div>`;
  },
  after(st, ctx) { const b = ctx.scr.querySelector("[data-count-to]"); if (!b || st.counting) return; const to = +b.dataset.countTo; if (st.shown >= to) return; st.counting = true; const t0 = performance.now(), from = st.shown;
    (function f(now) { const p = Math.min(1, (now - t0) / 1400); st.shown = from + (to - from) * (1 - Math.pow(1 - p, 3)); const el = ctx.scr.querySelector("[data-count-to]"); if (el) el.textContent = R0(st.shown); if (p < 1) requestAnimationFrame(f); else st.counting = false; })(t0); },
  act(a, v, st, ctx) {
    switch (a) {
      case "seg": st.seg = v; st.sent = false; st.shown = 0; task("crm", "seg"); break;
      case "inc": st.inc = v; st.sent = false; st.shown = 0; task("crm", "inc"); break;
      case "send": { const c = APPS.crm.calc(st); st.sent = true; st.shown = 0; feed(`Campanha enviada para ${N(c.cnt)} ${c.sg[1].toLowerCase()} pelo WhatsApp`, "campaign"); task("crm", "send"); break; }
    }
    ctx.render();
  },
  chg(k, el, st, ctx) { if (k === "vv") { st.vv = clamp(num(el.value), 1, 500); task("crm", "inc"); } if (k === "prod") { st.prod = +el.value; task("crm", "inc"); } st.sent = false; st.shown = 0; ctx.render(); },
};

/* =========================================================== KDS (tela da cozinha) */
function randItems(i) { const a = S.menu[(i * 2) % S.menu.length], b = S.menu[(i * 2 + 3) % S.menu.length]; return [{ n: a.n, q: 1 + (i % 2) }, { n: b.n, q: 1 }]; }
const CANAL = s => /ifood/i.test(s) ? "iFood" : /totem/i.test(s) ? "Totem" : /whats|delivery/i.test(s) ? "Delivery" : "Salão";
APPS.kds = {
  init() { const st = { cards: [], f: "Todos", done: 0 }; [["Mesa 03", "salão", 7], ["iFood 4471", "iFood", 4], ["Totem 1839", "totem", 2]].forEach(([id, src, mi], i) => st.cards.push({ id, src, items: randItems(i), t0: Date.now() - mi * 60000 })); return st; },
  view(st) {
    const vis = st.cards.filter(c => st.f === "Todos" || CANAL(c.src) === st.f); LIVE.cozinha = st.cards.length;
    return `<div class="ap kds2"><div class="top"><b>Cozinha do ${esc(S.nome)}</b><span class="n"><span>na fila <b>${st.cards.length}</b></span><span>prontos hoje <b>${st.done}</b></span><span>prazo <b>${S.prazo} min</b></span></span></div><div class="fl">${["Todos", "Salão", "Delivery", "iFood", "Totem"].map(f => `<button class="${st.f === f ? "on" : ""}" data-a="f" data-v="${f}">${f}</button>`).join("")}</div><div class="board">${vis.slice(0, 8).map(c => `<div class="kc${c.isNew ? " new" : ""}" data-t0="${c.t0}"><div class="h"><b>${esc(c.id)}</b><small></small></div><span class="src">${esc(c.src)}</span><ul>${c.items.map(i => `<li><i>${i.q}×</i>${esc(i.n)}</li>`).join("")}</ul><button data-a="ok" data-v="${st.cards.indexOf(c)}">Pronto</button></div>`).join("") || `<div class="empty">Nenhum pedido ${st.f === "Todos" ? "na fila" : "de " + st.f}. Lance um pedido na maquininha, no totem ou no WhatsApp.</div>`}</div></div>`;
  },
  after(st, ctx) { APPS.kds.tick(ctx); },
  tick(ctx) { $$(".kc", ctx.scr).forEach(c => { const m = (Date.now() - +c.dataset.t0) / 60000, late = m > S.prazo, s = $(".h small", c); s.textContent = late ? `atrasado há ${Math.max(1, Math.round(m - S.prazo))} min` : `faltam ${Math.max(0, Math.ceil(S.prazo - m))} min`; s.classList.toggle("late", late); c.classList.toggle("late", late); c.classList.toggle("warn", !late && m > S.prazo * .66); }); },
  act(a, v, st, ctx) {
    if (a === "f") { st.f = v; if (v !== "Todos") task("kds", "filtro"); }
    if (a === "ok") { const c = st.cards[+v]; if (!c) return; st.cards.splice(+v, 1); st.done++; LIVE.prontos++; feed(`${c.id} saiu da cozinha`, "check_circle"); task("kds", "pronto"); if (st.cards.length < 2) { const i = st.done; st.cards.push({ id: ["iFood ", "Mesa ", "Totem "][i % 3] + (i % 3 === 1 ? pad(2 + i % 9) : 4472 + i), src: ["iFood", "salão", "totem"][i % 3], items: randItems(i + 2), t0: Date.now() - 60000 }); } }
    ctx.render();
  },
  listen(st, ctx) {
    listen("order", o => { const c = { id: o.id, src: o.src, items: o.items, t0: o.t0, isNew: true }; st.cards.unshift(c); if (st.cards.length > 12) st.cards.pop(); ctx.keep = true; ctx.render(); setTimeout(() => { c.isNew = false; ctx.render(); }, 2500); });
    setInterval(() => APPS.kds.tick(ctx), 1000);
  },
};

/* =========================================================== App VUCA Gestão (celular do dono) */
const WAITERS = [["Gabriel P.", .135], ["Mônica S.", .128], ["Carolina G.", .121], ["Douglas N.", .114], ["João Q.", .109]];
APPS.ges = {
  init: () => ({ tab: 0 }),
  view(st) {
    const H = M.hoje(), ped = M.pedidosHoje(), tk = H / Math.max(1, ped);
    const ch = { salao: M.dia() * .62 * .56 + LIVE.canal.salao, delivery: M.dia() * .62 * .32 + LIVE.canal.delivery, balcao: M.dia() * .62 * .12 + LIVE.canal.balcao }, chT = ch.salao + ch.delivery + ch.balcao;
    const pc = k => (ch[k] / chT * 100).toFixed(1) + "%";
    let body = "";
    if (st.tab === 0) {
      const top = S.menu.map((m, i) => ({ m, q: Math.round(M.dia() * .62 / S.ticket * (.42 - i * .045)) + (LIVE.sold[m.n] || 0) })).sort((a, b) => b.q - a.q).slice(0, 3);
      body = `<h5>Vendas</h5><p class="sub">Hoje até agora, ${esc(S.nome)}</p><div class="cd"><div class="row" style="display:flex;justify-content:space-between;align-items:center"><span class="lb">Vendas de hoje</span><span class="live">ao vivo</span></div><span class="big">${R(H)}</span><div class="g2"><span><b>${N(ped)}</b><small>pedidos</small></span><span><b>${R(tk)}</b><small>ticket médio</small></span></div><div class="bar3"><i style="width:${pc("salao")};background:#1e4e9a"></i><i style="width:${pc("delivery")};background:#dc2626"></i><i style="width:${pc("balcao")};background:#FFB020"></i></div><div class="leg"><span style="--c:#1e4e9a">Salão ${R0(ch.salao)}</span><span style="--c:#dc2626">Delivery ${R0(ch.delivery)}</span><span style="--c:#FFB020">Balcão ${R0(ch.balcao)}</span></div></div><div class="cd"><span class="lb">No ritmo de agora, o dia fecha em</span><span class="big blue">${R0(H / .62)}</span><small style="font-size:11px;color:#6e6e73"><span class="up">+4%</span> contra a mesma quinta do mês passado</small></div><div class="cd"><span class="lb">Mais vendidos hoje</span>${top.map((x, i) => `<div class="rk"><i>${i + 1}</i><span>${esc(x.m.n)}<div class="bb"><s style="width:${clamp(x.q / top[0].q * 100, 6, 100)}%"></s></div></span><b>${x.q}</b></div>`).join("")}</div>`;
    } else if (st.tab === 1) {
      const d = M.despHoje(), days = ["qui", "sex", "sáb", "dom", "seg", "ter", "qua"].map((n, i) => [n, d * [1, 1.4, .9, .1, 2.8, 2.1, 1.2][i]]), mx = Math.max(...days.map(x => x[1]));
      body = `<h5>Despesas</h5><p class="sub">Contas a pagar de ${esc(S.nome)}</p><div class="cd"><div class="g2"><span><span class="lb">Vence hoje</span><b class="big" style="font-size:20px">${R0(d)}</b><small>${N(Math.max(1, d / 2400))} contas</small></span><span><span class="lb">Próximos 7 dias</span><b class="big" style="font-size:20px">${R0(M.despSemana())}</b><small>${N(M.despSemana() / 1600)} contas</small></span></div></div><div class="cd"><span class="lb">Por dia de vencimento</span>${days.map(([n, v]) => `<div class="dy"><span>${n}</span><div class="bb"><s style="width:${clamp(v / mx * 100, 3, 100)}%"></s></div><b>${R0(v)}</b></div>`).join("")}</div><div class="cd"><span class="lb">Nota lida pela IA</span><div class="ev"><span class="ms">document_scanner</span><span>Distribuidora Goiás, ${R(S.fat * .0071)}, 3 parcelas. Estoque atualizado.</span></div></div>`;
    } else if (st.tab === 2) {
      body = `<h5>Ao vivo</h5><p class="sub">O que está acontecendo agora</p><div class="cd"><div class="g2"><span><b class="big" style="font-size:24px">${LIVE.abertas}</b><small>mesas abertas</small></span><span><b class="big blue" style="font-size:24px">${LIVE.cozinha}</b><small>pedidos na cozinha</small></span></div></div><div class="cd"><span class="lb">Últimos acontecimentos</span>${LIVE.ev.length ? LIVE.ev.slice(0, 6).map(e => `<div class="ev"><span class="ms">${e.ic}</span><span>${esc(e.txt)}</span></div>`).join("") : '<div class="ev" style="color:#6e6e73">Lance um pedido em qualquer aparelho e ele aparece aqui na hora.</div>'}</div>`;
    } else if (st.tab === 3) {
      const mx = WAITERS[0][1];
      body = `<h5>Equipe</h5><p class="sub">Vendas do mês por garçom</p><div class="cd"><div class="g2"><span><span class="lb">Gorjeta do mês</span><b>${R0(S.fat * S.gorjeta / 100 * .55)}</b><small>${S.gorjeta}% rateado pelo sistema</small></span><span><span class="lb">Pede avaliação</span><b>88%</b><small>das mesas</small></span></div></div><div class="cd"><span class="lb">Ranking de garçons</span>${WAITERS.map(([n, f], i) => `<div class="rk"><i>${i + 1}</i><span>${n}<div class="bb"><s style="width:${f / mx * 100}%"></s></div></span><b>${R0(S.fat * f)}</b></div>`).join("")}</div>`;
    } else {
      const its = S.menu.map(m => ({ m, ...M.margem(m) })).sort((a, b) => b.mg - a.mg);
      body = `<h5>Cardápio</h5><p class="sub">Margem por prato com CMV de ${S.cmv}%</p><div class="cd">${its.map(x => `<div class="rk"><i class="ms" style="font-size:14px;color:${x.mg > .65 ? "#16a34a" : x.mg > .5 ? "#FFB020" : "#dc2626"}">circle</i><span>${esc(x.m.n)}<div class="bb"><s style="width:${x.mg * 100}%;background:${x.mg > .65 ? "#16a34a" : x.mg > .5 ? "#FFB020" : "#dc2626"}"></s></div></span><b>${Math.round(x.mg * 100)}%</b></div>`).join("")}</div>`;
    }
    const tb = [["bar_chart", "Vendas"], ["account_balance_wallet", "Despesas"], ["bolt", "Ao vivo"], ["groups", "Equipe"], ["dashboard", "Cardápio"]].map(([ic, l], i) => `<button class="${i === 2 ? "mid " : ""}${st.tab === i ? "on" : ""}" data-a="tab" data-v="${i}"><span class="ms${st.tab === i ? " f" : ""}">${ic}</span>${l}</button>`).join("");
    return `<div class="ap ges"><div class="hd">${sbar(true)}<div class="r"><span class="vl">VU<br>CA</span><span><b>${esc(S.nome)}</b><small>Todas as unidades</small></span><span class="av">${esc(ini())}</span></div></div><div class="sc">${body}</div><div class="tb">${tb}</div></div>`;
  },
  act(a, v, st, ctx) { if (a === "tab") { st.tab = +v; emit("gtab", st.tab); task("ges", "t" + v); } ctx.render(); },
  listen(st, ctx) { listen("live", () => { ctx.keep = true; ctx.render(); }); },
};

/* ---------- liga os apps ---------- */
$$(".scr[data-app]").forEach(mount);
fitAll(); setTimeout(fitAll, 250);

/* =========================================================== Mexa no sistema: abas, tarefas, ajustes, conexão */
const INFO = {
  pos: { h: "O caixa na maquininha.", p: "Abra uma mesa, lance pratos, mande para a cozinha e feche a conta dividida. Pode cadastrar um prato seu.", href: "pdv.html", l: "Ver o VUCA PDV",
    tasks: [["lancar", "Abra uma mesa e lance dois pratos"], ["cozinha", "Mande para a cozinha"], ["produto", "Cadastre um prato do seu cardápio"], ["dividir", "Divida a conta"], ["pagar", "Receba no PIX ou no cartão"]], adj: [["mesas", "Mesas no salão", 1, 40], ["gorjeta", "Serviço (%)", 0, 20]] },
  totem: { h: "O cliente pede sozinho.", p: "Escolha, personalize, diga o nome e pague. O pedido aparece na cozinha com o número.", href: "pdv.html", l: "Ver o VUCA Totem",
    tasks: [["item", "Escolha um prato e personalize"], ["nome", "Diga como quer ser chamado"], ["pagar", "Pague e veja o número do pedido"], ["lang", "Troque o idioma"]], adj: [["cor"]] },
  tab: { h: "O cardápio na mesa.", p: "Monte o pedido da mesa 7, chame o garçom e peça a conta. A maquininha recebe tudo na hora.", href: "pdv.html", l: "Ver o VUCA Tablet",
    tasks: [["add", "Monte o pedido da mesa"], ["send", "Envie para a cozinha"], ["call", "Chame o garçom e olhe a maquininha"], ["rate", "Peça a conta e avalie"]], adj: [["cor"]] },
  wa: { h: "O atendente que fecha pedido.", p: "Escreva como um cliente escreveria, com os pratos do seu cardápio. A IA anota, cobra e manda para a cozinha.", href: "delivery.html", l: "Ver o VUCA Atendente",
    tasks: [["pedido", "Peça dois pratos do seu jeito"], ["fechar", "Diga se é entrega ou retirada"], ["pagar", "Pague no Pix e veja a cozinha receber"]], adj: [["menu"]] },
  cdp: { h: "Pedido na mesa, sem app.", p: "O cliente abre o cardápio pelo QR, pede e ganha pontos na hora. Mude quantos pontos cada real vale.", href: "vuca-food.html", l: "Ver o VUCA Food",
    tasks: [["add", "Adicione pratos do seu cardápio"], ["nome", "Coloque o seu nome no pedido"], ["enviar", "Envie e veja os pontos"]], adj: [["pontos", "Pontos por real gasto", 1, 10]] },
  crm: { h: "Quem sumiu, quem vale ouro.", p: "Coloque o tamanho da sua base e o seu ticket. Escolha o grupo, o incentivo e veja quanto a campanha devolve.", href: "crm.html", l: "Ver o VUCA CRM",
    tasks: [["seg", "Escolha um grupo de clientes"], ["inc", "Troque o incentivo ou o valor"], ["send", "Envie a campanha"]], adj: [["base", "Clientes com cadastro", 50, 200000], ["ticket", "Ticket médio (R$)", 5, 2000]] },
  kds: { h: "A cozinha no ritmo.", p: "Os pedidos dos outros aparelhos chegam aqui. Dê Pronto quando o prato sair e mude o prazo de preparo.", href: "pdv.html#kds", l: "Ver o KDS",
    tasks: [["pronto", "Dê Pronto em um pedido"], ["filtro", "Filtre por canal"], ["prazo", "Mude o prazo de preparo"]], adj: [["prazo", "Prazo de preparo (min)", 3, 60]] },
};
/* =========================================================== Mapa mental: Mexa no VUCA por frente e funcionalidade, painel do Saiba mais, banners */
const MAPA = (() => { try { return JSON.parse($("#mapaData").textContent); } catch (_) { return null; } })();
const catById = id => MAPA && MAPA.cats.find(c => c.id === id);
const tileHtml = (ic, c) => String(ic).startsWith("ms:") ? `<span class="tile" style="--c:${c}"><span class="ms f">${ic.slice(3)}</span></span>` : `<span class="tile"><img src="${ic}" alt=""></span>`;
const GRP = { "pdv-pedir-mesa": "Autoatendimento" };
const LBL = { "gestao-ao-vivo": "Ao vivo" };
const groupOf = (cat, pid) => (GRP[pid] && MAPA.tree[cat].find(g => g.g === GRP[pid])) || MAPA.tree[cat].find(g => g.page === pid && !g.items.length) || MAPA.tree[cat].find(g => g.items.some(it => it[1] === pid)) || MAPA.tree[cat].find(g => g.page === pid);
const lbl = (cat, pid) => { if (LBL[pid]) return LBL[pid]; const g = groupOf(cat, pid); if (!g) return MAPA.pages[pid].name; if (g.page === pid && !(GRP[pid])) return g.g; const it = g.items.find(x => x[1] === pid); return it ? it[0] : MAPA.pages[pid].name; };
const crumbOf = (cat, pid) => { const C = catById(cat), g = groupOf(cat, pid), l = lbl(cat, pid), parts = [C.name]; if (g && g.g !== l && g.g !== C.name) parts.push(g.g); parts.push(l); return parts; };
const SCN = {
  "pdv-mesa": "Sexta, 20h, salão cheio. Abra uma mesa, lance os pratos e mande para a cozinha.",
  "pdv-totem": "Fila no caixa? O cliente escolhe, personaliza e paga sozinho no totem.",
  "pdv-tablet": "A mesa 7 tem um tablet. O cliente monta o pedido e chama o garçom por ele.",
  "pdv-pedir-mesa": "O cliente lê o QR da mesa 7 e pede pelo celular, sem baixar aplicativo.",
  "pdv-kds": "Os pedidos do salão, do totem e do delivery chegam numa tela só, na cozinha.",
  "gestao-ao-vivo": "Você está fora da casa e quer saber como está o movimento agora.",
  "gestao-financeiro": "Chegou a nota do fornecedor. A IA lê e lança as contas a pagar.",
  "gestao-gorjeta": "Fim do mês. Quanto de gorjeta vai para cada garçom, sem planilha.",
  "gestao-relatorios": "Qual prato dá mais margem com o seu CMV de hoje.",
  "delivery-atendente": "Um cliente chama no WhatsApp às 21h querendo pedir. A IA atende.",
  "food-delivery": "O cliente pede pelo seu link e você não paga comissão de marketplace.",
  "delivery-integracoes": "Pedidos do iFood e do seu canal caem na mesma cozinha.",
  "food-cardapio": "O cliente abre o seu cardápio e vê a foto de cada prato.",
  "food-salao": "Na mesa, o cliente pede pelo celular e já ganha pontos.",
  "crm-campanhas": "Tem cliente que não volta há 60 dias. Mande uma campanha para ele.",
  "crm-pontos": "Seus clientes frequentes ganham pontos em dobro para voltar mais.",
  "crm-clientes": "Veja quem são os seus campeões e quem está esfriando."
};
const chev = '<span class="ms" aria-hidden="true">chevron_right</span>';

INFO.ges = { p: "Troque as abas como o dono troca no celular. As vendas que você lançar nos outros aparelhos entram aqui na hora.",
  tasks: [["t0", "Veja as vendas de hoje"], ["t1", "Abra as despesas e a nota lida pela IA"], ["t2", "Veja o que acontece ao vivo"], ["t3", "Confira a gorjeta e o ranking"], ["t4", "Veja a margem de cada prato"]], adj: [["cmv", "CMV (%)", 5, 80], ["gorjeta", "Serviço (%)", 0, 20]] };

const dm = $("[data-dm]");
if (dm && MAPA) {
  const items = $$(".dm-item", dm), side = $(".dm-side", dm), stage = $(".dm-stage", dm);
  const catBtns = $$(".mx-cats button", dm), subsEl = $(".mx-subs", dm), where = dm;
  let cat = "pdv", pid = null, app = null;
  const entry = () => MAPA.mexa[cat].find(e => e.id === pid);
  const adjHtml = k => INFO[k].adj.map(a => {
    if (a[0] === "cor") return `<div class="adj-row"><span>Cor da marca</span><div class="sw7">${COLORS.map(c => `<button type="button" data-cor="${c}" style="--c:${c}" class="${c === S.cor ? "on" : ""}" aria-label="Cor ${c}"></button>`).join("")}</div></div>`;
    if (a[0] === "menu") return `<div class="adj-row"><span>Seu cardápio tem <b data-bind="menu-n">${S.menu.length}</b> pratos</span><button type="button" class="lnk red" data-open-menu style="min-height:0">Editar cardápio<span class="ms">chevron_right</span></button></div>`;
    return `<label class="adj-row"><span>${a[1]}</span><input type="number" inputmode="numeric" min="${a[2]}" max="${a[3]}" value="${S[a[0]]}" data-k="${a[0]}"></label>`; }).join("");
  const allDone = a => INFO[a].tasks.every(([k]) => DONE[a] && DONE[a].has(k));
  const paintTasks = () => { const I = INFO[app], done = DONE[app] || new Set();
    { const nx = I.tasks.find(([k]) => !done.has(k)), h = $(".mx-hint", dm); if (h) { $(".t", h).textContent = nx ? nx[1] : "Pronto. Isso é o VUCA rodando."; $(".ms", h).textContent = nx ? "touch_app" : "check_circle"; h.classList.toggle("ok", !nx); } }
    const nk = (I.tasks.find(([k]) => !done.has(k)) || [])[0]; $(".dm-tasks", side).innerHTML = I.tasks.map(([k, t]) => `<li class="${done.has(k) ? "ok" : k === nk ? "now" : ""}"><span class="ms">${done.has(k) ? "check_circle" : k === nk ? "touch_app" : "radio_button_unchecked"}</span>${t}</li>`).join("") + (allDone(app) ? `<li class="all"><span class="ms f">celebration</span>Tudo feito. Isso é o VUCA rodando.</li>` : ""); };
  const paintSide = () => {
    const P = MAPA.pages[pid], C = catById(cat);
    paintTasks(); $(".dm-adj", side).innerHTML = adjHtml(app);
    const pg = $(".dm-page", side); pg.href = P.file; pg.firstChild.textContent = "Abrir a página do " + lbl(cat, pid);
    const ds = $(".dm-saiba", side); ds.dataset.saiba = cat; ds.dataset.hl = pid; ds.firstChild.textContent = "Ver tudo do " + C.name;
  };
  const paintWhere = () => { const C = catById(cat), P = MAPA.pages[pid], g = groupOf(cat, pid), l = lbl(cat, pid);
    dm.style.setProperty("--c", C.c);
    $(".mx-ic", where).innerHTML = tileHtml(P.ic, C.c);
    $(".crumb", where).textContent = g && g.g !== l && g.g !== C.name ? g.g : "";
    $(".mx-h", where).textContent = l;
    $(".mx-scn", where).textContent = SCN[pid] || (P.short + ".");
    const b = $(".mx-saiba", where); if (b) b.href = P.file;
    const pl = $(".mx-page", dm); if (pl) pl.href = P.file;
    const hd = $(".mx-hd", where); hd.classList.remove("swap"); void hd.offsetWidth; hd.classList.add("swap"); };
  const ago = t => { const m = Math.floor((Date.now() - t) / 60000); return m < 1 ? "agora" : "há " + m + " min"; };
  const bump = (el, v) => { if (!el || el.textContent === v) return; const had = el.textContent !== ""; el.textContent = v; if (had && !RM) { el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump"); } };
  const paintFeed = () => { const f = $(".dm-feed ul", dm); if (!f) return;
    f.innerHTML = LIVE.ev.slice(0, 3).map(e => `<li><span class="ic"><span class="ms">${e.ic}</span></span><span class="tx">${esc(e.txt)}</span><time>${ago(e.t)}</time></li>`).join("") || `<li class="mt"><span class="ic"><span class="ms">touch_app</span></span><span class="tx">Lance um pedido em qualquer aparelho e veja aparecer aqui.</span></li>`;
    bump($(".dm-v", dm), R0(M.hoje())); bump($(".dm-p", dm), N(M.pedidosHoje())); bump($(".dm-m", dm), N(LIVE.abertas)); bump($(".dm-c", dm), N(LIVE.cozinha)); };
  setInterval(() => { if (LIVE.ev.length) paintFeed(); }, 30000);
  /* aparelho largo (tablet, janela, monitor): o palco encolhe na altura do aparelho, sem vão em cima e embaixo */
  const sizeStage = () => { const it = items.find(i => i.dataset.id === app), box0 = it && $$(".fitbox", it).find(b => getComputedStyle(b).display !== "none"), dev = box0 && $(".dev", box0); if (!dev) return; const k = [...dev.classList].find(c => c.startsWith("dev-")).slice(4);
    if (["tab", "win", "mon"].includes(k)) { const mx = +box0.dataset.max || 1.2, W = stage.clientWidth - 36, s = Math.min(W / DEVW[k], mx), h = Math.round(parseFloat(getComputedStyle(dev).height) * s + 36); stage.style.minHeight = "0"; stage.style.height = Math.max(h, 300) + "px"; }
    else { stage.style.minHeight = ""; stage.style.height = ""; }
    setTimeout(fitAll, 30); setTimeout(fitAll, 520); };
  addEventListener("resize", sizeStage);
  const applyPreset = (a, set) => { if (!set || !Object.keys(set).length) return; $$(`.dm-item[data-id="${a}"] .scr[data-app]`, dm).forEach(scr => { const c = scr._ctx; if (!c) return; Object.assign(c.st, set); if (a === "crm") { c.st.sent = false; c.st.shown = 0; } if (a === "cdp") { c.st.done = null; c.st.sheet = false; } c.render(); }); };
  const paintSubs = () => { const C = catById(cat);
    const eb = $(".mx-eb", dm); if (eb) { $(".mx-cic", eb).innerHTML = tileHtml(C.ic, C.c); $(".mx-cn", eb).textContent = C.name; }
    subsEl.innerHTML = MAPA.mexa[cat].map(e => `<button type="button" class="mx-it${e.id === pid ? " on" : ""}" role="tab" aria-selected="${e.id === pid}" data-pid="${e.id}"><span class="pl">${tileHtml(MAPA.pages[e.id].ic, C.c)}</span>${esc(lbl(cat, e.id))}</button>`).join(""); };
  const pick = id => { pid = id; const e = entry(); app = e.app;
    { const t = $(".mx-toast", dm); if (t) { t.classList.remove("show"); clearTimeout(t._t); setTimeout(() => { t.classList.add("show"); t._t = setTimeout(() => t.classList.remove("show"), 3400); }, 650); } }
    items.forEach(i => i.classList.toggle("on", i.dataset.id === app)); applyPreset(app, e.set);
    paintSubs();
    paintWhere(); paintSide(); sizeStage(); requestAnimationFrame(fitAll); };
  const center = el => { const p = el && el.parentElement; if (p && p.scrollWidth > p.clientWidth) p.scrollTo({ left: el.offsetLeft - (p.clientWidth - el.offsetWidth) / 2, behavior: "smooth" }); };
  const pickCat = c => { cat = c; catBtns.forEach(b => { const on = b.dataset.cat === c; b.classList.toggle("on", on); b.setAttribute("aria-selected", on); }); pid = MAPA.mexa[c][0].id; paintSubs(); pick(pid); center(catBtns.find(b => b.dataset.cat === c)); };
  catBtns.forEach(b => b.addEventListener("click", () => pickCat(b.dataset.cat)));
  $$(".vw-nav", dm).forEach(b => b.addEventListener("click", () => { const L = MAPA.mexa[cat], k = L.findIndex(e => e.id === pid) + (b.classList.contains("up") ? -1 : 1); if (k < 0 || k >= L.length) return; const t = subsEl.querySelector(`[data-pid="${L[k].id}"]`); if (t) t.click(); else pick(L[k].id); }));
  subsEl.addEventListener("click", e => { const b = e.target.closest("[data-pid]"); if (b) { pick(b.dataset.pid); if (innerWidth <= 1000) { const y = stage.getBoundingClientRect().top + scrollY - 90; scrollTo({ top: y, behavior: "smooth" }); } } });
  listen("task", a => { if (a === app) paintTasks(); if (allDone(a)) $$("button", subsEl).forEach(b => { const e = MAPA.mexa[cat].find(x => x.id === b.dataset.pid); if (e && e.app === a) b.classList.add("done"); }); });
  listen("live", paintFeed);
  side.addEventListener("change", e => { const i = e.target.closest("[data-k]"); if (!i) return; const k = i.dataset.k, a = INFO[app].adj.find(x => x[0] === k); if (!a) return; const v = clamp(Math.round(num(i.value)), a[2], a[3]); i.value = v; set({ [k]: v }); if (k === "prazo") task("kds", "prazo"); });
  side.addEventListener("click", e => { const c = e.target.closest("[data-cor]"); if (c) { set({ cor: c.dataset.cor }); $(".dm-adj", side).innerHTML = adjHtml(app); } });
  /* link de fora pode abrir já numa frente: index.html#mexa-crm */
  const hc = (location.hash.match(/^#mexa-(\w+)/) || [])[1];
  pickCat(hc && MAPA.mexa[hc] ? hc : "pdv"); paintFeed();
  /* rolagem: em telas largas o Mexa fica preso e a função troca conforme a pessoa rola; clicar leva a rolagem junto */
  const track = $(".mx-track", dm), sticky = $(".mx-sticky", dm);
  if (track && sticky) {
    const SEG = () => Math.round(innerHeight * .5), topPx = () => parseFloat(getComputedStyle(sticky).top) || 0;
    const cats = () => catBtns.map(b => b.dataset.cat), nextCat = () => cats()[(cats().indexOf(cat) + 1) % cats().length];
    const endEl = $(".mx-end", dm), nextB = $(".mx-next", dm), skipB = $(".mx-skip", dm);
    const paintEnd = k => { const L = MAPA.mexa[cat], last = k >= L.length - 1; dm.style.setProperty("--mp", L.length > 1 ? (k / (L.length - 1)).toFixed(3) : 1);
      $$(".mx-it", subsEl).forEach((b, i) => b.classList.toggle("seen", i < k));
      if (endEl) { endEl.classList.toggle("last", last); const C = catById(nextCat()); if (nextB && C) { $(".pl", nextB).innerHTML = tileHtml(C.ic, C.c); $(".t", nextB).textContent = C.name; } } };
    let lock = 0;
    const idx = () => MAPA.mexa[cat].findIndex(e => e.id === pid);
    const size = () => { if (innerWidth <= 1000 || innerHeight < 680 || matchMedia("(prefers-reduced-motion:reduce)").matches) { dm.classList.remove("scrolly"); track.style.height = ""; return; }
      dm.classList.add("scrolly"); track.style.height = Math.round(sticky.offsetHeight + (MAPA.mexa[cat].length - 1) * SEG() + 40) + "px"; };
    const onScroll = () => { if (!dm.classList.contains("scrolly") || Date.now() < lock) return;
      const done = topPx() - track.getBoundingClientRect().top; if (done < -20 || done > track.offsetHeight) return;
      const k = Math.max(0, Math.min(MAPA.mexa[cat].length - 1, Math.floor((done + SEG() * .35) / SEG())));
      if (k !== idx()) pick(MAPA.mexa[cat][k].id); paintEnd(k); };
    const goTo = k => { if (!dm.classList.contains("scrolly")) return; lock = Date.now() + 900;
      scrollTo({ top: Math.round(track.getBoundingClientRect().top + scrollY - topPx() + k * SEG()), behavior: "smooth" }); };
    subsEl.addEventListener("click", e => { if (e.target.closest("[data-pid]")) { goTo(idx()); paintEnd(idx()); } });
    if (nextB) nextB.addEventListener("click", () => { const b = catBtns.find(x => x.dataset.cat === nextCat()); if (b) b.click(); });
    if (skipB) skipB.addEventListener("click", () => { const r = dm.getBoundingClientRect(); scrollTo({ top: Math.round(r.bottom + scrollY - 60), behavior: "smooth" }); });
    catBtns.forEach(b => b.addEventListener("click", () => paintEnd(0)));
    catBtns.forEach(b => b.addEventListener("click", () => { size(); if (track.getBoundingClientRect().top < topPx()) goTo(0); }));
    addEventListener("scroll", () => requestAnimationFrame(onScroll), { passive: true });
    addEventListener("resize", size); size(); setTimeout(size, 600); paintEnd(0);
  }
}

/* ---------- painel do Saiba mais: a árvore da frente, cada item leva à página dele ---------- */
if (MAPA) {
  let el = null, last = null;
  const waBase = ($('a[href*="wa.me/"]') || {}).href || "";
  const waTo = t => { try { const u = new URL(waBase); u.searchParams.set("text", t); return u.toString(); } catch (_) { return waBase; } };
  const close = () => { if (!el) return; const e0 = el; el = null; e0.classList.remove("on"); document.documentElement.style.overflow = ""; setTimeout(() => e0.remove(), 360); if (last && last.focus) last.focus({ preventScroll: true }); emit("panel", false); };
  const open = (cat, hl) => {
    const C = catById(cat); if (!C) return; last = document.activeElement; if (el) el.remove();
    const pg = id => MAPA.pages[id];
    let n = 0;
    const it = (name, id, note, gpage) => { const p = pg(id); if (!p) return ""; n++; const sm = note || (id === gpage ? "" : p.short);
      return `<a class="mp-it${id === hl ? " hl" : ""}" href="${p.file}"${id === hl ? ' aria-current="page"' : ""}>${tileHtml(p.ic, C.c)}<span><b>${esc(name)}</b>${sm ? `<small>${esc(sm)}</small>` : ""}</span><span class="ms">chevron_right</span></a>`; };
    let body = "", single = [];
    const flush = () => { if (single.length) { body += `<div class="mp-single">${single.join("")}</div>`; single = []; } };
    MAPA.tree[cat].forEach(g => {
      if (!g.items.length) { if (g.page) single.push(it(g.g, g.page, g.note)); return; }
      flush();
      body += `<div class="mp-g"><div class="gh"><span><b>${esc(g.g)}</b>${g.note ? `<small>${esc(g.note)}</small>` : ""}</span>${g.page && g.page !== hl ? `<a class="lnk" href="${pg(g.page).file}">Abrir<span class="ms">chevron_right</span></a>` : ""}</div><div class="mp-items">${g.items.map(([nm, id, note]) => it(nm, id, note, g.page)).join("")}</div></div>`;
    }); flush();
    el = document.createElement("div"); el.className = "mpanel"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "Tudo do " + C.name); el.style.setProperty("--c", C.c);
    el.innerHTML = `<div class="mp-in"><div class="mp-h"><button type="button" class="x" aria-label="Fechar"><span class="ms">close</span></button><span class="nm">${tileHtml(C.ic, "rgba(255,255,255,.2)")}${esc(C.name)}</span><h3>${esc(C.h)}</h3><p>${esc(C.p)}</p></div><div class="mp-b">${body}</div><div class="mp-f"><span class="tn" style="color:var(--tx2);font-size:14px">${n} funcionalidades no ${esc(C.name)}</span><a class="btn red" href="${waTo("Olá! Quero uma demonstração do " + C.name + " do VUCA.")}" target="_blank" rel="noopener"><span class="ms">calendar_month</span>Agendar demonstração</a></div></div>`;
    document.body.appendChild(el); document.documentElement.style.overflow = "hidden";
    requestAnimationFrame(() => requestAnimationFrame(() => el && el.classList.add("on")));
    $(".x", el).focus({ preventScroll: true });
    const h = $(".mp-it.hl", el); if (h) setTimeout(() => h.scrollIntoView({ block: "center" }), 60);
    el.addEventListener("click", e => { if (e.target === el || e.target.closest(".x")) close(); });
    emit("panel", true);
  };
  document.addEventListener("click", e => { const b = e.target.closest("[data-saiba]"); if (!b || (el && el.contains(b))) return; e.preventDefault(); e.stopPropagation(); open(b.dataset.saiba, b.dataset.hl || null); }, true);
  addEventListener("keydown", e => { if (e.key === "Escape" && el) close(); });
  window.vucaPanel = { open, close };
}

/* ---------- banners das 5 frentes: carrossel infinito, um no centro, a aba se enche enquanto ele fica ---------- */
const cbs = $("[data-cbs]");
if (cbs) {
  const track = $(".cbs-track", cbs), vp = $(".cbs-vp", cbs), tabs = $$(".cbs-tabs button", cbs), orig = $$(".cb", track), n = orig.length, DUR = 6500;
  /* uma cópia antes e outra depois: depois do CRM vem o PDV de novo, sempre andando para frente */
  const mk = () => orig.map(c => { const k = c.cloneNode(true); k.classList.add("clone"); $$(".scr[data-app]", k).forEach(s => { s.innerHTML = ""; }); return k; });
  const pre = mk(), post = mk();
  pre.forEach(k => track.insertBefore(k, orig[0])); post.forEach(k => track.appendChild(k));
  [...pre, ...post].forEach(k => $$(".scr[data-app]", k).forEach(mount));
  const all = $$(".cb", track);
  let i = n, tm = 0, vis = false, held = false, busy = 0;
  cbs.style.setProperty("--cbdur", DUR + "ms");
  const ANIM = "transform .9s cubic-bezier(.65,0,.35,1)";
  const place = anim => { const c = all[i]; track.style.transition = anim ? ANIM : "none"; track.style.transform = `translateX(${Math.round(vp.clientWidth / 2 - (c.offsetLeft + c.offsetWidth / 2))}px)`;
    all.forEach((c, k) => { c.classList.toggle("on", k === i); c.setAttribute("aria-hidden", k !== i); if (!anim) c.style.transition = "none"; });
    if (!anim) { void track.offsetWidth; all.forEach(c => c.style.transition = ""); }
    const t = i % n; tabs.forEach((b, k) => { b.classList.remove("on"); b.setAttribute("aria-selected", k === t); }); void cbs.offsetWidth; tabs[t].classList.add("on"); };
  const norm = () => { if (i >= 2 * n) { i -= n; place(false); } else if (i < n) { i += n; place(false); } };
  const arm = () => { clearTimeout(tm); tabs.forEach(b => b.classList.toggle("hold", !vis || held)); if (!vis || held) return; tm = setTimeout(() => go(i + 1), DUR); };
  const go = k => { i = k; place(true); clearTimeout(busy); busy = setTimeout(() => { norm(); fitAll(); }, 950); arm(); setTimeout(fitAll, 80); };
  tabs.forEach((b, k) => b.addEventListener("click", () => { norm(); const base = i - (i % n); go(base + k); }));
  all.forEach((c, k) => c.addEventListener("click", e => { if (k !== i && !e.target.closest("[data-saiba]")) { e.preventDefault(); e.stopPropagation(); go(k); } }, true));
  let x0 = null; vp.style.touchAction = "pan-y";
  vp.addEventListener("pointerdown", e => { if (e.pointerType !== "mouse") x0 = e.clientX; });
  vp.addEventListener("pointerup", e => { if (x0 == null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 50) go(i + (dx < 0 ? 1 : -1)); });
  new IntersectionObserver(es => es.forEach(en => { const v = en.isIntersecting; if (v === vis) return; vis = v; if (v) { place(false); arm(); } else arm(); }), { threshold: .3 }).observe(vp);
  listen("panel", o => { held = o; arm(); });
  addEventListener("resize", () => place(false));
  place(false); requestAnimationFrame(fitAll); setTimeout(fitAll, 400);
}

/* ---------- capa: os widgets ficam colados no celular ---------- */
const h4 = $(".h4-dev");
if (h4) {
  const glue = () => { const dev = $(".dev", h4), w1 = $(".h4 .w1"), w2 = $(".h4 .w2"); if (!dev || !w1) return;
    if (innerWidth <= 900) { [w1, w2].forEach(w => w && (w.style.left = w.style.top = w.style.right = w.style.bottom = "")); return; }
    const B = h4.getBoundingClientRect(), D = dev.getBoundingClientRect(), dl = D.left - B.left, dt = D.top - B.top;
    w1.style.right = "auto"; w1.style.bottom = "auto"; w1.style.left = Math.round(Math.max(dl - w1.offsetWidth + 46, -24)) + "px"; w1.style.top = Math.round(dt + D.height * .5) + "px";
    if (w2) { const L = Math.min(dl + D.width - 70, document.documentElement.clientWidth - B.left - w2.offsetWidth - 16); w2.style.right = "auto"; w2.style.bottom = "auto"; w2.style.left = Math.round(L) + "px"; w2.style.top = Math.round(dt + D.height * .74) + "px"; } };
  addEventListener("resize", () => setTimeout(glue, 60)); addEventListener("load", glue); setTimeout(glue, 300); setTimeout(glue, 1200);
}

/* ---------- barra do perfil e editor de cardápio ---------- */
const pf = $("#perfil");
if (pf) {
  const fill = () => { $$("[data-k]", pf).forEach(i => { if (document.activeElement !== i) i.value = i.dataset.k === "fat" ? N(S.fat) : S[i.dataset.k]; }); $$("[data-cor]", pf).forEach(b => b.classList.toggle("on", b.dataset.cor === S.cor)); };
  pf.addEventListener("input", e => { const i = e.target.closest("[data-k]"); if (!i) return; const k = i.dataset.k; if (k === "nome") { set({ nome: i.value.trim() || "Seu restaurante" }); } });
  pf.addEventListener("change", e => { const i = e.target.closest("[data-k]"); if (!i) return; const k = i.dataset.k; if (k === "fat") { const v = clamp(Math.round(num(i.value)), 5000, 20000000); set({ fat: v }); i.value = N(v); } else if (k === "tipo") set({ tipo: i.value }); });
  pf.addEventListener("click", e => { const c = e.target.closest("[data-cor]"); if (c) { set({ cor: c.dataset.cor }); fill(); } });
  pf.addEventListener("submit", e => e.preventDefault());
  fill(); subs.add(fill);
}
const sheet = document.createElement("div"); sheet.className = "msheet"; sheet.hidden = true; sheet.setAttribute("role", "dialog"); sheet.setAttribute("aria-modal", "true"); sheet.setAttribute("aria-label", "Cardápio do seu restaurante");
document.body.appendChild(sheet);
const paintSheet = () => {
  sheet.innerHTML = `<div class="ms-in"><div class="ms-h"><div><h3>Cardápio do ${esc(S.nome)}</h3><p>O que você mudar aqui aparece na maquininha, no totem, no tablet, no WhatsApp e no cardápio digital.</p></div><button type="button" class="ms-x" data-close aria-label="Fechar"><span class="ms">close</span></button></div><div class="ms-l">${S.menu.map((m, i) => `<div class="ms-r" data-i="${i}"><span class="ms-ph">${photo(m)}</span><input data-f="n" value="${esc(m.n)}" aria-label="Nome do prato" placeholder="Nome do prato"><input data-f="p" value="${String(m.p).replace(".", ",")}" inputmode="decimal" aria-label="Preço" placeholder="Preço"><input data-f="c" value="${esc(m.c || "")}" aria-label="Categoria" placeholder="Categoria" list="msCats"><select data-f="img" aria-label="Foto"><option value="">Sem foto</option>${Object.keys(PHOTOS).map(k => `<option value="${k}"${m.img === k ? " selected" : ""}>${PHOTO_NAMES[k]}</option>`).join("")}</select><button type="button" data-del="${i}" aria-label="Tirar ${esc(m.n)}"><span class="ms">delete</span></button></div>`).join("")}<datalist id="msCats">${cats().map(c => `<option value="${esc(c)}">`).join("")}</datalist></div><div class="ms-f"><button type="button" class="btn" data-addrow><span class="ms">add</span>Adicionar prato</button><button type="button" class="lnk" data-reset style="min-height:0">Voltar ao cardápio de exemplo</button><button type="button" class="btn red" data-close>Pronto</button></div></div>`;
};
const openSheet = () => { paintSheet(); sheet.hidden = false; document.body.classList.add("lock"); requestAnimationFrame(() => sheet.classList.add("on")); const f = $("input", sheet); f && f.focus({ preventScroll: true }); };
const closeSheet = () => { sheet.classList.remove("on"); document.body.classList.remove("lock"); setTimeout(() => sheet.hidden = true, 250); };
document.addEventListener("click", e => { if (e.target.closest("[data-open-menu]")) { e.preventDefault(); openSheet(); } });
sheet.addEventListener("click", e => {
  if (e.target === sheet || e.target.closest("[data-close]")) return closeSheet();
  const d = e.target.closest("[data-del]"); if (d) { if (S.menu.length <= 1) return; const m = S.menu.filter((_, i) => i !== +d.dataset.del); set({ menu: m }); paintSheet(); return; }
  if (e.target.closest("[data-addrow]")) { set({ menu: [...S.menu, { id: Date.now(), n: "Novo prato", d: "", p: 30, c: cats()[0], img: null }] }); paintSheet(); const ins = $$(".ms-r input[data-f=n]", sheet); const last = ins.at(-1); last && (last.focus(), last.select()); return; }
  if (e.target.closest("[data-reset]")) { set({ menu: JSON.parse(JSON.stringify(DEF.menu)) }); paintSheet(); }
});
sheet.addEventListener("change", e => { const r = e.target.closest(".ms-r"); if (!r) return; const i = +r.dataset.i, f = e.target.dataset.f, m = S.menu.map(x => ({ ...x })); if (f === "p") m[i].p = Math.max(0, num(e.target.value)); else if (f === "img") m[i].img = e.target.value || null; else m[i][f] = e.target.value.trim() || (f === "n" ? "Prato" : ""); set({ menu: m }); if (f === "img") { $(".ms-ph", r).innerHTML = photo(m[i]); } });
addEventListener("keydown", e => { if (e.key === "Escape" && !sheet.hidden) closeSheet(); });

/* ---------- capa: testar com o meu restaurante ---------- */
const hf = $("#heroForm");
if (hf) hf.addEventListener("submit", e => { e.preventDefault(); const v = String(new FormData(hf).get("nome") || "").trim(); if (v) set({ nome: v.slice(0, 40) }); const t = $("#mexa"); if (t) t.scrollIntoView({ behavior: RM ? "auto" : "smooth" }); });
bindTexts();

/* =========================================================== Pergunte ao VUCA (com os números da pessoa) */
const ask = $("[data-ask]");
if (ask) {
  const log = $(".chat .log", ask), form = $(".chat form", ask), nums = $(".ask-nums", ask);
  const Q = [
    ["Quanto vendi ontem?", () => { const o = M.ontem(); return `Ontem o ${esc(S.nome)} vendeu <b>${R0(o)}</b>: ${R0(o * .56)} no salão, ${R0(o * .32)} no delivery e ${R0(o * .12)} no balcão. Foram ${N(o / S.ticket)} pedidos, ticket de ${R(S.ticket)}.`; }],
    ["Qual prato dá mais margem?", () => { const its = S.menu.map(m => ({ m, ...M.margem(m) })).sort((a, b) => b.mg - a.mg), a = its[0], z = its.at(-1); return `O <b>${esc(a.m.n)}</b>: custa ${R(a.custo)} e sai por ${R(a.m.p)}, margem de ${Math.round(a.mg * 100)}%. O que menos deixa é o ${esc(z.m.n)}, com ${Math.round(z.mg * 100)}%.`; }],
    ["Quantos clientes sumiram?", () => { const s = Math.round(S.base * .35), back = Math.round(s * .064); return `<b>${N(s)} clientes</b> não voltam há mais de 60 dias. Com um voucher de R$ 15, uns ${N(back)} devem voltar e trazer ${R0(back * S.ticket)}. Quer que eu monte a campanha?`; }],
    ["O que vence hoje?", () => `Vencem <b>${R0(M.despHoje())}</b> hoje, em ${N(Math.max(1, M.despHoje() / 2400))} contas. Nos próximos 7 dias são ${R0(M.despSemana())}, e segunda é o dia mais pesado.`],
    ["Quanto preciso vender por dia?", () => { const meta = S.fat * 1.1; return `Para crescer 10% e fechar o mês em <b>${R0(meta)}</b>, o ${esc(S.nome)} precisa vender ${R0(meta / 30)} por dia, uns ${N(meta / 30 / S.ticket)} pedidos com o ticket de hoje.`; }],
  ];
  const vq = $(".vq2", ask), bub = $(".vq-bub", ask); let vqT = 0;
  const mood = (st, txt, ms) => { if (!vq) return; clearTimeout(vqT); vq.dataset.st = st; if (bub && txt) { bub.textContent = txt; bub.classList.remove("pop"); void bub.offsetWidth; bub.classList.add("pop"); } if (ms) vqT = setTimeout(() => mood("idle", "Quer saber mais alguma coisa?"), ms); };
  const answer = (q, a) => { mood("think", "Deixa eu ver os números…"); const qd = document.createElement("div"); qd.className = "q"; qd.textContent = q; log.appendChild(qd); const ad = document.createElement("div"); ad.className = "a typing"; ad.textContent = "•••"; log.appendChild(ad); while (log.children.length > 6) log.firstChild.remove(); log.scrollTop = log.scrollHeight; setTimeout(() => { ad.classList.remove("typing"); ad.innerHTML = a; log.scrollTop = log.scrollHeight; mood("talk", ["Achei!", "Tá aqui!", "Olha só!"][Math.floor(Math.random() * 3)], 2600); }, RM ? 120 : 1100); };
  if (vq) { const fi = $(".chat form input", ask); fi.addEventListener("focus", () => mood("look", "Pode escrever, tô lendo.")); fi.addEventListener("blur", () => { if (vq.dataset.st === "look") mood("idle", "Oi! Pergunta pra mim."); });
    fi.addEventListener("input", () => $(".chat form", ask).classList.toggle("has", !!fi.value.trim()));
    $(".chat .chips", ask).addEventListener("pointerover", e => { if (e.target.closest("button") && vq.dataset.st === "idle") vq.dataset.st = "peek"; });
    $(".chat .chips", ask).addEventListener("pointerout", () => { if (vq.dataset.st === "peek") vq.dataset.st = "idle"; });
    const av = $(".vq-me-av", ask); if (av && !RM && matchMedia("(hover:hover) and (pointer:fine)").matches) vq.addEventListener("pointermove", e => { const r = av.getBoundingClientRect(), dx = (e.clientX - (r.left + r.width / 2)) / innerWidth, dy = (e.clientY - (r.top + r.height / 2)) / innerHeight; av.style.setProperty("--rx", (dx * 18).toFixed(2) + "deg"); av.style.setProperty("--ry", (dy * 10).toFixed(2) + "px"); }); }
  const hi = () => `Oi! Eu sou o Vuquinha, do VUCA Gestão do <b>${esc(S.nome)}</b>. Pergunte sobre vendas, margem, clientes, contas ou meta.`;
  const me = $(".vq-nome", ask); if (me) { me.value = S.nome; me.addEventListener("input", () => set({ nome: me.value.trim() || "Seu restaurante" })); subs.add(() => { if (document.activeElement !== me) me.value = S.nome; }); }
  $(".chat .chips", ask).innerHTML = Q.map(([q], i) => `<button type="button" data-i="${i}">${q}</button>`).join("");
  $(".chat .chips", ask).addEventListener("click", e => { const b = e.target.closest("button"); if (b) answer(Q[+b.dataset.i][0], Q[+b.dataset.i][1]()); });
  form.addEventListener("submit", e => { e.preventDefault(); const i = $("input", form), q = i.value.trim(); if (!q) return; i.value = ""; const nq = norm(q);
    const hit = /ontem|vendi/.test(nq) ? 0 : /margem|lucro|prato/.test(nq) ? 1 : /sumi|cliente|voltar/.test(nq) ? 2 : /vence|conta|pagar|despesa/.test(nq) ? 3 : /meta|preciso|por dia/.test(nq) ? 4 : -1;
    form.classList.remove("has"); answer(q, hit >= 0 ? Q[hit][1]() : `Na demonstração eu respondo sobre vendas, margem, clientes, contas e meta, usando os números que você colocou ao lado. No seu VUCA, respondo com os dados reais da retaguarda.`); });
  if (nums) { const fill = () => $$("[data-k]", nums).forEach(i => { if (document.activeElement !== i) i.value = i.dataset.k === "fat" ? N(S[i.dataset.k]) : S[i.dataset.k]; });
    nums.addEventListener("change", e => { const i = e.target.closest("[data-k]"); if (!i) return; const k = i.dataset.k, lim = { fat: [5000, 2e7], cmv: [5, 90], ticket: [5, 2000], base: [50, 200000] }[k]; const v = clamp(Math.round(num(i.value)), lim[0], lim[1]); set({ [k]: v }); i.value = k === "fat" ? N(v) : v; });
    fill(); subs.add(fill); }
  { const h0 = document.createElement("div"); h0.className = "a hi"; h0.innerHTML = hi(); log.appendChild(h0); subs.add(() => { const h = $(".a.hi", log); if (h) h.innerHTML = hi(); }); }
}

/* =========================================================== Tags do meio do turno: soltas, flutuando, uma por vez */
const cloud = $("[data-cloud]");
if (cloud) {
  const tags = $$("button", cloud), det = $(".mid-detail"), PAL = ["#DC2626", "#1E6BFF", "#16A34A", "#7C3AED", "#E8590C", "#0891B2", "#DB2777", "#CA8A04", "#0D9488", "#4F46E5", "#B45309", "#059669", "#9333EA"];
  tags.forEach((b, i) => { b.style.setProperty("--c", PAL[i % PAL.length]); b.style.setProperty("--r", ((i * 37 % 11) - 5) * 1.1 + "deg"); b.style.setProperty("--d", (i * .37 % 3).toFixed(2) + "s"); b.style.setProperty("--a", (5 + i % 4) + "px"); });
  let cur = 0, pausedUntil = 0, timer = 0;
  const show = (i, user) => { cur = i; const b = tags[i]; tags.forEach((t, k) => t.classList.toggle("on", k === i)); det.style.setProperty("--c", b.style.getPropertyValue("--c"));
    det.innerHTML = `<span class="tile" style="--c:${b.style.getPropertyValue("--c")}"><span class="ms f">${b.dataset.ic}</span></span><div><b>${esc([...b.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join("").trim())}</b><p>${esc(b.dataset.d)}</p><a class="lnk" href="${b.dataset.h}">${esc(b.dataset.l)}<span class="ms">chevron_right</span></a></div><i class="prog${user ? " off" : ""}"></i>`;
    if (user) pausedUntil = Date.now() + 9000; };
  tags.forEach((b, i) => { b.addEventListener("click", () => show(i, true)); b.addEventListener("focus", () => show(i, true)); });
  const tickAuto = () => { if (!RM && Date.now() > pausedUntil && document.visibilityState === "visible") show((cur + 1) % tags.length); };
  show(0); timer = setInterval(tickAuto, 3600);
  if (FINE && !RM) {
    let mx = -1e4, my = -1e4, raf = 0;
    const move = () => { raf = 0; tags.forEach(t => { const r = t.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, dx = cx - mx, dy = cy - my, d = Math.hypot(dx, dy), R0_ = 140; if (d < R0_) { const f = (1 - d / R0_) * 18; t.style.setProperty("--mx", (dx / (d || 1) * f).toFixed(1) + "px"); t.style.setProperty("--my", (dy / (d || 1) * f).toFixed(1) + "px"); } else { t.style.setProperty("--mx", "0px"); t.style.setProperty("--my", "0px"); } }); };
    cloud.addEventListener("pointermove", e => { mx = e.clientX; my = e.clientY; if (!raf) raf = requestAnimationFrame(move); });
    cloud.addEventListener("pointerleave", () => { mx = my = -1e4; if (!raf) raf = requestAnimationFrame(move); });
  }
}
})();

/* ===== v3.2: tipos de casa em passos e montador de plano ===== */
(() => {
const $ = (s, r=document) => r.querySelector(s), $$ = (s, r=document) => [...r.querySelectorAll(s)];
const RM = matchMedia("(prefers-reduced-motion:reduce)").matches;

/* ---------- carrossel em passos: troca a cada 3 s, o do meio cresce ---------- */
const car = $("[data-tcar]");
if (car) {
  /* v5.2: o cartão cresce enquanto chega ao centro (calculado pela posição real, quadro a quadro), descansa no meio e segue */
  const vp = $(".tc-vp", car), tr = $(".tc-track", car), base = $$(".tc-card", tr), n = base.length;
  const pre = document.createDocumentFragment(); base.forEach(c => pre.appendChild(c.cloneNode(true)));
  tr.insertBefore(pre, tr.firstChild); base.forEach(c => tr.appendChild(c.cloneNode(true)));
  const cards = $$(".tc-card", tr); cards.forEach((c, i) => { if (i < n || i >= 2 * n) c.setAttribute("aria-hidden", "true"); });
  car.classList.add("tc52");
  let pos = n, from = n, to = n, t0 = 0, anim = false, vis = false, raf = 0, timer = 0;
  const DUR = RM ? 1 : 1200, ease = p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2, sm = a => a * a * (3 - 2 * a);
  const render = () => {
    const w = cards[n].offsetWidth || 300, g = parseFloat(getComputedStyle(tr).columnGap) || 18, W = w + g;
    tr.style.transform = `translate3d(${Math.round(vp.clientWidth / 2 - (pos * W + w / 2))}px,0,0)`;
    cards.forEach((c, i) => { const d = Math.abs(i - pos);
      if (d > 3) { c.style.transform = "scale(.82)"; c.style.opacity = ".45"; c.classList.toggle("on", false); return; }
      const a = sm(Math.max(0, 1 - d)); c.style.transform = `scale(${(.82 + .26 * a).toFixed(4)})`; c.style.opacity = (.45 + .55 * a).toFixed(3);
      c.style.filter = `saturate(${(.7 + .3 * a).toFixed(3)})`; c.style.zIndex = a > .5 ? 2 : 1; c.classList.toggle("on", d < .3); });
  };
  const frame = now => { raf = 0; if (anim) { const p = Math.min(1, (now - t0) / DUR); pos = from + (to - from) * ease(p); if (p >= 1) { anim = false; pos = to; if (pos >= 2 * n) pos -= n; else if (pos < n) pos += n; } }
    render(); if (anim) raf = requestAnimationFrame(frame); };
  const go = k => { from = pos; to = k; t0 = performance.now(); anim = true; if (!raf) raf = requestAnimationFrame(frame); };
  const restart = () => { clearInterval(timer); if (vis) timer = setInterval(() => { if (document.visibilityState === "visible" && !anim) go(Math.round(pos) + 1); }, 3400); };
  cards.forEach((c, i) => c.addEventListener("click", () => { if (Math.abs(i - pos) > .3) { go(i); restart(); } }));
  let sx = null;
  vp.addEventListener("pointerdown", e => { sx = e.clientX; });
  vp.addEventListener("pointerup", e => { if (sx === null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 40) { go(Math.round(pos) + (dx < 0 ? 1 : -1)); restart(); } });
  new IntersectionObserver(es => es.forEach(e => { vis = e.isIntersecting; restart(); }), { threshold: .2 }).observe(car);
  addEventListener("resize", render); addEventListener("load", render);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(render);
  render();
}

/* ---------- montador de plano com a comanda ---------- */
const plan = $("[data-plan]");
if (plan) {
  const TIERS = [["até R$ 50 mil", 342, 57, 50000], ["de R$ 50 a 100 mil", 456, 86, 100000], ["de R$ 100 a 200 mil", 571, 171, 200000], ["de R$ 200 a 300 mil", 799, 228, 300000], ["de R$ 300 a 400 mil", 1030, 228, 400000], ["acima de R$ 400 mil", 1144, 228, 1e12]];
  const MODS = [
    { k: "food", n: "VUCA Food", d: "cardápio digital, app e vitrine", ic: "media/icones/vucaatendente.png", sw: 1, on: 1, price: t => TIERS[t][2], per: "unidade" },
    { k: "pos", n: "POS na maquininha", d: "R$ 19,90 por aparelho", ic: "media/icones/vucapos.png", q: 2, max: 40, price: () => 19.9, per: "aparelho" },
    { k: "totem", n: "Totem", d: "R$ 199 por aparelho", ic: "media/icones/vucatotem.png", q: 0, max: 20, price: () => 199, per: "aparelho" },
    { k: "tablet", n: "Tablet na mesa", d: "R$ 14,90 por aparelho", ic: "media/icones/vucatablet.png", q: 0, max: 80, price: () => 14.9, per: "aparelho" },
    { k: "kds", n: "KDS na cozinha", d: "R$ 29,90 por unidade", ic: "media/icones/kds.svg", sw: 1, on: 1, price: () => 29.9, per: "unidade" },
    { k: "etq", n: "Etiquetas", d: "R$ 249 por unidade", ic: "media/icones/vucaetiquetas.svg", sw: 1, on: 0, price: () => 249, per: "unidade" },
    { k: "atd", n: "VUCA Atendente", d: "R$ 99 por unidade", ic: "media/icones/vucaatendente.png", sw: 1, on: 0, price: () => 99, per: "unidade" },
    { k: "zap", n: "VUCA Zap", d: "R$ 113 por mês, todas as unidades", ic: "media/icones/vucazap.png", sw: 1, on: 0, price: () => 113, per: "conta" },
    { k: "crm", n: "VUCA CRM", d: "R$ 29,99 por unidade + 1% da receita gerada", ic: "media/icones/campanhas.svg", sw: 1, on: 0, price: () => 29.99, per: "unidade" },
  ];
  MODS[0].ic = "ms:restaurant_menu";
  const st = { t: 2, u: 1 };
  try { const sv = JSON.parse(localStorage.getItem("vuca-demo") || "{}"); if (sv.fat) st.t = TIERS.findIndex(x => sv.fat <= x[3]); } catch (_) {}
  const range = $(".pl-range", plan), fatEl = $(".pl-fat", plan), uEl = $(".pl-u", plan), modsEl = $(".pl-mods", plan), rc = $(".rcpt", plan);
  const R = v => "R$ " + v.toLocaleString("pt-BR", { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 });
  const nome = () => { try { return JSON.parse(localStorage.getItem("vuca-demo") || "{}").nome || "seu restaurante"; } catch (_) { return "seu restaurante"; } };
  const lineVal = m => m.sw ? (m.on ? m.price(st.t) * (m.per === "unidade" ? st.u : 1) : 0) : m.q * m.price(st.t);
  const paintMods = () => { modsEl.innerHTML = MODS.map((m, i) => m.sw
      ? `<button type="button" class="pm${m.on ? " on" : ""}" data-i="${i}" aria-pressed="${!!m.on}">${m.ic.startsWith("ms:") ? `<span class="ict"><span class="ms f">${m.ic.slice(3)}</span></span>` : `<img src="${m.ic}" alt="">`}<span class="t"><b>${m.n}</b><small>${m.k === "food" ? `${R(TIERS[st.t][2])} por unidade, ${m.d}` : m.d}</small></span><span class="sw"></span></button>`
      : `<div class="pm${m.q ? " on" : ""}"><img src="${m.ic}" alt=""><span class="t"><b>${m.n}</b><small>${m.d}</small></span><span class="qty"><button type="button" data-q="${i}" data-d="-1" aria-label="Menos">−</button><b>${m.q}</b><button type="button" data-q="${i}" data-d="1" aria-label="Mais">+</button></span></div>`).join(""); };
  let lastTot = 0, raf = 0;
  const paintRc = () => {
    const sys = TIERS[st.t][1] * st.u, lines = [[`Sistema VUCA${st.u > 1 ? ` (${st.u} unidades)` : ""}`, sys]];
    MODS.forEach(m => { const v = lineVal(m); if (v) lines.push([m.sw ? m.n : `${m.q} ${m.n.toLowerCase()}`, v]); });
    const tot = lines.reduce((a, l) => a + l[1], 0);
    const d = new Date(), hoje = d.toLocaleDateString("pt-BR");
    const msg = encodeURIComponent(`Olá! Montei o VUCA no site para o ${nome()}: faturamento ${TIERS[st.t][0]}, ${st.u} unidade(s). ${lines.map(l => l[0]).join(", ")}. Total estimado ${R(Math.round(tot * 100) / 100)} por mês. Quero a proposta.`);
    rc.innerHTML = `<div class="rh"><svg viewBox="0 0 105 24" aria-hidden="true"><g fill="currentColor"><polygon points="85.959 .301 78.296 23.892 86.324 23.892 91.646 7.737 96.968 23.892 104.995 23.892 104.995 23.891 97.332 .301"/><polygon points="45.354 .301 45.354 16.865 35.962 16.865 35.962 .301 28.871 .301 28.871 23.892 52.339 23.892 52.339 .301"/><polygon points="18.672 .301 13.349 16.456 8.027 .301 0 .301 7.663 23.892 19.035 23.892 26.698 .301"/><polygon points="55.798 .301 55.798 23.892 76.382 23.892 76.382 16.976 62.824 16.976 62.824 7.534 76.382 7.534 76.382 .301"/></g></svg><b>Comanda do ${nome().replace(/[<>&]/g, "")}</b><small>${hoje}, faturamento ${TIERS[st.t][0]}</small></div><ul>${lines.map((l, i) => `<li style="animation-delay:${i * 40}ms"><span>${l[0]}</span><i></i><b>${R(Math.round(l[1] * 100) / 100)}</b></li>`).join("")}${MODS.find(m => m.k === "crm").on ? '<li class="sub"><span>+ 1% da receita que as campanhas trouxerem</span></li>' : ""}</ul><div class="tot"><span>Total por mês</span><b class="tn" data-to="${tot}">${R(Math.round(lastTot))}<em>/mês</em></b></div><span class="stamp"><span class="ms f" style="font-size:16px">verified</span>Sem comissão por pedido</span><a class="btn red" href="https://wa.me/5562998021164?text=${msg}" target="_blank" rel="noopener"><span class="ms">chat</span>Pedir proposta com esse valor</a><a class="lnk" href="precos.html">Comparar todos os módulos<span class="ms">chevron_right</span></a><span class="note">Valores da tabela de novembro de 2026, confirmados pelo consultor. Implantação e treinamento em 7 dias.</span>`;
    const el = $(".tot b", rc), from = lastTot, t0 = performance.now(); cancelAnimationFrame(raf);
    const step = now => { const p = RM ? 1 : Math.min(1, (now - t0) / 450), v = from + (tot - from) * (1 - Math.pow(1 - p, 3)); el.innerHTML = `${R(Math.round(v))}<em>/mês</em>`; if (p < 1) raf = requestAnimationFrame(step); else lastTot = tot; };
    raf = requestAnimationFrame(step);
  };
  const paintTop = () => { range.value = st.t; range.style.setProperty("--p", (st.t / 5 * 100) + "%"); fatEl.textContent = TIERS[st.t][0]; uEl.textContent = st.u; };
  const all = () => { paintTop(); paintMods(); paintRc(); };
  range.addEventListener("input", () => { st.t = +range.value; all(); });
  plan.addEventListener("click", e => {
    const u = e.target.closest("[data-u]"); if (u) { st.u = Math.max(1, Math.min(50, st.u + +u.dataset.u)); return all(); }
    const q = e.target.closest("[data-q]"); if (q) { const m = MODS[+q.dataset.q]; m.q = Math.max(0, Math.min(m.max, m.q + +q.dataset.d)); return all(); }
    const t = e.target.closest(".pm[data-i]"); if (t) { const m = MODS[+t.dataset.i]; m.on = m.on ? 0 : 1; return all(); }
  });
  all();
}
})();

/* ===== v3.4: vídeo da capa (para com movimento reduzido, toca de novo se o navegador pausar) ===== */
(() => { const v = document.getElementById("heroVid"); if (!v) return;
  if (matchMedia("(prefers-reduced-motion:reduce)").matches) { v.removeAttribute("autoplay"); v.pause(); return; }
  const play = () => { const p = v.play(); if (p && p.catch) p.catch(() => {}); };
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") play(); });
  play(); })();

/* ===== v3.6: vídeo-propaganda toca só quando está na tela ===== */
(() => { const v = document.getElementById("provaVid"); if (!v) return;
  if (matchMedia("(prefers-reduced-motion:reduce)").matches) { v.controls = true; return; }
  new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { const p = v.play(); if (p && p.catch) p.catch(() => {}); } else v.pause(); }), { threshold: .25 }).observe(v); })();

/* ===== v3.8: galeria de destaques das páginas (como a dos AirPods): passa sozinha, pontos com progresso, pausar ===== */
(() => { document.querySelectorAll("section[data-hl]").forEach(sec => {
  const tr = sec.querySelector(".hl-track"), cards = [...tr.children], dots = [...sec.querySelectorAll(".hl-dots button")], pp = sec.querySelector(".hl-pp"), DUR = 5000;
  let i = 0, on = !matchMedia("(prefers-reduced-motion:reduce)").matches, vis = false, tm = 0, st = 0, lock = 0;
  const left = c => c.offsetLeft - cards[0].offsetLeft;
  const mark = () => { dots.forEach((d, k) => { d.classList.toggle("on", k === i); d.classList.remove("run"); }); cards.forEach((c, k) => c.classList.toggle("on", k === i)); };
  const arm = () => { clearTimeout(tm); dots.forEach(d => d.classList.remove("run")); if (!on || !vis) return; void sec.offsetWidth; if (dots[i]) dots[i].classList.add("run"); tm = setTimeout(() => go(i + 1), DUR); };
  const go = k => { i = (k + cards.length) % cards.length; lock = Date.now(); tr.scrollTo({ left: left(cards[i]), behavior: "smooth" }); mark(); arm(); };
  dots.forEach((d, k) => d.addEventListener("click", () => go(k)));
  if (pp) pp.addEventListener("click", () => { on = !on; pp.querySelector(".ms").textContent = on ? "pause" : "play_arrow"; pp.setAttribute("aria-label", on ? "Pausar" : "Tocar"); arm(); });
  tr.addEventListener("scroll", () => { clearTimeout(st); st = setTimeout(() => { if (Date.now() - lock < 900) return; const x = tr.scrollLeft; let b = 0, bd = 1e9; cards.forEach((c, k) => { const d = Math.abs(left(c) - x); if (d < bd) { bd = d; b = k; } }); if (b !== i) { i = b; mark(); arm(); } }, 140); }, { passive: true });
  new IntersectionObserver(es => es.forEach(e => { vis = e.isIntersecting; arm(); }), { threshold: .35 }).observe(tr);
  mark(); }); })();

/* ===== v4.0: vídeos das telas (banners e páginas) só tocam quando aparecem ===== */
(() => { const vs = document.querySelectorAll("video[data-auto]"); if (!vs.length || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  const io = new IntersectionObserver(es => es.forEach(e => { const v = e.target; if (e.isIntersecting) { if (v.preload === "none") v.preload = "auto"; const p = v.play(); if (p && p.catch) p.catch(() => {}); } else v.pause(); }), { threshold: .2 });
  vs.forEach(v => io.observe(v)); })();

/* ===== v4.0: páginas de cada funcionalidade: entrada com scroll, destaques infinitos, Como funciona interativo ===== */
(() => {
  const RM = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const sm = (p, a, b) => { const t = Math.min(1, Math.max(0, (p - a) / (b - a))); return t * t * (3 - 2 * t); };
  /* entrada: nome gigante sobre o vídeo, o aparelho sobe e vai para o lado, o texto aparece */
  const sec = document.querySelector("[data-intro]");
  if (sec) { let raf = 0;
    const upd = () => { raf = 0; const r = sec.getBoundingClientRect(), H = Math.max(1, sec.offsetHeight - innerHeight), p = RM ? 1 : Math.min(1, Math.max(0, -r.top / H));
      const e1 = sm(p, 0, .28), e2 = sm(p, .06, .46), e3 = sm(p, .5, .8);
      sec.style.setProperty("--e1", e1.toFixed(4)); sec.style.setProperty("--e2", e2.toFixed(4)); sec.style.setProperty("--e3", e3.toFixed(4));
      sec.style.setProperty("--dx", (innerWidth > 900 ? e3 * Math.min(innerWidth * .2, 300) : 0).toFixed(1) + "px");
      sec.classList.toggle("ready", e2 > .85); sec.classList.toggle("done", e3 > .6); };
    addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(upd); }, { passive: true }); addEventListener("resize", upd); upd(); }
  /* destaques: carrossel infinito em passos, o do meio grande, sem menu */
  document.querySelectorAll("[data-hl2]").forEach(s => {
    const vp = s.querySelector(".hb-vp"), tr = s.querySelector(".hb-track"), orig = [...tr.children], n = orig.length; if (!n) return;
    const mk = () => orig.map(c => { const k = c.cloneNode(true); k.setAttribute("aria-hidden", "true"); return k; });
    mk().forEach(k => tr.insertBefore(k, orig[0])); mk().forEach(k => tr.appendChild(k));
    const all = [...tr.children]; let i = n, tm = 0, vis = false, busy = 0;
    const place = anim => { const c = all[i]; tr.style.transition = anim ? "transform .9s cubic-bezier(.65,0,.35,1)" : "none"; tr.style.transform = `translateX(${Math.round(vp.clientWidth / 2 - (c.offsetLeft + c.offsetWidth / 2))}px)`;
      all.forEach((x, k) => { if (!anim) x.style.transition = "none"; x.classList.toggle("on", k === i); }); if (!anim) { void tr.offsetWidth; all.forEach(x => x.style.transition = ""); } };
    const arm = () => { clearTimeout(tm); if (vis && !RM) tm = setTimeout(() => go(i + 1), 2600); };
    const go = k => { i = k; place(true); clearTimeout(busy); busy = setTimeout(() => { if (i >= 2 * n) { i -= n; place(false); } else if (i < n) { i += n; place(false); } }, 950); arm(); };
    all.forEach((c, k) => c.addEventListener("click", () => { if (k !== i) go(k); }));
    let x0 = null; vp.addEventListener("pointerdown", e => { if (e.pointerType !== "mouse") x0 = e.clientX; });
    vp.addEventListener("pointerup", e => { if (x0 == null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 50) go(i + (dx < 0 ? 1 : -1)); });
    new IntersectionObserver(es => es.forEach(e => { vis = e.isIntersecting; arm(); }), { threshold: .3 }).observe(vp);
    addEventListener("resize", () => place(false)); place(false); });
  /* Como funciona: passos que avançam sozinhos com barra de progresso; a tela real troca do lado */
  document.querySelectorAll("[data-how]").forEach(s => {
    const bs = [...s.querySelectorAll(".hw-s")], fs = [...s.querySelectorAll(".hw-f")]; let i = 0, tm = 0, vis = false;
    const set = k => { i = (k + bs.length) % bs.length; bs.forEach((b, j) => { b.classList.toggle("on", j === i); b.classList.remove("run"); b.setAttribute("aria-pressed", j === i); }); fs.forEach((f, j) => f.classList.toggle("on", fs.length === 1 || j === i)); arm(); };
    let arm = () => { clearTimeout(tm); if (!vis || RM) return; void s.offsetWidth; bs[i].classList.add("run"); tm = setTimeout(() => set(i + 1), 4600); };
    /* em telas largas: preso na tela, o passo troca com a rolagem e o aparelho entra crescendo */
    const tr = s.querySelector(".hw-track"), st = s.querySelector(".hw-sticky"), vz = s.querySelector(".hw-vis"), SEG = () => Math.round(innerHeight * .55);
    const scrolly = () => tr && innerWidth > 900 && !RM;
    const size = () => { if (!tr) return; if (scrolly()) { s.classList.add("scrolly"); tr.style.height = Math.round(st.offsetHeight + (bs.length - 1) * SEG() + 40) + "px"; } else { s.classList.remove("scrolly"); tr.style.height = ""; } };
    const onSc = () => { if (!tr) return; const r = tr.getBoundingClientRect(), top = parseFloat(getComputedStyle(st).top) || 0;
      const enter = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight * .9))); vz.style.setProperty("--hin", enter.toFixed(3));
      if (!s.classList.contains("scrolly")) return; const done = top - r.top; if (done < -40 || done > tr.offsetHeight) return;
      const k = Math.max(0, Math.min(bs.length - 1, Math.floor((done + SEG() * .3) / SEG()))); if (k !== i) set(k); };
    const _arm = arm; arm = () => { if (s.classList.contains("scrolly")) { clearTimeout(tm); bs.forEach(b => b.classList.remove("run")); if (bs[i]) bs[i].classList.add("on"); return; } _arm(); };
    bs.forEach((b, k) => b.addEventListener("click", () => { set(k); if (s.classList.contains("scrolly")) scrollTo({ top: Math.round(tr.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(st).top) || 0) + k * SEG()), behavior: "smooth" }); }));
    addEventListener("scroll", () => requestAnimationFrame(onSc), { passive: true }); addEventListener("resize", () => { size(); onSc(); }); size(); onSc(); setTimeout(size, 700);
    new IntersectionObserver(es => es.forEach(e => { vis = e.isIntersecting; arm(); }), { threshold: .2 }).observe(s); });
})();

/* v4.3 (foco com desfoque) saiu na v5.2: o aparelho agora abre centralizado (v52.js) */

/* ===== v5.0: visualizador das páginas (pílulas que abrem, setas), palavra gigante com a rolagem, setas da família ===== */
(() => {
  document.querySelectorAll("[data-vw]").forEach(s => {
    const ps = [...s.querySelectorAll(".vw-p")], fs = [...s.querySelectorAll(".vw-stage .hw-f")]; let i = 0;
    const fi = k => ps[k] && ps[k].dataset.f != null ? +ps[k].dataset.f : k % fs.length;
    const set = k => { if (k < 0 || k >= ps.length || (k === i && ps[k].classList.contains("on"))) return; const f0 = fi(i); i = k; ps.forEach((p, j) => p.classList.toggle("on", j === i)); const f1 = fi(i);
      if (fs.length > 1 && f1 !== f0) { fs.forEach((f, j) => f.classList.toggle("on", j === f1)); setTimeout(() => window.dispatchEvent(new Event("resize")), 60); } };
    /* em telas largas o Por dentro fica preso: cada item acende com a sua tela conforme a rolagem, antes de seguir a página */
    const wrap = s.querySelector(".vw-wrap"), bar = s.querySelector(".vw-prog i"), SEG = () => Math.round(innerHeight * .42);
    const pin = () => innerWidth > 1000 && innerHeight >= 680 && ps.length > 1 && !matchMedia("(prefers-reduced-motion:reduce)").matches;
    const size = () => { if (pin()) { s.classList.add("scrolly"); s.style.height = Math.round(wrap.offsetHeight + (ps.length - 1) * SEG() + 60) + "px"; } else { s.classList.remove("scrolly"); s.style.height = ""; } };
    const topPx = () => parseFloat(getComputedStyle(wrap).top) || 0;
    let lock = 0;
    const onSc = () => { if (!s.classList.contains("scrolly")) return; const done = topPx() - s.getBoundingClientRect().top, tot = (ps.length - 1) * SEG();
      if (bar) bar.style.transform = `scaleX(${Math.min(1, Math.max(0, done / tot)).toFixed(3)})`;
      if (Date.now() < lock || done < -40 || done > tot + SEG()) return;
      set(Math.max(0, Math.min(ps.length - 1, Math.floor((done + SEG() * .4) / SEG())))); };
    const goTo = k => { set(k); if (!s.classList.contains("scrolly")) return; lock = Date.now() + 900; scrollTo({ top: Math.round(s.getBoundingClientRect().top + scrollY - topPx() + k * SEG()), behavior: "smooth" }); };
    ps.forEach((p, k) => p.addEventListener("click", () => goTo(k)));
    s.querySelectorAll(".vw-nav").forEach(b => b.addEventListener("click", () => goTo(i + (b.classList.contains("up") ? -1 : 1))));
    addEventListener("scroll", () => requestAnimationFrame(onSc), { passive: true }); addEventListener("resize", size); size(); setTimeout(size, 700);
  });
  const ws = [...document.querySelectorAll("[data-word]")];
  if (ws.length) { const upd = () => ws.forEach(w => { const r = w.getBoundingClientRect(), p = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight * .8))); w.style.setProperty("--wp", (p * p * (3 - 2 * p)).toFixed(3)); });
    addEventListener("scroll", () => requestAnimationFrame(upd), { passive: true }); upd(); }
  document.querySelectorAll(".cp-fam").forEach(s => { const vp = s.querySelector(".cf-vp"); s.querySelectorAll(".cf-a").forEach(b => b.addEventListener("click", () => vp.scrollBy({ left: +b.dataset.dir * vp.clientWidth * .8, behavior: "smooth" }))); });
})();
