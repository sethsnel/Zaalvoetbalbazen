import * as React from "react"
import * as TabsPrimitive from "@radix-ui/react-tabs"

import { cn } from "@/lib/utils"

/*
 * shadcn/ui Tabs (Radix), uit de officiële registry (new-york), met ons uiterlijk: elke tab is een glazen
 * pil (de "chip", stijl in styles/globals.css onder .date-chip; de thema's stylen .chip / .chip.on).
 * Tabs = wisselen tussen schermen van hetzelfde soort: de speeldatums en de tabs van Beheer.
 * Een keuze maken (Aanwezig/Afwezig) is géén tab maar een ToggleGroup (SelectButton).
 *
 * Gebruik met links: <TabsTrigger value asChild><Link href … /></TabsTrigger>. activationMode "manual":
 * pijltjestoetsen verplaatsen de focus, Enter opent de tab (de link).
 */
const ActiveContext = React.createContext<string | undefined>(undefined)

const Tabs = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Root>
>(({ activationMode = "manual", ...props }, ref) => (
  <ActiveContext.Provider value={props.value}>
    <TabsPrimitive.Root ref={ref} activationMode={activationMode} {...props} />
  </ActiveContext.Provider>
))
Tabs.displayName = TabsPrimitive.Root.displayName

/** De rij tabs. `className` alleen voor layout (scrollen, ruimte); de rij zelf heeft geen achtergrond. */
const TabsList = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.List>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.List>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.List ref={ref} className={cn("strip flex gap-2", className)} {...props} />
))
TabsList.displayName = TabsPrimitive.List.displayName

/** Eén tab: glazen pil, minimaal 44px hoog; de actieve krijgt `on` en aria-current="page". */
const TabsTrigger = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>
>(({ className, value, ...props }, ref) => {
  const active = React.useContext(ActiveContext) === value
  return (
    <TabsPrimitive.Trigger
      ref={ref}
      value={value}
      aria-current={active ? "page" : undefined}
      className={cn("chip date-chip outline-none focus-visible:ring-[3px] focus-visible:ring-ring", active && "on", className)}
      {...props}
    />
  )
})
TabsTrigger.displayName = TabsPrimitive.Trigger.displayName

const TabsContent = TabsPrimitive.Content

export { Tabs, TabsList, TabsTrigger, TabsContent }
