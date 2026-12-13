/* ==========================================================
   Yashraj Chavan, portfolio
   ----------------------------------------------------------
   CONTACT: the email the contact form writes to. The links
   on the page (mailto:) use the same address.
   ========================================================== */
const CONTACT = {
  email: "yashrajchavan5143@gmail.com",
  subject: "Website enquiry",
};

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const finePointer = matchMedia("(hover: hover) and (pointer: fine)");

/* ---------- Theme ---------- */
const themeBtn = $(".theme-toggle");
const metaTheme = $('meta[name="theme-color"]');
function setTheme(t, save) {
  document.documentElement.dataset.theme = t;
  themeBtn.setAttribute("aria-label", t === "dark" ? "Switch to light theme" : "Switch to dark theme");
  metaTheme.setAttribute("content", t === "dark" ? "#15131d" : "#f4f1ef");
  if (save) try { localStorage.setItem("yc-theme", t); } catch (e) {}
}
setTheme(document.documentElement.dataset.theme || "light");
themeBtn.addEventListener("click", () => setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark", true));
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (e) => {
  let saved; try { saved = localStorage.getItem("yc-theme"); } catch (err) {}
  if (!saved) setTheme(e.matches ? "dark" : "light");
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
document.addEventListener("click", (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const id = a.getAttribute("href").slice(1);
  const target = id === "top" ? document.body : document.getElementById(id);
  if (!target) return;
  e.preventDefault();
  const y = id === "top" ? 0 : target.getBoundingClientRect().top + scrollY - $(".site-header").offsetHeight + 1;
  scrollTo({ top: y, behavior: calm.matches ? "auto" : "smooth" });
  history.replaceState(null, "", id === "top" ? location.pathname : "#" + id);
});

/* ---------- Current section shown in the menu ---------- */
const navLinks = $$('.nav a[href^="#"]');
const navTargets = navLinks.map((a) => document.getElementById(a.getAttribute("href").slice(1)));

/* ---------- Everything that follows the scroll, in one frame ---------- */
const trackFill = $("#track-fill");
const processEl = $("#process");
const stepsDone = $$("#process .steps li");
function onScroll() {
  // menu
  const line = scrollY + innerHeight * 0.35;
  let current = null;
  navTargets.forEach((s) => { if (s && s.offsetTop <= line) current = s; });
  navLinks.forEach((a, i) => a.classList.toggle("is-current", navTargets[i] === current));

  // process line: starts filling when it's 80% down the screen, full by 30%
  if (processEl) {
    const t = trackFill.parentElement.getBoundingClientRect().top;
    const p = Math.min(1, Math.max(0, (innerHeight * 0.8 - t) / (innerHeight * 0.5)));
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

/* ---------- Hero: the two ink plates drift out of register with the pointer ---------- */
const plates = $$(".wordmark .plate");
const deck = $(".deck");
if (finePointer.matches && !calm.matches) {
  const hero = $(".hero");
  hero.addEventListener("pointermove", (e) => {
    const r = hero.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;   // -0.5 … 0.5
    const y = (e.clientY - r.top) / r.height - 0.5;
    plates.forEach((p) => { p.style.setProperty("--mx", (x * 18).toFixed(1)); p.style.setProperty("--my", (y * 10).toFixed(1)); });
    // the fan spreads as the pointer gets closer to it
    const d = deck.getBoundingClientRect();
    const dx = Math.max(0, Math.abs(e.clientX - (d.left + d.width / 2)) - d.width / 2);
    const dy = Math.max(0, Math.abs(e.clientY - (d.top + d.height / 2)) - d.height / 2);
    const near = 1 - Math.min(1, Math.hypot(dx, dy) / 320);
    deck.style.setProperty("--s", (0.3 + near * 0.7).toFixed(3));
  });
  hero.addEventListener("pointerleave", () => {
    plates.forEach((p) => { p.style.setProperty("--mx", 0); p.style.setProperty("--my", 0); });
    deck.style.setProperty("--s", 0.3);
  });
}

/* ---------- Self-scrolling page frames ----------
   The full-page screenshot glides from top to bottom and back while it's on screen. */
const scrollers = $$("[data-scroll]");
const visible = new Set();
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
    sc.classList.toggle("is-playing", visible.has(sc) && shown && !calm.matches);
  });
}
scrollers.forEach((sc) => {
  const img = $("img", sc);
  img.loading = "eager";
  if (img.complete && img.naturalHeight) measure(sc); else img.addEventListener("load", () => measure(sc), { once: true });
});
addEventListener("resize", () => scrollers.forEach(measure));
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => (en.isIntersecting ? visible.add(en.target) : visible.delete(en.target)));
    updatePlaying();
  }, { threshold: 0.2 });
  scrollers.forEach((sc) => io.observe(sc));
}

/* ---------- Case study: the screen changes with the story ---------- */
const storySteps = $$(".steps-story li");
const screens = $$("#stage .screen");
const stageN = $("#stage-n");
let activeStep = 0;
function showStep(i) {
  if (i === activeStep) return;
  activeStep = i;
  storySteps.forEach((li, k) => li.classList.toggle("is-active", k === i));
  screens.forEach((s, k) => s.classList.toggle("is-active", k === i));
  stageN.textContent = i + 1;
  updatePlaying();
}
if ("IntersectionObserver" in window) {
  // a step becomes active when it crosses a line a little below the middle of the screen
  const so = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) showStep(storySteps.indexOf(en.target)); });
  }, { rootMargin: "-55% 0px -44% 0px" });
  storySteps.forEach((li) => so.observe(li));
}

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
// the custom properties are read inside .phone's transform
$$(".phone").forEach((p) => { p.style.setProperty("--tx", "0deg"); p.style.setProperty("--ty", "0deg"); });

/* ---------- About photo: tap to switch between print and full colour ---------- */
const duo = $(".duotone");
if (duo) {
  const hint = $(".duotone-hint", duo);
  if (!finePointer.matches) hint.textContent = "Tap for colour";
  duo.addEventListener("click", () => {
    const on = duo.getAttribute("aria-pressed") !== "true";
    duo.setAttribute("aria-pressed", String(on));
    duo.setAttribute("aria-label", on ? "Show the photo as a print" : "Show the photo in full colour");
    hint.textContent = on ? (finePointer.matches ? "Click to print it again" : "Tap to print it again") : (finePointer.matches ? "Hover for colour" : "Tap for colour");
  });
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
let group = [], index = 0;
function show(i) {
  index = (i + group.length) % group.length;
  const it = group[index];
  lbImg.src = it.src; lbImg.alt = it.alt;
  $(".lb-cap strong", lb).textContent = it.title;
  $(".lb-cap span", lb).textContent = it.sub;
  $(".lb-prev", lb).hidden = $(".lb-next", lb).hidden = group.length < 2;
}
function openBox(items, i) {
  if (!lb.showModal) return;
  group = items; show(i); lb.showModal();
}
// the case study frame: opens on the screen that's showing, and steps through all six
$(".stage-zoom").addEventListener("click", () => {
  const items = screens.map((s, k) => {
    const img = $("img", s);
    return { src: k === 0 ? "images/work/bc-home-light.jpg" : img.src, alt: img.alt, title: $("h3", storySteps[k]).textContent, sub: "BodyCulture Tattoo Studio" };
  });
  openBox(items, activeStep);
});
// phone screenshots
document.addEventListener("click", (e) => {
  const el = e.target.closest(".can-zoom");
  if (!el) return;
  const g = el.closest("[data-zoom-group]");
  const els = g ? $$(".can-zoom", g) : [el];
  openBox(els.map((x) => ({ src: x.currentSrc || x.src, alt: x.alt, title: x.dataset.title || "", sub: x.dataset.sub || "" })), els.indexOf(el));
});
$(".lb-close", lb).addEventListener("click", () => lb.close());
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

/* ---------- Contact form: writes the email and opens the email app ---------- */
const form = $("#contact-form");
const formErr = $(".form-error", form);
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = form.name.value.trim();
  const msg = form.message.value.trim();
  const fail = (text, field) => { formErr.textContent = text; formErr.hidden = false; field.focus(); };
  if (!name) return fail("Add your name so I know who's writing.", form.name);
  if (!msg) return fail("Tell me a little about the project.", form.message);
  formErr.hidden = true;
  const biz = form.business.value.trim();
  const body = [
    "Hi Yashraj,", "", msg, "",
    ...(biz ? [`Business: ${biz}`] : []),
    ...(form.need.value ? [`Looking for: ${form.need.value}`] : []),
    "", name,
  ].join("\n").replace(/\n{3,}/g, "\n\n");
  location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent(CONTACT.subject)}&body=${encodeURIComponent(body)}`;
});

/* ---------- Footer year ---------- */
$$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));
