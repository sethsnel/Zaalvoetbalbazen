import { useRef } from "react"

/**
 * Horizontaal swipen over de pagina: links = volgende, rechts = vorige.
 * Alleen met touch/pen. Pas vanaf 60px opzij en hooguit 45px op/neer, zodat verticaal scrollen niet wegspringt.
 */
export function useSwipe(onSwipe: (direction: "next" | "prev") => void) {
  const start = useRef<{ x: number; y: number } | null>(null)
  return {
    onPointerDown: (e: React.PointerEvent) => {
      // Alleen touch en pen: met een muis selecteer je tekst, dat moet geen weekwissel worden.
      if (e.pointerType === "mouse") return
      start.current = { x: e.clientX, y: e.clientY }
    },
    onPointerUp: (e: React.PointerEvent) => {
      const s = start.current
      start.current = null
      if (!s) return
      const dx = e.clientX - s.x
      const dy = e.clientY - s.y
      if (Math.abs(dx) < 60 || Math.abs(dy) > 45) return
      onSwipe(dx < 0 ? "next" : "prev")
    },
    onPointerCancel: () => {
      start.current = null
    },
  }
}
