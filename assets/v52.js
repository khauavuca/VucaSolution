/* v5.2: aparelho em tela cheia (clicou, abre no centro com um X discreto) */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia("(prefers-reduced-motion:reduce)").matches;
const fire = () => dispatchEvent(new Event("resize"));

const SEL = ".dm-stage .dev, .oi-dev .dev, .vw-stage .dev, .hw-f .dev, [data-full] .dev";
let ov = null, box = null, ph = null, saved = null, last = null, busy = false;
const build = () => {
  ov = document.createElement("div"); ov.className = "devfull"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "Aparelho em tela cheia");
  ov.innerHTML = '<div class="df-bg"></div><div class="df-box"></div><button type="button" class="df-x" aria-label="Fechar"><span class="ms">close</span></button>';
  document.body.appendChild(ov);
  $(".df-bg", ov).addEventListener("click", close); $(".df-x", ov).addEventListener("click", close);
  $(".df-box", ov).addEventListener("click", e => { if (!e.target.closest(".dev")) close(); });
};
function open(b) {
  if (busy || box) return; if (!ov) build(); busy = true; box = b; last = document.activeElement;
  const r = b.getBoundingClientRect();
  ph = document.createElement("div"); ph.className = b.className + " df-ph"; ph.style.cssText = b.style.cssText;
  if (getComputedStyle(b).position !== "absolute") { ph.style.width = r.width + "px"; ph.style.height = r.height + "px"; }
  saved = { max: b.dataset.max, crop: b.dataset.crop };
  b.dataset.max = "4"; delete b.dataset.crop;
  { const t = $(".dev-totem", b); saved.hd = t && !t.classList.contains("hd") ? t : null; if (saved.hd) t.classList.add("hd"); }
  b.replaceWith(ph); $(".df-box", ov).appendChild(b);
  document.documentElement.classList.add("df-lock");
  fire(); requestAnimationFrame(() => { ov.classList.add("on"); fire(); });
  $$("video", b).forEach(v => { const p = v.play(); if (p && p.catch) p.catch(() => {}); });
  setTimeout(() => { busy = false; $(".df-x", ov).focus({ preventScroll: true }); fire(); }, RM ? 0 : 380);
}
function close() {
  if (!box || busy) return; busy = true; ov.classList.remove("on");
  setTimeout(() => {
    const b = box; box = null; ph.replaceWith(b); ph = null;
    if (saved.max != null) b.dataset.max = saved.max; else delete b.dataset.max;
    if (saved.crop != null) b.dataset.crop = saved.crop;
    if (saved.hd) saved.hd.classList.remove("hd");
    document.documentElement.classList.remove("df-lock"); fire(); busy = false;
    if (last && last.focus) last.focus({ preventScroll: true });
  }, RM ? 0 : 300);
}
/* o primeiro toque abre; dentro da tela cheia, o aparelho funciona normal */
document.addEventListener("click", e => {
  if (box) return;
  const d = e.target.closest(SEL); if (!d || e.target.closest(".devfull, .cbs, [data-nofull]")) return;
  const intro = d.closest("[data-intro]"); if (intro && !intro.classList.contains("ready")) return;
  const b = d.closest(".fitbox"); if (!b) return;
  e.preventDefault(); e.stopPropagation(); open(b);
}, true);
addEventListener("keydown", e => { if (e.key === "Escape" && box) close(); });
window.vucaFull = { open, close };
})();

/* capítulos presos: a rolagem troca o tema, o fundo alterna, os números contam e as etiquetas se acendem sozinhas */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia("(prefers-reduced-motion:reduce)").matches;
const nf = (v, d) => v.toLocaleString("pt-BR", { minimumFractionDigits: d, maximumFractionDigits: d });
const count = el => { if (el._done) return; el._done = 1; const to = +el.dataset.to, d = +el.dataset.dec || 0, f = v => el.dataset.pre + nf(v, d) + el.dataset.suf;
  if (RM) { el.textContent = f(to); return; } const t0 = performance.now();
  const st = t => { const p = Math.min(1, (t - t0) / 1300), e = 1 - Math.pow(1 - p, 4); el.textContent = f(d ? to * e : Math.round(to * e)); if (p < 1) requestAnimationFrame(st); }; requestAnimationFrame(st); };
window.vucaCount = count;
$$("[data-chap]").forEach(s => {
  const cs = $$(".ch", s), n = cs.length; let cur = -1, tm = 0;
  const tag = (ch, t) => { $$(".ch-tag", ch).forEach(x => x.classList.toggle("on", x === t)); $(".ch-d", ch).innerHTML = `${t.dataset.d} <a href="${t.dataset.h}">${t.dataset.l}</a>`; };
  const auto = () => { clearInterval(tm); const ch = cs[cur]; if (!ch || ch._user || RM) return; const ts = $$(".ch-tag", ch); let k = Math.max(0, ts.findIndex(x => x.classList.contains("on")));
    tm = setInterval(() => { k = (k + 1) % ts.length; tag(ch, ts[k]); }, 3200); };
  const set = k => { if (k === cur) return; cur = k; cs.forEach((c, j) => c.classList.toggle("on", j === k));
    s.dataset.tone = cs[k].classList.contains("t-light") ? "light" : "dark";
    $$(".ch-n", cs[k]).forEach(count); const t0 = $(".ch-tag.on", cs[k]) || $(".ch-tag", cs[k]); if (t0) tag(cs[k], t0); auto(); };
  const on = () => { const r = s.getBoundingClientRect(), H = s.offsetHeight - innerHeight; if (H <= 0) return set(0);
    const p = Math.min(.999, Math.max(0, -r.top / H)); set(Math.floor(p * n)); };
  s.addEventListener("click", e => { const t = e.target.closest(".ch-tag"); if (!t) return; const ch = t.closest(".ch"); ch._user = 1; clearInterval(tm); tag(ch, t); });
  addEventListener("scroll", () => requestAnimationFrame(on), { passive: true }); addEventListener("resize", on); on();
});

/* Perguntas: o Vuquinha responde com as respostas da página; o que ele não sabe vai para o WhatsApp */
$$("[data-faq2]").forEach(s => {
  const data = JSON.parse(($("#faqData") || {}).textContent || "[]"), av = $(".f2-av", s), ch = $(".f2-chat", s), log = $(".f2-log", s), form = $("form", ch), inp = $("input", form);
  const wa = ($('a[href*="wa.me/"]') || {}).href || "contato.html";
  const nz = t => t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9 ]/g, " ");
  const STOP = new Set("a o e de da do das dos que no na nos nas um uma para pra com se eu meu minha vou ter vai tem por isso como qual quanto e ou mas nao sim".split(" "));
  const words = t => nz(t).split(/\s+/).filter(w => w.length > 2 && !STOP.has(w));
  const idx = data.map(([q, a]) => new Set(words(q + " " + a)));
  const say = (cls, html) => { const d = document.createElement("div"); d.className = cls; d.innerHTML = html; log.appendChild(d); log.scrollTop = log.scrollHeight; return d; };
  const reply = q => { say("q", q.replace(/[<>&]/g, "")); const t = say("a", "…");
    const ws = words(q); let best = -1, sc = 0; idx.forEach((set, i) => { const n = ws.filter(w => set.has(w) || [...set].some(x => x.startsWith(w.slice(0, 5)))).length; if (n > sc) { sc = n; best = i; } });
    setTimeout(() => { t.innerHTML = sc >= 1 && best >= 0 ? data[best][1] : `Essa eu passo para o time, que responde rapidinho: <a href="${wa}" target="_blank" rel="noopener">falar no WhatsApp</a>.`; log.scrollTop = log.scrollHeight; }, RM ? 100 : 750); };
  av.addEventListener("click", () => { if (ch.hidden) { ch.hidden = false; say("a", "Oi! Eu sou o Vuquinha. Pode perguntar do seu jeito, tipo: <b>funciona sem internet?</b>"); } inp.focus({ preventScroll: false }); });
  form.addEventListener("submit", e => { e.preventDefault(); const q = inp.value.trim(); if (!q) return; inp.value = ""; reply(q); });
});

/* A casa inteira no celular: a rolagem troca a tela real do app e acende o tópico */
$$("[data-a2]").forEach(s => {
  const ls = $$(".a2-steps li", s), fr = $$(".a2-dev .fr", s), n = ls.length; let cur = 0;
  const set = k => { if (k === cur) return; cur = k; ls.forEach((l, j) => l.classList.toggle("on", j === k)); fr.forEach((f, j) => f.classList.toggle("on", j === k)); };
  const on = () => { const r = s.getBoundingClientRect(), H = s.offsetHeight - innerHeight; if (H <= 0) return; set(Math.floor(Math.min(.999, Math.max(0, -r.top / H)) * n)); };
  ls.forEach((l, k) => l.addEventListener("click", () => { const H = s.offsetHeight - innerHeight; scrollTo({ top: s.getBoundingClientRect().top + scrollY + H * (k + .5) / n, behavior: RM ? "auto" : "smooth" }); }));
  addEventListener("scroll", () => requestAnimationFrame(on), { passive: true }); addEventListener("resize", on); on();
});

/* um menu só: quando o menu da frente (ou a barra da página) prende no topo, o menu principal sobe e ele assume */
{
  const subs = $$("[data-cpi], .secnav");
  if (subs.length) {
    const marks = subs.map(el => { const m = document.createElement("div"); m.className = "sub-mark"; m.setAttribute("aria-hidden", "true"); el.parentNode.insertBefore(m, el); return m; });
    const chk = () => { const on = marks.some(m => m.getBoundingClientRect().top < 72) && scrollY > 120; document.documentElement.classList.toggle("sub-on", on); };
    addEventListener("scroll", () => requestAnimationFrame(chk), { passive: true }); addEventListener("resize", chk); chk();
  }
}

/* família: o trilho anda de lado enquanto a página desce (telas largas); no celular, arrasta com o dedo */
$$("[data-famp]").forEach(s => {
  const pin = $(".cfp-pin", s), vp = $(".cf-vp", s), tr = $(".cf-track", s), bar = $(".cfp-bar i", s);
  let dist = 0;
  const size = () => { const wide = innerWidth > 900 && !RM; s.classList.toggle("pinned", wide);
    if (!wide) { s.style.height = ""; tr.style.transform = ""; return; }
    dist = Math.max(0, tr.scrollWidth - vp.clientWidth); s.style.height = (pin.offsetHeight + dist * 1.1) + "px"; on(); };
  const on = () => { if (!s.classList.contains("pinned")) return; const r = s.getBoundingClientRect(), H = s.offsetHeight - pin.offsetHeight; const p = H > 0 ? Math.min(1, Math.max(0, -r.top / H)) : 0;
    tr.style.transform = `translate3d(${-Math.round(p * dist)}px,0,0)`; if (bar) bar.style.transform = `scaleX(${p.toFixed(4)})`; };
  addEventListener("scroll", () => requestAnimationFrame(on), { passive: true }); addEventListener("resize", size); addEventListener("load", size); size(); setTimeout(size, 600);
});
})();

/* v5.2: páginas de função — no fim da abertura o aparelho cresce até encostar no título; o "Por dentro" sem vão acima e abaixo do aparelho */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
$$(".opx .op-intro").forEach(sec => {
  const st = $(".oi-st", sec), od = $(".oi-dev", sec), tx = $(".oi-tx", sec); if (!st || !od || !tx) return;
  const calc = () => {
    if (innerWidth <= 900) { od.classList.remove("fx"); return; }
    const prev = od.style.transform; od.style.transform = "translate(-50%,0)";
    const d = $(".fitbox .dev", od) || $(".op-photo", od) || od, sr = st.getBoundingClientRect(), r = d.getBoundingClientRect();
    od.style.transform = prev; if (!r.height) return;
    const Y0 = od.offsetTop, T0 = r.top - sr.top, A = tx.offsetTop + tx.offsetHeight + 22, B = st.clientHeight - Math.max(14, innerHeight * .02);
    const fb = $(".fitbox", od), crop = (fb && +fb.dataset.crop) || (od.classList.contains("op-k-totem") ? .8 : 1);
    const s = Math.min(1.15, (B - A) / (r.height * crop)), ty = A - Y0 - (T0 - Y0) * s;
    od.style.setProperty("--d3y", ty.toFixed(1) + "px"); od.style.setProperty("--d3k", (1 - s).toFixed(4)); od.classList.add("fx");
  };
  addEventListener("resize", () => setTimeout(calc, 80)); addEventListener("load", () => setTimeout(calc, 120));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => setTimeout(calc, 60));
  setTimeout(calc, 300); setTimeout(calc, 1400);
});
$$(".vw-box").forEach(box => {
  const stg = $(".vw-stage", box), side = $(".vw-side", box); if (!stg) return;
  let busy = false;
  const calc = () => {
    if (busy) return; busy = true;
    if (innerWidth <= 900) { box.style.height = ""; box.classList.remove("fx"); busy = false; return; }
    box.style.height = ""; box.classList.remove("fx"); dispatchEvent(new Event("resize"));
    requestAnimationFrame(() => {
      const H = box.clientHeight; let need = 0;
      $$(".hw-f", stg).forEach(f => { const d = $(".dev", f) || $("img", f); if (d) need = Math.max(need, d.getBoundingClientRect().height); });
      const pills = side ? side.offsetHeight + 40 : 0, h = Math.ceil(Math.max(need / .96 + 6, pills, 420));
      if (need && h < H - 24) { box.style.height = h + "px"; box.classList.add("fx"); dispatchEvent(new Event("resize")); }
      setTimeout(() => { busy = false; }, 200);
    });
  };
  let t = 0; const q = () => { clearTimeout(t); t = setTimeout(calc, 250); };
  addEventListener("load", q); if (document.fonts && document.fonts.ready) document.fonts.ready.then(q);
  let w = innerWidth; addEventListener("resize", () => { if (!busy && innerWidth !== w) { w = innerWidth; q(); } });
  setTimeout(calc, 900);
});
})();

/* v5.3: capa do meio do turno: os quatro temas levam direto ao capítulo; a foto aproxima com a rolagem */
(() => {
const cap = document.querySelector(".turno-cap"), ch = document.querySelector("[data-chap]"); if (!cap || !ch) return;
const n = ch.querySelectorAll(".ch").length;
cap.querySelectorAll("[data-j]").forEach(b => b.addEventListener("click", () => {
  const k = +b.dataset.j, span = ch.offsetHeight - innerHeight;
  scrollTo({ top: Math.round(ch.getBoundingClientRect().top + scrollY + (n > 1 ? span * (k + .35) / n : 0)), behavior: "smooth" });
}));
const box = cap.querySelector(".tcap"); if (!box || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
const on = () => { const r = cap.getBoundingClientRect(), p = Math.max(0, Math.min(1, 1 - r.top / innerHeight)); box.style.setProperty("--p", p.toFixed(3)); };
addEventListener("scroll", () => requestAnimationFrame(on), { passive: true }); on();
})();

/* v5.4: nas páginas de frente e de função, o ícone da frente aparece em destaque em cima de cada seção grande */
(() => {
const m = document.querySelector("main.op9"); if (!m) return;
const src = m.querySelector(".cp-hero .oi-ic .tile, .oi-name .oi-ic .tile"); if (!src) return;
m.querySelectorAll(".s5 .s5-tx").forEach(tx => { if (tx.querySelector(".s5-ic")) return;
  const w = document.createElement("span"); w.className = "s5-ic"; w.setAttribute("aria-hidden", "true"); w.appendChild(src.cloneNode(true));
  tx.insertBefore(w, tx.firstElementChild); });
})();
