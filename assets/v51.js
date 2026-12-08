/* v5.1: números que contam, barra de seções, chips que trocam sozinhos, simuladores, checklist, lupa, telas em leque, vídeos só na tela. */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia("(prefers-reduced-motion:reduce)").matches;
const nf = (v, d = 0) => v.toLocaleString("pt-BR", { minimumFractionDigits: d, maximumFractionDigits: d });
const brl = v => "R$ " + nf(Math.round(v)), brl2 = v => "R$ " + nf(v, 2);
function anim(el, to, from, dur, fmt) {
  if (RM) { el.textContent = fmt(to); return; }
  cancelAnimationFrame(el._r); const t0 = performance.now();
  const f = t => { const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 4); el.textContent = fmt(from + (to - from) * e); if (p < 1) el._r = requestAnimationFrame(f); };
  el._r = requestAnimationFrame(f);
}

/* números: contam uma vez, quando entram na tela */
const cio = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return; const el = e.target, d = +el.dataset.dec || 0;
  anim(el, parseFloat(el.dataset.to), 0, 1300, v => el.dataset.pre + nf(d ? v : Math.round(v), d) + el.dataset.suf); cio.unobserve(el);
}), { threshold: .5 });
$$(".ct[data-to]").forEach(el => cio.observe(el));

/* vídeos das telas gravadas: carregam perto e tocam só quando aparecem */
const vio = new IntersectionObserver(es => es.forEach(e => {
  const v = e.target;
  if (e.isIntersecting) { if (v.preload !== "auto") v.preload = "auto"; if (!RM) { const p = v.play(); if (p && p.catch) p.catch(() => {}); } } else v.pause();
}), { threshold: .2 });
$$(".s5 video,.trio video").forEach(v => vio.observe(v));

/* telas em leque: abrem quando entram */
const tio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); tio.unobserve(e.target); } }), { threshold: .2 });
$$(".trio").forEach(t => tio.observe(t));

/* barra de seções: marca a seção atual */
const sn = $(".secnav");
if (sn) {
  const links = $$(".sn-l a", sn), map = new Map(links.map(a => [a.getAttribute("href").slice(1), a]));
  const on = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; links.forEach(a => a.classList.remove("on")); const a = map.get(e.target.id); if (a) { a.classList.add("on"); a.scrollIntoView({ block: "nearest", inline: "nearest" }); } }), { rootMargin: "-45% 0px -50% 0px" });
  map.forEach((a, id) => { const t = document.getElementById(id); if (t) on.observe(t); });
  $(".sn-id", sn).addEventListener("click", e => { e.preventDefault(); scrollTo({ top: 0, behavior: RM ? "auto" : "smooth" }); });
}

/* chips: trocam sozinhos enquanto estão na tela; quem clica assume */
$$("[data-chips]").forEach(g => {
  const bs = $$(".chip", g), kind = g.dataset.chips, sec = g.closest("section");
  let i = +(bs.find(b => b.getAttribute("aria-pressed") === "true") || bs[0]).dataset.k, tm = null, last = 1000;
  const H = {
    mult: k => { const o = $('[data-o="pts"]', sec), v = [1, 1.5, 2, 3][k] * 1000; anim(o, v, last, 500, x => nf(Math.round(x))); last = v; },
    ideia: k => { const ph = $(".bnr", sec), d = JSON.parse(ph.dataset.ideias)[k], f = $(".bnr-f", ph); f.classList.remove("on"); void f.offsetWidth; f.innerHTML = `<small>${d.tag}</small><b>${d.tit}</b>`; f.classList.add("on"); $('[data-o="desc"]', sec).textContent = d.desc; },
    mes: k => $$(".mes", sec).forEach((m, j) => m.classList.toggle("on", j === k)),
  };
  const set = (k, user) => {
    i = k; bs.forEach((b, j) => b.setAttribute("aria-pressed", j === k ? "true" : "false")); if (H[kind]) H[kind](k);
    if (user && tm) { clearInterval(tm); tm = null; } if (user) g.dataset.auto = "0";
  };
  bs.forEach(b => b.addEventListener("click", () => set(+b.dataset.k, true)));
  if (g.dataset.auto === "1" && !RM) new IntersectionObserver(es => es.forEach(e => {
    if (g.dataset.auto !== "1") return;
    if (e.isIntersecting && !tm) tm = setInterval(() => set((i + 1) % bs.length), 2600);
    if (!e.isIntersecting && tm) { clearInterval(tm); tm = null; }
  }), { threshold: .4 }).observe(sec);
});

/* simuladores */
const L_DESC = 1709207.03, L_REC = 5386046.85;
const SIM = {
  pontos: v => { const g = v.pts / v.taxa, c = v.preco * v.cmv / 100; return { gasto: brl(g), custo: brl2(c), txt: `São ${nf(c / g * 100, 1)}% do que ele gastou para chegar lá.` }; },
  reserva: v => { const p = v.res * 4.33 * v.pes; return { vendas: brl(p * v.ticket * (1 - v.desc / 100)), txt: `São ${nf(Math.round(p))} pessoas a mais por mês em horários que estavam vazios.` }; },
  fat: v => { const m = v.fat * .113; return { media: brl(m), nov: brl(v.fat * .187), custo: brl(m * (L_DESC / L_REC) * .33), txt: "" }; },
  cmvreal: v => { const c = L_DESC * v.cmv / 100; return { razao: brl2(L_REC / c), custo: brl(c), rec: brl(L_REC), txt: "" }; },
  comissao: v => { const n = v.ped * v.parte / 100, m = n * v.ticket * v.taxa / 100; return { mes: brl(m), ano: brl(m * 12), txt: `${nf(Math.round(n))} pedidos por mês sem comissão.` }; },
  cmv: v => { const m = Math.max(0, v.fat * (v.atual - v.meta) / 100); return { mes: brl(m), ano: brl(m * 12), txt: v.meta >= v.atual ? "Coloque o CMV novo abaixo do de hoje." : `${v.atual - v.meta} pontos de CMV a menos.` }; },
  kit: v => { const t = v.pos * 19.9 + v.totem * 199 + v.tab * 14.9 + v.kds * 29.9, n = v.pos + v.totem + v.tab + v.kds; return { total: brl2(t), txt: `${n} ${n === 1 ? "aparelho" : "aparelhos"} no total.` }; },
};
const FMT = { int: v => nf(v), brl: v => brl(v), pct: v => v + "%" };
$$("[data-sim]").forEach(s => {
  const f = SIM[s.dataset.sim], ins = $$("input", s); if (!f) return;
  const up = () => {
    const v = {};
    ins.forEach(i => { v[i.name] = +i.value; const o = $(`output[data-for="${i.name}"]`, s); if (o) o.textContent = FMT[i.dataset.fmt || "int"](+i.value); });
    const r = f(v); for (const k in r) { const o = $(`[data-o="${k}"]`, s); if (o) o.textContent = r[k]; }
  };
  ins.forEach(i => i.addEventListener("input", up)); up();
});

/* checklist do perfil */
$$("[data-check]").forEach(c => {
  const bx = $$("input", c), br = $(".br", c), b = $(".ring-c b", c), L = 2 * Math.PI * 52, msg = c.parentElement.querySelector('[data-o="msg"]');
  br.style.strokeDasharray = L;
  const up = () => {
    const n = bx.filter(x => x.checked).length, p = n / bx.length;
    br.style.strokeDashoffset = L * (1 - p); b.textContent = Math.round(p * 100) + "%";
    if (msg) msg.textContent = n === 0 ? "Comece pela capa e pelos banners: é o que todo cliente vê primeiro." : n === bx.length ? "Perfil completo. Agora é manter o conteúdo vivo." : `Faltam ${bx.length - n}. É o que o cliente ainda não vê.`;
  };
  bx.forEach(x => x.addEventListener("change", up)); up();
});

/* lupa nos prints */
const lp = $("#lupa");
if (lp) {
  $$("[data-lupa]").forEach(b => b.addEventListener("click", () => { const im = $("img", lp); im.src = b.dataset.lupa; im.alt = ($("img", b) || {}).alt || ""; lp.showModal(); }));
  lp.addEventListener("click", e => { if (e.target === lp) lp.close(); });
}
})();
