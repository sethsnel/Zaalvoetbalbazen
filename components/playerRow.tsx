import { CornerDownRightIcon, UserIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import PlayerAvatar from "./playerAvatar"

type PlayerRowProps = {
  name: string
  src?: string | null
  meta?: string
  title?: string
  onAvatarClick?: () => void
  className?: string
  animate?: { enter: boolean; leaving: boolean }
  isMe?: boolean
}

/** Rij in een spelerslijst: 32px-avatar (tik = grote foto), naam, datum van reageren. 44px hoog als tikdoel. */
export const PlayerRow = ({ name, src, meta, title, onAvatarClick, className, animate, isMe }: PlayerRowProps) => (
  <div className={cn("prow sm flex min-h-11 items-center gap-2.5 [.prow+&]:border-t-[.5px] [.prow+&]:border-separator", isMe && "me", animate?.enter && "row-enter", animate?.leaving && "row-leave", className)} title={title}>
    {/* Een echte knop met de avatar als uiterlijk: variant bare (geen eigen look), tikdoel 44px via size content */}
    <Button variant="bare" size="content" onClick={onAvatarClick} aria-label={`Foto van ${name}`}>
      <PlayerAvatar name={name} src={src} size={32} />
    </Button>
    <div className="nm flex flex-1 flex-wrap items-center gap-x-1.5">
      <span>{name}</span>
      {meta && <small className="pdate text-xs text-muted-foreground">{meta}</small>}
    </div>
  </div>
)

/** Jouw eigen rij (met je gasten) als afgerond vlak in de themakleur: 8px van de kaartrand rondom, hoeken 16px (kaart 24 − 8). */
export const Highlight = ({ children }: { children: React.ReactNode }) => (
  <div className="hl -mx-2 rounded-2xl bg-highlight px-2 first:mt-1 last:mb-1">{children}</div>
)

type GuestRowProps = { name: string; action?: React.ReactNode; animate?: { enter: boolean; leaving: boolean } }

/** Gast onder de speler die hem meenam: ↳ [gast-icoon] Gast: Naam. */
export const GuestRow = ({ name, action, animate }: GuestRowProps) => (
  <div className={cn("prow prow-guest g sm -mt-1.5 flex min-h-11 items-center gap-2 pl-[13px]", animate?.enter && "row-enter", animate?.leaving && "row-leave")}>
    <span className="sub inline-flex"><CornerDownRightIcon className="size-4 shrink-0 text-muted-foreground/70" aria-hidden /></span>
    <span className="av gav relative flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground" aria-hidden>
      <UserIcon className="size-4" />
    </span>
    <div className="nm flex flex-1 items-center gap-1">
      <span><span className="mut text-xs text-muted-foreground">Gast:</span> {name}</span>
      <span className="flex-1" />
      {action}
    </div>
  </div>
)
