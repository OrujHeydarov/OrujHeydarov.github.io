// =========================================================
// Mouse spotlight: a soft cyan "flashlight" that follows the cursor,
// reveals the hidden sea chart underneath, and leaves a faint trail.
//
// - Responsive: the light closes most of the gap to the cursor within ~60 ms
//   (time-based easing, so it feels the same on 60 Hz and 120 Hz screens),
//   in a requestAnimationFrame loop that stops when the light is still.
// - Never blocks clicks or text selection (pointer-events: none in CSS).
// - Touch devices (no hover / coarse pointer): disabled; CSS shows a slow
//   drifting glow instead.
// - prefers-reduced-motion: the light follows the cursor directly,
//   without easing or trail.
// =========================================================

(() => {
  const root = document.documentElement;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const reveal = document.querySelector(".ocean__reveal");

  if (!finePointer || !reveal) {
    root.classList.add("no-spotlight");
    return;
  }

  // ---------- Create the light + trail ----------
  const light = document.createElement("div");
  light.className = "spotlight";
  light.setAttribute("aria-hidden", "true");
  document.body.appendChild(light);

  // How quickly things catch up (ms; smaller = tighter). ~90% of the way in 2.3x this time.
  const LIGHT_EASE_MS = 26;
  const TRAIL_EASE_MS = 18;
  const TRAIL_LENGTH = reduceMotion ? 0 : 4;
  const trail = [];
  for (let i = 0; i < TRAIL_LENGTH; i++) {
    const dot = document.createElement("div");
    dot.className = "spotlight-trail";
    dot.setAttribute("aria-hidden", "true");
    // each dot is smaller and fainter than the one before
    dot.style.setProperty("--trail-o", (0.45 * (1 - i / TRAIL_LENGTH)).toFixed(2));
    dot.style.scale = (1 - i * 0.15).toFixed(2);
    document.body.appendChild(dot);
    trail.push({ el: dot, x: 0, y: 0 });
  }

  // ---------- Positions ----------
  const target = { x: window.innerWidth / 2, y: window.innerHeight / 3 };
  const pos = { ...target };
  let frame = null;
  let lastTime = null;

  function draw() {
    light.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
    // the reveal mask uses viewport coordinates (the layer is fixed)
    reveal.style.setProperty("--sx", `${pos.x}px`);
    reveal.style.setProperty("--sy", `${pos.y}px`);
    trail.forEach((t) => {
      t.el.style.transform = `translate3d(${t.x}px, ${t.y}px, 0)`;
    });
  }

  function step(now) {
    // Time since the last frame (capped, e.g. after the tab was in the background)
    const dt = lastTime === null ? 16.7 : Math.min(now - lastTime, 50);
    lastTime = now;
    const k = 1 - Math.exp(-dt / LIGHT_EASE_MS);
    const kTrail = 1 - Math.exp(-dt / TRAIL_EASE_MS);

    // Ease the light toward the cursor, and each trail dot toward the one ahead
    pos.x += (target.x - pos.x) * k;
    pos.y += (target.y - pos.y) * k;
    let leader = pos;
    let moving = Math.abs(target.x - pos.x) + Math.abs(target.y - pos.y) > 0.3;
    trail.forEach((t) => {
      t.x += (leader.x - t.x) * kTrail;
      t.y += (leader.y - t.y) * kTrail;
      if (Math.abs(leader.x - t.x) + Math.abs(leader.y - t.y) > 0.3) moving = true;
      leader = t;
    });
    draw();
    if (moving) {
      frame = requestAnimationFrame(step);
    } else {
      frame = null;
      lastTime = null; // next movement starts with a normal first frame
    }
  }

  function onMove(event) {
    if (event.pointerType === "touch") return; // touchscreen laptops: ignore finger input
    target.x = event.clientX;
    target.y = event.clientY;

    if (!root.classList.contains("has-spotlight")) {
      // first movement: start exactly at the cursor (no fly-in)
      pos.x = target.x; pos.y = target.y;
      trail.forEach((t) => { t.x = target.x; t.y = target.y; });
      root.classList.add("has-spotlight");
    }

    if (reduceMotion) {
      pos.x = target.x; pos.y = target.y;
      draw();
    } else if (!frame) {
      frame = requestAnimationFrame(step);
    }
  }

  window.addEventListener("pointermove", onMove, { passive: true });
  // Fade out when the cursor leaves the window, fade in when it comes back
  root.addEventListener("mouseleave", () => root.classList.remove("has-spotlight"));
  window.addEventListener("blur", () => root.classList.remove("has-spotlight"));
})();
