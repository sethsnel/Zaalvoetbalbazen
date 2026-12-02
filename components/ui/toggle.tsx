import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

/*
 * Toggle (shadcn-vorm, zonder Radix): een knop die aan of uit staat (aria-pressed).
 * Nu alleen size mini: de ronde ✓ / ✗ per week op het overzicht (36px, tikdoel 44px via ::before).
 * tone = de kleur als hij aan staat: yes = primary, no = gedempt.
 * mini-toggle / mini / y / n / on en data-on zijn haakjes voor de thema's (zaal.css, retro-*.css).
 */
const toggleVariants = cva(
  "relative inline-flex shrink-0 cursor-pointer items-center justify-center border transition-[background-color,color,border-color] duration-200 ease-[ease] focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-45 before:absolute before:rounded-[inherit] before:content-['']",
  {
    variants: {
      size: {
        mini: "size-9 rounded-full border-border bg-card text-[#a3a3a3] before:-inset-1",
      },
      tone: {
        yes: "data-[on=yes]:border-primary data-[on=yes]:bg-primary data-[on=yes]:text-white",
        no: "data-[on=no]:border-[color-mix(in_srgb,var(--foreground)_18%,transparent)] data-[on=no]:bg-muted data-[on=no]:text-foreground",
      },
    },
    defaultVariants: { size: "mini", tone: "yes" },
  }
)

type ToggleProps = Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onChange"> &
  VariantProps<typeof toggleVariants> & { pressed: boolean }

const Toggle = React.forwardRef<HTMLButtonElement, ToggleProps>(({ className, size, tone = "yes", pressed, ...props }, ref) => (
  <button
    ref={ref}
    type="button"
    data-slot="toggle"
    aria-pressed={pressed}
    data-on={pressed ? tone ?? undefined : undefined}
    className={cn("mini-toggle mini", tone === "no" ? "n" : "y", pressed && "on", toggleVariants({ size, tone }), className)}
    {...props}
  />
))
Toggle.displayName = "Toggle"

export { Toggle, toggleVariants }
