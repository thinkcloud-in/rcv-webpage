// RCV Innovations – demo interactions
(function () {
  const WIX = "https://static.wixstatic.com/media/";
  const logo = (id) => `${WIX}${id}/v1/fit/w_320,h_180,q_90/logo.${id.split(".").pop()}`;

  // Logos taken from the live site
  const partners = [
    "e4e85a_a1cb3817f7544594b99dba901c7f336e~mv2.png",
    "e4e85a_08c92d475ef94f779386668f06d2b99a~mv2.png",
    "e4e85a_a7d6e8e6f3e54905a7697d434f84a556~mv2.png",
    "e4e85a_22222a21aa644b4d96028f7268e4bbb1~mv2.png",
    "e4e85a_79f7e7c56d2d4c5ea7f091b6e6da2345~mv2.png",
    "e4e85a_dc672fdc77284bfb86fab6c6871c38b7~mv2.jpg",
    "e4e85a_c59879d62e1d454ea424c613deeeb3be~mv2.jpg",
    "e4e85a_9da6d125541542fea06f997344d60972~mv2.jpg",
    "e4e85a_95defd5f5bc04f96ac26c71ea44ff4d0~mv2.jpg",
  ];
  const clients = [
    "e4e85a_7b97b106dba247868984d9febcaac66b~mv2.png",
    "e4e85a_80cb047dc74a48819118343a3ad74838~mv2.png",
    "e4e85a_e813f10058154d91947bbb66fe70ce27~mv2.png",
    "e4e85a_8c109896c4c348d4a91403e1ad63015c~mv2.png",
    "e4e85a_33890a927f5f4808a95501a06251d097~mv2.png",
    "e4e85a_637da64a742a42d7b826bf01dac52064~mv2.png",
    "e4e85a_c54858f262854a6aa3e86632455c4a5b~mv2.png",
    "e4e85a_00a47bf8254a4252b4755d03dfc93896~mv2.png",
    "e4e85a_7f2a270128134e12aaea94adc2a20dcd~mv2.png",
    "e4e85a_b425b13ef035421f8295a7ad0f9b9163~mv2.png",
    "e4e85a_78ec574b06e14155aaa5b3dc5fdd2728~mv2.png",
    "e4e85a_c0d00a4fcace420683d84c3b07dd9c16~mv2.png",
    "e4e85a_08243f81d1674e18a9849a10be0af80d~mv2.png",
    "e4e85a_ffaf8d88898a41648f1f47dc8722c03b~mv2.png",
    "e4e85a_72a2d172f3be4559aa08b8ad81fc0557~mv2.png",
    "e4e85a_a9d377eee8ca4654a4987a029f3a2b16~mv2.png",
    "e4e85a_c6d98ec6cdb64a3283fa051998867e89~mv2.png",
    "e4e85a_78141b2dd19a4434b5475f89057bb110~mv2.png",
    "e4e85a_3fe092a33bd04399a0204a72f6258cee~mv2.png",
    "e4e85a_1250c3fe31f44ba5aee222d438d65393~mv2.png",
    "e4e85a_bb77b0a9b6fc4efbb83f908dca967310~mv2.jpg",
  ];

  const tile = (id, alt, hidden) =>
    `<div class="logo-card"${hidden ? ' aria-hidden="true"' : ""}><div class="logo-face">` +
    `<img loading="lazy" decoding="async" crossorigin="anonymous" src="${logo(id)}" alt="${hidden ? "" : alt}" /></div><span class="glare"></span></div>`;

  // Many logo files have lots of empty white space around the artwork, which makes
  // them look tiny. Once each one loads, trim that space so the logo fills its card.
  const trimmed = new Map(); // src -> cropped data URL (shared by duplicate partner tiles)
  const trimLogo = (img) => {
    if (img.dataset.trimmed) return;
    img.dataset.trimmed = "1";
    if (trimmed.has(img.src)) { img.src = trimmed.get(img.src); return; }
    try {
      const w = img.naturalWidth, h = img.naturalHeight;
      if (!w || !h) return;
      const c = document.createElement("canvas");
      c.width = w; c.height = h;
      const ctx = c.getContext("2d", { willReadFrequently: true });
      ctx.drawImage(img, 0, 0);
      const d = ctx.getImageData(0, 0, w, h).data;
      let x0 = w, y0 = h, x1 = -1, y1 = -1;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const i = (y * w + x) * 4;
          const empty = d[i + 3] < 20 || (d[i] > 238 && d[i + 1] > 238 && d[i + 2] > 238);
          if (!empty) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
        }
      }
      if (x1 < 0) return;
      const pad = Math.round(Math.max(x1 - x0, y1 - y0) * 0.04);
      x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad);
      x1 = Math.min(w - 1, x1 + pad); y1 = Math.min(h - 1, y1 + pad);
      const cw = x1 - x0 + 1, ch = y1 - y0 + 1;
      if (cw * ch > w * h * 0.9) return; // already tight, leave as is
      const out = document.createElement("canvas");
      out.width = cw; out.height = ch;
      out.getContext("2d").drawImage(c, x0, y0, cw, ch, 0, 0, cw, ch);
      const url = out.toDataURL("image/png");
      trimmed.set(img.src, url);
      img.src = url;
    } catch (e) { /* image not readable: keep the original */ }
  };
  const watchLogos = (root) => root.querySelectorAll(".logo-face img").forEach((img) => {
    if (img.complete && img.naturalWidth) trimLogo(img);
    else img.addEventListener("load", () => trimLogo(img), { once: true });
  });

  // Partners: duplicated once so the marquee loops seamlessly
  const marquee = document.querySelector('[data-logos="partners"]');
  if (marquee) {
    const a = partners.map((id, i) => tile(id, `Partner ${i + 1}`)).join("");
    const b = partners.map((id) => tile(id, "", true)).join("");
    marquee.innerHTML = `<div class="shelf"><div class="marquee-track">${a}${b}</div></div>`;
  }
  const grid = document.querySelector('[data-logos="clients"]');
  if (grid) {
    grid.innerHTML = clients.map((id, i) => tile(id, `Client ${i + 1}`)).join("");
    // --i drives the "dealt" wave delay in CSS
    grid.querySelectorAll(".logo-card").forEach((t, i) => t.style.setProperty("--i", i));
  }
  watchLogos(document);

  // ---------- 3D tilt: only the card under the mouse does any work ----------
  document.querySelectorAll(".logo-card").forEach((card) => {
    let raf = 0, px = 0.5, py = 0.5;
    const paint = () => {
      card.style.setProperty("--rx", `${((0.5 - py) * 10).toFixed(2)}deg`);
      card.style.setProperty("--ry", `${((px - 0.5) * 12).toFixed(2)}deg`);
      card.style.setProperty("--gx", `${(px * 100).toFixed(1)}%`);
      card.style.setProperty("--gy", `${(py * 100).toFixed(1)}%`);
      raf = 0;
    };
    card.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") card.classList.add("tilting"); });
    card.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const r = card.getBoundingClientRect();
      px = (e.clientX - r.left) / r.width;
      py = (e.clientY - r.top) / r.height;
      if (!raf) raf = requestAnimationFrame(paint);
    });
    card.addEventListener("pointerleave", () => {
      cancelAnimationFrame(raf); raf = 0;
      card.classList.remove("tilting", "pressed");
      ["--rx", "--ry", "--gx", "--gy"].forEach((p) => card.style.removeProperty(p));
    });
    // touch: quick press-in
    card.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") card.classList.add("pressed"); });
    ["pointerup", "pointercancel"].forEach((ev) =>
      card.addEventListener(ev, () => setTimeout(() => card.classList.remove("pressed"), 180)));
  });

  // ---------- Nav: scrolled state, mobile menu, More dropdown ----------
  const header = document.querySelector(".nav-wrap");
  const toggle = document.querySelector(".nav-toggle");
  const menu = document.getElementById("nav-menu");
  const dd = document.querySelector(".has-dropdown");
  const ddBtn = dd.querySelector(".dropdown-btn");
  const toTop = document.querySelector(".to-top");

  // Scroll work runs at most once per frame
  const root = document.documentElement;
  let ticking = false;
  const update = () => {
    const y = window.scrollY;
    root.style.setProperty("--nav-p", Math.min(y / 160, 1).toFixed(3)); // nav fades to solid
    toTop.classList.toggle("show", y > 600);
    ticking = false;
  };
  window.addEventListener("scroll", () => {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  update();

  const closeMenu = () => {
    menu.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
    dd.classList.remove("open");
    ddBtn.setAttribute("aria-expanded", "false");
  };

  toggle.addEventListener("click", () => {
    const open = menu.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
  });

  ddBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const open = dd.classList.toggle("open");
    ddBtn.setAttribute("aria-expanded", String(open));
  });

  document.addEventListener("click", (e) => {
    if (!header.contains(e.target)) closeMenu();
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeMenu(); });
  menu.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener("click", closeMenu));

  toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  // ---------- Highlight the nav item for the section in view ----------
  const links = [...document.querySelectorAll('.nav-links a.nav-link[href^="#"]')];
  const sections = links.map((l) => document.querySelector(l.getAttribute("href"))).filter(Boolean);
  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        links.forEach((l) => l.classList.toggle("active", l.getAttribute("href") === "#" + en.target.id));
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  sections.forEach((s) => spy.observe(s));
  // "Contact" has no nav-link (it's the CTA), so clear highlights there
  const contact = document.getElementById("contact");
  if (contact && links.length) new IntersectionObserver(
    ([en]) => { if (en.isIntersecting) links.forEach((l) => l.classList.remove("active")); },
    { rootMargin: "-45% 0px -50% 0px" }
  ).observe(contact);

  // ---------- Reveal on scroll ----------
  const io = new IntersectionObserver(
    (entries) => entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
    }),
    { threshold: 0.12 }
  );
  // Stagger cards that sit side by side (index among sibling .reveal items)
  document.querySelectorAll(".reveal").forEach((el) => {
    const sibs = [...el.parentElement.children].filter((c) => c.classList.contains("reveal"));
    el.style.setProperty("--d", `${Math.min(sibs.indexOf(el), 5) * 70}ms`);
    io.observe(el);
  });

  // Clients: start the wave when the grid comes into view
  if (grid) {
    const gio = new IntersectionObserver(([en]) => {
      if (en.isIntersecting) { grid.classList.add("in"); gio.disconnect(); }
    }, { threshold: 0.15 });
    gio.observe(grid);
  }

  // Pause looping animations while they are off-screen
  const pauser = new IntersectionObserver((entries) =>
    entries.forEach((en) => en.target.classList.toggle("paused", !en.isIntersecting))
  );
  [marquee, grid].forEach((el) => el && pauser.observe(el));

  // Hero: stop its looping animations once it's scrolled away
  const hero = document.querySelector(".hero, .page-hero");
  if (hero) new IntersectionObserver(([en]) => hero.classList.toggle("paused-anim", !en.isIntersecting)).observe(hero);

  // ---------- Contact form (demo only: no backend) ----------
  const form = document.querySelector(".contact-form");
  const note = form && form.querySelector(".form-note");
  if (form) form.addEventListener("submit", (e) => {
    e.preventDefault();
    let ok = true;
    form.querySelectorAll("[required]").forEach((f) => {
      const bad = !f.value.trim() || (f.type === "email" && !/^\S+@\S+\.\S+$/.test(f.value));
      f.parentElement.classList.toggle("invalid", bad);
      if (bad) ok = false;
    });
    note.textContent = ok
      ? "Thanks! (Demo only: this form is not connected yet.)"
      : "Please fill in your name and a valid email.";
    if (ok) form.reset();
  });

  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
})();
