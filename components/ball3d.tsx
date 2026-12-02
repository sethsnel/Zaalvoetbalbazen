import { useRouter } from "next/router"
import { useEffect, useRef } from "react"

import type { BallMode, BallVariant } from "../lib/ballRenderer"

type Ball3DProps = {
  variant: BallVariant
  mode: BallMode
  /** Class on the wrapper span (positioned by the theme CSS). */
  className: string
  /** Class added to the title while the 3D ball is live, so the CSS fallback hides. */
  hostClass: string
  /** Seconds of spin before the ball comes to rest and stops drawing (omit = keeps spinning). */
  spinFor?: number
  /** Roll-in fades in: see-through outside its spot, solid once 10% of the ball is in. */
  fadeRoll?: boolean
  children?: React.ReactNode
}

/**
 * Een echte 3D-bal (WebGL) in de paginatitel van een FIFA-thema. Alle ballen delen één renderer
 * (lib/ballRenderer.ts); three.js wordt pas geladen (één keer) als dit component voor het eerst verschijnt.
 * Zonder WebGL verdwijnt de wrapper en blijft de CSS-versie van het thema staan.
 */
const Ball3D = ({ variant, mode, className, hostClass, spinFor, fadeRoll, children }: Ball3DProps) => {
  const ref = useRef<HTMLSpanElement>(null)
  const { pathname } = useRouter()

  useEffect(() => {
    let cleanup: (() => void) | null = null
    let cancelled = false
    import("../lib/ballRenderer").then(({ attachBall }) => {
      const wrap = ref.current
      if (cancelled || !wrap) return
      const root = document.documentElement.classList
      const roll = root.contains("nav-back") ? "back" : root.contains("nav-fwd") || root.contains("th-anim") ? "fwd" : null
      cleanup = attachBall(wrap, { variant, mode, key: pathname, hostClass, roll, spinFor, fadeRoll })
      if (!cleanup) wrap.style.display = "none"
    })
    return () => {
      cancelled = true
      cleanup?.()
    }
  }, [pathname, variant, mode, hostClass, spinFor, fadeRoll])

  return (
    <span ref={ref} className={className} aria-hidden="true">
      {children}
    </span>
  )
}

export default Ball3D
