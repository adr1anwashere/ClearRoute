// Shared Light / Dark / System + A+ Larger Text accessibility controller.
// Persisted locally in browser storage; zero external calls.
export function initThemeControls() {
  const THEME_KEY = "clearroute_theme_mode_v1";
  const TEXT_KEY = "clearroute_large_text_v1";
  const mq = window.matchMedia("(prefers-color-scheme: dark)");

  let mode = "system";
  try {
    mode = localStorage.getItem(THEME_KEY) || "system";
  } catch {}

  let largeText = false;
  try {
    largeText = localStorage.getItem(TEXT_KEY) === "true";
  } catch {}

  function applyTheme() {
    const resolved = mode === "system" ? (mq.matches ? "dark" : "light") : mode;
    document.documentElement.setAttribute("data-cr-theme", resolved);
    document.querySelectorAll("[data-theme-mode]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.themeMode === mode));
    });
  }

  function applyTextSize() {
    document.documentElement.classList.toggle("cr-large-text", largeText);
    const btn = document.querySelector("#btn-text-size");
    if (btn) btn.setAttribute("aria-pressed", String(largeText));
  }

  mq.addEventListener("change", applyTheme);

  document.addEventListener("click", (e) => {
    const themeBtn = e.target.closest("[data-theme-mode]");
    if (themeBtn) {
      mode = themeBtn.dataset.themeMode;
      try { localStorage.setItem(THEME_KEY, mode); } catch {}
      applyTheme();
      return;
    }
    const textBtn = e.target.closest("#btn-text-size");
    if (textBtn) {
      largeText = !largeText;
      try { localStorage.setItem(TEXT_KEY, String(largeText)); } catch {}
      applyTextSize();
    }
  });

  applyTheme();
  applyTextSize();
}
