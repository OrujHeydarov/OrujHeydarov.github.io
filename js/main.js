// =========================================================
// Shared JavaScript for every page
// 1. Mobile navigation toggle
// 2. Current year in the footer
// =========================================================

// ---------- 1. Mobile navigation ----------
const navToggle = document.querySelector(".nav__toggle");
const navMenu = document.querySelector("#nav-menu");

function setMenu(open) {
  navToggle.setAttribute("aria-expanded", String(open));
  navToggle.querySelector(".visually-hidden").textContent = open ? "Close menu" : "Open menu";
  navMenu.classList.toggle("is-open", open);
}

if (navToggle && navMenu) {
  navToggle.addEventListener("click", () => {
    const isOpen = navToggle.getAttribute("aria-expanded") === "true";
    setMenu(!isOpen);
  });

  // Close the menu with the Escape key
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && navMenu.classList.contains("is-open")) {
      setMenu(false);
      navToggle.focus();
    }
  });

  // Close the menu if the window is resized to desktop width
  window.matchMedia("(min-width: 721px)").addEventListener("change", (event) => {
    if (event.matches) setMenu(false);
  });
}

// ---------- 2. Footer year ----------
document.querySelectorAll("[data-year]").forEach((el) => {
  el.textContent = new Date().getFullYear();
});
