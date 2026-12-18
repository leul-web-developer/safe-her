const modal = document.querySelector("#support-modal");
const supportForm = document.querySelector("#support-form");
const confirmation = document.querySelector("#form-confirmation");
const toast = document.querySelector("#toast");
const sidebar = document.querySelector("#sidebar");
const menuButton = document.querySelector(".mobile-menu");
let lastFocusedElement = null;
let toastTimer;

document.querySelector("#welcome-date").textContent = new Intl.DateTimeFormat("en-ET", {
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric",
}).format(new Date()).toUpperCase();
document.querySelector("#current-year").textContent = String(new Date().getFullYear());

function openSupport() {
  lastFocusedElement = document.activeElement;
  modal.hidden = false;
  document.body.style.overflow = "hidden";
  modal.querySelector(".modal-close").focus();
}

function closeSupport() {
  modal.hidden = true;
  document.body.style.overflow = "";
  confirmation.hidden = true;
  if (lastFocusedElement) lastFocusedElement.focus();
}

document.querySelectorAll("[data-open-support]").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    openSupport();
    sidebar.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
  });
});

modal.querySelector(".modal-close").addEventListener("click", closeSupport);
modal.addEventListener("click", (event) => {
  if (event.target === modal) closeSupport();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !modal.hidden) closeSupport();
  if (event.key === "/" && modal.hidden && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) {
    event.preventDefault();
    document.querySelector(".search-box input").focus();
  }
});

supportForm.addEventListener("submit", (event) => {
  event.preventDefault();
  confirmation.hidden = false;
});

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("show"), 2400);
}

document.querySelectorAll(".save-button").forEach((button) => {
  button.addEventListener("click", () => {
    const saved = button.getAttribute("aria-pressed") !== "true";
    button.setAttribute("aria-pressed", String(saved));
    showToast(saved ? "Saved to your opportunities." : "Removed from your saved opportunities.");
  });
});

menuButton.addEventListener("click", () => {
  const isOpen = sidebar.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(isOpen));
});

document.querySelectorAll(".primary-nav .nav-link").forEach((link) => {
  link.addEventListener("click", () => {
    document.querySelectorAll(".primary-nav .nav-link").forEach((item) => item.classList.remove("active"));
    link.classList.add("active");
    sidebar.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
  });
});

document.querySelector(".notification-button").addEventListener("click", () => {
  showToast("You're all caught up.");
});
