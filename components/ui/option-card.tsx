import * as React from "react"

import { cn } from "@/lib/utils"

/*
 * Keuzekaart in een radiogroep (Profiel > Thema): een voorbeeldje met een label eronder.
 * Gekozen = primary rand. theme-option / tp / on zijn haakjes voor de thema's (zaal.css, retro-*.css).
 */
const OptionCard = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement> & { selected: boolean }>(
  ({ className, selected, ...props }, ref) => (
    <button
      ref={ref}
      type="button"
      role="radio"
      aria-checked={selected}
      data-slot="option-card"
      className={cn(
        "tp theme-option flex cursor-pointer flex-col items-center gap-2 rounded-[14px] border-2 border-border bg-card p-2.5 text-[14px] font-semibold text-inherit transition-[border-color,box-shadow,background-color] duration-200 ease-[ease]",
        selected && "theme-option-on on border-primary shadow-[0_0_0_1px_var(--primary)]",
        className
      )}
      {...props}
    />
  )
)
OptionCard.displayName = "OptionCard"

export { OptionCard }
