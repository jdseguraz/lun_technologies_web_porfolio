{
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.documentElement.classList.add("js");
  document.getElementById("year").textContent = new Date().getFullYear();

  // ---- i18n -------------------------------------------------------------
  const I18N = window.I18N || { languages: [{ code: "en", name: "English" }], strings: { en: {} } };
  const LANG_KEY = "lun.lang";
  const supported = I18N.languages.map((l) => l.code);
  const pickInitial = () => {
    let saved = null;
    try { saved = localStorage.getItem(LANG_KEY); } catch {}
    if (saved && supported.includes(saved)) return saved;
    for (const l of navigator.languages || [navigator.language || "en"]) {
      const base = String(l).toLowerCase().split("-")[0];
      if (supported.includes(base)) return base;
    }
    return "en";
  };
  let lang = pickInitial();
  const t = (key, fallback) => I18N.strings[lang]?.[key] ?? I18N.strings.en?.[key] ?? fallback ?? key;

  // ---- Static content ---------------------------------------------------
  const TOOLS = ["React", "Next.js", "Vite", "TypeScript", "Tailwind CSS", "GSAP", "Three.js", "Remotion", "Lenis", "Vercel"];
  document.getElementById("track").innerHTML = [...TOOLS, ...TOOLS].map((x) => `<span>${esc(x)}</span>`).join("");

  const ICONS = {
    site: '<rect x="4" y="7" width="32" height="26" rx="3"/><path d="M4 14h32M9 10.5h.01M13 10.5h.01"/><path d="M10 21h12M10 26h8"/>',
    app: '<rect x="12" y="4" width="16" height="32" rx="3"/><path d="M18 31h4"/>',
    business: '<path d="M6 34h28"/><rect x="9" y="20" width="5" height="10" rx="1"/><rect x="17.5" y="13" width="5" height="17" rx="1"/><rect x="26" y="7" width="5" height="23" rx="1"/>',
    automation: '<rect x="6" y="6" width="8" height="8" rx="2"/><rect x="26" y="6" width="8" height="8" rx="2"/><rect x="6" y="26" width="8" height="8" rx="2"/><rect x="26" y="26" width="8" height="8" rx="2"/><path d="M14 10h12M30 14v12M26 30H14M10 26V14"/>',
    ai: '<path d="M18 6c1.2 7.6 3.4 9.8 11 11-7.6 1.2-9.8 3.4-11 11-1.2-7.6-3.4-9.8-11-11 7.6-1.2 9.8-3.4 11-11z"/><path d="M31 26c.5 3 1.5 4 4.5 4.5-3 .5-4 1.5-4.5 4.5-.5-3-1.5-4-4.5-4.5 3-.5 4-1.5 4.5-4.5z"/>',
    care: '<path d="M20 35s-13-7.5-13-17a7 7 0 0 1 13-3.6A7 7 0 0 1 33 18c0 9.5-13 17-13 17z"/>'
  };
  const SERVICES = ["site", "app", "business", "automation", "ai", "care"];
  const STEPS = ["discover", "design", "build", "launch"]; // icons follow the moon phases

  // ---- Renderers --------------------------------------------------------
  const grid = document.getElementById("grid");
  let filter = "all";

  // Project cards play an entrance (card rises, cover wipes up, text follows) the first
  // time they scroll into view, and again when a filter brings them back.
  const animateCards = !reduced && "IntersectionObserver" in window;
  const seenCards = new Set();
  let cardObserver = null;
  const playCards = (cards) => cards.forEach((card, k) => {
    card.style.setProperty("--d", `${k * 0.14}s`);
    card.classList.remove("shown");
    void card.offsetWidth; // restart the animation
    card.classList.add("shown");
    seenCards.add(card.dataset.slug);
  });
  const observeCards = () => {
    if (!animateCards) return;
    cardObserver ||= new IntersectionObserver((entries) => {
      const batch = entries.filter((en) => en.isIntersecting).map((en) => en.target);
      batch.forEach((el) => cardObserver.unobserve(el));
      playCards(batch);
    }, { rootMargin: "0px 0px -10% 0px" });
    cardObserver.disconnect();
    grid.querySelectorAll(".card.enter").forEach((card) => cardObserver.observe(card));
  };

  const renderProjects = () => {
    grid.innerHTML = (window.PROJECTS || []).map((p) => {
      const status = p.status ? t(`p.${p.slug}.status`, p.status) : "";
      return `
      <article class="card${p.url ? " linked" : ""}${animateCards && !seenCards.has(p.slug) ? " enter" : ""}" data-cat="${esc(p.category)}" data-slug="${esc(p.slug)}" id="project-${esc(p.slug)}"${filter !== "all" && p.category !== filter ? " hidden" : ""}>
        <div class="cover" style="aspect-ratio: ${Number(p.cover.width) || 1600} / ${Number(p.cover.height) || 1000}"><img src="${esc(p.cover.src)}" alt="${esc(p.cover.alt || p.name)}" loading="lazy" width="${Number(p.cover.width) || 1600}" height="${Number(p.cover.height) || 1000}">${status ? `<span class="badge">${esc(status)}</span>` : ""}</div>
        <div class="info">
          <div class="meta"><span>${esc(t(`p.${p.slug}.client`, p.client))}</span><span>${esc(p.year)}</span></div>
          <h3>${p.url ? `<a class="card-link" href="${esc(p.url)}" target="_blank" rel="noopener" aria-label="${esc(`${p.name}, ${t("work.visit")} (${t("work.newtab")})`)}">${esc(p.name)}</a>` : esc(p.name)}</h3>
          <p>${esc(t(`p.${p.slug}.summary`, p.summary))}</p>
          <ul class="stack">${p.stack.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
          ${p.url ? `<span class="visit" aria-hidden="true">${esc(t("work.visit"))}<svg viewBox="0 0 16 16"><path d="M5 11 11 5M6 5h5v5"/></svg></span>` : ""}
        </div>
      </article>`;
    }).join("");
    fitColumns();
    observeCards();
  };

  // Masonry: never more columns than visible projects, so two projects do not leave an empty third column.
  const fitColumns = () => {
    const visible = grid.querySelectorAll(".card:not([hidden])").length;
    grid.style.setProperty("--cols", String(Math.max(1, Math.min(3, visible))));
  };

  // ---- Featured carousel ------------------------------------------------
  // The ring is painted on a canvas (decorative); the caption under it is the accessible, translated content.
  const PROJECTS = window.PROJECTS || [];
  const featureEl = document.getElementById("feature");
  const warpEl = document.getElementById("warp");
  let carousel = null;
  let featureIndex = 0;
  const pad = (n) => String(n).padStart(2, "0");

  const renderFeature = (i = featureIndex, announce = false) => {
    featureIndex = i;
    const p = PROJECTS[i];
    if (!p) { featureEl.innerHTML = ""; return; }
    const status = p.status ? t(`p.${p.slug}.status`, p.status) : "";
    featureEl.setAttribute("aria-live", announce ? "polite" : "off");
    featureEl.innerHTML = `
      <div class="meta"><span>${esc(t(`p.${p.slug}.client`, p.client))} · ${esc(p.year)}</span><span class="count">${pad(i + 1)} / ${pad(PROJECTS.length)}</span></div>
      <h3>${esc(p.name)}${status ? ` <span class="pill">${esc(status)}</span>` : ""}</h3>
      <p>${esc(t(`p.${p.slug}.summary`, p.summary))}</p>
      <ul class="stack">${p.stack.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>`;
    // No link here: the caption is visually hidden, so a focusable link in it would be invisible.
    // The same project's link is in the "All projects" grid below.
  };

  const coverImages = new Map();
  const coverFor = (p) => {
    let img = coverImages.get(p.slug);
    if (!img) {
      img = new Image();
      img.decoding = "async";
      img.addEventListener("load", () => carousel?.repaint(), { once: true });
      img.src = p.cover.src;
      coverImages.set(p.slug, img);
    }
    return img.complete && img.naturalWidth ? img : null;
  };
  const drawCover = (ctx, img, x, y, w, h) => {
    const s = Math.max(w / img.naturalWidth, h / img.naturalHeight);
    const sw = w / s;
    const sh = h / s;
    ctx.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) / 2, sw, sh, x, y, w, h);
  };
  const roundRect = (ctx, x, y, w, h, r) => {
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h);
  };
  const cssVar = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

  /** One project card, 256 by 320 card units (k pixels each): name, screenshot in a frame, stack, link or status. */
  const paintProjectCard = (cv, item, k) => {
    const p = PROJECTS[item];
    const ctx = cv.getContext("2d");
    const display = cssVar("--display") || "sans-serif";
    const body = cssVar("--body") || "sans-serif";
    const img = coverFor(p);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = "#10141c";
    ctx.fillRect(0, 0, cv.width, cv.height);
    if (img) {
      // backdrop: the screenshot shrunk to a few pixels and scaled back up, a soft field of its colours
      const tiny = document.createElement("canvas");
      tiny.width = 12;
      tiny.height = 15;
      drawCover(tiny.getContext("2d"), img, 0, 0, 12, 15);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(tiny, 0, 0, cv.width, cv.height);
    }
    const shade = ctx.createLinearGradient(0, 0, 0, cv.height);
    shade.addColorStop(0, "rgba(8, 10, 16, .55)");
    shade.addColorStop(0.5, "rgba(8, 10, 16, .4)");
    shade.addColorStop(1, "rgba(8, 10, 16, .85)");
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, cv.width, cv.height);

    ctx.setTransform(k, 0, 0, k, 0, 0);
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = "#eeeae1";
    ctx.font = `500 22px ${display}`;
    ctx.fillText(p.name, 16, 40, 180);
    ctx.fillStyle = "rgba(238, 234, 225, .68)";
    ctx.font = `400 10px ${body}`;
    ctx.fillText(t(`p.${p.slug}.client`, p.client), 16, 58, 224);
    ctx.textAlign = "right";
    ctx.fillText(String(p.year), 240, 40);
    ctx.textAlign = "left";

    const x = 12, y = 74, w = 232, h = 145;
    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, .6)";
    ctx.shadowBlur = 16 * k;
    ctx.shadowOffsetY = 6 * k;
    roundRect(ctx, x, y, w, h, 6);
    ctx.fillStyle = "#0a0c11";
    ctx.fill();
    ctx.restore();
    if (img) {
      ctx.save();
      roundRect(ctx, x, y, w, h, 6);
      ctx.clip();
      drawCover(ctx, img, x, y, w, h);
      ctx.restore();
    }
    roundRect(ctx, x + 0.5, y + 0.5, w - 1, h - 1, 5.5);
    ctx.strokeStyle = "rgba(255, 255, 255, .16)";
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = "rgba(238, 234, 225, .72)";
    ctx.font = `400 9.5px ${body}`;
    ctx.fillText(p.stack.slice(0, 4).join("  ·  "), 16, 246, 224);

    if (p.url) {
      ctx.fillStyle = "#ff5b3a";
      ctx.font = `600 10.5px ${body}`;
      ctx.fillText(`${t("work.visit")} ↗`, 16, 298, 190);
    } else if (p.status) {
      const label = t(`p.${p.slug}.status`, p.status);
      ctx.font = `600 9.5px ${body}`;
      const tw = Math.min(180, ctx.measureText(label).width);
      roundRect(ctx, 16, 284, tw + 18, 19, 9.5);
      ctx.fillStyle = "#ff5b3a";
      ctx.fill();
      ctx.fillStyle = "#140603";
      ctx.fillText(label, 25, 297, 180);
    }
    ctx.fillStyle = "rgba(238, 234, 225, .45)";
    ctx.font = `400 9.5px ${body}`;
    ctx.textAlign = "right";
    ctx.fillText(pad(item + 1), 240, 298);
    ctx.textAlign = "left";
  };

  // 100vw includes a classic scrollbar; expose its width so the full-bleed stage stays centred on the page.
  const syncScrollbar = () => document.documentElement.style.setProperty("--sbw", `${window.innerWidth - document.documentElement.clientWidth}px`);
  syncScrollbar();
  window.addEventListener("resize", syncScrollbar);

  const initCarousel = () => {
    if (!warpEl || !window.WarpCarousel || !PROJECTS.length) return;
    carousel = window.WarpCarousel.create(warpEl, {
      count: PROJECTS.length,
      paint: paintProjectCard,
      glows: PROJECTS.map((p) => p.glow),
      background: "#0a0c11", // same as --bg, so the stage has no visible edge
      trail: 0.34, // the lens smear keeps about a third of the way to the screen edge, so wide screens stay calm
      autoplay: true,
      interval: 4.5,
      step: 1,
      reducedMotion: reduced,
      onChange: (i, byUser) => renderFeature(i, byUser),
      onActivate: (i) => { const p = PROJECTS[i]; if (p?.url) window.open(p.url, "_blank", "noopener"); }
    });
    document.getElementById("warp-prev").addEventListener("click", () => carousel.prev());
    document.getElementById("warp-next").addEventListener("click", () => carousel.next());
    // Hold autoplay while the pointer or keyboard focus is on the carousel.
    const hold = () => carousel.setPaused(warpEl.matches(":hover") || warpEl.contains(document.activeElement));
    ["pointerenter", "pointerleave", "focusin", "focusout"].forEach((ev) => warpEl.addEventListener(ev, () => setTimeout(hold)));
  };

  const renderServices = () => {
    document.getElementById("services-list").innerHTML = SERVICES.map((k) => `
      <div class="svc${reveal ? " rise in" : ""}"><svg viewBox="0 0 40 40" aria-hidden="true">${ICONS[k]}</svg><h3>${esc(t(`svc.${k}.t`))}</h3><p>${esc(t(`svc.${k}.d`))}</p></div>`).join("");
  };

  const renderSteps = () => {
    document.getElementById("steps").innerHTML = STEPS.map((k) => `<li class="${reveal ? "rise in" : ""}"><h3>${esc(t(`step.${k}.t`))}</h3><p>${esc(t(`step.${k}.d`))}</p></li>`).join("");
  };

  const applyStatic = () => {
    document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n, el.textContent); });
    document.querySelectorAll("[data-i18n-aria]").forEach((el) => el.setAttribute("aria-label", t(el.dataset.i18nAria)));
    document.querySelectorAll("[data-i18n-ph]").forEach((el) => el.setAttribute("placeholder", t(el.dataset.i18nPh, el.placeholder)));
    document.title = `Luna Technologies — ${t("hero.kicker")}`;
  };

  // ---- Screen height ------------------------------------------------------
  // Desktop sections are sized to 100svh minus the sticky nav; its height changes with the language's font.
  const navEl = document.querySelector(".nav");
  new ResizeObserver(() => document.documentElement.style.setProperty("--nav-h", `${navEl.offsetHeight}px`)).observe(navEl);

  // ---- Quote form ---------------------------------------------------------
  // No backend: the message is written here and opened in the visitor's own WhatsApp or Gmail,
  // so nothing leaves the browser until they press send there.
  const CONTACT = {
    email: "hello@lunatechnologies.co", // sample address, replace before launch
    whatsapp: "", // digits only with country code, e.g. 57XXXXXXXXXX; empty opens WhatsApp's contact picker
  };
  const quote = document.getElementById("quote");
  const quoteError = document.getElementById("quote-error");
  const TYPE_KEYS = { site: "plan.site.name", folio: "plan.folio.name", auto: "plan.auto.name", other: "quote.other" };
  const fill = (key, vars) => t(key).replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "");

  document.querySelectorAll(".plan-cta").forEach((btn) => btn.addEventListener("click", () => {
    const radio = quote.querySelector(`input[name="type"][value="${btn.dataset.plan}"]`);
    if (radio) radio.checked = true;
    quote.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    quote.elements.msg.focus({ preventScroll: true });
  }));

  quote.addEventListener("input", (e) => { if (e.target.matches("[aria-invalid]")) e.target.removeAttribute("aria-invalid"); });
  quote.addEventListener("submit", (e) => {
    e.preventDefault();
    const { name, msg, consent } = quote.elements;
    const missing = [name, msg].filter((f) => !f.value.trim());
    [name, msg].forEach((f) => (missing.includes(f) ? f.setAttribute("aria-invalid", "true") : f.removeAttribute("aria-invalid")));
    if (missing.length || !consent.checked) {
      quoteError.textContent = t("quote.error");
      quoteError.hidden = false;
      (missing[0] || consent).focus();
      return;
    }
    quoteError.hidden = true;
    const type = t(TYPE_KEYS[quote.elements.type.value] || "quote.other");
    const body = [fill("quote.greet", { name: name.value.trim() }), fill("quote.project", { type }), "", msg.value.trim()].join("\n");
    const url = e.submitter?.value === "gmail"
      ? `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(CONTACT.email)}&su=${encodeURIComponent(fill("quote.subject", { type }))}&body=${encodeURIComponent(body)}`
      : `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(body)}`;
    window.open(url, "_blank", "noopener");
  });

  // ---- Language switcher ------------------------------------------------
  const langBtn = document.getElementById("lang-btn");
  const langList = document.getElementById("lang-list");
  const langCurrent = document.getElementById("lang-current");
  langList.innerHTML = I18N.languages.map((l) =>
    `<li role="option" id="lang-${esc(l.code)}" data-code="${esc(l.code)}" lang="${esc(l.code)}" tabindex="-1"><bdi>${esc(l.name)}</bdi></li>`).join("");
  const options = [...langList.querySelectorAll("[role=option]")];

  const setLang = (code, persist) => {
    lang = supported.includes(code) ? code : "en";
    const meta = I18N.languages.find((l) => l.code === lang);
    const root = document.documentElement;
    root.lang = lang;
    root.dir = meta?.dir === "rtl" ? "rtl" : "ltr";
    langCurrent.textContent = meta?.name || lang;
    options.forEach((o) => o.setAttribute("aria-selected", String(o.dataset.code === lang)));
    if (persist) { try { localStorage.setItem(LANG_KEY, lang); } catch {} }
    applyStatic();
    renderProjects(); renderServices(); renderSteps();
    renderFeature(); carousel?.repaint();
    menuBtn.textContent = links.classList.contains("open") ? t("nav.close") : t("nav.menu");
  };

  const openList = (open) => {
    langList.hidden = !open;
    langBtn.setAttribute("aria-expanded", String(open));
    if (open) (options.find((o) => o.dataset.code === lang) || options[0]).focus();
  };
  langBtn.addEventListener("click", () => openList(langList.hidden));
  langList.addEventListener("click", (e) => {
    const o = e.target.closest("[role=option]");
    if (o) { setLang(o.dataset.code, true); openList(false); langBtn.focus(); }
  });
  langList.addEventListener("keydown", (e) => {
    const i = options.indexOf(document.activeElement);
    if (e.key === "ArrowDown") { e.preventDefault(); options[(i + 1) % options.length].focus(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); options[(i - 1 + options.length) % options.length].focus(); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); document.activeElement.click(); }
    else if (e.key === "Escape") { openList(false); langBtn.focus(); }
  });
  document.addEventListener("click", (e) => { if (!e.target.closest(".lang")) openList(false); });

  // ---- Filters ----------------------------------------------------------
  const chips = document.querySelectorAll(".chip");
  chips.forEach((chip) => chip.addEventListener("click", () => {
    filter = chip.dataset.f;
    chips.forEach((c) => { const on = c === chip; c.classList.toggle("on", on); c.setAttribute("aria-pressed", String(on)); });
    const cards = [...grid.querySelectorAll(".card")];
    cards.forEach((card) => { card.hidden = filter !== "all" && card.dataset.cat !== filter; });
    fitColumns();
    if (animateCards) playCards(cards.filter((card) => !card.hidden && seenCards.has(card.dataset.slug)));
  }));

  // ---- Mobile menu ------------------------------------------------------
  const menuBtn = document.getElementById("menu-btn");
  const links = document.getElementById("nav-links");
  menuBtn.addEventListener("click", () => {
    const open = links.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.textContent = open ? t("nav.close") : t("nav.menu");
  });
  links.addEventListener("click", (e) => {
    if (e.target.tagName === "A") { links.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); menuBtn.textContent = t("nav.menu"); }
  });

  // ---- First render + reveal on scroll ---------------------------------
  let reveal = false; // after the first reveal pass, re-renders appear already visible
  setLang(lang, false);
  const rises = document.querySelectorAll(".svc, .steps li, .purpose-card");
  rises.forEach((el) => el.classList.add("rise"));
  if (reduced || !("IntersectionObserver" in window)) {
    rises.forEach((el) => el.classList.add("in"));
  } else {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); revealObserver.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    rises.forEach((el) => revealObserver.observe(el));
  }
  reveal = true;
  initCarousel();

  // ---- Starfield --------------------------------------------------------
  const canvas = document.getElementById("stars");
  const ctx = canvas.getContext("2d");
  let stars = [];
  let w = 0, h = 0, raf = 0;
  const size = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.round((w * h) / 5200);
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      r: Math.random() * 1.2 + 0.25, a: Math.random() * 0.6 + 0.2,
      s: Math.random() * 0.002 + 0.0006, p: Math.random() * Math.PI * 2,
      warm: Math.random() < 0.05
    }));
  };
  const draw = (time) => {
    ctx.clearRect(0, 0, w, h);
    for (const st of stars) {
      ctx.globalAlpha = reduced ? st.a : st.a * (0.6 + 0.4 * Math.sin(time * st.s + st.p));
      ctx.fillStyle = st.warm ? "#ff8f74" : "#eeeae1";
      ctx.beginPath(); ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (!reduced) raf = requestAnimationFrame(draw);
  };
  const starObserver = new ResizeObserver(() => { cancelAnimationFrame(raf); size(); draw(performance.now()); });
  starObserver.observe(canvas);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) cancelAnimationFrame(raf);
    else if (!reduced) { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); }
  });
}
