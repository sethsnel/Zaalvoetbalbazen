import * as React from "react"
import * as ToggleGroupPrimitive from "@radix-ui/react-toggle-group"

import { cn } from "@/lib/utils"

/*
 * shadcn ToggleGroup als segmented control (SelectButton): grijze bak (Apple tertiarySystemFill,
 * zodat hij ook op een grijze ondergrond zichtbaar is). De gekozen optie is overal gevuld in primary
 * (Aanwezig/Afwezig, Beheer-tabs, ...); tone="default" (wit) bestaat nog maar wordt niet gebruikt.
 */
// Gekozen waarde doorgeven, zodat een item de klasse "on" krijgt (thema's stylen .seg button.on).
const ValueContext = React.createContext<unknown>(undefined)

// usage "nav" = de wissel tussen pagina's (Beheer: Sessies / Seizoenen / Aanwezigheid). Zelfde uiterlijk;
// de board-klasse is dan subnav i.p.v. seg, want de retro-thema's tekenen die als menu, niet als Aanwezig/Afwezig.
const ToggleGroup = React.forwardRef<
  React.ElementRef<typeof ToggleGroupPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof ToggleGroupPrimitive.Root> & { usage?: "choice" | "nav" }
>(({ className, usage = "choice", ...props }, ref) => (
  <ValueContext.Provider value={props.value}>
    <ToggleGroupPrimitive.Root
      ref={ref}
      data-slot="toggle-group"
      data-usage={usage}
      className={cn(usage === "nav" ? "subnav" : "seg", "flex w-full items-stretch gap-[3px] rounded-full bg-[rgba(118,118,128,.12)] p-[3px] dark:bg-[rgba(118,118,128,.24)]", className)}
      {...props}
    />
  </ValueContext.Provider>
))
ToggleGroup.displayName = "ToggleGroup"

const ToggleGroupItem = React.forwardRef<
  React.ElementRef<typeof ToggleGroupPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof ToggleGroupPrimitive.Item> & { tone?: "default" | "primary" }
>(({ className, tone = "primary", ...props }, ref) => {
  const selected = React.useContext(ValueContext)
  const on = Array.isArray(selected) ? selected.includes(props.value) : selected === props.value
  return (
  <ToggleGroupPrimitive.Item
    ref={ref}
    data-slot="toggle-group-item"
    data-tone={tone}
    data-value={props.value}
    className={cn(
      "inline-flex min-h-9 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full border-0 bg-transparent px-2 text-[14.5px] font-medium whitespace-nowrap text-foreground transition-[background-color,color,box-shadow] duration-200 outline-none focus-visible:ring-[3px] focus-visible:ring-ring disabled:cursor-default disabled:opacity-50",
      "data-[state=on]:bg-background data-[state=on]:text-foreground data-[state=on]:shadow-sm dark:data-[state=on]:bg-neutral-700",
      "data-[tone=primary]:data-[state=on]:bg-primary data-[tone=primary]:data-[state=on]:text-primary-foreground",
      // uitgeschakeld = het hele onderdeel half doorzichtig (shadcn-standaard, zoals PrimeNG): de gekozen optie houdt zijn kleur, alleen lichter
      tone === "primary" && "y",
      on && "on",
      className
    )}
    {...props}
  />
  )
})
ToggleGroupItem.displayName = "ToggleGroupItem"

export { ToggleGroup, ToggleGroupItem }
