import { Loader2Icon } from "lucide-react"

import { cn } from "@/lib/utils"

const PageLoader = ({ fullscreen }: { fullscreen?: boolean }) => (
  <div
    className={cn("flex items-center justify-center text-muted-foreground animate-in fade-in-0 duration-300", fullscreen ? "h-dvh" : "mt-3")}
    role="status"
  >
    <Loader2Icon className="size-12 animate-spin" aria-hidden />
    <span className="sr-only">App laden...</span>
  </div>
)

export default PageLoader
