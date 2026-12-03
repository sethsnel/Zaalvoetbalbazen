import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

// shadcn/ui Button (new-york), React 18-versie met forwardRef
// shadcn Button + duidelijke staten: hover iets donkerder, ingedrukt (active) kleiner en donkerder, zoals een iOS-knop.
// shadcn zelf heeft alleen een subtiele hover en geen active-stand; op een telefoon (geen hover) voelde een knop dan dood.
const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full transition-[color,background-color,border-color,box-shadow,opacity,filter,transform] duration-200 active:duration-75 hover:brightness-95 active:scale-95 active:brightness-90 motion-reduce:active:scale-100 aria-disabled:hover:brightness-100 aria-disabled:active:scale-100 aria-disabled:active:brightness-100 disabled:pointer-events-none disabled:opacity-50 aria-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:ring-[3px] focus-visible:ring-ring cursor-pointer",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground shadow-xs hover:bg-primary/90",
        destructive: "bg-destructive text-white shadow-xs hover:bg-destructive/90",
        outline: "border border-border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground dark:bg-input/30 dark:border-input dark:hover:bg-input/50",
        "outline-destructive": "border border-border bg-background text-destructive shadow-xs hover:bg-destructive/10 dark:bg-input/30 dark:border-input",
        secondary: "bg-secondary text-secondary-foreground shadow-xs hover:bg-secondary/80",
        ghost: "hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/50",
        link: "text-primary underline-offset-4 hover:underline",
        /** Lichte knop op glas (Gast naast de status): bijna wit, dunne rand, geen schaduw. */
        glass: "border border-black/5 bg-white/70 hover:bg-accent hover:text-accent-foreground dark:border-input dark:bg-white/10 dark:hover:bg-input/50",
        /** Doorschijnende knop op een gekleurde ondergrond (Reset in het Testdata-label); neemt de tekstkleur over. */
        tint: "bg-black/12 text-inherit",
        /** Geen eigen uiterlijk: de inhoud is de knop (een klikbare avatar). De thema's stylen hem niet. */
        bare: "bg-transparent p-0",
      },
      size: {
        // Apple HIG: elk tikdoel minimaal 44×44 pt
        default: "h-11 px-5 has-[>svg]:px-4",
        sm: "h-11 rounded-full gap-1.5 px-4 has-[>svg]:px-3.5",
        lg: "h-12 rounded-full px-6 has-[>svg]:px-5",
        /** Grote knoppen op het inlogscherm. */
        xl: "h-14 rounded-full px-6 has-[>svg]:px-4",
        icon: "size-11",
        /** Als sm, maar zonder vaste hoogte: neemt de hoogte van de rij over (met self-stretch). */
        stretch: "h-auto gap-1.5 px-3 has-[>svg]:px-2.5",
        /** Klein label-knopje (Reset); het tikdoel is 44px hoog via ::after. */
        xs: "relative h-auto px-2 py-px text-xs leading-[inherit] after:absolute after:-inset-x-1 after:-inset-y-[13px] after:content-['']",
        /** Knop zo groot als zijn inhoud (de 32px-avatar); het tikdoel is 44px via ::after. */
        content: "relative after:absolute after:-inset-1.5 after:rounded-full after:content-['']",
      },
      /** Opgetild van de ondergrond (inlogscherm). */
      elevation: {
        flat: "",
        raised: "shadow-md",
      },
    },
    compoundVariants: [
      // Tekst van een gewone knop; tint en bare nemen lettergrootte en -gewicht over van hun omgeving
      { variant: ["default", "destructive", "outline", "outline-destructive", "secondary", "ghost", "link", "glass"], className: "text-sm font-medium" },
    ],
    defaultVariants: { variant: "default", size: "default", elevation: "flat" },
  }
)

/** Varianten met een eigen uiterlijk dat de thema's niet overschrijven (geen board-klassen; zaal.css slaat ze over). */
const UNTHEMED = ["tint", "bare"]

/** Klassenamen van het decision board, zodat de retro-thema's knoppen herkennen. */
function boardClasses(variant: ButtonProps["variant"], size: ButtonProps["size"]) {
  if (variant && UNTHEMED.includes(variant)) return ""
  if (variant === "ghost") return size === "icon" ? "ib" : "btn btn-text"
  if (variant === "link") return ""
  return cn("btn", (!variant || variant === "default") && "btn-p", variant === "outline-destructive" && "btn-od", (size === "sm" || size === "stretch") && "btn-sm")
}

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(({ className, variant, size, elevation, asChild = false, ...props }, ref) => {
  const Comp = asChild ? Slot : "button"
  return (
    <Comp
      data-slot="button"
      data-variant={variant || "default"}
      className={cn(boardClasses(variant, size), buttonVariants({ variant, size, elevation, className }))}
      ref={ref}
      {...props}
    />
  )
})
Button.displayName = "Button"

export { Button, buttonVariants }
