// =========================================================
// About page: "unlock the skill tree" mini-game
//
// In the HTML every skill list is visible, so the page still works
// without JavaScript. This script locks the lists, then unlocks each
// level when it is clicked and updates the progress bar.
// =========================================================

const game = document.querySelector("[data-skill-game]");

if (game) {
  const buttons = game.querySelectorAll(".skill-level__head");
  const countEl = game.querySelector("[data-unlocked-count]");
  const totalEl = game.querySelector("[data-total-count]");
  const fillEl = game.querySelector("[data-progress-fill]");
  const messageEl = game.querySelector("[data-skill-message]");
  const total = buttons.length;
  let unlocked = 0;

  // Turn on "game mode": lock every level
  game.classList.add("is-active");
  totalEl.textContent = total;

  buttons.forEach((button) => {
    const list = document.getElementById(button.getAttribute("aria-controls"));
    button.setAttribute("aria-expanded", "false");
    list.hidden = true;

    button.addEventListener("click", () => {
      const isOpen = button.getAttribute("aria-expanded") === "true";

      // The first time a level opens, it counts as "unlocked"
      if (!isOpen && !button.dataset.unlocked) {
        button.dataset.unlocked = "true";
        unlocked += 1;
        updateProgress();
      }

      // After unlocking, the button simply shows / hides the list
      button.setAttribute("aria-expanded", String(!isOpen));
      list.hidden = isOpen;
    });
  });

  function updateProgress() {
    countEl.textContent = unlocked;
    fillEl.style.width = `${(unlocked / total) * 100}%`;
    if (unlocked === total) {
      messageEl.textContent = "All levels unlocked! Thanks for exploring my skills.";
    }
  }
}
