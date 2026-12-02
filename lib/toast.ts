import { createElement } from "react"
import type { ExternalToast } from "sonner"

import { Button } from "@/components/ui/button"

type Message = Parameters<typeof import("sonner")["toast"]>[0]

/**
 * Een melding tonen (sonner). sonner wordt pas geladen als er echt een melding is, net als de <Toaster>
 * in pages/_app.tsx, zodat hij niet in de eerste bundel zit. Zelfde aanroep als toast() van sonner.
 * Een actie ({ label, onClick }, bv. "Ongedaan maken") wordt onze eigen Button in de secundaire stijl,
 * zodat elke knop in de app er hetzelfde uitziet (niet sonner's eigen zwarte knop).
 */
export function toast(message: Message, data?: ExternalToast): void {
  void import("sonner").then((m) => {
    const action = data?.action
    if (action && typeof action === "object" && "label" in action) {
      let id: string | number = 0
      const button = createElement(
        Button,
        {
          variant: "secondary",
          size: "sm",
          className: "ml-auto shrink-0",
          onClick: (e: React.MouseEvent<HTMLButtonElement>) => {
            action.onClick(e)
            m.toast.dismiss(id)
          },
        },
        action.label
      )
      id = m.toast(message, { ...data, action: button })
      return
    }
    m.toast(message, data)
  })
}
