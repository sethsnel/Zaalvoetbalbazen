import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

// shadcn Badge + eigen statusvarianten (rood/oranje/groen): shadcn heeft geen success/warning.
// Neemt geen tekstschaduw, regelafstand of letterafstand over van zijn omgeving (bv. een titel): overal dezelfde tag.
const badgeVariants = cva(
  "inline-flex items-center justify-center rounded-md border px-2 py-0.5 text-xs leading-normal font-medium tracking-normal tabular-nums whitespace-nowrap shrink-0 gap-1 [text-shadow:none] [&>svg]:size-3 transition-colors",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary text-primary-foreground",
        secondary: "border-transparent bg-secondary text-secondary-foreground",
        outline: "border-border text-foreground",
        red: "bg-[var(--status-red-bg)] text-[var(--status-red-fg)] border-[var(--status-red-bd)]",
        amber: "bg-[var(--status-amber-bg)] text-[var(--status-amber-fg)] border-[var(--status-amber-bd)]",
        green: "bg-[var(--status-green-bg)] text-[var(--status-green-fg)] border-[var(--status-green-bd)]",
        light: "border-transparent bg-muted text-muted-foreground",
      },
    },
    defaultVariants: { variant: "default" },
  }
)

const BOARD: Record<string, string> = { red: "b-red", amber: "b-amb", green: "b-grn", light: "b-light" }

function Badge({ className, variant, ...props }: React.HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badgeVariants>) {
  return <span data-slot="badge" className={cn("badge", BOARD[variant || ""], badgeVariants({ variant }), className)} {...props} />
}

export { Badge, badgeVariants }
