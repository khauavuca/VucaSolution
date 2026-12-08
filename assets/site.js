/* Motor comum do site: menu, títulos que acendem, reveal, contadores, palcos presos, capa 3D (home), trilho preso (home), "o que faz" com aparelho preso, brilho do vidro, preço. Cada bloco só liga se a página tiver o elemento. */
(() => {
const $ = (s, r=document) => r.querySelector(s), $$ = (s, r=document) => [...r.querySelectorAll(s)];
const RM = matchMedia("(prefers-reduced-motion:reduce)").matches;
const FINE = matchMedia("(hover:hover) and (pointer:fine)").matches;
const COARSE = matchMedia("(pointer:coarse)").matches;
const clamp = (v,a,b) => Math.max(a, Math.min(b, v));
const eo = t => 1 - Math.pow(1-t, 4);
const TAU = RM || COARSE ? 0 : 60;
let dirty = true;

/* ---------- menu ---------- */
const sheet = $("#sheet"), menuBtn = $("#menuBtn"), navBtn = $("#navBtn");
if (sheet && menuBtn) {
  const setMenu = on => { sheet.classList.toggle("on", on); document.body.classList.toggle("lock", on); menuBtn.setAttribute("aria-expanded", on); menuBtn.firstElementChild.textContent = on ? "close" : "menu"; };
  menuBtn.addEventListener("click", () => setMenu(!sheet.classList.contains("on")));
  $$("a", sheet).forEach(a => a.addEventListener("click", () => setMenu(false)));
  sheet.addEventListener("click", e => { if (e.target === sheet) setMenu(false); });
  addEventListener("keydown", e => { if (e.key === "Escape" && sheet.classList.contains("on")) setMenu(false); });
}
/* página atual marcada na barra, na folha e no rodapé */
const page = document.body.dataset.page || (document.querySelector("[data-page]") || {dataset:{}}).dataset.page;
if (page) $$("[data-s]").forEach(a => a.classList.toggle("on", a.dataset.s === page));

/* ---------- títulos: palavras que sobem (h1) e que acendem (h2.lit) ---------- */
$$("h1.rise").forEach(h => { let i = 0; h.innerHTML = h.innerHTML.replace(/(^|>)([^<]+)(?=<|$)/g, (m, a, t) => a + t.split(/(\s+)/).map(w => /\S/.test(w) ? `<span class="w" style="--i:${i++}">${w}</span>` : w).join("")); });
$$("h2.lit").forEach(h => { h.innerHTML = h.textContent.trim().split(/\s+/).map(w => `<span class="wd">${w}</span>`).join(" "); });
const litHs = $$("h2.lit");
function litTick() {
  const vh = innerHeight;
  litHs.forEach(h => {
    const r = h.getBoundingClientRect(); const p = clamp((vh * .86 - r.top) / (vh * .42), 0, 1);
    const ws = h.children, n = Math.round(p * ws.length);
    if (h._n !== n) { h._n = n; for (let i = 0; i < ws.length; i++) ws[i].classList.toggle("lit", i < n); }
  });
}

/* ---------- reveal e contadores ---------- */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px", threshold: .05 });
$$(".rv").forEach(el => io.observe(el));
function countUp(el, to, d=1300) {
  const m = String(to).match(/^([^\d]*)([\d.,]+)(.*)$/); if (!m) { el.textContent = to; return; }
  const num = parseFloat(m[2].replace(/\./g, "").replace(",", ".")); const t0 = performance.now();
  (function f(now) { const p = eo(clamp((now - t0) / d, 0, 1)); el.textContent = m[1] + Math.round(num * p).toLocaleString("pt-BR") + m[3]; if (p < 1) requestAnimationFrame(f); })(t0);
}
const cio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { RM ? e.target.textContent = e.target.dataset.count : countUp(e.target, e.target.dataset.count); cio.unobserve(e.target); } }), { threshold: .6 });
$$("[data-count]").forEach(el => cio.observe(el));

/* ---------- aparelhos: encaixe por escala ---------- */
const DEVW = { phone: 330, pos: 300, totem: 440, tab: 600, mon: 680, win: 780 };
function fitDev(fit, boxW, boxH) {
  const dev = $(".dev", fit); if (!dev) return; const cls = [...dev.classList].find(c => c.startsWith("dev-")).slice(4);
  const w = DEVW[cls], h = parseFloat(getComputedStyle(dev).height);
  const s = Math.min(boxW / w, boxH / h, 1.15);
  fit.style.width = w + "px"; fit.style.height = h + "px"; fit.style.transform = `scale(${s})`;
}
/* quadros: aparelho com várias telas mostra uma por vez */
function setFrame(dev, i) { const frs = $$(".fr", dev); if (frs.length < 2) return; i = clamp(i, 0, frs.length - 1); if (dev._fr === i) return; dev._fr = i; frs.forEach((f, k) => f.classList.toggle("on", k === i)); }
$$(".dev").forEach(d => setFrame(d, 0));

/* ---------- palcos presos ---------- */
const stages = $$(".track").map(track => {
  const N = +track.dataset.steps, SEG = +track.dataset.seg || 1.15;
  const stage = $(".stage", track), items = $$(".st-item", track), devs = $$(".st-dev", track), vis = $(".st-vis", track), dots = $(".st-dots", track), bar = $(".st-bar", track);
  const vids = devs.map(d => $("video", d));
  items.forEach((it, i) => {
    const b = document.createElement("button"); b.setAttribute("role", "tab");
    b.innerHTML = (it.dataset.ic ? `<img src="${it.dataset.ic}" alt="">` : `<span class="ms f">${it.dataset.ms || "circle"}</span>`) + `<span class="t">${it.dataset.n || i + 1}</span>`;
    b.setAttribute("aria-label", it.dataset.n || `Passo ${i + 1}`);
    b.addEventListener("click", () => { const y = track.getBoundingClientRect().top + scrollY + (i + .35) / N * (track.offsetHeight - stage.offsetHeight); scrollTo({ top: y, behavior: RM ? "instant" : "smooth" }); });
    dots.appendChild(b);
  });
  vids.forEach(v => v && v.addEventListener("loadedmetadata", () => { dirty = true; start(); }));
  return { track, stage, items, devs, vis, dots: $$("button", dots), bar, vids, N, SEG, x: 0, target: 0, last: -1, p: -9 };
});
const vio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { $$("video", e.target).forEach(v => { if (v.preload !== "auto") { v.preload = "auto"; v.load(); } }); vio.unobserve(e.target); } }), { rootMargin: "150% 0px" });
stages.forEach(st => vio.observe(st.track));
function layoutStages() {
  stages.forEach(st => {
    st.track.style.height = `calc(${(st.N * st.SEG + .4).toFixed(2)} * 100svh)`;
    const r = st.vis.getBoundingClientRect();
    st.devs.forEach(d => fitDev($(".fit", d), r.width * .96, (r.height - 64) * .92));
  });
}
function stageTick(st) {
  const top = st.track.getBoundingClientRect().top + scrollY, span = st.track.offsetHeight - st.stage.offsetHeight;
  const p = clamp((scrollY - top) / span, 0, 1);
  st.p = (scrollY - top) / span;
  st.target = clamp(.14 + p * (st.N - .14 - .26), 0, st.N);
  if (Math.abs(st.target - st.x) > 1.5) st.x = st.target;
}
function stageRender(st) {
  if (st.p < -1 || st.p > 2) return;
  const x = st.x, N = st.N;
  st.devs.forEach((d, k) => {
    const f = x - k;
    let on = f > -.35 && f < 1.3, o = 0, ty = 0, sc = 1, rot = 0;
    if (on) {
      if (f < .2) { const t = eo(clamp((f + .18) / .38, 0, 1)); o = t; ty = (1 - t) * 90; sc = .86 + .14 * t; rot = (1 - t) * -14; }
      else if (f < .82) { o = 1; }
      else { const t = clamp((f - .82) / .22, 0, 1); o = 1 - t; ty = -t * 70; sc = 1 - .08 * t; rot = t * 10; }
      if (k === 0 && f < .2 && x < .2) { o = 1; ty = 0; sc = 1; rot = 0; }
      if (RM) { ty = 0; sc = 1; rot = 0; }
    }
    d.classList.toggle("on", on && o > .001);
    d.style.opacity = o; d.style.transform = `perspective(1200px) translate3d(0,${ty}px,0) scale(${sc}) rotateY(${rot}deg)`;
    const hold = clamp((f - .1) / .7, 0, 1);
    const v = st.vids[k];
    if (v && v.duration && on && !v.seeking) { const t = hold * (v.duration - .05); if (Math.abs(v.currentTime - t) > 1 / 30) v.currentTime = t; }
    const dev = $(".dev", d); if (dev && on) { const n = $$(".fr", dev).length; if (n > 1) setFrame(dev, Math.min(n - 1, Math.floor(hold * n))); }
  });
  st.items.forEach((it, k) => {
    const f = x - k; let on = f > -.3 && f < 1.25, o = 0, ty = 0;
    if (on) {
      if (f < .22) { const t = eo(clamp((f + .12) / .34, 0, 1)); o = t; ty = (1 - t) * 26; }
      else if (f < .78) o = 1;
      else { const t = clamp((f - .78) / .2, 0, 1); o = 1 - t; ty = -t * 18; }
      if (k === 0 && f < .22 && x < .22) { o = 1; ty = 0; }
      if (RM) ty = 0;
    }
    it.classList.toggle("on", on && o > .001); it.style.opacity = o; it.style.transform = `translate3d(0,${ty}px,0)`; it.style.pointerEvents = o > .6 ? "" : "none";
  });
  const k = clamp(Math.round(x - .5), 0, N - 1);
  if (k !== st.last) { st.last = k; st.dots.forEach((b, i) => { b.classList.toggle("on", i === k); b.setAttribute("aria-selected", i === k); }); }
  if (st.bar) st.bar.style.setProperty("--p", clamp(x / N, 0, 1).toFixed(4));
}

/* ---------- capa 3D (home) ---------- */
const hero = $("#hero"), scene = hero && $(".scene", hero), heroDev = $("#heroDev"), heroPh = $("#heroPh"), heroH = $("#heroH"), hws = $$(".hw"), heroV = $("#heroV");
let heroBase = 1;
function layoutHero() { if (!hero) return; const h = heroV.getBoundingClientRect().height; heroBase = clamp(h * .98 / 646, .3, 1); }
function heroTick() {
  if (!hero) { if (navBtn) navBtn.classList.toggle("red", scrollY > 520); return; }
  const span = hero.offsetHeight - scene.offsetHeight, p = clamp(scrollY / span, 0, 1), e = eo(p);
  const mob = innerWidth < 760;
  const ry = RM ? 0 : -16 + 16 * e, rx = RM ? 0 : 9 - 9 * e, sc = heroBase * (1 + (RM ? .25 : mob ? .3 : .45) * e), ty = -e * scene.offsetHeight * (mob ? .18 : .16);
  heroDev.style.transform = `perspective(1400px) translate3d(0,${ty}px,0) rotateY(${ry}deg) rotateX(${rx}deg) scale(${sc})`;
  heroPh.style.transform = `translateX(-50%) scale(${1 - .06 * e})`; heroPh.style.opacity = 1 - clamp((p - .25) / .5, 0, 1);
  const ho = 1 - clamp((p - .08) / .32, 0, 1);
  heroH.style.opacity = ho; heroH.style.transform = `translate3d(0,${-e * 40}px,0)`; heroH.style.visibility = ho < .02 ? "hidden" : "";
  const wo = 1 - clamp((p - .05) / .22, 0, 1);
  hws.forEach((w, i) => { const dir = (i === 1 || i === 2) ? 1 : -1; w.style.transform = `translate3d(${dir * e * 260}px,${e * -60}px,0)`; if (p > .001) w.style.opacity = wo; else w.style.opacity = ""; w.style.visibility = wo < .02 ? "hidden" : ""; });
  if (navBtn) navBtn.classList.toggle("red", scrollY > scene.offsetHeight * .8);
}
if (hero) { setTimeout(() => heroDev.classList.add("in"), 500); hws.forEach((w, i) => setTimeout(() => w.classList.add("in"), 900 + 150 * i)); }

/* ---------- trilho preso (home) ---------- */
const railTrack = $("#railTrack"), railSc = $("#railSc"), railBar = $("#railBar"), tipos = railSc ? $$(".tipo", railSc) : [];
const rail = { x: 0, target: 0, max: 0, left0: 0, c: [], on: () => railTrack && innerWidth > 860 && !RM };
function layoutRail() {
  if (!railTrack) return;
  if (!rail.on()) { railTrack.style.height = ""; railSc.style.transform = ""; return; }
  railSc.style.transform = "";
  rail.max = Math.max(0, railSc.scrollWidth - innerWidth + 40);
  rail.left0 = railSc.getBoundingClientRect().left;
  rail.c = tipos.map(t => t.offsetLeft + t.offsetWidth / 2);
  railTrack.style.height = `calc(100svh + ${Math.round(rail.max * 1.1)}px)`;
}
function railTick() { if (!rail.on()) return; const top = railTrack.getBoundingClientRect().top + scrollY, span = railTrack.offsetHeight - innerHeight; rail.target = clamp((scrollY - top) / span, 0, 1); }
function railRender() {
  if (!rail.on()) return;
  const px = -rail.x * rail.max; railSc.style.transform = `translate3d(${px}px,0,0)`;
  railBar.style.setProperty("--p", rail.x.toFixed(4));
  const cx = innerWidth / 2;
  tipos.forEach((t, i) => { const d = Math.abs((rail.left0 + rail.c[i] + px) - cx) / innerWidth; t.style.setProperty("--s", (1.04 - clamp(d, 0, .5) * .16).toFixed(3)); });
}

/* ---------- "o que faz": item mais perto do centro acende e troca o aparelho ---------- */
const fazs = $$(".faz").map(sec => ({ sec, lis: $$(".fz li", sec), devs: $$(".fzdev", sec), st: $(".faz-st", sec), k: -1 }));
function layoutFaz() { fazs.forEach(f => { if (!f.st) return; const r = f.st.getBoundingClientRect(); f.devs.forEach(d => fitDev($(".fit", d), r.width * .96, r.height * .9)); }); }
function fazTick() {
  const cy = innerHeight / 2;
  fazs.forEach(f => {
    const r = f.sec.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
    let best = 0, bd = 1e9;
    f.lis.forEach((li, i) => { const q = li.getBoundingClientRect(); const d = Math.abs(q.top + q.height / 2 - cy); if (d < bd) { bd = d; best = i; } });
    if (best === f.k) return; f.k = best;
    f.lis.forEach((li, i) => li.classList.toggle("on", i === best));
    const dv = +f.lis[best].dataset.dev || 0, fr = f.lis[best].dataset.fr;
    f.devs.forEach((d, i) => d.classList.toggle("on", i === dv));
    if (fr !== undefined) { const dev = $(".dev", f.devs[dv]); if (dev) setFrame(dev, +fr); }
  });
}
fazs.forEach(f => f.lis.forEach(li => li.addEventListener("click", () => { const q = li.getBoundingClientRect(); scrollBy({ top: q.top + q.height / 2 - innerHeight / 2, behavior: RM ? "instant" : "smooth" }); })));

/* ---------- foto da prova (parallax leve) ---------- */
const provaPh = $("#provaPh");
function provaTick() { if (!provaPh || !$("img", provaPh)) return; const r = provaPh.getBoundingClientRect(); const p = clamp((innerHeight - r.top) / (innerHeight + r.height), 0, 1); $("img", provaPh).style.transform = `scale(1.12) translate3d(0,${RM ? 0 : (p - .5) * -40}px,0)`; }

/* ---------- mouse: brilho do vidro ---------- */
const glasses = $$(".glass"); let mx = -1, my = -1, mouseDirty = false;
if (FINE) document.addEventListener("pointermove", e => { mx = e.clientX; my = e.clientY; mouseDirty = true; start(); }, { passive: true });
function shineTick() {
  if (!mouseDirty) return; mouseDirty = false;
  glasses.forEach(g => { const r = g.getBoundingClientRect(); if (r.bottom < -200 || r.top > innerHeight + 200) return; const s = $(".shine", g); if (!s) return; s.style.transform = `translate3d(${(mx - r.left).toFixed(0)}px,${(my - r.top).toFixed(0)}px,0)`; });
}

/* ---------- loop com fallback ---------- */
let loopOn = false, lastT = 0, raf = 0, fb = 0, idle = 0, lastW = innerWidth;
function schedule() { raf = requestAnimationFrame(loop); clearTimeout(fb); fb = setTimeout(() => { cancelAnimationFrame(raf); loop(performance.now()); }, 80); }
function start() { if (loopOn) return; loopOn = true; lastT = performance.now(); idle = 0; schedule(); }
function loop(now) {
  clearTimeout(fb);
  const dt = Math.min(64, now - lastT || 16); lastT = now;
  const a = TAU ? 1 - Math.exp(-dt / TAU) : 1;
  if (dirty) { stages.forEach(stageTick); railTick(); heroTick(); litTick(); provaTick(); fazTick(); dirty = false; }
  let busy = false;
  stages.forEach(st => { const d = st.target - st.x; if (Math.abs(d) > .0006) { st.x += d * a; busy = true; } else st.x = st.target; stageRender(st); });
  if (railTrack) { const d = rail.target - rail.x; if (Math.abs(d) > .0006) { rail.x += d * a; busy = true; } else rail.x = rail.target; railRender(); }
  shineTick();
  if (busy) idle = 0; else idle += dt;
  if (busy || idle < 200) schedule(); else loopOn = false;
}
addEventListener("scroll", () => { dirty = true; start(); }, { passive: true });
addEventListener("resize", () => { if (innerWidth !== lastW) { lastW = innerWidth; layoutHero(); layoutStages(); layoutRail(); layoutFaz(); } dirty = true; start(); });
document.addEventListener("visibilitychange", () => { if (!document.hidden) { dirty = true; start(); } });

/* ---------- preço por faturamento ---------- */
const TIERS = [["até R$ 50 mil",342,57],["de R$ 50 a 100 mil",456,86],["de R$ 100 a 200 mil",571,171],["de R$ 200 a 300 mil",799,228],["de R$ 300 a 400 mil",1030,228],["acima de R$ 400 mil",1144,228]];
const seg = $("#seg");
if (seg) {
  const pSys = $("#pSys"), pFood = $("#pFood"), fat = $("#fat");
  const brl = v => "R$ " + v.toLocaleString("pt-BR");
  const setPrice = (el, v) => { el._v = v; el.innerHTML = brl(v) + "<em>/mês</em>"; };
  const tween = (el, to) => { cancelAnimationFrame(el._raf); const from = el._v ?? to; const t0 = performance.now(); (function f(now) { const p = eo(clamp((now - t0) / 300, 0, 1)); setPrice(el, Math.round(from + (to - from) * p)); if (p < 1) el._raf = requestAnimationFrame(f); })(t0); };
  pSys._v = 571; pFood._v = 171;
  seg.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; $$("button", seg).forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-selected", x === b); }); const t = TIERS[+b.dataset.i]; fat.textContent = "faturamento " + t[0]; RM ? (setPrice(pSys, t[1]), setPrice(pFood, t[2])) : (tween(pSys, t[1]), tween(pFood, t[2])); });
}

/* ---------- formulário de contato: envia para /api/leads, com o WhatsApp como saída ---------- */
const form = $("#leadForm");
if (form) {
  const msg = $(".msg", form);
  form.addEventListener("submit", async e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(form).entries());
    const body = { name: d.name, email: d.email, whatsapp: d.whatsapp, restaurantName: d.restaurantName, monthlyRevenue: d.monthlyRevenue, cityState: d.cityState, source: "site", privacyAccepted: true };
    msg.textContent = "Enviando…";
    try {
      const r = await fetch("/api/leads", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      if (!r.ok) throw new Error(r.status);
      msg.textContent = "Recebido. Um consultor do VUCA fala com você hoje.";
      form.reset();
    } catch (_) {
      msg.innerHTML = `Não deu para enviar daqui. <a class="lnk red" style="min-height:0" href="https://wa.me/5562998021164?text=${encodeURIComponent(`Olá! Sou ${d.name}, do ${d.restaurantName} (${d.cityState}). Quero agendar uma demonstração do VUCA.`)}" target="_blank" rel="noopener">Mandar pelo WhatsApp<span class="ms">chevron_right</span></a>`;
    }
  });
}

/* ---------- início ---------- */
function boot() { layoutHero(); layoutStages(); layoutRail(); layoutFaz(); dirty = true; start(); }
if (document.fonts && document.fonts.ready) document.fonts.ready.then(boot); boot();
addEventListener("load", boot);
})();
