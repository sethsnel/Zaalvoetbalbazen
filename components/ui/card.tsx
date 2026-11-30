import * as React from "react"

import { cn } from "@/lib/utils"

// shadcn Card, ingekort tot wat de app gebruikt
const Card = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    data-slot="card"
    className={cn("cardx rounded-xl border border-border bg-card px-4 py-3 text-card-foreground shadow-xs max-md:rounded-[24px] max-md:border-0 max-md:shadow-none", className)}
    {...props}
  />
))
Card.displayName = "Card"

const CardTitle = ({ className, ...props }: React.HTMLAttributes<HTMLParagraphElement>) => (
  <p data-slot="card-title" className={cn("ct m-0 mb-1 text-[13px] font-medium text-muted-foreground", className)} {...props} />
)

export { Card, CardTitle }
