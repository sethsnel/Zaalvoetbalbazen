/**
 * Waar de terugknop van de sessiepagina heen gaat: de pagina waar je de sessie vandaan opende
 * (Overzicht, Historie, Beheer > Sessies, ...). Wisselen tussen datums telt niet mee.
 * Bewaard in sessionStorage, zodat het een refresh overleeft; zonder herkomst = Overzicht.
 *
 * Kwam je rechtstreeks van die pagina (de vorige stap in de browsergeschiedenis), dan is terug een
 * échte stap terug (history.back), zoals in iOS. Anders zou de sessie in de geschiedenis blijven staan
 * en brengt de browser-terugpijl je vanaf Beheer weer naar de sessie. Datums wisselen gebruikt replace,
 * dus de vorige stap blijft de herkomst.
 */
const KEY = "zvb-back"
const POP = "zvb-back-pop"

/** Al binnen de app genavigeerd sinds deze pagina laadde? Zo niet, dan is de sessie direct geopend (link, adresbalk) of ververst. */
let navigated = false
const reloaded = () => {
  try {
    return (performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined)?.type === "reload"
  } catch {
    return false
  }
}
const LABELS: Record<string, string> = {
  "/": "Overzicht",
  "/verleden": "Historie",
  "/sessie-management": "Sessies",
  "/seizoenen": "Seizoenen",
  "/aanwezigheid": "Aanwezigheid",
}

const isSession = (url: string) => /^\/[^/]+\/\d+/.test(url.split("?")[0])

/** Aanroepen bij elke paginawissel (useNavDirection). */
export function rememberOrigin(from: string, to: string) {
  navigated = true
  try {
    // Sessie verlaten (via terug of het menu): de vorige stap is niet meer de herkomst
    if (isSession(from) && !isSession(to)) sessionStorage.removeItem(POP)
    if (!isSession(to) || isSession(from)) return
    const path = from.split("?")[0]
    if (!LABELS[path]) {
      sessionStorage.removeItem(POP)
      return
    }
    sessionStorage.setItem(KEY, path)
    sessionStorage.setItem(POP, "1")
  } catch {
    /* geen opslag: dan Overzicht */
  }
}

/** True als de vorige stap in de browsergeschiedenis de herkomst is: dan gaat terug met history.back(). */
export function canPopBack(): boolean {
  try {
    return sessionStorage.getItem(POP) === "1" && window.history.length > 1
  } catch {
    return false
  }
}

export function backTarget(): { href: string; label: string } {
  let path = "/"
  try {
    // Direct geopend (geen refresh, nog niet binnen de app genavigeerd): geen herkomst, terug = Overzicht
    if (!navigated && !reloaded()) {
      sessionStorage.removeItem(KEY)
      sessionStorage.removeItem(POP)
    }
    path = sessionStorage.getItem(KEY) || "/"
  } catch {
    /* geen opslag */
  }
  return { href: path, label: LABELS[path] || "Overzicht" }
}
