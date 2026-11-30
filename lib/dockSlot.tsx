import { createContext, useContext } from "react"
import { createPortal } from "react-dom"

/**
 * Plek boven de tabbalk (iOS 26 "accessory"). _app geeft het element door,
 * een pagina zet er met <DockAccessory> iets in (bv. je status op de sessiepagina).
 */
export const DockSlotContext = createContext<HTMLElement | null>(null)

export function DockAccessory({ children }: { children: React.ReactNode }) {
  const slot = useContext(DockSlotContext)
  return slot ? createPortal(children, slot) : null
}
