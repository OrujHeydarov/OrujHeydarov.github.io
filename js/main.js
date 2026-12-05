// =========================================================
// Shared JavaScript for every page
// 1. Mobile navigation (full-screen chart menu)
// 2. Header background after scrolling + voyage progress line
// 3. Scroll reveal for elements marked with data-reveal
// 4. Current year in the footer
// =========================================================

// ---------- 1. Mobile navigation ----------
const navToggle = document.querySelector(".nav__toggle");
const navMenu = document.querySelector("#nav-menu");

function setMenu(open) {
  navToggle.setAttribute("aria-expanded", String(open));
  navToggle.querySelector(".visually-hidden").textContent = open ? "Close menu" : "Open menu";
  navMenu.classList.toggle("is-open", open);
  document.documentElement.classList.toggle("menu-open", open);
}

if (navToggle && navMenu) {
  navToggle.addEventListener("click", () => {
    setMenu(navToggle.getAttribute("aria-expanded") !== "true");
  });

  // Close with Escape and give focus back to the button
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && navMenu.classList.contains("is-open")) {
      setMenu(false);
      navToggle.focus();
    }
  });

  // Close after choosing a link (useful for same-page anchors)
  navMenu.addEventListener("click", (event) => {
    if (event.target.closest("a")) setMenu(false);
  });

  // Close if the window grows to desktop width
  window.matchMedia("(min-width: 761px)").addEventListener("change", (event) => {
    if (event.matches) setMenu(false);
  });
}

// ---------- 2. Header + voyage progress ----------
const header = document.querySelector(".site-header");
const progress = document.querySelector(".voyage-progress");
let scrollQueued = false;

function onScroll() {
  scrollQueued = false;
  const y = window.scrollY;
  header?.classList.toggle("is-scrolled", y > 12);
  if (progress) {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.setProperty("--progress", max > 0 ? Math.min(y / max, 1) : 0);
  }
}
window.addEventListener("scroll", () => {
  if (!scrollQueued) {
    scrollQueued = true;
    requestAnimationFrame(onScroll);
  }
}, { passive: true });
onScroll();

// ---------- 3. Scroll reveal ----------
const revealItems = document.querySelectorAll("[data-reveal]");
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
  revealItems.forEach((el) => observer.observe(el));
} else {
  revealItems.forEach((el) => el.classList.add("is-visible"));
}

// ---------- 4. Footer year ----------
document.querySelectorAll("[data-year]").forEach((el) => {
  el.textContent = new Date().getFullYear();
});
