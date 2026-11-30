import * as React from "react"

import { cn } from "@/lib/utils"

const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(({ className, type, ...props }, ref) => (
  <input
    type={type}
    data-slot="input"
    ref={ref}
    className={cn(
      "input flex h-11 w-full min-w-0 rounded-md border border-input bg-background px-3 py-1 text-base shadow-xs transition-[color,box-shadow,border-color] outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-60 disabled:bg-muted dark:bg-input/30",
      "file:mr-3 file:inline-flex file:h-8 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground",
      "focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-ring",
      className
    )}
    {...props}
  />
))
Input.displayName = "Input"

export { Input }
