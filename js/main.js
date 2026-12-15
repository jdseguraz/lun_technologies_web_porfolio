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
    platform: '<rect x="4" y="5" width="14" height="13" rx="2"/><rect x="22" y="5" width="14" height="8" rx="2"/><rect x="22" y="17" width="14" height="18" rx="2"/><rect x="4" y="22" width="14" height="13" rx="2"/>',
    motion: '<circle cx="20" cy="20" r="15"/><path d="M16 13.5v13l11-6.5z"/>',
    care: '<path d="M20 35s-13-7.5-13-17a7 7 0 0 1 13-3.6A7 7 0 0 1 33 18c0 9.5-13 17-13 17z"/>'
  };
  const SERVICES = ["site", "platform", "motion", "care"];
  const STEPS = ["discover", "design", "build", "launch"]; // icons follow the moon phases

  // ---- Renderers --------------------------------------------------------
  const grid = document.getElementById("grid");
  let filter = "all";

  const renderProjects = () => {
    grid.innerHTML = (window.PROJECTS || []).map((p) => {
      const status = p.status ? t(`p.${p.slug}.status`, p.status) : "";
      return `
      <article class="card${p.url ? " linked" : ""}${reveal ? " rise in" : ""}" data-cat="${esc(p.category)}" id="project-${esc(p.slug)}"${filter !== "all" && p.category !== filter ? " hidden" : ""}>
        <div class="cover"><img src="${esc(p.cover.src)}" alt="${esc(p.cover.alt || p.name)}" loading="lazy" width="1600" height="1000">${status ? `<span class="badge">${esc(status)}</span>` : ""}</div>
        <div class="info">
          <div class="meta"><span>${esc(t(`p.${p.slug}.client`, p.client))}</span><span>${esc(p.year)}</span></div>
          <h3>${p.url ? `<a class="card-link" href="${esc(p.url)}" target="_blank" rel="noopener" aria-label="${esc(`${p.name}, ${t("work.visit")} (${t("work.newtab")})`)}">${esc(p.name)}</a>` : esc(p.name)}</h3>
          <p>${esc(t(`p.${p.slug}.summary`, p.summary))}</p>
          <ul class="stack">${p.stack.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
          ${p.url ? `<span class="visit" aria-hidden="true">${esc(t("work.visit"))}<svg viewBox="0 0 16 16"><path d="M5 11 11 5M6 5h5v5"/></svg></span>` : ""}
        </div>
      </article>`;
    }).join("");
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
    document.title = `Luna Technologies — ${t("hero.kicker")}`;
  };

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
    grid.querySelectorAll(".card").forEach((card) => { card.hidden = filter !== "all" && card.dataset.cat !== filter; });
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
  const rises = document.querySelectorAll(".card, .svc, .steps li");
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
