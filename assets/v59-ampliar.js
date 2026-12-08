/* v59: toque na tela de qualquer aparelho para abrir a print (ou o vídeo) em tamanho grande.
   Usa delegação no documento, assim vale também para os slides que os carrosséis clonam. */
(() => {
  const cx = document.createElement("div");
  cx.className = "v59-cx"; cx.setAttribute("role", "dialog"); cx.setAttribute("aria-modal", "true"); cx.setAttribute("aria-label", "Tela ampliada"); cx.hidden = true;
  cx.innerHTML = '<button class="v59-x" type="button" aria-label="Fechar"><span class="ms">close</span></button><figure class="v59-f"></figure>';
  document.body.appendChild(cx);
  const fig = cx.querySelector(".v59-f"), fecha = cx.querySelector(".v59-x");
  let volta = null, x0 = 0, y0 = 0;
  const tela = t => { const s = t && t.closest && t.closest(".dv-s"); return s && !cx.contains(s) && s.querySelector("img,video") ? s : null; };
  const fechar = () => { cx.hidden = true; fig.replaceChildren(); document.documentElement.classList.remove("v59-on"); if (volta) volta.focus({ preventScroll: true }); };
  const abrir = s => {
    const m = s.querySelector("img,video"); volta = s;
    let el;
    if (m.tagName === "VIDEO") {
      el = document.createElement("video");
      el.muted = true; el.loop = true; el.autoplay = true; el.playsInline = true; el.controls = true;
      const src = m.currentSrc || (m.querySelector("source") || {}).src; if (src) el.src = src;
      if (m.poster) el.poster = m.poster;
    } else { el = document.createElement("img"); el.src = m.currentSrc || m.src; el.alt = m.alt || ""; }
    fig.replaceChildren(el);
    const txt = (m.getAttribute("alt") || "").trim();
    if (txt) { const c = document.createElement("figcaption"); c.textContent = txt; fig.appendChild(c); }
    cx.hidden = false; document.documentElement.classList.add("v59-on"); fecha.focus({ preventScroll: true });
    if (el.play) el.play().catch(() => {});
  };
  document.querySelectorAll(".dv-s").forEach(s => { if (s.querySelector("img,video")) { s.tabIndex = 0; s.setAttribute("role", "button"); s.setAttribute("aria-label", "Ampliar a tela"); } });
  document.addEventListener("pointerdown", e => { x0 = e.clientX; y0 = e.clientY; }, true);
  document.addEventListener("click", e => {
    const s = tela(e.target); if (!s) return;
    e.preventDefault(); e.stopPropagation();
    if (Math.abs(e.clientX - x0) > 8 || Math.abs(e.clientY - y0) > 8) return; // foi arrasto do carrossel
    abrir(s);
  }, true);
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && !cx.hidden) { fechar(); return; }
    const s = (e.key === "Enter" || e.key === " ") && tela(e.target);
    if (s && e.target === s) { e.preventDefault(); abrir(s); }
  });
  fecha.addEventListener("click", fechar);
  cx.addEventListener("click", e => { if (e.target === cx || e.target === fig) fechar(); });
})();
