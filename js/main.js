/* ==========================================================
   Yashraj Chavan, portfolio — "Proof sheet"
   ----------------------------------------------------------
   CONTACT: the WhatsApp number and email the contact form and Ink Lab write to.
   ========================================================== */
const CONTACT = {
  whatsapp: "918779414176",
  email: "yashrajchavan5143@gmail.com",
  subject: "Website enquiry",
};
const STRATA_URL = "https://strata-atelier.vercel.app/";
// The ₹5,000 New Year offer ends at the end of 9 Jan 2027 (India time); after that the
// offer section and its contact form option take themselves off the page.
const OFFER_ENDS = Date.parse("2027-01-09T23:59:59+05:30");
if (Date.now() > OFFER_ENDS) document.querySelectorAll("[data-offer]").forEach((el) => el.remove());

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const finePointer = matchMedia("(hover: hover) and (pointer: fine)");
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

/* ---------- Loader ---------- */
document.body.classList.add("is-loading");
(function loader() {
  const el = $(".loader"), n = $(".loader-n"), t0 = performance.now(), min = calm.matches ? 100 : 1100;
  const step = (now) => {
    const p = Math.min(1, (now - t0) / min);
    n.textContent = String(Math.round((1 - Math.pow(1 - p, 3)) * 100)).padStart(3, "0");
    if (p < 1) return requestAnimationFrame(step);
    Promise.race([document.fonts ? document.fonts.ready : null, new Promise((r) => setTimeout(r, 1500))]).then(() => {
      el.classList.add("is-done");
      document.body.classList.remove("is-loading");
      document.body.classList.add("is-ready");
      ink.start();
      setTimeout(() => el.remove(), 1100);
    });
  };
  requestAnimationFrame(step);
})();

/* ---------- Theme ---------- */
const themeBtn = $(".theme-toggle");
const metaTheme = $('meta[name="theme-color"]');
function setTheme(t, save) {
  document.documentElement.dataset.theme = t;
  themeBtn.setAttribute("aria-label", t === "dark" ? "Switch to light theme" : "Switch to dark theme");
  metaTheme.setAttribute("content", t === "dark" ? "#14121b" : "#f4f1ec");
  // the button's choice lasts for this visit only; the next visit follows the device again
  if (save) try { sessionStorage.setItem("yc-theme", t); } catch (e) {}
  ink.recolor();
}
themeBtn.addEventListener("click", () => setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark", true));
// the phone switches light/dark (by hand or at sunset) while the page is open: follow it
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (e) => {
  try { sessionStorage.removeItem("yc-theme"); } catch (err) {}
  setTheme(e.matches ? "dark" : "light");
});

/* ---------- Phone menu ---------- */
const nav = $("#nav");
const menuBtn = $(".menu-toggle");
function setMenu(open) {
  nav.classList.toggle("is-open", open);
  menuBtn.setAttribute("aria-expanded", String(open));
  menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}
menuBtn.addEventListener("click", () => setMenu(!nav.classList.contains("is-open")));
nav.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && nav.classList.contains("is-open")) { setMenu(false); menuBtn.focus(); } });
document.addEventListener("click", (e) => { if (nav.classList.contains("is-open") && !e.target.closest(".site-header")) setMenu(false); });

/* ---------- Glide to sections on this page ---------- */
const header = $(".site-header");
document.addEventListener("click", (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const id = a.getAttribute("href").slice(1);
  const target = id === "top" ? document.body : document.getElementById(id);
  if (!target) return;
  e.preventDefault();
  const y = id === "top" ? 0 : target.getBoundingClientRect().top + scrollY - header.offsetHeight + 1;
  scrollTo({ top: y, behavior: calm.matches ? "auto" : "smooth" });
  // The address bar stays plain (byyashraj.com), never byyashraj.com/#section
  if (location.hash) history.replaceState(history.state, "", location.pathname + location.search);
});

/* Someone opens a shared link like byyashraj.com/#contact: go to that section
   (below the header), then tidy the address bar back to byyashraj.com */
if (location.hash) {
  const arrival = document.getElementById(decodeURIComponent(location.hash.slice(1)));
  history.replaceState(history.state, "", location.pathname + location.search);
  const goThere = () => { if (arrival) scrollTo({ top: arrival.getBoundingClientRect().top + scrollY - header.offsetHeight + 1, behavior: "auto" }); };
  goThere();
  const y0 = scrollY;
  // pictures above it may still be loading and push it down: line it up again once they have,
  // unless the visitor has already scrolled away by themselves
  addEventListener("load", () => setTimeout(() => { if (Math.abs(scrollY - y0) < 8) goThere(); }, 60), { once: true });
}
/* ...or types / pastes a #link while already on the page */
addEventListener("hashchange", () => {
  const el = document.getElementById(decodeURIComponent(location.hash.slice(1)));
  history.replaceState(history.state, "", location.pathname + location.search);
  if (el) scrollTo({ top: el.getBoundingClientRect().top + scrollY - header.offsetHeight + 1, behavior: "auto" });
});

/* ---------- Reveal on scroll ---------- */
const rio = new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add("is-in"); rio.unobserve(e.target); }
}), { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
$$(".reveal").forEach((el) => {
  const sibs = [...el.parentElement.children].filter((c) => c.classList.contains("reveal"));
  el.style.setProperty("--d", Math.min(sibs.indexOf(el), 6) * 0.07 + "s");
  rio.observe(el);
});

/* ==========================================================
   HERO — the name in halftone, two plates
   ========================================================== */
const ink = (function () {
  const stage = $(".ink-stage"), cv = $(".ink-canvas");
  const ctx = cv.getContext && cv.getContext("2d");
  const api = { start() {}, recolor() {} };
  if (!ctx) { document.documentElement.classList.add("no-canvas"); return api; }

  let W = 0, H = 0, dpr = 1, step = 7, plates = [], colors = ["#de2430", "#2340c9"], blend = "multiply";
  let px = -9999, py = -9999, tx = -9999, ty = -9999, power = 0, want = 0, mx = 0, my = 0, smx = 0, smy = 0;
  let t0 = 0, started = false, visible = true, built = false;

  function recolor() {
    colors = [css("--red") || "#de2430", css("--blue") || "#2340c9"];
    blend = document.documentElement.dataset.theme === "dark" ? "screen" : "multiply";
  }

  function sample(draw) {
    const off = document.createElement("canvas");
    off.width = W; off.height = H;
    const g = off.getContext("2d", { willReadFrequently: true });
    g.fillStyle = "#000"; g.textBaseline = "alphabetic";
    draw(g);
    const d = g.getImageData(0, 0, W, H).data, pts = [];
    const half = Math.floor(step / 2);
    for (let row = 0, y = half; y < H; y += step, row++) {
      const shift = row % 2 ? step / 2 : 0;
      for (let x = half + shift; x < W; x += step) {
        // average a small cross for soft edges
        let a = 0, c = 0;
        for (const [ox, oy] of [[0, 0], [-2, 0], [2, 0], [0, -2], [0, 2]]) {
          const sx = (x + ox) | 0, sy = (y + oy) | 0;
          if (sx < 0 || sy < 0 || sx >= W || sy >= H) continue;
          a += d[(sy * W + sx) * 4 + 3]; c++;
        }
        a = a / c / 255;
        if (a > 0.04) pts.push(x, y, a);
      }
    }
    return new Float32Array(pts);
  }

  function build() {
    const r = stage.getBoundingClientRect();
    W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
    dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = W * dpr; cv.height = H * dpr;
    step = clamp(Math.round(W / 190), 4, 8);
    const pad = parseFloat(getComputedStyle($(".wrap")).paddingLeft) || 24;
    const m = document.createElement("canvas").getContext("2d");
    m.font = '400 100px "Instrument Serif"'; const w1 = m.measureText("Yashraj").width / 100;
    m.font = 'italic 400 100px "Instrument Serif"'; const w2 = m.measureText("Chavan").width / 100;
    const narrow = W < 760;
    let fs = narrow ? Math.min((W - pad * 2) / w1, ((W - pad * 2) * 0.98) / w2, H / 1.75) : Math.min(((W - pad * 2) * 0.66) / w1, ((W - pad * 2) * 0.6) / w2, H / 1.55);
    const gap = fs * (narrow ? 0.74 : 0.64);
    const total = fs * 0.72 + gap + fs * 0.22;
    const y1 = (H - total) / 2 + fs * 0.72, y2 = y1 + gap;
    plates = [
      sample((g) => { g.font = `400 ${fs}px "Instrument Serif"`; g.textAlign = "left"; g.fillText("Yashraj", pad, y1); }),
      sample((g) => { g.font = `italic 400 ${fs}px "Instrument Serif"`; g.textAlign = "right"; g.fillText("Chavan", W - pad, y2); })
    ];
    built = true;
  }

  function draw(now) {
    const t = (now - t0) / 1000;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    px = lerp(px, tx, 0.2); py = lerp(py, ty, 0.2);
    power = lerp(power, want, 0.08);
    smx = lerp(smx, mx, 0.08); smy = lerp(smy, my, 0.08);
    const R = Math.max(90, Math.min(W, H) * 0.24), R2 = R * R;
    const intro = calm.matches ? 1 : clamp(t / 1.6, 0, 1);        // printing sweep, left to right
    const sweep = intro * (W + 300);
    const wave = calm.matches ? 0 : 1;
    for (let i = 0; i < 2; i++) {
      const pts = plates[i]; if (!pts) continue;
      const sgn = i ? 1 : -1;
      const ox = sgn * (smx * 22) + (i ? 5 : 0), oy = sgn * (smy * 12) + (i ? 3 : 0);
      ctx.globalCompositeOperation = i ? blend : "source-over";
      ctx.fillStyle = colors[i];
      ctx.beginPath();
      for (let k = 0; k < pts.length; k += 3) {
        const x = pts[k] + ox, y = pts[k + 1] + oy, a = pts[k + 2];
        const s = clamp((sweep - x) / 300, 0, 1);
        if (s <= 0) continue;
        const dx = x - px, dy = y - py;
        const boost = power * Math.exp(-(dx * dx + dy * dy) / R2);
        const w = wave * 0.07 * Math.sin(t * 1.8 + (x + y * 0.6) * 0.018);
        const r = step * s * (Math.sqrt(a) * (0.34 + w) + boost * 0.46 * a);
        if (r < 0.35) continue;
        ctx.moveTo(x + r, y);
        ctx.arc(x, y, r, 0, 6.2832);
      }
      ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";
  }

  function loop(now) {
    if (visible && built) draw(now);
    requestAnimationFrame(loop);
  }

  function move(e) {
    const r = stage.getBoundingClientRect();
    tx = e.clientX - r.left; ty = e.clientY - r.top;
    if (px < -999) { px = tx; py = ty; }
    mx = tx / r.width - 0.5; my = ty / r.height - 0.5;
    want = 1;
  }
  stage.addEventListener("pointermove", move);
  stage.addEventListener("pointerdown", move);
  stage.addEventListener("pointerleave", () => { want = 0; mx = my = 0; });
  stage.addEventListener("pointerup", (e) => { if (e.pointerType !== "mouse") { want = 0; mx = my = 0; } });
  stage.addEventListener("pointercancel", () => { want = 0; mx = my = 0; });
  new IntersectionObserver((es) => { visible = es[0].isIntersecting; }).observe(stage);
  let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { if (started) build(); }, 150); });

  api.recolor = recolor;
  api.start = function () {
    if (started) return;
    started = true; recolor();
    const go = () => { build(); t0 = performance.now(); requestAnimationFrame(loop); };
    if (document.fonts && document.fonts.load) document.fonts.load('400 100px "Instrument Serif"').then(() => document.fonts.load('italic 400 100px "Instrument Serif"')).then(go, go);
    else go();
  };
  return api;
})();

setTheme(document.documentElement.dataset.theme || "light");

/* ---------- Ink cursor: two dots, slightly out of register ---------- */
if (finePointer.matches) {
  document.body.classList.add("has-cursor");
  const cur = $(".cursor"), red = $(".cur-red"), blue = $(".cur-blue"), label = $(".cur-label");
  let x = -100, y = -100, rx = x, ry = y, bx = x, by = y;
  addEventListener("pointermove", (e) => { if (e.pointerType !== "mouse") return; x = e.clientX; y = e.clientY; cur.classList.add("is-on"); }, { passive: true });
  document.addEventListener("mouseleave", () => cur.classList.remove("is-on"));
  addEventListener("pointerdown", () => cur.classList.add("is-down"));
  addEventListener("pointerup", () => cur.classList.remove("is-down"));
  document.addEventListener("pointerover", (e) => {
    const t = e.target;
    if (!t.closest) return;
    const hot = t.closest("a, button, summary, label, input, select, textarea, [data-cursor], .can-zoom");
    const named = t.closest("[data-cursor]");
    let txt = named ? named.dataset.cursor : "";
    if (!txt && t.closest(".can-zoom")) txt = "Zoom";
    cur.classList.toggle("is-hover", !!hot && !t.closest("input, textarea, select"));
    cur.classList.toggle("is-label", !!txt);
    if (txt) label.textContent = txt;
  });
  (function loop() {
    rx = lerp(rx, x, 0.32); ry = lerp(ry, y, 0.32);
    bx = lerp(bx, x, 0.16); by = lerp(by, y, 0.16);
    red.style.translate = `${rx}px ${ry}px`;
    blue.style.translate = `${bx + 3}px ${by + 2}px`;
    label.style.left = rx + "px"; label.style.top = ry + "px";
    requestAnimationFrame(loop);
  })();
}

/* ---------- Magnetic buttons ---------- */
if (finePointer.matches && !calm.matches) $$("[data-magnetic]").forEach((el) => {
  el.addEventListener("pointermove", (e) => {
    const r = el.getBoundingClientRect();
    el.style.translate = `${(e.clientX - (r.left + r.width / 2)) * 0.25}px ${(e.clientY - (r.top + r.height / 2)) * 0.35}px`;
  });
  el.addEventListener("pointerleave", () => { el.style.translate = "0 0"; });
});

/* ---------- Work index: the site floats under the cursor ---------- */
const peek = $(".peek"), peekImg = $(".peek img");
let pkx = 0, pky = 0, pgx = 0, pgy = 0;
$$(".index-row").forEach((row) => {
  row.addEventListener("pointerenter", (e) => {
    if (e.pointerType !== "mouse" || !row.dataset.peek) return; // rows without a picture (case 03, for now) show none
    peekImg.src = row.dataset.peek;
    peek.classList.add("is-on");
  });
  row.addEventListener("pointerleave", () => peek.classList.remove("is-on"));
});
addEventListener("pointermove", (e) => { pgx = e.clientX; pgy = e.clientY; }, { passive: true });
(function peekLoop() {
  const w = 380, h = 240;
  const gx = pgx + 40 + w > innerWidth ? pgx - w - 40 : pgx + 40;
  const gy = clamp(pgy - h / 2, 80, innerHeight - h - 20);
  pkx = lerp(pkx, gx, 0.14); pky = lerp(pky, gy, 0.14);
  peek.style.left = pkx + "px"; peek.style.top = pky + "px";
  requestAnimationFrame(peekLoop);
})();

/* ---------- Scroll-driven bits, in one frame ---------- */
const navLinks = $$('.nav a[href^="#"]');
const navTargets = navLinks.map((a) => document.getElementById(a.getAttribute("href").slice(1)));
const trackFill = $("#track-fill");
const stepsDone = $$("#process .steps li");
let lastY = scrollY;
function onScroll() {
  const y = scrollY;
  header.classList.toggle("is-solid", y > 30);
  // on phones the header (and its Email me button) never slides away
  if (innerWidth <= 760) header.classList.remove("is-hidden");
  else if (!nav.classList.contains("is-open")) {
    if (y > innerHeight && y > lastY + 4) header.classList.add("is-hidden");
    else if (y < lastY - 4 || y < innerHeight) header.classList.remove("is-hidden");
  }
  lastY = y;

  const line = y + innerHeight * 0.35;
  let current = null;
  navTargets.forEach((s) => { if (s && s.offsetTop <= line) current = s; });
  navLinks.forEach((a, i) => a.classList.toggle("is-current", navTargets[i] === current));

  if (trackFill) {
    const t = trackFill.parentElement.getBoundingClientRect().top;
    const p = clamp((innerHeight * 0.8 - t) / (innerHeight * 0.5), 0, 1);
    trackFill.style.setProperty("--p", p.toFixed(3));
    stepsDone.forEach((li, i) => li.classList.toggle("is-done", p >= (i + 0.5) / stepsDone.length));
  }
}
let ticking = false;
addEventListener("scroll", () => {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => { onScroll(); ticking = false; });
}, { passive: true });
addEventListener("resize", onScroll);
onScroll();

/* ---------- Self-scrolling page frames ---------- */
const scrollers = $$("[data-scroll]");
const visibleSc = new Set();
function measure(sc) {
  const img = $("img", sc);
  const dist = img.offsetHeight - sc.clientHeight;
  if (dist <= 0) return;
  sc.style.setProperty("--dist", `${dist}px`);
  sc.style.setProperty("--time", `${Math.max(16, dist / 70)}s`);
  sc.classList.add("is-ready");
}
function updatePlaying() {
  scrollers.forEach((sc) => {
    const shown = !sc.classList.contains("screen") || sc.classList.contains("is-active");
    sc.classList.toggle("is-playing", visibleSc.has(sc) && shown && !calm.matches);
  });
}
scrollers.forEach((sc) => {
  const img = $("img", sc);
  img.loading = "eager";
  if (img.complete && img.naturalHeight) measure(sc); else img.addEventListener("load", () => measure(sc), { once: true });
});
addEventListener("resize", () => scrollers.forEach(measure));
const sio = new IntersectionObserver((entries) => {
  entries.forEach((en) => (en.isIntersecting ? visibleSc.add(en.target) : visibleSc.delete(en.target)));
  updatePlaying();
}, { threshold: 0.2 });
scrollers.forEach((sc) => sio.observe(sc));

/* ---------- Screen recordings in place of the stills ----------
   An image with data-clip gets a silent looping video of the real site laid over it.
   data-clip-m is the phone close-up, for screens up to 760px wide (where <picture>
   swaps in a close-up too); without it the still stays on phones. A clip only
   downloads once it is on screen, and pauses when it leaves. Reduced motion or
   data saver: the stills stay. */
const phoneMQ = matchMedia("(max-width: 760px)");
const clips = [];
if (!calm.matches && !(navigator.connection && navigator.connection.saveData)) {
  $$("img[data-clip]").forEach((img) => {
    const holder = img.closest("picture") || img;
    const v = document.createElement("video");
    v.muted = true; v.loop = true; v.playsInline = true; v.preload = "none";
    v.setAttribute("muted", ""); v.setAttribute("playsinline", "");
    v.className = `${img.className} clip`;
    v.setAttribute("role", "img");
    v.setAttribute("aria-label", img.alt);
    v.width = +img.getAttribute("width"); v.height = +img.getAttribute("height");
    Object.assign(v.dataset, { title: img.dataset.title || "", sub: img.dataset.sub || "" });
    holder.after(v);
    clips.push({ img, holder, v, src: "", seen: false, posterM: $("source", holder)?.getAttribute("srcset") });
  });
}
function clipSrc(c) {
  if (!phoneMQ.matches) return c.img.dataset.clip;
  return c.img.dataset.clipM || (c.holder === c.img ? c.img.dataset.clip : "");
}
function syncClip(c) {
  const want = clipSrc(c);
  c.holder.hidden = !!want;
  c.v.hidden = !want;
  if (c.src !== want) {
    c.src = want;
    const m = phoneMQ.matches && c.posterM ? $("source", c.holder) : null;
    c.v.poster = m ? c.posterM : c.img.getAttribute("src");
    c.v.width = +(m || c.img).getAttribute("width");
    c.v.height = +(m || c.img).getAttribute("height");
    if (!want) { c.v.removeAttribute("src"); c.v.load(); }
    else if (c.v.getAttribute("src")) { c.v.src = want; }
  }
  const screen = c.v.closest(".screen");
  const live = want && c.seen && (!screen || screen.classList.contains("is-active"));
  if (live) {
    if (c.v.getAttribute("src") !== want) c.v.src = want;
    c.v.play().catch(() => {});
  } else if (!c.v.paused) c.v.pause();
}
const syncClips = () => clips.forEach(syncClip);
const cio = new IntersectionObserver((entries) => entries.forEach((en) => {
  const c = clips.find((x) => x.v === en.target);
  c.seen = en.isIntersecting;
  syncClip(c);
}), { rootMargin: "150px 0px" });
clips.forEach((c) => { syncClip(c); cio.observe(c.v); });
phoneMQ.addEventListener("change", syncClips);

/* ---------- Case study: the screen changes with the story ---------- */
const storySteps = $$(".steps-story li");
const screens = $$("#stage .screen");
const stageN = $("#stage-n");
let activeStep = 0;
function showStep(i) {
  if (i === activeStep || i < 0) return;
  activeStep = i;
  storySteps.forEach((li, k) => li.classList.toggle("is-active", k === i));
  screens.forEach((s, k) => s.classList.toggle("is-active", k === i));
  stageN.textContent = i + 1;
  updatePlaying();
  syncClips();
}
const so = new IntersectionObserver((entries) => {
  entries.forEach((en) => { if (en.isIntersecting) showStep(storySteps.indexOf(en.target)); });
}, { rootMargin: "-55% 0px -44% 0px" });
storySteps.forEach((li) => so.observe(li));

/* ---------- Phones lean towards the pointer ---------- */
const phonesRow = $("#phones-row");
if (phonesRow && finePointer.matches && !calm.matches) {
  const band = phonesRow.closest(".band");
  band.addEventListener("pointermove", (e) => {
    const r = phonesRow.getBoundingClientRect();
    const x = (e.clientX - (r.left + r.width / 2)) / r.width;
    const y = (e.clientY - (r.top + r.height / 2)) / r.height;
    $$(".phone", phonesRow).forEach((p) => {
      p.style.setProperty("--ty", `${(x * 14).toFixed(2)}deg`);
      p.style.setProperty("--tx", `${(-y * 10).toFixed(2)}deg`);
    });
  });
  band.addEventListener("pointerleave", () => $$(".phone", phonesRow).forEach((p) => { p.style.setProperty("--ty", "0deg"); p.style.setProperty("--tx", "0deg"); }));
}

/* ---------- STRATA: load the real site in the frame ---------- */
const live = $(".live");
$(".live-play").addEventListener("click", () => {
  const f = document.createElement("iframe");
  f.src = STRATA_URL;
  f.title = "STRATA architecture site, live";
  f.loading = "eager";
  f.allow = "fullscreen";
  $(".live-screen", live).appendChild(f);
  live.classList.add("is-live");
  f.focus();
});

/* ---------- Drag-through strip ---------- */
const strip = $(".strip");
let dragged = false;
(function () {
  let down = false, sx = 0, sl = 0, vx = 0, lx = 0, raf = 0;
  strip.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    down = true; dragged = false; sx = lx = e.clientX; sl = strip.scrollLeft; vx = 0;
    cancelAnimationFrame(raf);
  });
  addEventListener("pointermove", (e) => {
    if (!down) return;
    const dx = e.clientX - sx;
    if (Math.abs(dx) > 5 && !dragged) { dragged = true; strip.classList.add("is-dragging"); }
    if (dragged) { strip.scrollLeft = sl - dx; vx = e.clientX - lx; lx = e.clientX; }
  });
  addEventListener("pointerup", () => {
    if (!down) return;
    down = false;
    const glide = () => { strip.scrollLeft -= vx; vx *= 0.92; if (Math.abs(vx) > 0.5) raf = requestAnimationFrame(glide); else strip.classList.remove("is-dragging"); };
    if (dragged) raf = requestAnimationFrame(glide);
    setTimeout(() => { dragged = false; }, 50);
  });
})();

/* ==========================================================
   INK LAB — a two-ink poster for the visitor's business
   ========================================================== */
(function lab() {
  const poster = $("#poster"), nameIn = $("#lab-name"), off = $("#lab-off"), offOut = $("#lab-off-out");
  const italic = $("#lab-italic"), dots = $("#lab-dots"), cta = $("#lab-cta");
  const pns = $$(".pn", poster), nameEl = $(".poster-name", poster);
  let angle = Math.atan2(4, 6), ink = ["#de2430", "#2340c9"];
  const m = document.createElement("canvas").getContext("2d");

  function fit(text) {
    const r = poster.getBoundingClientRect();
    const pad = parseFloat(getComputedStyle(poster).paddingLeft) * 2;
    const iw = r.width - pad, ih = r.height * 0.6;
    m.font = `${italic.checked ? "italic " : ""}400 100px "Instrument Serif"`;
    const words = text.split(/\s+/);
    const longest = Math.max(...words.map((w) => m.measureText(w).width)) / 100;
    let fs = Math.min(iw / (longest * 1.04), ih);
    // shrink until the wrapped lines fit the height
    for (let i = 0; i < 40; i++) {
      let lines = 1, lw = 0;
      for (const w of words) {
        const ww = (m.measureText(w + " ").width / 100) * fs;
        if (lw + ww > iw * 1.02 && lw > 0) { lines++; lw = ww; } else lw += ww;
      }
      if (lines * fs * 0.88 <= ih) break;
      fs *= 0.93;
    }
    nameEl.style.setProperty("--fs", fs.toFixed(1) + "px");
  }
  function update() {
    const text = (nameIn.value.trim() || "Your Bakery").slice(0, 22);
    pns.forEach((s) => { s.textContent = text; });
    const o = +off.value;
    poster.style.setProperty("--ox", (Math.cos(angle) * o).toFixed(1) + "px");
    poster.style.setProperty("--oy", (Math.sin(angle) * o).toFixed(1) + "px");
    poster.style.setProperty("--a", ink[0]);
    poster.style.setProperty("--b", ink[1]);
    offOut.textContent = o;
    off.style.setProperty("--p", (o / +off.max) * 100 + "%");
    poster.classList.toggle("is-italic", italic.checked);
    poster.classList.toggle("has-dots", dots.checked);
    const said = nameIn.value.trim()
      ? `Hi Yashraj, I'd like a website for ${nameIn.value.trim()}. I made a poster for it in your Ink Lab.`
      : "Hi Yashraj, I saw the Ink Lab on your portfolio and I'd like a website like that.";
    cta.href = `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(said)}`;
    fit(text);
  }
  [nameIn, off, italic, dots].forEach((el) => el.addEventListener("input", update));
  $$(".ink-pair").forEach((b) => b.addEventListener("click", () => {
    $$(".ink-pair").forEach((x) => x.classList.toggle("is-on", x === b));
    ink = [b.dataset.a, b.dataset.b];
    update();
  }));
  $("#lab-shuffle").addEventListener("click", () => {
    const pairs = $$(".ink-pair"), pick = pairs[Math.floor(Math.random() * pairs.length)];
    pick.click();
    off.value = Math.round(2 + Math.random() * 18);
    angle = Math.random() * Math.PI * 2;
    italic.checked = Math.random() > 0.4;
    update();
  });
  // drag the poster to push the second plate around
  let dragging = false, sx = 0, sy = 0, bx = 0, by = 0;
  poster.addEventListener("pointerdown", (e) => {
    dragging = true; poster.setPointerCapture(e.pointerId); poster.classList.add("is-dragging");
    sx = e.clientX; sy = e.clientY;
    const o = +off.value; bx = Math.cos(angle) * o; by = Math.sin(angle) * o;
  });
  poster.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const x = bx + (e.clientX - sx) * 0.25, y = by + (e.clientY - sy) * 0.25;
    angle = Math.atan2(y, x);
    off.value = Math.round(clamp(Math.hypot(x, y), 0, +off.max));
    update();
  });
  const stop = () => { dragging = false; poster.classList.remove("is-dragging"); };
  poster.addEventListener("pointerup", stop);
  poster.addEventListener("pointercancel", stop);
  addEventListener("resize", update);
  if (document.fonts) document.fonts.ready.then(update);
  update();
})();

/* ---------- Footer: the blue plate follows the pointer ---------- */
const footer = $(".site-footer"), fmBlue = $(".fm-blue");
if (finePointer.matches && !calm.matches) {
  footer.addEventListener("pointermove", (e) => {
    const r = footer.getBoundingClientRect();
    fmBlue.style.setProperty("--fx", `${((e.clientX - r.left) / r.width - 0.5) * 40}px`);
    fmBlue.style.setProperty("--fy", `${((e.clientY - r.top) / r.height - 0.5) * 20}px`);
  });
  footer.addEventListener("pointerleave", () => { fmBlue.style.setProperty("--fx", "0px"); fmBlue.style.setProperty("--fy", "0px"); });
}

/* ---------- Copy email ---------- */
$$("[data-copy]").forEach((btn) => {
  const label = btn.textContent;
  btn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(btn.dataset.copy);
      btn.textContent = "Copied";
    } catch (e) {
      btn.textContent = "Press Ctrl+C to copy";
      const sel = getSelection(), range = document.createRange();
      range.selectNodeContents($(".email-big"));
      sel.removeAllRanges(); sel.addRange(range);
    }
    btn.classList.add("is-done");
    clearTimeout(btn._t);
    btn._t = setTimeout(() => { btn.textContent = label; btn.classList.remove("is-done"); }, 2200);
  });
});

/* ---------- Lightbox ---------- */
const lb = $("#lightbox");
const lbImg = $(".lb-figure img", lb);
const lbVid = $(".lb-vid", lb);
let group = [], index = 0;
function show(i) {
  index = (i + group.length) % group.length;
  const it = group[index];
  lbImg.hidden = !!it.clip; lbVid.hidden = !it.clip;
  if (it.clip) {
    lbImg.removeAttribute("src");
    lbVid.poster = it.src; lbVid.src = it.clip; lbVid.setAttribute("aria-label", it.alt);
    lbVid.play().catch(() => {});
  } else {
    lbVid.pause(); lbVid.removeAttribute("src"); lbVid.load();
    lbImg.src = it.src; lbImg.alt = it.alt;
  }
  $(".lb-cap strong", lb).textContent = it.title;
  $(".lb-cap span", lb).textContent = it.sub;
  $(".lb-prev", lb).hidden = $(".lb-next", lb).hidden = group.length < 2;
}
function openBox(items, i) {
  if (!lb.showModal) return;
  group = items; show(i); lb.showModal();
}
$(".stage-zoom").addEventListener("click", () => {
  const items = screens.map((s, k) => {
    const img = $("img", s);
    const c = clips.find((x) => x.img === img);
    return { src: k === 0 ? "images/work/bc-home-light.jpg" : img.src, clip: c && c.src, alt: img.alt, title: $("h3", storySteps[k]).textContent, sub: "BodyCulture Tattoo Studio" };
  });
  openBox(items, activeStep);
});
document.addEventListener("click", (e) => {
  const el = e.target.closest(".can-zoom");
  if (!el || dragged) return;
  const g = el.closest("[data-zoom-group]");
  const els = g ? $$(".can-zoom", g).filter((x) => x.getClientRects().length) : [el];
  openBox(els.map((x) => {
    if (x.tagName === "VIDEO") return { src: x.poster, clip: clips.find((c) => c.v === x).src, alt: x.getAttribute("aria-label"), title: x.dataset.title || "", sub: x.dataset.sub || "" };
    return { src: x.currentSrc || x.src, alt: x.alt, title: x.dataset.title || "", sub: x.dataset.sub || "" };
  }), els.indexOf(el));
});
$(".lb-close", lb).addEventListener("click", () => lb.close());
lb.addEventListener("close", () => lbVid.pause());
$(".lb-prev", lb).addEventListener("click", () => show(index - 1));
$(".lb-next", lb).addEventListener("click", () => show(index + 1));
lb.addEventListener("click", (e) => { if (e.target === lb) lb.close(); });
lb.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft") show(index - 1);
  if (e.key === "ArrowRight") show(index + 1);
});
let touchX = null;
lb.addEventListener("touchstart", (e) => { touchX = e.touches[0].clientX; }, { passive: true });
lb.addEventListener("touchend", (e) => {
  if (touchX === null) return;
  const dx = e.changedTouches[0].clientX - touchX;
  if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1));
  touchX = null;
});

/* ---------- Contact form: writes the message and opens WhatsApp ----------
   No server: the visitor's own WhatsApp sends it to CONTACT.whatsapp.
   The link under the button sends the same text by email instead. */
const form = $("#contact-form");
const formErr = $(".form-error", form);
function formMessage() {
  const name = form.name.value.trim();
  const msg = form.message.value.trim();
  const fail = (text, field) => { formErr.textContent = text; formErr.hidden = false; field.focus(); return null; };
  if (!name) return fail("Add your name so I know who's writing.", form.name);
  if (!msg) return fail("Tell me a little about the project.", form.message);
  formErr.hidden = true;
  const biz = form.business.value.trim();
  return [
    `Hi Yashraj, I'm ${name}.`, "", msg, "",
    ...(biz ? [`Business: ${biz}`] : []),
    ...(form.need.value ? [`Looking for: ${form.need.value}`] : []),
  ].join("\n").replace(/\n{3,}/g, "\n\n").trim();
}
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = formMessage();
  if (!text) return;
  const url = `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(text)}`;
  if (!open(url, "_blank", "noopener")) location.href = url;
});
$("[data-mail]", form).addEventListener("click", (e) => {
  const text = formMessage();
  if (!text) { e.preventDefault(); return; }
  e.currentTarget.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent(CONTACT.subject)}&body=${encodeURIComponent(text)}`;
});

/* ---------- Footer year ---------- */
$$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));
