import { createElement } from "react"

import type { ToastActionElement } from "@/components/ui/toast"

type ToastOptions = {
  /** Knop in de melding, bv. { label: "Ongedaan maken", onClick } */
  action?: { label: string; onClick: () => void }
  /** Hoe lang hij blijft staan, in ms (standaard 5 s) */
  duration?: number
}

/**
 * Een melding tonen met de shadcn Toast (components/ui/toast + lib/use-toast).
 * De Toast-code wordt pas geladen als er echt een melding is, net als de <Toaster> in pages/_app.tsx,
 * zodat hij niet in de eerste bundel zit. De actie wordt een ToastAction = onze secundaire Button.
 */
export function toast(message: string, options: ToastOptions = {}): void {
  void Promise.all([import("./use-toast"), import("@/components/ui/toast")]).then(([{ toast: show }, { ToastAction }]) => {
    const { action, duration } = options
    show({
      description: message,
      duration,
      action: action ? (createElement(ToastAction, { altText: action.label, onClick: action.onClick }, action.label) as unknown as ToastActionElement) : undefined,
    })
  })
}
