import { useEffect } from "react"
import { useRouter } from "next/router"

import { THEMES } from "../lib/themes"
import { useTheme } from "../lib/useTheme"
import type { NavDirection } from "../lib/useNavDirection"

/*
 * Zet de klassen van het decision board op <html>, zodat de thema-CSS (vooral FIFA 2000 / 2002)
 * dezelfde haakjes heeft als in het prototype:
 *   app st-sh pri-B      vaste basis
 *   th-zaal / th-r2000 / th-r2002   gekozen thema
 *   dk                   donkere modus (volgt .dark)
 *   nav-fwd / nav-back   ~1,2 s na een paginawissel, voor de rol-animaties
 *   th-anim              ~1,2 s na het wisselen van thema
 *   data-scr             ov | ses | adm | prof | hist
 * Geen apparaat-klassen (ios/m/d): wat per schermbreedte verschilt is een md:-klasse in het component.
 * En twee tijdelijke klassen op elementen (700 ms): just-on (werd net gekozen) en just-pressed (net ingedrukt).
 */
const FLASH_MS = 1200
const JUST_MS = 700
const PRESSABLE = ".btn,.ib,.pb,.mini,.tab,.chip,.tp,button,a"

function screenOf(pathname: string) {
  if (pathname === "/[season]/[session]") return "ses"
  if (["/sessie-management", "/seizoenen", "/aanwezigheid"].includes(pathname)) return "adm"
  if (["/profiel", "/wachtwoord-wijzigen", "/instellingen"].includes(pathname)) return "prof"
  if (pathname === "/verleden") return "hist"
  return "ov"
}

function flash(el: Element, cls: string, ms: number) {
  el.classList.add(cls)
  const timers = ((el as any).__zvbTimers ||= {}) as Record<string, number>
  window.clearTimeout(timers[cls])
  timers[cls] = window.setTimeout(() => el.classList.remove(cls), ms)
}

const ThemeRoot = ({ direction }: { direction: NavDirection }) => {
  const theme = useTheme()
  const router = useRouter()
  const isRetro = theme === "fifa-2000" || theme === "fifa-2002"

  // thema
  useEffect(() => {
    const root = document.documentElement.classList
    root.add("app", "st-sh", "pri-B")
    THEMES.forEach((t) => t.rootClass && root.toggle(t.rootClass, t.id === theme))
  }, [theme])

  // th-anim bij het wisselen van thema
  useEffect(() => {
    const onChange = () => flash(document.documentElement, "th-anim", FLASH_MS)
    window.addEventListener("zvb-theme", onChange)
    return () => window.removeEventListener("zvb-theme", onChange)
  }, [])

  // dk volgt .dark
  useEffect(() => {
    const html = document.documentElement
    const sync = () => {
      const dark = html.classList.contains("dark")
      if (html.classList.contains("dk") !== dark) html.classList.toggle("dk", dark)
    }
    sync()
    const mo = new MutationObserver(sync)
    mo.observe(html, { attributes: true, attributeFilter: ["class"] })
    return () => mo.disconnect()
  }, [])

  // scherm
  useEffect(() => {
    const html = document.documentElement
    html.dataset.scr = screenOf(router.pathname)
  }, [router.pathname])

  // nav-fwd / nav-back na een paginawissel
  useEffect(() => {
    if (direction === "none" || direction === "inline") return
    const html = document.documentElement
    html.classList.remove("nav-fwd", "nav-back")
    flash(html, direction === "back" ? "nav-back" : "nav-fwd", FLASH_MS)
  }, [router.asPath, direction])

  // just-on (net gekozen) en just-pressed (net ingedrukt), alleen in de retro-thema's
  useEffect(() => {
    if (!isRetro) return
    const mo = new MutationObserver((records) => {
      records.forEach((r) => {
        const el = r.target as Element
        const was = (r.oldValue || "").split(/\s+/).includes("on")
        if (!was && el.classList.contains("on")) flash(el, "just-on", JUST_MS)
      })
    })
    mo.observe(document.body, { subtree: true, attributes: true, attributeFilter: ["class"], attributeOldValue: true })
    const onDown = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest?.(PRESSABLE)
      if (el) flash(el, "just-pressed", JUST_MS)
    }
    document.addEventListener("pointerdown", onDown, true)
    return () => {
      mo.disconnect()
      document.removeEventListener("pointerdown", onDown, true)
    }
  }, [isRetro])

  return null
}

export default ThemeRoot
