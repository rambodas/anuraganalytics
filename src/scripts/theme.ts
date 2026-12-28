const THEME_KEY = "theme";
const HINT_KEY = "aa:dark-mode-hint";
const LIGHT = "light";
const DARK = "dark";

function getPreferredTheme(): string {
  const initial = document.documentElement.dataset.theme;
  if (initial) return initial;
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? DARK
    : LIGHT;
}

// Reuse the value already set by the inline FOUC-prevention script if available.
let themeValue: string =
  (window as unknown as { __theme?: { value: string } }).__theme?.value ??
  getPreferredTheme();

function persist(): void {
  try {
    localStorage.setItem(THEME_KEY, themeValue);
  } catch {
    // A blocked write should not prevent switching the current page.
  }
  reflect();
}

function reflect(): void {
  const root = document.firstElementChild;
  root?.setAttribute("data-theme", themeValue);
  root?.classList.toggle("dark", themeValue === DARK);
  const button = document.querySelector("#theme-btn");
  button?.setAttribute("aria-pressed", String(themeValue === DARK));
  button?.removeAttribute("data-hint");

  // Fill <meta name="theme-color"> with the computed background colour so
  // Android's browser chrome matches the page background.
  const bg = window.getComputedStyle(document.body).backgroundColor;
  document
    .querySelector("meta[name='theme-color']")
    ?.setAttribute("content", bg);
}

function setup(): void {
  reflect();
  const button = document.querySelector("#theme-btn");
  if (!button) return;
  button.addEventListener("click", () => {
    themeValue = themeValue === LIGHT ? DARK : LIGHT;
    persist();
  });

  // Mobile has its own CSS cue. Keep the one-time invitation for desktop.
  if (themeValue !== LIGHT || !window.matchMedia("(min-width: 40rem)").matches)
    return;
  try {
    if (localStorage.getItem(THEME_KEY) || localStorage.getItem(HINT_KEY))
      return;
    localStorage.setItem(HINT_KEY, "1");
  } catch {
    return;
  }
  button.setAttribute("data-hint", "");
  window.setTimeout(() => button.removeAttribute("data-hint"), 4500);
}

setup();

// Re-run after View Transitions navigation.
document.addEventListener("astro:after-swap", setup);

// Carry the theme-color value across View Transitions to prevent the
// Android navigation bar from flashing during page transitions.
document.addEventListener("astro:before-swap", event => {
  const color = document
    .querySelector("meta[name='theme-color']")
    ?.getAttribute("content");
  if (color) {
    (event as { newDocument: Document }).newDocument
      .querySelector("meta[name='theme-color']")
      ?.setAttribute("content", color);
  }
});

// Follow the device until the reader makes an explicit choice.
window
  .matchMedia("(prefers-color-scheme: dark)")
  .addEventListener("change", ({ matches }) => {
    try {
      if (localStorage.getItem(THEME_KEY)) return;
    } catch {
      // Device preferences still work without storage.
    }
    themeValue = matches ? DARK : LIGHT;
    reflect();
  });
