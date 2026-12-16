// Intro: the 3D video of the logo assembling itself (see the intro block in css/styles.css).
// It plays on every load; index.html skips it only when the visitor asks for reduced motion.
// The video's last frame is the hero moon, so at the end the still hero image takes its place and flies into the hero.
(() => {
  const root = document.documentElement;
  const intro = document.getElementById("intro");
  if (!intro) return;
  if (!root.classList.contains("intro-on")) { intro.remove(); return; }

  const video = intro.querySelector(".intro-video");
  const img = intro.querySelector(".intro-img");
  const START_BY = 2500; // ms after navigation start: if the video is not playing by then, skip the intro
  let done = false;
  let hero = null;

  const finish = () => {
    hero?.style.removeProperty("opacity");
    intro.remove();
    root.classList.remove("intro-on");
  };
  // The page cannot scroll while the intro covers it, so a link to a section (#work) is honoured once it leaves.
  const toSection = () => {
    if (location.hash.length < 2) return;
    try { document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({ behavior: "auto", block: "start" }); } catch (e) {}
  };
  // Animation "finish" events never fire in a background tab, so a timer always closes the intro too.
  const after = (anim, ms, fn) => {
    let ran = false;
    const go = () => { if (!ran) { ran = true; fn(); } };
    anim.finished.then(go, go);
    setTimeout(go, ms);
  };

  const leave = () => {
    if (done) return;
    done = true;
    const ended = video.ended || (video.duration && video.currentTime >= video.duration - 0.05);
    const target = document.querySelector(".moon canvas, .moon img");
    hero = target?.closest(".moon");
    hero?.style.setProperty("opacity", "0");
    intro.classList.add("leave");
    root.classList.remove("intro-on"); // the page appears under the fading layer; the hero moon waits for the flight
    toSection();
    intro.querySelector(".intro-skip").animate([{ opacity: 0 }], { duration: 300, fill: "forwards" });
    const to = target?.getBoundingClientRect();
    // Skipped midway, or the hero moon is not on screen: fade the whole layer out.
    if (!ended || !to || !to.width || to.bottom < 0 || to.top > innerHeight) {
      after(intro.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, easing: "ease", fill: "forwards" }), 650, finish);
      return;
    }
    // The video ended on the hero render: swap in the still (same pixels) and fly it onto the hero moon.
    img.style.opacity = "1";
    video.style.visibility = "hidden";
    const from = img.getBoundingClientRect();
    const dx = to.left - from.left, dy = to.top - from.top, s = to.width / from.width;
    const fly = img.animate([
      { transform: "translate(0, 0) scale(1)" },
      { transform: `translate(${dx}px, ${dy}px) scale(${s})` }
    ], { duration: 900, easing: "cubic-bezier(.65, 0, .25, 1)", fill: "forwards" });
    after(fly, 1050, () => {
      hero?.style.removeProperty("opacity"); // the hero moon is now exactly under the flown copy
      after(intro.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: "forwards" }), 350, finish);
    });
  };

  video.addEventListener("ended", leave);
  video.addEventListener("error", leave, true);
  video.play().catch(leave); // autoplay refused (e.g. power saving): straight to the page
  setTimeout(() => { if (video.paused || video.currentTime === 0) leave(); }, Math.max(0, START_BY - performance.now()));
  setTimeout(leave, 7000); // never longer than this, whatever the video does

  intro.addEventListener("click", leave);
  addEventListener("keydown", leave, { once: true });
  addEventListener("wheel", leave, { once: true, passive: true });
  addEventListener("touchmove", leave, { once: true, passive: true });
})();
