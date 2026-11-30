import * as React from "react"
import * as ToggleGroupPrimitive from "@radix-ui/react-toggle-group"

import { cn } from "@/lib/utils"

/*
 * shadcn ToggleGroup als segmented control (SelectButton): grijze bak, gekozen optie wit
 * of, met data-tone="primary", gevuld in primary (zoals Aanwezig).
 */
const ToggleGroup = React.forwardRef<
  React.ElementRef<typeof ToggleGroupPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof ToggleGroupPrimitive.Root>
>(({ className, ...props }, ref) => (
  <ToggleGroupPrimitive.Root
    ref={ref}
    data-slot="toggle-group"
    className={cn("flex w-full items-stretch gap-[3px] rounded-lg bg-muted p-[3px]", className)}
    {...props}
  />
))
ToggleGroup.displayName = "ToggleGroup"

const ToggleGroupItem = React.forwardRef<
  React.ElementRef<typeof ToggleGroupPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof ToggleGroupPrimitive.Item> & { tone?: "default" | "primary" }
>(({ className, tone = "default", ...props }, ref) => (
  <ToggleGroupPrimitive.Item
    ref={ref}
    data-slot="toggle-group-item"
    data-tone={tone}
    data-value={props.value}
    className={cn(
      "inline-flex min-h-10 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-md border-0 bg-transparent px-2 text-sm font-medium whitespace-nowrap text-muted-foreground transition-[background-color,color,box-shadow] duration-200 outline-none focus-visible:ring-[3px] focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-45",
      "data-[state=on]:bg-background data-[state=on]:text-foreground data-[state=on]:shadow-sm dark:data-[state=on]:bg-neutral-700",
      "data-[tone=primary]:data-[state=on]:bg-primary data-[tone=primary]:data-[state=on]:text-primary-foreground",
      className
    )}
    {...props}
  />
))
ToggleGroupItem.displayName = "ToggleGroupItem"

export { ToggleGroup, ToggleGroupItem }
