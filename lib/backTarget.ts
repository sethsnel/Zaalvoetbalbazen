/**
 * Waar de terugknop van de sessiepagina heen gaat: de pagina waar je de sessie vandaan opende
 * (Overzicht, Historie, Beheer > Sessies, ...). Wisselen tussen datums telt niet mee.
 * Bewaard in sessionStorage, zodat het een refresh overleeft; zonder herkomst = Overzicht.
 */
const KEY = "zvb-back"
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
  if (!isSession(to) || isSession(from)) return
  const path = from.split("?")[0]
  if (!LABELS[path]) return
  try {
    sessionStorage.setItem(KEY, path)
  } catch {
    /* geen opslag: dan Overzicht */
  }
}

export function backTarget(): { href: string; label: string } {
  let path = "/"
  try {
    path = sessionStorage.getItem(KEY) || "/"
  } catch {
    /* geen opslag */
  }
  return { href: path, label: LABELS[path] || "Overzicht" }
}
