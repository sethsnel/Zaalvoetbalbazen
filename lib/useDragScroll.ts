import { RefObject, useEffect } from "react"

/**
 * Horizontaal scrollen door te slepen met de muis (desktop), voor een scrollende rij zoals de datum-strip.
 * - Alleen pointerType "mouse": touch en pen houden het native scrollen; wiel, trackpad en toetsenbord blijven werken.
 * - Pas na 5px opzij is het een sleep; de klik die daarna komt wordt ingeslikt, zodat je niet per ongeluk een week kiest.
 *   Een gewone klik (minder dan 5px) blijft gewoon werken.
 * - Na loslaten glijdt de rij nog kort uit (~400ms, ease-out); bij "reduce motion" niet.
 * - Zet .dragging op de rij tijdens het slepen (grabbing-cursor, geen tekstselectie).
 */
export function useDragScroll(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current
    if (!el) return

    let drag: { id: number; x: number; left: number; moved: boolean; pts: { x: number; t: number }[] } | null = null
    let frame = 0
    let draggedAt = 0
    let prevBehavior = ""

    const stopCoast = () => {
      if (frame) cancelAnimationFrame(frame)
      frame = 0
      el.style.scrollBehavior = prevBehavior
    }

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return
      stopCoast()
      drag = { id: e.pointerId, x: e.clientX, left: el.scrollLeft, moved: false, pts: [{ x: e.clientX, t: performance.now() }] }
    }

    const onMove = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return
      const dx = e.clientX - drag.x
      if (!drag.moved) {
        if (Math.abs(dx) <= 5) return
        drag.moved = true
        prevBehavior = el.style.scrollBehavior
        el.style.scrollBehavior = "auto" // de strip scrollt "smooth"; tijdens slepen moet hij direct volgen
        el.classList.add("dragging")
        try {
          el.setPointerCapture(e.pointerId)
        } catch {}
      }
      e.preventDefault()
      el.scrollLeft = drag.left - dx
      const t = performance.now()
      drag.pts.push({ x: e.clientX, t })
      while (drag.pts.length > 2 && t - drag.pts[0].t > 80) drag.pts.shift()
    }

    const onUp = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return
      const d = drag
      drag = null
      el.classList.remove("dragging")
      if (!d.moved) return
      draggedAt = performance.now()

      const a = d.pts[0]
      const b = d.pts[d.pts.length - 1]
      const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
      // stilgehouden voor het loslaten = niet uitglijden
      let v = e.type === "pointercancel" || reduce || performance.now() - b.t > 60 || b.t <= a.t ? 0 : (b.x - a.x) / (b.t - a.t) // px per ms
      if (Math.abs(v) < 0.05) {
        el.style.scrollBehavior = prevBehavior
        return
      }
      const t0 = performance.now()
      let last = t0
      const step = (now: number) => {
        const dt = now - last
        last = now
        v *= Math.pow(0.992, dt)
        el.scrollLeft -= v * dt
        if (Math.abs(v) > 0.02 && now - t0 < 500) frame = requestAnimationFrame(step)
        else stopCoast()
      }
      frame = requestAnimationFrame(step)
    }

    // na een sleep: de klik op de chip (link) niet doorlaten
    const onClick = (e: MouseEvent) => {
      if (draggedAt && performance.now() - draggedAt < 350) {
        e.preventDefault()
        e.stopPropagation()
      }
      draggedAt = 0
    }
    // links niet als plaatje meeslepen
    const onDragStart = (e: DragEvent) => e.preventDefault()

    el.addEventListener("pointerdown", onDown)
    el.addEventListener("pointermove", onMove)
    el.addEventListener("pointerup", onUp)
    el.addEventListener("pointercancel", onUp)
    el.addEventListener("click", onClick, true)
    el.addEventListener("dragstart", onDragStart)
    return () => {
      stopCoast()
      el.removeEventListener("pointerdown", onDown)
      el.removeEventListener("pointermove", onMove)
      el.removeEventListener("pointerup", onUp)
      el.removeEventListener("pointercancel", onUp)
      el.removeEventListener("click", onClick, true)
      el.removeEventListener("dragstart", onDragStart)
    }
  }, [ref])
}
