// =========================================================
// About page: Skills section (no gameplay here).
//
// The skill cards start locked in the HTML (also without JavaScript).
// The game lives on play.html (js/game.js) and saves how many levels the
// visitor has cleared in localStorage. This script only READS that value
// and opens the matching skill groups; it never changes the saved progress.
// =========================================================

(() => {
  const STORAGE_KEY = "oh-skill-levels"; // same key as js/game.js
  const LEVEL_COUNT = 3;

  const section = document.getElementById("skills");
  if (!section) return;

  let cleared = 0;
  try {
    const saved = parseInt(localStorage.getItem(STORAGE_KEY), 10);
    if (Number.isInteger(saved)) cleared = Math.max(0, Math.min(saved, LEVEL_COUNT));
  } catch (e) {
    cleared = 0; // storage blocked: keep everything locked
  }

  // Open every group unlocked by a cleared level
  section.querySelectorAll("[data-skill-group]").forEach((group) => {
    if (Number(group.dataset.skillGroup) <= cleared) group.classList.remove("is-locked");
  });

  // Swap the text icons of the open groups for the real logos (js/tech-logos.js)
  if (typeof TECH_LOGOS !== "undefined") {
    const allLogos = TECH_LOGOS.concat(typeof SITE_LOGOS !== "undefined" ? SITE_LOGOS : []);
    section.querySelectorAll(".skill-group:not(.is-locked) [data-logo]").forEach((icon) => {
      const logo = allLogos.find((l) => l.name === icon.dataset.logo);
      if (!logo) return;
      icon.style.setProperty("--logo-color", logo.color);
      if (logo.bg) icon.style.background = logo.bg;
      icon.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${logo.path}"/></svg>`;
    });
  }

  // Short progress line above the cards
  const status = section.querySelector("[data-skills-status]");
  if (status) {
    status.textContent = cleared === 0
      ? "No skills discovered yet: every group is still locked."
      : cleared < LEVEL_COUNT
        ? `${cleared} of ${LEVEL_COUNT} levels cleared: keep sailing to discover the rest.`
        : "All skills discovered. Well sailed!";
    status.hidden = false;
  }
})();
