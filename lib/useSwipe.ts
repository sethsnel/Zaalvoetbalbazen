import { useRef } from "react"

type Direction = "next" | "prev"

/** Richting van de laatste swipe, zodat de nieuwe dag van de goede kant binnenkomt. */
let lastSwipe: Direction | null = null
export const takeSwipeIn = (): Direction | null => {
  const d = lastSwipe
  lastSwipe = null
  return d
}

const reducedMotion = () => typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches

/**
 * Horizontaal swipen tussen dagen, zoals een iOS-pagina: de inhoud volgt je vinger (de achtergrond blijft staan).
 * Bij loslaten: ver genoeg of snel genoeg = doorglijden naar de volgende/vorige dag, anders terugveren.
 * Is er geen volgende dag, dan voelt het slepen zwaarder (rubberband) en veert hij altijd terug.
 * Alleen touch/pen; verticaal scrollen blijft van de browser (touch-pan-y op het element).
 * Minder beweging: geen meebewegen, alleen de wissel zelf (die fadet).
 */
export function useSwipe(onSwipe: (direction: Direction) => void, canGo: (direction: Direction) => boolean) {
  const el = useRef<HTMLDivElement | null>(null)
  const drag = useRef<{ id: number; x: number; y: number; t: number; dx: number; locked: "x" | "y" | null; v: number; lastX: number; lastT: number } | null>(null)

  const setX = (x: number, animate: boolean) => {
    const node = el.current
    if (!node) return
    node.style.transition = animate ? "transform 260ms cubic-bezier(.2,.8,.2,1)" : "none"
    node.style.transform = x ? `translate3d(${x}px,0,0)` : ""
  }

  return {
    ref: el,
    onPointerDown: (e: React.PointerEvent) => {
      // Met een muis selecteer je tekst, dat moet geen dagwissel worden.
      if (e.pointerType === "mouse") return
      const now = performance.now()
      drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, t: now, dx: 0, locked: null, v: 0, lastX: e.clientX, lastT: now }
    },
    onPointerMove: (e: React.PointerEvent) => {
      const d = drag.current
      if (!d || d.id !== e.pointerId) return
      const dx = e.clientX - d.x
      const dy = e.clientY - d.y
      if (!d.locked) {
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return
        d.locked = Math.abs(dx) > Math.abs(dy) ? "x" : "y"
      }
      if (d.locked !== "x") return
      const now = performance.now()
      d.v = (e.clientX - d.lastX) / Math.max(1, now - d.lastT)
      d.lastX = e.clientX
      d.lastT = now
      const dir: Direction = dx < 0 ? "next" : "prev"
      // Geen dag meer die kant op: weerstand
      d.dx = canGo(dir) ? dx : dx * 0.3
      if (!reducedMotion()) setX(d.dx, false)
    },
    onPointerUp: (e: React.PointerEvent) => {
      const d = drag.current
      drag.current = null
      if (!d || d.id !== e.pointerId || d.locked !== "x") return
      const width = el.current?.clientWidth || window.innerWidth
      const dir: Direction = d.dx < 0 ? "next" : "prev"
      const far = Math.abs(d.dx) > width * 0.25
      const fast = Math.abs(d.v) > 0.5 && Math.sign(d.v) === Math.sign(d.dx)
      if ((far || fast) && canGo(dir)) {
        lastSwipe = dir
        if (reducedMotion()) return onSwipe(dir)
        setX(dir === "next" ? -width : width, true)
        window.setTimeout(() => onSwipe(dir), 200)
      } else {
        setX(0, true)
      }
    },
    onPointerCancel: () => {
      drag.current = null
      setX(0, true)
    },
  }
}
