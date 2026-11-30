/**
 * Thema's: zelfde UX, andere UI. Elk thema is een set CSS-regels onder html[data-theme="..."]
 * (styles/themes/*.css) en heeft een licht en een donker variant (.dark).
 * De keuze geldt per apparaat (localStorage).
 *
 * FIFA 2000 en FIFA 2002 (styles/themes/retro-2000.css, retro-2002.css) zijn de stijl van een
 * voetbalgame-menu van rond 2000/2002, nagebouwd zonder logo's of beelden van de games.
 * Een thema voegt een klasse toe op <html> (rootClass); de retro-thema's gebruiken de klassenamen
 * van het decision board, zie components/themeRoot.tsx.
 */
export const THEMES = [
  { id: "standaard", label: "Glas", rootClass: "" }, // id blijft "standaard": staat al zo in localStorage
  { id: "zaal", label: "Zaal ⚽", rootClass: "th-zaal" },
  { id: "fifa-2000", label: "FIFA 2000", rootClass: "th-r2000" },
  { id: "fifa-2002", label: "FIFA 2002", rootClass: "th-r2002" },
] as const

export type ThemeId = (typeof THEMES)[number]["id"]

export const DEFAULT_THEME: ThemeId = "standaard"
export const THEME_STORAGE_KEY = "zvb-thema"

const isTheme = (value: unknown): value is ThemeId => THEMES.some((t) => t.id === value)

export function getStoredTheme(): ThemeId {
  try {
    const value = localStorage.getItem(THEME_STORAGE_KEY)
    return isTheme(value) ? value : DEFAULT_THEME
  } catch {
    return DEFAULT_THEME
  }
}

export function applyTheme(theme: ThemeId) {
  const root = document.documentElement
  // Korte fade bij wisselen (alles wat verandert krijgt een transitie)
  root.classList.add("theme-switching")
  root.dataset.theme = theme
  window.setTimeout(() => root.classList.remove("theme-switching"), 400)
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme)
  } catch {
    /* geen opslag beschikbaar: geldt alleen deze sessie */
  }
  window.dispatchEvent(new CustomEvent("zvb-theme", { detail: theme }))
}

/** Inline in <head>: zet data-theme vóór de eerste paint. */
export const themeChoiceBootScript = `(function(){try{var t=localStorage.getItem('${THEME_STORAGE_KEY}');var ok=${JSON.stringify(THEMES.map((t) => t.id))};document.documentElement.dataset.theme=ok.indexOf(t)>-1?t:'${DEFAULT_THEME}'}catch(e){}})()`
