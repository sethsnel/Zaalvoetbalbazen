import { useRouter } from "next/router"
import { useEffect, useRef, useState } from "react"

import { activeTab, TAB_ORDER } from "../components/navbarMobile"

export type NavDirection = "fwd" | "back" | "none"

/**
 * Richting van een paginawissel, voor de slide: verder = van rechts, terug = van links.
 * - Browser-terug (popstate) en links met data-nav="back" (terugknoppen) = terug.
 * - Tussen sessies: een latere datum = verder, een eerdere = terug.
 * - Tussen tabs: een tab verder naar links = terug.
 * - De rest (bv. een sessie openen) = verder.
 */
export function useNavDirection(): NavDirection {
  const router = useRouter()
  const [direction, setDirection] = useState<NavDirection>("none")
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
    const onStart = (url: string) => {
      const from = router.asPath
      setDirection(hint.current ?? guess(from, url))
      hint.current = null
    }
    document.addEventListener("click", onClick, true)
    router.events.on("routeChangeStart", onStart)
    return () => {
      document.removeEventListener("click", onClick, true)
      router.events.off("routeChangeStart", onStart)
    }
  }, [router])

  return direction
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
