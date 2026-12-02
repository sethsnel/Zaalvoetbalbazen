import type { ExternalToast } from "sonner"

type Message = Parameters<typeof import("sonner")["toast"]>[0]

/**
 * Een melding tonen (sonner). sonner wordt pas geladen als er echt een melding is, net als de <Toaster>
 * in pages/_app.tsx, zodat hij niet in de eerste bundel zit. Zelfde aanroep als toast() van sonner.
 */
export function toast(message: Message, data?: ExternalToast): void {
  void import("sonner").then((m) => {
    m.toast(message, data)
  })
}
