import * as React from "react"
import * as TabsPrimitive from "@radix-ui/react-tabs"
import { cva } from "class-variance-authority"

import { cn } from "@/lib/utils"

/*
 * shadcn/ui Tabs (Radix), uit de officiële registry (new-york-v4), React 18-versie met forwardRef.
 * Tabs = wisselen tussen schermen van hetzelfde soort. Een keuze maken (Aanwezig/Afwezig) is géén tab maar een
 * ToggleGroup (SelectButton).
 *
 * Twee varianten:
 * - default: de shadcn-look (grijze balk, actief segment op de achtergrondkleur met schaduw), zoals een iOS
 *   segmented control. Afwijkend van shadcn: Apple HIG-tikdoelen (elk segment min. 44px hoog, shadcn: 36px balk)
 *   en rond zoals onze Button (rounded-full i.p.v. rounded-lg/md). Op mobiel de volle breedte; past het niet,
 *   dan scrollt de balk horizontaal (nooit afgekapte tekst). Desktop: zo breed als de tekst. Gebruikt in Beheer.
 * - chips: losse glazen pillen met een teller (de speeldatums); stijl in styles/globals.css onder .date-chip.
 * De retro-thema's stylen beide via de board-klassen .chip / .chip.on.
 *
 * Gebruik met links: <TabsTrigger value asChild><Link href … /></TabsTrigger>. activationMode "manual":
 * pijltjestoetsen verplaatsen de focus, Enter opent de tab (de link). De actieve tab krijgt aria-current="page".
 */
type TabsVariant = "default" | "chips"

const TabsContext = React.createContext<{ value?: string; variant: TabsVariant }>({ variant: "default" })

const Tabs = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Root> & { variant?: TabsVariant }
>(({ activationMode = "manual", variant = "default", ...props }, ref) => (
  <TabsContext.Provider value={{ value: props.value, variant }}>
    <TabsPrimitive.Root ref={ref} activationMode={activationMode} data-variant={variant} {...props} />
  </TabsContext.Provider>
))
Tabs.displayName = TabsPrimitive.Root.displayName

const tabsListVariants = cva("strip", {
  variants: {
    variant: {
      default:
        "tabs-seg flex w-full items-center overflow-x-auto rounded-full bg-muted p-[3px] text-muted-foreground [scrollbar-width:none] md:inline-flex md:w-fit [&::-webkit-scrollbar]:hidden",
      chips: "flex gap-2",
    },
  },
  defaultVariants: { variant: "default" },
})

/** De rij tabs. `className` alleen voor layout (marge, scrollen). */
const TabsList = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.List>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.List>
>(({ className, ...props }, ref) => {
  const { variant } = React.useContext(TabsContext)
  return <TabsPrimitive.List ref={ref} data-variant={variant} className={cn(tabsListVariants({ variant }), className)} {...props} />
})
TabsList.displayName = TabsPrimitive.List.displayName

const tabsTriggerVariants = cva("chip outline-none focus-visible:ring-[3px] focus-visible:ring-ring", {
  variants: {
    variant: {
      default:
        "relative inline-flex min-h-11 flex-1 shrink-0 items-center justify-center gap-1.5 rounded-full border border-transparent px-4 text-sm font-medium whitespace-nowrap text-foreground/60 transition-[color,background-color,box-shadow] duration-200 hover:text-foreground focus-visible:ring-ring/50 dark:text-muted-foreground dark:hover:text-foreground aria-[current=page]:bg-background aria-[current=page]:text-foreground aria-[current=page]:shadow-sm dark:aria-[current=page]:border-input dark:aria-[current=page]:bg-input/30 dark:aria-[current=page]:text-foreground",
      chips: "date-chip",
    },
  },
  defaultVariants: { variant: "default" },
})

/** Eén tab, minimaal 44px hoog; de actieve krijgt `on` (voor de thema's) en aria-current="page". */
const TabsTrigger = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>
>(({ className, value, ...props }, ref) => {
  const { value: activeValue, variant } = React.useContext(TabsContext)
  const active = activeValue === value
  return (
    <TabsPrimitive.Trigger
      ref={ref}
      value={value}
      aria-current={active ? "page" : undefined}
      className={cn(tabsTriggerVariants({ variant }), active && "on", className)}
      {...props}
    />
  )
})
TabsTrigger.displayName = TabsPrimitive.Trigger.displayName

const TabsContent = TabsPrimitive.Content

export { Tabs, TabsList, TabsTrigger, TabsContent, tabsListVariants }
