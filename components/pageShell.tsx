import { cn } from "@/lib/utils"

/** Gedeelde paginabreedte: max 48em, 16px marge op mobiel, ruimte onderin voor de tabbalk. */
const PageShell = ({ className, children }: { className?: string; children: React.ReactNode }) => (
  <div className={cn("wrap mx-auto w-full max-w-[48em] px-4 pt-4 pb-32 md:pt-8 md:pb-16", className)}>{children}</div>
)

export default PageShell
