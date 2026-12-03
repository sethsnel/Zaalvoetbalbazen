import { useRouter } from "next/router"
import { useEffect, useRef, useState } from "react"

import { activeTab, BEHEER_PATHS, TAB_ORDER } from "../components/navbarMobile"
import { rememberOrigin } from "./backTarget"

export type NavDirection = "fwd" | "back" | "inline" | "none"

/**
 * Richting van een paginawissel, voor de slide: verder = van rechts, terug = van links.
 * - Browser-terug (popstate) en links met data-nav="back" (terugknoppen) = terug.
 * - Tussen sessies (andere datum): geen slide, het blijft dezelfde pagina.
 * - Tussen de tabs van Beheer: "inline", de knoppenrij blijft staan en de inhoud eronder fadet.
 * - Tussen tabs: een tab verder naar links = terug.
 * - De rest (bv. een sessie openen) = verder.
 *
 * De richting geldt alleen voor de pagina waar je heen gaat (niet voor de oude, die nog even staat)
 * en wordt één keer gebruikt: na de animatie (animationend op <main>, of uiterlijk 1 s na de wissel)
 * is hij weer "none". Zo speelt de slide niet opnieuw als <main> opnieuw rendert of een thema
 * zijn animatie wisselt zonder dat je navigeert (bv. na opslaan in Profiel of een themawissel).
 */
export function useNavDirection(): NavDirection {
  const router = useRouter()
  const [nav, setNav] = useState<{ direction: NavDirection; path: string }>({ direction: "none", path: "" })
  const hint = useRef<NavDirection | null>(null)

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.("a[data-nav]")
      if (link) hint.current = link.getAttribute("data-nav") as NavDirection
    }
    router.beforePopState(() => {
      hint.current = "back"
      return true
    })
    let settleTimer: ReturnType<typeof setTimeout> | undefined
    const settle = () => setNav((n) => (n.direction === "none" ? n : { direction: "none", path: "" }))
    const onStart = (url: string) => {
      const from = router.asPath
      rememberOrigin(from, url)
      clearTimeout(settleTimer)
      // Andere datum binnen de sessiepagina = zelfde pagina, geen slide (de sessie fadet zelf)
      const sameSessionPage = sessionDate(from) !== null && sessionDate(url) !== null
      // Wissel binnen Beheer (Sessies / Seizoenen / Aanwezigheid) = een tab: geen slide, alleen de inhoud fadet
      const withinBeheer = BEHEER_PATHS.includes(from.split("?")[0]) && BEHEER_PATHS.includes(url.split("?")[0])
      setNav({ direction: sameSessionPage ? "none" : withinBeheer ? "inline" : hint.current ?? guess(from, url), path: url })
      hint.current = null
    }
    // vangnet als er geen animationend komt (bv. een thema zonder slide)
    const onComplete = () => {
      clearTimeout(settleTimer)
      settleTimer = setTimeout(settle, 1000)
    }
    const onAnimationEnd = (e: AnimationEvent) => {
      if ((e.target as Element | null)?.tagName === "MAIN") settle()
    }
    document.addEventListener("click", onClick, true)
    document.addEventListener("animationend", onAnimationEnd)
    router.events.on("routeChangeStart", onStart)
    router.events.on("routeChangeComplete", onComplete)
    return () => {
      clearTimeout(settleTimer)
      document.removeEventListener("click", onClick, true)
      document.removeEventListener("animationend", onAnimationEnd)
      router.events.off("routeChangeStart", onStart)
      router.events.off("routeChangeComplete", onComplete)
    }
  }, [router])

  // alleen de pagina waar je heen ging krijgt de richting
  return nav.path === router.asPath ? nav.direction : "none"
}

const sessionDate = (path: string) => {
  const m = path.split("?")[0].match(/^\/[^/]+\/(\d+)$/)
  return m ? Number(m[1]) : null
}

function guess(from: string, to: string): NavDirection {
  const a = sessionDate(from)
  const b = sessionDate(to)
  if (a && b) return b < a ? "back" : "fwd"
  const fromPath = from.split("?")[0]
  const toPath = to.split("?")[0]
  if (b) return "fwd"
  const fromTab = TAB_ORDER.indexOf(activeTab(a ? "/" : fromPath))
  const toTab = TAB_ORDER.indexOf(activeTab(toPath))
  if (a && toTab === 0) return "back"
  if (toTab < fromTab) return "back"
  return "fwd"
}
