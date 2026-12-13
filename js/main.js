/* ==========================================================
   Yashraj Chavan, portfolio
   ----------------------------------------------------------
   CONTACT: put your email below. The contact form writes the
   email for the visitor and opens their email app; every
   [data-email] link on the page points to it too.
   ========================================================== */
const CONTACT = {
  email: "",          // e.g. "you@example.com"  (empty = the form asks people to use GitHub)
  subject: "Website enquiry",
};

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const calm = matchMedia("(prefers-reduced-motion: reduce)");

/* ---------- Theme ---------- */
const themeBtn = $(".theme-toggle");
const metaTheme = $('meta[name="theme-color"]');
function setTheme(t, save) {
  document.documentElement.dataset.theme = t;
  themeBtn.setAttribute("aria-label", t === "dark" ? "Switch to light theme" : "Switch to dark theme");
  metaTheme.setAttribute("content", t === "dark" ? "#2b2926" : "#e7e3dc");
  if (save) try { localStorage.setItem("yc-theme", t); } catch (e) {}
}
setTheme(document.documentElement.dataset.theme || "light");
themeBtn.addEventListener("click", () => setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark", true));
// Follow the device setting until the visitor picks one themselves
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (e) => {
  let saved; try { saved = localStorage.getItem("yc-theme"); } catch (err) {}
  if (!saved) setTheme(e.matches ? "dark" : "light");
});

/* ---------- Phone menu ---------- */
const nav = $("#nav");
const menuBtn = $(".menu-toggle");
$$("a", nav).forEach((a, i) => a.style.setProperty("--i", i));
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
  if (!a || a.hasAttribute("data-email")) return;
  const id = a.getAttribute("href").slice(1);
  const target = id === "top" ? document.body : document.getElementById(id);
  if (!target) return;
  e.preventDefault();
  const y = id === "top" ? 0 : target.getBoundingClientRect().top + scrollY - ($(".site-header").offsetHeight - 1);
  scrollTo({ top: y, behavior: calm.matches ? "auto" : "smooth" });
  history.replaceState(null, "", id === "top" ? location.pathname : "#" + id);
});

/* ---------- Current section underlined in the menu ---------- */
const navLinks = $$('.nav a[href^="#"]:not(.nav-cta)');
const sections = navLinks.map((a) => document.getElementById(a.getAttribute("href").slice(1))).filter(Boolean);
function markCurrent() {
  const line = scrollY + innerHeight * 0.35;
  let current = null;
  sections.forEach((s) => { if (s.offsetTop <= line) current = s; });
  navLinks.forEach((a) => a.classList.toggle("is-current", current && a.getAttribute("href") === "#" + current.id));
}
addEventListener("scroll", markCurrent, { passive: true });
markCurrent();

/* ---------- Screens strip: double the cards so the loop is seamless ---------- */
const track = $("#work-track");
if (track) {
  $$(".shot-card", track).forEach((card) => {
    const copy = card.cloneNode(true);
    copy.setAttribute("aria-hidden", "true");
    copy.tabIndex = -1;
    copy.dataset.copy = "";
    track.appendChild(copy);
  });
  track.style.setProperty("--strip-time", `${track.children.length * 5}s`);
}

/* ---------- Self-scrolling page frames ----------
   The full-page screenshot inside a browser or phone frame glides from top to
   bottom and back while it's on screen, at a steady reading pace. */
const scrollers = $$("[data-scroll]");
function measure(sc) {
  const img = $("img", sc);
  const dist = img.offsetHeight - sc.clientHeight;
  if (dist <= 0) return;
  sc.style.setProperty("--dist", `${dist}px`);
  sc.style.setProperty("--time", `${Math.max(16, dist / 70)}s`);
  sc.classList.add("is-ready");
}
scrollers.forEach((sc) => {
  const img = $("img", sc);
  img.loading = "eager";           // needs its height before it can scroll
  if (img.complete) measure(sc); else img.addEventListener("load", () => measure(sc), { once: true });
});
addEventListener("resize", () => scrollers.forEach(measure));
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => en.target.classList.toggle("is-playing", en.isIntersecting && !calm.matches));
  }, { threshold: 0.25 });
  scrollers.forEach((sc) => io.observe(sc));
}

/* ---------- Reveal on scroll ---------- */
const reveals = $$(".reveal");
if ("IntersectionObserver" in window && !calm.matches) {
  const ro = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      // siblings arriving together come in one after another
      const sibs = [...en.target.parentElement.children].filter((c) => c.classList.contains("reveal"));
      en.target.style.transitionDelay = `${Math.min(sibs.indexOf(en.target), 4) * 90}ms`;
      en.target.classList.add("is-in");
      ro.unobserve(en.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  reveals.forEach((el) => ro.observe(el));
} else {
  reveals.forEach((el) => el.classList.add("is-in"));
}

/* ---------- Lightbox: tap a screenshot to see it big ---------- */
const lb = $("#lightbox");
const lbImg = $(".lb-figure img", lb);
let group = [], index = 0;
function itemInfo(el) {
  const img = el.tagName === "IMG" ? el : $("img", el);
  return {
    src: el.dataset.full || el.getAttribute("href") || img.currentSrc || img.src,
    alt: img.alt,
    title: el.dataset.title || "",
    sub: el.dataset.sub || "",
  };
}
function show(i) {
  index = (i + group.length) % group.length;
  const it = itemInfo(group[index]);
  lbImg.src = it.src;
  lbImg.alt = it.alt;
  $(".lb-cap strong", lb).textContent = it.title;
  $(".lb-cap span", lb).textContent = it.sub;
  $(".lb-count", lb).textContent = group.length > 1 ? `${index + 1} / ${group.length}` : "";
  $(".lb-prev", lb).hidden = $(".lb-next", lb).hidden = group.length < 2;
}
function openBox(el) {
  const g = el.closest("[data-zoom-group]");
  group = g ? $$(".can-zoom", g).filter((x) => !("copy" in x.dataset)) : [el];
  const i = group.indexOf(el);
  show(i < 0 ? 0 : i);
  lb.showModal();
}
document.addEventListener("click", (e) => {
  const el = e.target.closest(".can-zoom");
  if (!el || !lb.showModal) return;
  e.preventDefault();
  // a clicked copy in the strip opens its original
  const orig = "copy" in el.dataset ? $$(".shot-card", track).find((c) => c.getAttribute("href") === el.getAttribute("href") && !("copy" in c.dataset)) : el;
  openBox(orig || el);
});
document.addEventListener("keydown", (e) => {
  if ((e.key === "Enter" || e.key === " ") && e.target.matches("figure.can-zoom")) { e.preventDefault(); openBox(e.target); }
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

/* ---------- Contact ---------- */
const mailto = (body) =>
  `mailto:${CONTACT.email}?subject=${encodeURIComponent(CONTACT.subject)}${body ? "&body=" + encodeURIComponent(body) : ""}`;
if (CONTACT.email) {
  $$("[data-email]").forEach((a) => {
    a.href = mailto("");
    if (!a.getAttribute("aria-label")) a.textContent = CONTACT.email;
  });
}

const form = $("#contact-form");
const formErr = $(".form-error", form);
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = form.name.value.trim();
  const msg = form.message.value.trim();
  const fail = (text, field) => { formErr.textContent = text; formErr.hidden = false; field && field.focus(); };
  if (!name) return fail("Please add your name.", form.name);
  if (!msg) return fail("Please tell me a little about the project.", form.message);
  if (!CONTACT.email) return fail("Email isn't set up yet. Please reach me on GitHub for now.");
  formErr.hidden = true;
  const lines = [
    `Hi Yashraj,`,
    ``,
    msg,
    ``,
    form.business.value.trim() && `Business: ${form.business.value.trim()}`,
    form.need.value && `Looking for: ${form.need.value}`,
    ``,
    name,
  ].filter((l) => typeof l === "string");
  location.href = mailto(lines.join("\n").replace(/\n{3,}/g, "\n\n"));
});

/* ---------- Footer year ---------- */
$$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));
