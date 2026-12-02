import * as React from "react"

import { useToast } from "@/lib/use-toast"
import {
  Toast,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from "@/components/ui/toast"

/** Hoeveel van een oudere melding boven de voorste uitsteekt, en de ruimte tussen meldingen als de stapel open is (px). */
const PEEK = 10
const GAP = 12
/** Elke melding verder naar achteren wordt zoveel kleiner. */
const SHRINK = 0.05

/**
 * Meldingen gestapeld zoals iOS (en de shadcn/Sonner-stapel), op de Radix Toast:
 * dicht = de nieuwste vooraan, oudere klein erachter met een randje zichtbaar;
 * open = onder elkaar, zodat je ook bij "Ongedaan maken" van een oudere melding kunt.
 * Open gaat met hover (desktop) of een tik op de stapel (mobiel, blijft open tot je ernaast tikt).
 * Zolang hij open is lopen de timers niet (Radix pauzeert bij hover; bij een tik sturen we zelf zijn pauze-event).
 */
export function Toaster() {
  const { toasts } = useToast()
  const viewportRef = React.useRef<HTMLOListElement>(null)
  const [hovered, setHovered] = React.useState(false)
  const [pinned, setPinned] = React.useState(false)
  const [heights, setHeights] = React.useState<Record<string, number>>({})
  /** Laatste positie per melding: een melding die uitfaadt blijft staan waar hij stond. */
  const lastStyle = React.useRef<Record<string, React.CSSProperties>>({})

  const open = toasts.filter((t) => t.open !== false)
  const expanded = (hovered || pinned) && open.length > 1

  // Natuurlijke hoogte van elke melding meten: de binnenlaag plus de rand van de melding (die verschilt per thema).
  // Niet de buitenkant zelf, want een melding achteraan krijgt de hoogte van de voorste.
  const measure = React.useCallback((id: string) => (el: HTMLDivElement | null) => {
    if (!el?.parentElement) return
    const border = getComputedStyle(el.parentElement)
    const h = el.offsetHeight + parseFloat(border.borderTopWidth) + parseFloat(border.borderBottomWidth)
    setHeights((prev) => (prev[id] === h ? prev : { ...prev, [id]: h }))
  }, [])

  // Hover en tik als native events op de viewport: Radix portalt elke melding in de viewport, dus React-events
  // van een melding bubbelen niet naar props op <ToastViewport> (React volgt de componentboom, niet de DOM).
  const stackable = open.length > 1
  React.useEffect(() => {
    const viewport = viewportRef.current
    if (!viewport) return
    const enter = (event: PointerEvent) => event.pointerType === "mouse" && setHovered(true)
    const leave = (event: PointerEvent) => event.pointerType === "mouse" && setHovered(false)
    const click = (event: MouseEvent) => {
      // tik op de stapel (niet op een knop) = open/dicht; alleen zinvol met meer dan één melding
      if ((event.target as HTMLElement).closest("button") || !stackable) return
      setPinned((p) => !p)
    }
    viewport.addEventListener("pointerenter", enter)
    viewport.addEventListener("pointerleave", leave)
    viewport.addEventListener("click", click)
    return () => {
      viewport.removeEventListener("pointerenter", enter)
      viewport.removeEventListener("pointerleave", leave)
      viewport.removeEventListener("click", click)
    }
  }, [stackable])

  // Tik-open: Radix' timers pauzeren zolang de stapel open is, en dicht bij een tik ernaast
  React.useEffect(() => {
    const viewport = viewportRef.current
    if (!pinned || !viewport) return
    viewport.dispatchEvent(new CustomEvent("toast.viewportPause"))
    const closeOutside = (event: PointerEvent) => {
      if (!viewport.contains(event.target as Node)) setPinned(false)
    }
    document.addEventListener("pointerdown", closeOutside)
    return () => {
      document.removeEventListener("pointerdown", closeOutside)
      viewport.dispatchEvent(new CustomEvent("toast.viewportResume"))
    }
  }, [pinned])
  React.useEffect(() => {
    if (open.length <= 1) setPinned(false)
  }, [open.length])

  const frontHeight = heights[open[0]?.id] ?? 0
  const styleFor = (id: string): React.CSSProperties => {
    const index = open.findIndex((t) => t.id === id)
    if (index === -1) return lastStyle.current[id] ?? {} // faadt uit: blijft staan
    let style: React.CSSProperties
    if (expanded) {
      const above = open.slice(0, index).reduce((sum, t) => sum + (heights[t.id] ?? 0) + GAP, 0)
      style = { transform: `translateY(${-above}px)`, zIndex: 100 - index }
    } else {
      const scale = 1 - index * SHRINK
      // achter de voorste: even hoog als de voorste, schaal vanaf de onderrand, en PEEK px per stap omhoog
      const lift = index * PEEK + (1 - scale) * frontHeight
      style = {
        transform: `translateY(${-lift}px) scale(${scale})`,
        height: index === 0 || !frontHeight ? undefined : frontHeight,
        zIndex: 100 - index,
      }
    }
    lastStyle.current[id] = style
    return style
  }

  return (
    <ToastProvider>
      {toasts.map(function ({ id, title, description, action, ...props }) {
        const index = open.findIndex((t) => t.id === id)
        const behind = index > 0 && !expanded
        return (
          <Toast key={id} {...props} style={styleFor(id)} data-behind={behind || undefined}>
            <div
              ref={measure(id)}
              // achter de voorste: inhoud onzichtbaar en niet bedienbaar, alleen de rand piept erboven uit
              className="flex h-fit items-center justify-between gap-3 overflow-hidden rounded-[inherit] p-4 transition-opacity duration-200 group-data-[behind]:pointer-events-none group-data-[behind]:opacity-0"
              aria-hidden={behind || undefined}
            >
              <div className="grid gap-1">
                {title && <ToastTitle>{title}</ToastTitle>}
                {description && <ToastDescription>{description}</ToastDescription>}
              </div>
              {action}
              <ToastClose />
            </div>
          </Toast>
        )
      })}
      <ToastViewport
        ref={viewportRef}
        data-expanded={expanded || undefined}
        data-pinned={pinned || undefined}
      />
    </ToastProvider>
  )
}
