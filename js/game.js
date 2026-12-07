// =========================================================
// Play page: "Sea trial" logo-catching game (3 levels) that unlocks the Skills board
// (moved from the About page; the About page only shows the saved result, see js/skills.js)
//
// How it works
// - Logos (from js/tech-logos.js) fly from left to right in 3 lanes.
// - The player moves the catcher { } on the right edge between lanes
//   (arrow keys / W S, or tap/click a lane).
// - Each level: catch 10 logos with 3 lives; every missed logo costs a life.
// - Losing a level lets the player retry that level (earlier levels stay done).
// - Each cleared level unlocks its skill group(s): level 1 -> Programming + Web Development, and so on.
//   The number of cleared levels is saved in localStorage, so an UNFINISHED game
//   (1 or 2 levels cleared) continues after a refresh or after visiting the other pages.
// - A FINISHED game (all 3 levels cleared) shows the victory screen; the next time the
//   page loads, the save is cleared and a fresh game starts from level 1.
//
// All skill groups are hidden in the HTML, so nothing is shown without JavaScript.
// =========================================================

const CONFIG = {
  goal: 10,             // logos needed per level
  lives: 3,             // lives per level
  lanes: 3,
  storageKey: "oh-skill-levels",          // number of levels cleared (0-3); 3 = finished, reset on next load
  legacyKey: "oh-skills-unlocked",        // old "all skills unlocked" flag, removed on load
};

// Each level is a little faster than the one before.
// duration = ms a logo needs to cross the field (start of level -> end of level)
// minArrivalGap = shortest time between two logos reaching the catcher (the player's reaction time)
const LEVELS = [
  { startDuration: 2800, endDuration: 2400, spawnEvery: 1000, minArrivalGap: 780 },
  { startDuration: 2450, endDuration: 2080, spawnEvery: 880,  minArrivalGap: 700 },
  { startDuration: 2170, endDuration: 1830, spawnEvery: 780,  minArrivalGap: 630 },
];
const SPEED_VARIATION = 0.06; // each logo is up to 6% faster or slower, so the rhythm is less mechanical
const SWAY_PX = 3;            // gentle up-and-down "wave" motion while a logo crosses (visual only)

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const game = document.querySelector("[data-logo-game]");
const board = document.querySelector("[data-skills-board]");

if (game && board && typeof TECH_LOGOS !== "undefined") {
  // ---------- Elements ----------
  const field = game.querySelector("[data-field]");
  const catcher = game.querySelector("[data-catcher]");
  const overlay = game.querySelector("[data-overlay]");
  const overlayTitle = game.querySelector("[data-overlay-title]");
  const overlayText = game.querySelector("[data-overlay-text]");
  const startBtn = game.querySelector("[data-start]");
  const levelEl = game.querySelector("[data-level]");
  const stepsEl = game.querySelector("[data-level-steps]");
  const levelBanner = game.querySelector("[data-level-banner]");
  const scoreEl = game.querySelector("[data-score]");
  const fillEl = game.querySelector("[data-progress-fill]");
  const livesEl = game.querySelector("[data-lives]");
  const livesText = game.querySelector("[data-lives-text]");
  const announcer = game.querySelector("[data-announcer]");
  const banner = board.querySelector("[data-skills-banner]");
  const hint = board.querySelector("[data-skills-hint]");
  const groups = [...board.querySelectorAll("[data-skill-group]")];

  game.querySelector("[data-goal]").textContent = CONFIG.goal;
  game.querySelector("[data-level-total]").textContent = LEVELS.length;

  // ---------- Game state ----------
  let level = 0;          // index of the level being played / played next
  let levelsDone = 0;     // how many levels are cleared in this run
  let unlocked = 0;       // how many levels are cleared in this game (saved until the game is completed)
  let state = null;       // per-round state, created by startLevel()
  let catcherLane = 1;
  let frameId = null;
  let bannerTimer = null;

  // ---------- Helpers ----------
  function svgFor(logo) {
    return `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${logo.path}"/></svg>`;
  }

  function announce(message) {
    announcer.textContent = message;
  }

  function removeLater(el, ms) {
    // Removed by timer (not animationend) so it also works with reduced motion
    setTimeout(() => el.remove(), ms);
  }

  function restartAnimation(el, className) {
    el.classList.remove(className);
    void el.offsetWidth; // force reflow so the animation plays again
    el.classList.add(className);
  }

  function livesLabel(n) {
    return `${n} ${n === 1 ? "life" : "lives"}`;
  }

  function setCatcherLane(lane) {
    catcherLane = Math.max(0, Math.min(CONFIG.lanes - 1, lane));
    catcher.style.setProperty("--lane", catcherLane);
  }

  function renderHearts(lives) {
    livesEl.querySelectorAll(".heart").forEach((heart, i) => heart.classList.toggle("is-lost", i >= lives));
    livesText.textContent = `${livesLabel(lives)} left`;
  }

  function renderScore(score) {
    scoreEl.textContent = score;
    fillEl.style.width = `${(score / CONFIG.goal) * 100}%`;
  }

  function renderLevel() {
    levelEl.textContent = Math.min(level + 1, LEVELS.length);
    stepsEl.querySelectorAll("li").forEach((step, i) => {
      step.classList.toggle("is-done", i < levelsDone);
      step.classList.toggle("is-current", i === level && i >= levelsDone);
    });
  }

  function showOverlay(title, text, buttonLabel, isWin = false) {
    overlayTitle.textContent = title;
    overlayText.textContent = text;
    startBtn.textContent = buttonLabel;
    overlay.classList.toggle("is-win", isWin);
    overlay.hidden = false;
    restartAnimation(overlay, "is-entering");
    startBtn.focus({ preventScroll: true });
  }

  function floatLabel(text, lane, type) {
    const label = document.createElement("span");
    label.className = `float-label float-label--${type}`;
    label.style.setProperty("--lane", lane);
    label.textContent = text;
    label.setAttribute("aria-hidden", "true");
    field.appendChild(label);
    removeLater(label, 700);
  }

  function showLevelBanner(text) {
    levelBanner.textContent = text;
    restartAnimation(levelBanner, "is-showing");
    clearTimeout(bannerTimer);
    bannerTimer = setTimeout(() => levelBanner.classList.remove("is-showing"), 1150);
  }

  // Create the hearts and the level steps once
  for (let i = 0; i < CONFIG.lives; i++) {
    livesEl.insertAdjacentHTML(
      "afterbegin",
      '<svg class="heart" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.2 3 4.5 6.6 4.5c2.1 0 3.5 1.1 4.4 2.5h2c.9-1.4 2.3-2.5 4.4-2.5 3.6 0 5.7 3.7 4.2 7.2C19.5 16.4 12 21 12 21z"/></svg>'
    );
  }
  LEVELS.forEach((_, i) => stepsEl.insertAdjacentHTML("beforeend", `<li>${i + 1}</li>`));

  // ---------- Game flow ----------
  function startLevel() {
    // "Play again" after a completed game: start a fresh game, exactly like a refresh would,
    // so the new run's progress is saved (and survives a refresh) like any unfinished game.
    if (level === 0 && unlocked >= LEVELS.length) {
      unlocked = 0;
      try { localStorage.removeItem(CONFIG.storageKey); } catch (e) { /* ignore */ }
      banner.hidden = true;
      renderGroups();
    }

    // Clear leftovers from the previous round
    field.querySelectorAll(".tech-logo, .float-label, .confetti").forEach((el) => el.remove());

    state = {
      running: true,
      settings: LEVELS[level],
      score: 0,
      lives: CONFIG.lives,
      clock: 0,            // game time in ms (pauses when the tab is hidden)
      lastTime: null,
      nextSpawn: 1100,     // first logo appears after the "Level N" banner
      lastArrival: -Infinity,
      lastLane: -1,
      logos: [],
    };
    renderScore(0);
    renderHearts(CONFIG.lives);
    renderLevel();
    setCatcherLane(1);
    overlay.hidden = true;
    field.focus({ preventScroll: true });
    showLevelBanner(`Level ${level + 1}`);
    announce(`Level ${level + 1} of ${LEVELS.length} started. Catch ${CONFIG.goal} logos. You have ${livesLabel(CONFIG.lives)}.`);

    cancelAnimationFrame(frameId);
    frameId = requestAnimationFrame(tick);
  }

  function spawnLogo() {
    const s = state.settings;
    const progress = state.score / CONFIG.goal;
    const baseDuration = s.startDuration - (s.startDuration - s.endDuration) * progress;
    const duration = baseDuration * (1 + (Math.random() * 2 - 1) * SPEED_VARIATION);
    const arrival = state.clock + duration;

    // Keep a fair gap between logos reaching the catcher
    if (arrival < state.lastArrival + s.minArrivalGap) {
      state.nextSpawn = state.clock + (state.lastArrival + s.minArrivalGap - arrival);
      return;
    }

    // Random lane; repeating the previous lane is made less likely
    let lane = Math.floor(Math.random() * CONFIG.lanes);
    if (lane === state.lastLane && Math.random() < 0.5) {
      lane = (lane + 1 + Math.floor(Math.random() * (CONFIG.lanes - 1))) % CONFIG.lanes;
    }
    state.lastLane = lane;

    const logo = TECH_LOGOS[Math.floor(Math.random() * TECH_LOGOS.length)];
    const el = document.createElement("div");
    el.className = "tech-logo";
    el.style.setProperty("--lane", lane);
    el.style.setProperty("--logo-color", logo.color);
    if (logo.bg) el.style.setProperty("--tile-bg", logo.bg);
    el.dataset.lane = lane;
    el.title = logo.name;
    el.innerHTML = svgFor(logo);
    field.appendChild(el);

    state.logos.push({ el, lane, name: logo.name, start: state.clock, duration, phase: Math.random() * Math.PI * 2, done: false });
    state.lastArrival = arrival;
    state.nextSpawn = state.clock + s.spawnEvery * (0.75 + Math.random() * 0.5);
  }

  function tick(now) {
    if (!state || !state.running) return;

    // Advance game time; cap the step so a hidden tab doesn't "jump" the game
    const delta = state.lastTime === null ? 16 : Math.min(now - state.lastTime, 50);
    state.lastTime = now;
    state.clock += delta;

    if (state.clock >= state.nextSpawn) spawnLogo();

    // Distance from the left edge to the catcher (measured every frame: handles resizing)
    const tile = state.logos.length ? state.logos[0].el.offsetWidth : 0;
    const endX = field.clientWidth - catcher.offsetWidth - tile;

    for (const logo of state.logos) {
      if (logo.done) continue;
      const p = (state.clock - logo.start) / logo.duration;
      const x = -tile + p * (endX + tile);
      // a small wave motion inside the lane (the lane, and so the catch, never changes)
      const y = reduceMotion ? 0 : Math.sin(state.clock / 260 + logo.phase) * SWAY_PX;
      logo.el.style.transform = `translate3d(${x}px, ${y.toFixed(1)}px, 0)`;
      if (p >= 1) resolveLogo(logo);
      if (!state.running) return; // the round ended inside resolveLogo
    }
    state.logos = state.logos.filter((l) => !l.done);

    frameId = requestAnimationFrame(tick);
  }

  function resolveLogo(logo) {
    logo.done = true;

    if (logo.lane === catcherLane) {
      state.score += 1;
      renderScore(state.score);
      logo.el.classList.add("is-caught");
      restartAnimation(catcher, "is-catching");
      floatLabel("+1", logo.lane, "plus");
      if (state.score >= CONFIG.goal) return endRound(true);
    } else {
      state.lives -= 1;
      renderHearts(state.lives);
      logo.el.classList.add("is-missed");
      restartAnimation(field, "is-shaking");
      floatLabel("miss", logo.lane, "miss");
      if (state.lives > 0) announce(`Missed ${logo.name}. ${livesLabel(state.lives)} left.`);
      if (state.lives <= 0) return endRound(false);
    }
    removeLater(logo.el, 650);
  }

  function endRound(won) {
    state.running = false;
    cancelAnimationFrame(frameId);

    // Fade out every logo still flying
    state.logos.forEach((l) => {
      if (!l.done) l.el.classList.add("is-cleared");
      removeLater(l.el, 650);
    });

    const n = level + 1;

    if (!won) {
      // Same level again; earlier levels stay cleared
      showOverlay(
        `Game over on level ${n}`,
        `You caught ${state.score} of ${CONFIG.goal}. Your cleared levels are saved, so just retry this one.`,
        `Retry level ${n}`
      );
      announce(`Game over on level ${n}. You caught ${state.score} of ${CONFIG.goal} logos.`);
      return;
    }

    levelsDone = n;
    const newGroup = unlockGroup(n);

    if (n < LEVELS.length) {
      // Level complete: move on to the next one
      level += 1;
      renderLevel();
      celebrate(16);
      showOverlay(
        `Level ${n} complete!`,
        newGroup
          ? `Skill group ${n} unlocked below! Next: level ${n + 1}, a little faster.`
          : `Next up: level ${n + 1}. The logos get a little faster. Fresh score, ${livesLabel(CONFIG.lives)}.`,
        `Continue to level ${n + 1}`,
        true
      );
      announce(`Level ${n} complete!${newGroup ? ` ${groupName(n)} skills unlocked below.` : ""} Press the button to continue to level ${n + 1}.`);
      return;
    }

    // All levels cleared: victory
    renderLevel();
    celebrate(48);
    showOverlay("Victory! All 3 levels cleared", "Every skill group is unlocked. Scroll down to see them.", "Play again", true);
    announce(`Victory! You cleared all 3 levels.${newGroup ? ` ${groupName(n)} skills unlocked below.` : ""} All skill groups are now visible.`);
    level = 0;       // "Play again" starts a fresh game from level 1 (see startLevel)
    levelsDone = 0;
  }

  function celebrate(pieces) {
    if (reduceMotion) return;
    const colors = ["#8DEEEE", "#B0E0E6", "#F4F7FA", "#3776AB", "#E76F00", "#F7DF1E"];
    for (let i = 0; i < pieces; i++) {
      const piece = document.createElement("span");
      piece.className = "confetti";
      const angle = Math.random() * Math.PI * 2;
      const dist = 90 + Math.random() * 220;
      piece.style.setProperty("--c", colors[i % colors.length]);
      piece.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
      piece.style.setProperty("--dy", `${Math.sin(angle) * dist * 0.6 + 60}px`);
      piece.style.setProperty("--rot", `${Math.random() * 720 - 360}deg`);
      piece.setAttribute("aria-hidden", "true");
      field.appendChild(piece);
      removeLater(piece, 1400);
    }
  }

  // ---------- Skills board: one group per cleared level ----------
  function readProgress() {
    try {
      localStorage.removeItem(CONFIG.legacyKey);
      const saved = parseInt(localStorage.getItem(CONFIG.storageKey), 10);
      if (!Number.isInteger(saved) || saved <= 0) return 0;
      if (saved >= LEVELS.length) {
        // The previous game was completed: clear the save so this visit starts a fresh game
        localStorage.removeItem(CONFIG.storageKey);
        return 0;
      }
      return saved; // unfinished game: continue where the player left off
    } catch (e) {
      return 0; // storage blocked (e.g. strict privacy mode): start locked
    }
  }

  function saveProgress() {
    try { localStorage.setItem(CONFIG.storageKey, String(unlocked)); } catch (e) { /* ignore */ }
  }

  // All skill cards unlocked by level n (level 1 unlocks two: Programming and Web Development)
  function groupsFor(n) {
    return groups.filter((group) => Number(group.dataset.skillGroup) === n);
  }

  function groupName(n) {
    return groupsFor(n).map((group) => {
      const title = group.querySelector(".skill-group__title").cloneNode(true);
      title.querySelector(".skill-group__lvl").remove();
      return title.textContent.trim();
    }).join(" & ");
  }

  // Show exactly the groups 1..unlocked; keep the rest hidden
  function renderGroups() {
    groups.forEach((group) => { group.hidden = Number(group.dataset.skillGroup) > unlocked; });
    if (unlocked < LEVELS.length) {
      hint.textContent = `Clear level ${unlocked + 1} to unlock ${unlocked === 0 ? "the first" : "the next"} skill group.`;
      hint.hidden = false;
    } else {
      hint.hidden = true;
    }
  }

  // Called when level n is won. Returns true if this unlocked a new group.
  function unlockGroup(n) {
    if (n <= unlocked) return false; // replaying a level that was already cleared
    unlocked = n;
    saveProgress();
    renderGroups();

    banner.textContent = `LVL ${n} unlocked: ${groupName(n)}`;
    banner.hidden = false;
    if (!reduceMotion) {
      restartAnimation(banner, "is-revealing");
      groupsFor(n).forEach((group) => restartAnimation(group, "is-revealing"));
    }
    return true;
  }

  // Give each tile its position number (used for the staggered animation)
  board.querySelectorAll(".skill-group").forEach((group) => {
    group.querySelectorAll(".skill-tile").forEach((tile, t) => tile.style.setProperty("--t", t));
  });

  // Swap the text icons for the real logos (SITE_LOGOS: extra logos for the Web Development card)
  const allLogos = TECH_LOGOS.concat(typeof SITE_LOGOS !== "undefined" ? SITE_LOGOS : []);
  board.querySelectorAll("[data-logo]").forEach((icon) => {
    const logo = allLogos.find((l) => l.name === icon.dataset.logo);
    if (!logo) return;
    icon.style.setProperty("--logo-color", logo.color);
    if (logo.bg) icon.style.background = logo.bg; // e.g. the yellow JavaScript logo on a dark tile
    icon.innerHTML = svgFor(logo);
  });

  // ---------- Controls ----------
  field.addEventListener("keydown", (event) => {
    if (!state || !state.running) return;
    const key = event.key.toLowerCase();
    if (key === "arrowup" || key === "w") {
      setCatcherLane(catcherLane - 1);
      event.preventDefault();
    } else if (key === "arrowdown" || key === "s") {
      setCatcherLane(catcherLane + 1);
      event.preventDefault();
    }
  });

  field.addEventListener("pointerdown", (event) => {
    if (!state || !state.running) return;
    const rect = field.getBoundingClientRect();
    const lane = Math.floor(((event.clientY - rect.top) / rect.height) * CONFIG.lanes);
    setCatcherLane(lane);
  });

  // One button for every screen: start, continue, retry and play again
  startBtn.addEventListener("click", startLevel);

  // Pause-safe: stop the loop when the tab is hidden, resume when visible
  document.addEventListener("visibilitychange", () => {
    if (!state || !state.running) return;
    if (document.hidden) {
      cancelAnimationFrame(frameId);
    } else {
      state.lastTime = null;
      frameId = requestAnimationFrame(tick);
    }
  });

  // ---------- Initial state ----------
  game.hidden = false;
  unlocked = readProgress();
  renderGroups();

  if (unlocked > 0) {
    // Returning visitor part-way through: continue with the next level
    level = unlocked;
    levelsDone = unlocked;
    overlayTitle.textContent = `Welcome back! Level ${unlocked} cleared`;
    overlayText.textContent = `Your unlocked skills are saved. Clear level ${unlocked + 1} to unlock the next group.`;
    startBtn.textContent = `Continue to level ${unlocked + 1}`;
  }
  // (A completed game is never restored here: readProgress() resets it to 0.)

  renderHearts(CONFIG.lives);
  renderLevel();
  setCatcherLane(1);
}
