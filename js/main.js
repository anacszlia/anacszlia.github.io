import { applyLanguage } from "./i18n.js";
import { createPortfolioScene } from "./scene.js";

const STORAGE_KEY = "acs-portfolio-lang";

function currentLang() {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved === "pt" ? "pt" : "en";
}

function setLang(lang) {
  localStorage.setItem(STORAGE_KEY, lang);
  applyLanguage(lang);
}

applyLanguage(currentLang());

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const root = document.getElementById("scroll-root");
    if (!root || window.innerWidth >= 980) return;
    const id = link.getAttribute("href").slice(1);
    const target = document.getElementById(id);
    if (!target) return;
    event.preventDefault();
    root.scrollTo({ top: target.offsetTop - 12, behavior: "smooth" });
  });
});

document.getElementById("lang-toggle")?.addEventListener("click", () => {
  setLang(currentLang() === "en" ? "pt" : "en");
});

const canvas = document.getElementById("scene");
const overlay = document.getElementById("scene-objects");
try {
  const world = createPortfolioScene(canvas, overlay);
  window.__portfolioScene = world;
} catch (error) {
  canvas.style.display = "none";
  if (overlay) overlay.style.display = "none";
  console.error(error);
}
