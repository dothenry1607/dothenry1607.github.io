// Portfolio interactions. Vanilla JS, no dependencies. Every section reads without this file.
// One motion vocabulary: things rise in (14px fade), media wipes in from the right. Nothing else.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const hover = matchMedia("(hover: hover) and (pointer: fine)").matches;

/* ---------- Video: muted loops play while visible; every player has a pause button ---------- */
const box = (v) => v.closest("[data-vbox]");
const isPaused = (v) => box(v) && box(v).dataset.paused === "true";
function setPaused(b, p) {
  b.dataset.paused = p; const btn = $(".vctl", b);
  if (btn) { btn.setAttribute("aria-pressed", p); btn.setAttribute("aria-label", p ? "Play video" : "Pause video"); btn.textContent = p ? "▶" : "❚❚"; }
}
function tryPlay(v) {
  if (isPaused(v)) return;
  v.muted = true;
  const pr = v.play();
  if (pr) pr.catch(() => { if (box(v)) setPaused(box(v), true); }); // autoplay refused: show a Play button instead
}
const vidIO = new IntersectionObserver((entries) => {
  for (const { target: v, isIntersecting } of entries) {
    if (isIntersecting) {
      if (!v.getAttribute("src") && v.dataset.src) v.src = v.dataset.src;
      if (v.loop) tryPlay(v);
    } else v.pause();
  }
}, { threshold: 0.2 });
const watchVideo = (v) => { v.muted = true; vidIO.observe(v); };
$$("[data-vbox]").forEach((b) => {
  const btn = document.createElement("button");
  btn.className = "vctl"; btn.type = "button"; b.append(btn); setPaused(b, false);
  btn.addEventListener("click", () => {
    const p = b.dataset.paused !== "true"; setPaused(b, p);
    $$("video", b).forEach((v) => (p ? v.pause() : tryPlay(v)));
  });
});

/* ---------- Header: solid bar, active section ---------- */
const header = $(".site-header"), ind = $(".nav-ind"), navLinks = $$(".site-header nav a");
addEventListener("scroll", () => header.classList.toggle("solid", scrollY > 40), { passive: true });
function markNav(id) {
  navLinks.forEach((a) => a.classList.toggle("on", a.hash === "#" + id));
  const on = navLinks.find((a) => a.hash === "#" + id && a.offsetWidth);
  if (!on) { ind.style.opacity = 0; return; }
  ind.style.opacity = 1; ind.style.width = on.offsetWidth + "px"; ind.style.transform = `translateX(${on.offsetLeft}px)`;
}
const navMap = { top: "", work: "work", fragmental: "work", thinking: "thinking", ravager: "ravager", dpg: "work", life: "life", contact: "contact" };
const secIO = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && markNav(navMap[e.target.id])), { rootMargin: "-45% 0px -50% 0px" });
$$("main > section[id]").forEach((s) => secIO.observe(s));

/* ---------- Reveal ---------- */
const revIO = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); revIO.unobserve(e.target); } }), { threshold: 0.1 });
$$(".index, .frag-head, .vision, .fx, .invest, .diagram, .rav-grid, .dpg-grid, .life-grid, .contact-grid, .section h2:not(.sr)").forEach((el) => { el.classList.add("reveal"); revIO.observe(el); });

/* ---------- Hero: windows into the rest of my life ---------- */
(function glimpses() {
  const wins = $$(".win"), line = $(".glimpse-line");
  let active = null;
  function set(w) {
    if (w === active) return;
    active = w;
    wins.forEach((x) => { x.classList.toggle("on", x === w); x.setAttribute("aria-pressed", x === w); });
    line.innerHTML = w ? w.dataset.line : "";
    wins.forEach((x) => {
      const v = $("video", x); if (!v) return;
      if (x === w) {
        if (!v.getAttribute("src")) { v.src = v.dataset.src; v.addEventListener("loadeddata", () => v.classList.add("ready"), { once: true }); }
        v.play().catch(() => {});
      } else v.pause();
    });
  }
  wins.forEach((w) => {
    w.setAttribute("aria-pressed", "false");
    w.addEventListener("click", () => set(w));
    w.addEventListener("focus", () => set(w));
    if (hover) w.addEventListener("pointerenter", () => set(w));
  });
  // Keep the line readable while the pointer travels from a window to its link.
  if (hover) $(".glimpses").addEventListener("pointerleave", () => setTimeout(() => { if (!$(".glimpses").matches(":hover, :focus-within")) set(null); }, 900));
})();

/* ---------- Fragmental: system explorer ---------- */
(function explorer() {
  const tabs = $$(".fx-tabs [role=tab]"), panels = $$(".sys"), stage = $(".fx-stage");
  const holder = $(".stage-media", stage), cap = $(".stage-cap", stage);
  let current = "";
  function show(src, caption) {
    cap.textContent = caption || "";
    if (!src || src === current) return;
    current = src;
    const isVid = src.endsWith(".mp4");
    const el = document.createElement(isVid ? "video" : "img");
    el.className = "enter";
    if (isVid) Object.assign(el, { muted: true, loop: true, playsInline: true, preload: "auto" });
    else el.alt = caption || "";
    if (isVid) el.setAttribute("aria-label", caption || "");
    const ready = () => {
      if (current !== src) return;
      holder.append(el);
      requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add("go")));
      setTimeout(() => [...holder.children].forEach((c) => c !== el && c.remove()), 750);
      if (isVid) tryPlay(el);
    };
    el.addEventListener(isVid ? "loadeddata" : "load", ready, { once: true });
    el.src = src;
  }
  panels.forEach((p) => {
    const items = $$(".steps > li", p);
    const nav = document.createElement("div");
    nav.className = "step-nav"; nav.setAttribute("role", "tablist"); nav.setAttribute("aria-label", "Stages");
    const bar = document.createElement("span"); bar.className = "bar"; nav.append(bar);
    items.forEach((li, i) => {
      const b = document.createElement("button");
      b.className = "step-btn"; b.setAttribute("role", "tab"); b.textContent = $("h4", li).textContent;
      b.addEventListener("click", () => goStep(p, i));
      b.addEventListener("keydown", (e) => {
        const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (d) { e.preventDefault(); const n = (i + d + items.length) % items.length; goStep(p, n); nav.children[n + 1].focus(); }
      });
      nav.append(b);
    });
    $(".steps", p).before(nav);
  });
  function goStep(p, i) {
    const items = $$(".steps > li", p), btns = $$(".step-btn", p);
    items.forEach((li, k) => li.classList.toggle("on", k === i));
    btns.forEach((b, k) => { b.setAttribute("aria-selected", k === i); b.tabIndex = k === i ? 0 : -1; b.classList.toggle("done", k < i); });
    $(".step-nav .bar", p).style.width = `${(i / (items.length - 1)) * 75}%`;
    show(items[i].dataset.media, items[i].dataset.cap);
  }
  function select(sys, focus) {
    tabs.forEach((t) => { const on = t.dataset.sys === sys; t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1; if (on && focus) t.focus(); });
    panels.forEach((p) => p.classList.toggle("on", p.dataset.sys === sys));
    goStep(panels.find((x) => x.dataset.sys === sys), 0);
  }
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => select(t.dataset.sys));
    t.addEventListener("keydown", (e) => {
      const d = ["ArrowDown", "ArrowRight"].includes(e.key) ? 1 : ["ArrowUp", "ArrowLeft"].includes(e.key) ? -1 : 0;
      if (d) { e.preventDefault(); select(tabs[(i + d + tabs.length) % tabs.length].dataset.sys, true); }
    });
  });
  // Load stage media only once the explorer is near; pause it off-screen.
  new IntersectionObserver(([e], io) => { if (e.isIntersecting) { select("combat"); io.disconnect(); } }, { rootMargin: "300px" }).observe(stage);
  new IntersectionObserver(([e]) => { const v = $("video", holder); if (v) e.isIntersecting ? tryPlay(v) : v.pause(); }).observe(stage);
})();

/* ---------- How I think: investigation stages ---------- */
(function invest() {
  const steps = $$(".chain li"), cards = $$(".ivc"), vid = $(".iv-media video");
  let loaded = false;
  // The climb clip follows the stage: each stage shows a later moment of the climb.
  function seek(i) {
    if (!loaded) { vid.preload = "auto"; vid.src = vid.dataset.src; loaded = true; vid.addEventListener("loadedmetadata", () => seek(i), { once: true }); return; }
    if (vid.duration) vid.currentTime = (i / (steps.length - 1)) * (vid.duration - 0.1);
  }
  function go(i, focus) {
    steps.forEach((s, k) => { s.setAttribute("aria-selected", k === i); s.tabIndex = k === i ? 0 : -1; s.classList.toggle("done", k < i); });
    cards.forEach((c, k) => c.classList.toggle("on", k === i));
    if (focus) steps[i].focus();
    if (loaded || i) seek(i);
  }
  steps.forEach((s, i) => {
    s.addEventListener("click", () => go(i));
    s.addEventListener("keydown", (e) => {
      const d = ["ArrowDown", "ArrowRight"].includes(e.key) ? 1 : ["ArrowUp", "ArrowLeft"].includes(e.key) ? -1 : 0;
      if (d) { e.preventDefault(); go((i + d + steps.length) % steps.length, true); }
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(i); }
    });
  });
  new IntersectionObserver(([e], io) => { if (e.isIntersecting) { seek(0); io.disconnect(); } }, { rootMargin: "200px" }).observe(vid);
  go(0);
})();

/* ---------- How I think: hit pipeline ---------- */
(function combat() {
  const nodes = $$(".nodes li"), out = $(".dg-out"), btns = $$(".dg-run button");
  const outcome = {
    hit: { text: "<b>Hit.</b> Damage and hitstun. The server announces the reaction; every client plays it. Hit effects fire from the confirmed result.", skip: [] },
    block: { text: "<b>Blocked.</b> No health damage. Posture drains and its regeneration waits. At zero: Guard Break, a short stun.", skip: [] },
    parry: { text: "<b>Parried.</b> Inside the parry window the attacker staggers instead. Posture is untouched.", skip: [] },
    dodge: { text: "<b>Dodged.</b> Dash invulnerability skips the hit entirely: no damage, no stun, no hit effects.", skip: ["effect", "fx"] },
  };
  let timers = [];
  nodes.forEach((li) => ["pointerenter", "focus", "click"].forEach((ev) => li.addEventListener(ev, () => { if (!timers.length) out.innerHTML = `<b>${$("b", li).textContent}.</b> ${li.dataset.tip}`; })));
  btns.forEach((b) => b.addEventListener("click", () => {
    timers.forEach(clearTimeout); timers = [];
    const o = outcome[b.dataset.out];
    btns.forEach((x) => x.setAttribute("aria-pressed", x === b));
    nodes.forEach((n) => n.classList.remove("lit", "dim"));
    $$(".outs em").forEach((e) => e.classList.remove("lit"));
    const step = reduced ? 0 : 140;
    nodes.forEach((n, i) => timers.push(setTimeout(() => {
      n.classList.add(o.skip.includes(n.dataset.n) ? "dim" : "lit");
      if (n.dataset.n === "resolve") $(`.outs em[data-o="${b.dataset.out}"]`).classList.add("lit");
      if (i === nodes.length - 1) { out.innerHTML = o.text; timers = []; }
    }, i * step)));
    out.textContent = "Tracing…";
  }));
})();

/* ---------- Ravager: animation picker ---------- */
(function ravager() {
  const vid = $(".rav-video"), name = $(".rav-name"), src = $(".rav-src"), btns = $$(".anim-pick button");
  watchVideo(vid);
  btns.forEach((b, i) => {
    b.addEventListener("click", () => {
      btns.forEach((x) => x.setAttribute("aria-checked", x === b));
      name.textContent = b.textContent; src.textContent = b.dataset.srcName;
      vid.src = b.dataset.clip;
      tryPlay(vid);
    });
    b.addEventListener("keydown", (e) => {
      const d = ["ArrowRight", "ArrowDown"].includes(e.key) ? 1 : ["ArrowLeft", "ArrowUp"].includes(e.key) ? -1 : 0;
      if (d) { e.preventDefault(); const n = btns[(i + d + btns.length) % btns.length]; n.focus(); n.click(); }
    });
  });
})();

/* ---------- Outside the code: muted preview, sound only on request ---------- */
(function piano() {
  const fig = $(".piano"), loop = $(".piano-loop"), btn = $(".play-full");
  watchVideo(loop);
  btn.addEventListener("click", () => {
    const full = document.createElement("video");
    Object.assign(full, { src: "media/video/piano-full.mp4", controls: true, playsInline: true, preload: "auto", poster: "media/img/piano.webp" });
    full.setAttribute("aria-label", "Call of Silence, full performance");
    vidIO.unobserve(loop); loop.replaceWith(full); $(".vctl", fig)?.remove();
    fig.classList.add("playing");
    full.play().catch(() => {});
    full.focus();
  });
})();

/* ---------- Concept art: view large in place; click anywhere or Esc to close ---------- */
(function lightbox() {
  const dlg = document.createElement("dialog");
  dlg.className = "lightbox"; dlg.setAttribute("aria-label", "Concept art");
  dlg.innerHTML = '<img alt=""><p></p><button type="button" class="lb-close" aria-label="Close">×</button>';
  document.body.append(dlg);
  const img = $("img", dlg), cap = $("p", dlg);
  $$(".art a").forEach((a) => a.addEventListener("click", (e) => {
    if (!dlg.showModal) return;
    e.preventDefault();
    const t = $("img", a);
    img.src = a.href; img.alt = t.alt; cap.textContent = t.alt.replace(/^Concept art: /, "Concept art · ");
    dlg.showModal();
  }));
  dlg.addEventListener("click", () => dlg.close()); // any click (image, backdrop, ×) closes
  dlg.addEventListener("close", () => img.removeAttribute("src"));
})();

/* ---------- Scroll motion: the hero is covered by the page; media wipes up into view ---------- */
(function scrollMotion() {
  const wipes = $$(".art li, .fx-stage, .iv-media, .rav-stage, .terminal, .life-grid > figure, .index li, .more-body .strip");
  wipes.forEach((el, i) => { el.classList.add("wipe"); el.style.setProperty("--d", `${(i % 4) * 90}ms`); });
  // Observe each wipe's parent: a fully clipped element never counts as visible.
  const byParent = new Map();
  wipes.forEach((el) => { const p = el.parentElement; if (!byParent.has(p)) byParent.set(p, []); byParent.get(p).push(el); });
  const wIO = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { byParent.get(e.target).forEach((el) => el.classList.add("in")); wIO.unobserve(e.target); } }), { threshold: 0.1 });
  byParent.forEach((_, p) => wIO.observe(p));
  const hero = $(".hero"), par = $$(".art img, .piano-frame video");
  let ticking = false;
  function frame() {
    ticking = false;
    const p = Math.min(1, Math.max(0, scrollY / innerHeight));
    hero.style.setProperty("--cover", p.toFixed(3));
    if (reduced) return; // no parallax drift with reduced motion
    for (const el of par) {
      if (!el.isConnected) continue; // the piano preview is swapped out once "Listen" is pressed
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) continue;
      const k = (r.top + r.height / 2 - innerHeight / 2) / innerHeight; // -1..1 around centre
      el.style.transform = `translateY(${(k * -24).toFixed(1)}px) scale(1.06)`;
    }
  }
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  frame();
})();

/* ---------- Misc ---------- */
$("#year").textContent = new Date().getFullYear();
