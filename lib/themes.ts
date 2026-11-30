/**
 * Thema's: zelfde UX, andere UI. Elk thema is een set CSS-regels onder html[data-theme="..."]
 * (public/themes/*.css) en heeft een licht en een donker variant (.dark).
 * De thema-CSS zit niet in de gewone bundel: alleen het gekozen thema laadt (Glas = geen extra CSS).
 * Bij het laden van de pagina schrijft themeCssBootScript (pages/_document.tsx) de <link> vóór de app,
 * zodat er geen flits zonder thema is; bij wisselen laadt ensureThemeCss hem en wisselt pas daarna.
 * De keuze geldt per apparaat (localStorage).
 *
 * FIFA 2000 en FIFA 2002 (public/themes/retro-2000.css, retro-2002.css) zijn de stijl van een
 * voetbalgame-menu van rond 2000/2002, nagebouwd zonder logo's of beelden van de games.
 * Een thema voegt een klasse toe op <html> (rootClass); de retro-thema's gebruiken de klassenamen
 * van het decision board, zie components/themeRoot.tsx.
 */
export const THEMES = [
  { id: "standaard", label: "Glas", rootClass: "", css: "" }, // id blijft "standaard": staat al zo in localStorage
  { id: "zaal", label: "Zaal ⚽", rootClass: "th-zaal", css: "zaal.css" },
  { id: "fifa-2000", label: "FIFA 2000", rootClass: "th-r2000", css: "retro-2000.css" },
  { id: "fifa-2002", label: "FIFA 2002", rootClass: "th-r2002", css: "retro-2002.css" },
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

/** Versie van de thema-bestanden (hash, gezet in next.config.js), zodat de browser ze lang mag bewaren. */
const THEME_CSS_VERSION = process.env.ZVB_THEME_V || ""
const themeCssHref = (file: string) => `/themes/${file}?v=${THEME_CSS_VERSION}`
const themeCssId = (theme: string) => `zvb-theme-css-${theme}`

/** Zet de <link> van dit thema in de pagina (als die er nog niet is). Glas heeft geen eigen CSS: null. */
export function ensureThemeCss(theme: ThemeId): HTMLLinkElement | null {
  const file = THEMES.find((t) => t.id === theme)?.css
  if (!file) return null
  let link = document.getElementById(themeCssId(theme)) as HTMLLinkElement | null
  if (!link) {
    link = document.createElement("link")
    link.rel = "stylesheet"
    link.id = themeCssId(theme)
    link.href = themeCssHref(file)
    document.head.appendChild(link)
  }
  return link
}

/** Wissel van thema; is de CSS van dat thema nog niet geladen, dan eerst laden en dan pas wisselen (geen kale flits). */
export function applyTheme(theme: ThemeId) {
  const link = ensureThemeCss(theme)
  if (link && !link.sheet) {
    const go = () => switchTo(theme)
    link.addEventListener("load", go, { once: true })
    link.addEventListener("error", go, { once: true })
    return
  }
  switchTo(theme)
}

function switchTo(theme: ThemeId) {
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

/**
 * Inline aan het begin van <body>: schrijft de <link> van het gekozen thema vóór de app, dus vóór de eerste paint
 * en ná de gewone CSS (zelfde volgorde als toen de thema's in de bundel zaten). Glas: niets.
 */
export const themeCssBootScript = `(function(){try{var t=localStorage.getItem('${THEME_STORAGE_KEY}');var m=${JSON.stringify(
  Object.fromEntries(THEMES.filter((t) => t.css).map((t) => [t.id, t.css]))
)};if(m[t])document.write('<link rel="stylesheet" id="zvb-theme-css-'+t+'" href="/themes/'+m[t]+'?v=${THEME_CSS_VERSION}">')}catch(e){}})()`
