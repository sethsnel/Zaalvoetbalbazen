// shadcn/ui Toast (Radix), uit de officiële registry (new-york). Aangepast: plek onderin, onze kleuren, de actie = onze Button,
// en gestapeld zoals iOS (max 3): oudere meldingen klein erachter, uitklappen met hover (desktop) of een tik (mobiel).
// De stapel-positie (transform, hoogte) zet components/ui/toaster.tsx per melding; hier staan alleen de vaste stijlen.
import * as React from "react"
import * as ToastPrimitives from "@radix-ui/react-toast"
import { cva, type VariantProps } from "class-variance-authority"
import { X } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

const ToastProvider = ToastPrimitives.Provider

const ToastViewport = React.forwardRef<
  React.ElementRef<typeof ToastPrimitives.Viewport>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Viewport>
>(({ className, ...props }, ref) => (
  <ToastPrimitives.Viewport
    ref={ref}
    className={cn(
      // onderin: op mobiel boven de tabbalk, op desktop gecentreerd. Geen eigen hoogte: de meldingen staan
      // absoluut op de onderrand en stapelen omhoog.
      "fixed inset-x-3 bottom-[150px] z-[100] m-0 list-none p-0 outline-none md:inset-x-auto md:bottom-6 md:left-1/2 md:w-[420px] md:-translate-x-1/2",
      className
    )}
    {...props}
  />
))
ToastViewport.displayName = ToastPrimitives.Viewport.displayName

const toastVariants = cva(
  "toast group pointer-events-auto absolute inset-x-0 bottom-0 origin-bottom rounded-[var(--radius)] border text-sm shadow-[0_8px_24px_rgba(0,0,0,.14)] transition-[transform,height,opacity] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] after:absolute after:inset-x-0 after:top-full after:h-3 after:content-[''] data-[swipe=cancel]:translate-x-0 data-[swipe=end]:translate-x-[var(--radix-toast-swipe-end-x)] data-[swipe=move]:translate-x-[var(--radix-toast-swipe-move-x)] data-[swipe=move]:transition-none data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom-full data-[state=closed]:animate-[fadeout_200ms_ease_forwards] motion-reduce:transition-opacity motion-reduce:data-[state=open]:slide-in-from-bottom-0 motion-reduce:data-[state=open]:fade-in",
  {
    variants: {
      variant: {
        default: "border bg-popover text-popover-foreground",
        destructive:
          "destructive group border-destructive bg-destructive text-destructive-foreground",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

const Toast = React.forwardRef<
  React.ElementRef<typeof ToastPrimitives.Root>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Root> &
    VariantProps<typeof toastVariants>
>(({ className, variant, ...props }, ref) => {
  return (
    <ToastPrimitives.Root
      ref={ref}
      className={cn(toastVariants({ variant }), className)}
      {...props}
    />
  )
})
Toast.displayName = ToastPrimitives.Root.displayName

/** De knop in een melding (bv. "Ongedaan maken") is gewoon onze Button, secundair: overal dezelfde knop. */
const ToastAction = React.forwardRef<
  React.ElementRef<typeof ToastPrimitives.Action>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Action>
>(({ className, children, ...props }, ref) => (
  <ToastPrimitives.Action ref={ref} asChild {...props}>
    <Button variant="secondary" size="sm" className={cn("shrink-0", className)}>
      {children}
    </Button>
  </ToastPrimitives.Action>
))
ToastAction.displayName = ToastPrimitives.Action.displayName

/** Sluiten = onze ghost icon-Button (44×44, Apple HIG), altijd zichtbaar naast de actie. */
const ToastClose = React.forwardRef<
  React.ElementRef<typeof ToastPrimitives.Close>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Close>
>(({ className, ...props }, ref) => (
  <ToastPrimitives.Close ref={ref} asChild toast-close="" {...props}>
    <Button variant="ghost" size="icon" aria-label="Sluiten" className={cn("-mr-2 shrink-0 text-muted-foreground", className)}>
      <X />
    </Button>
  </ToastPrimitives.Close>
))
ToastClose.displayName = ToastPrimitives.Close.displayName

const ToastTitle = React.forwardRef<
  React.ElementRef<typeof ToastPrimitives.Title>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Title>
>(({ className, ...props }, ref) => (
  <ToastPrimitives.Title
    ref={ref}
    className={cn("text-sm font-semibold [&+div]:text-xs", className)}
    {...props}
  />
))
ToastTitle.displayName = ToastPrimitives.Title.displayName

const ToastDescription = React.forwardRef<
  React.ElementRef<typeof ToastPrimitives.Description>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Description>
>(({ className, ...props }, ref) => (
  <ToastPrimitives.Description
    ref={ref}
    className={cn("text-sm opacity-90", className)}
    {...props}
  />
))
ToastDescription.displayName = ToastPrimitives.Description.displayName

type ToastProps = React.ComponentPropsWithoutRef<typeof Toast>

type ToastActionElement = React.ReactElement<typeof ToastAction>

export {
  type ToastProps,
  type ToastActionElement,
  ToastProvider,
  ToastViewport,
  Toast,
  ToastTitle,
  ToastDescription,
  ToastClose,
  ToastAction,
}
