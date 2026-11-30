import { Toaster as Sonner, type ToasterProps } from "sonner"

// shadcn Sonner; thema volgt de .dark-klasse op <html>.
const Toaster = ({ ...props }: ToasterProps) => {
  const theme = typeof document !== "undefined" && document.documentElement.classList.contains("dark") ? "dark" : "light"
  return (
    <Sonner
      theme={theme}
      className="toaster group"
      toastOptions={{
        classNames: {
          toast: "toast rounded-[var(--radius)] shadow-[0_8px_24px_rgba(0,0,0,.14)] text-[14px]",
          actionButton: "bg-transparent text-foreground font-semibold underline underline-offset-2 px-1 h-auto",
        },
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
        } as React.CSSProperties
      }
      {...props}
    />
  )
}

export { Toaster }
