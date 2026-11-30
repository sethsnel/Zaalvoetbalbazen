import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"
import PlayerAvatar from "./playerAvatar"

type SessionStatusProps = {
  name?: string
  src?: string | null
  isPresent: boolean
  hasResponded: boolean
  canJoin: boolean
  onChange: (present: boolean) => void
  extra?: React.ReactNode
  variant: "dock" | "inline"
}

/**
 * Jouw status voor deze sessie: Aanwezig / Afwezig.
 * Mobiel als glazen accessory boven de tabbalk (variant dock), desktop in de pagina (inline).
 */
const SessionStatus = ({ name, src, isPresent, hasResponded, canJoin, onChange, extra, variant }: SessionStatusProps) => {
  const value = isPresent ? "join" : hasResponded ? "leave" : ""
  const dock = variant === "dock"

  return (
    <div className={cn("status flex items-center", dock ? "status-dock glass gap-1.5 rounded-full p-[5px]" : "gap-3")}>
      <PlayerAvatar name={name} src={src} size={dock ? 34 : 60} />
      <ToggleGroup
        type="single"
        value={value}
        onValueChange={(v) => v && onChange(v === "join")}
        aria-label="Jouw status"
        className={cn("flex-1", dock && "rounded-full bg-black/[.06] dark:bg-white/10")}
      >
        <ToggleGroupItem value="join" tone="primary" disabled={!canJoin} className={cn(dock && "min-h-9 rounded-full text-[14.5px] text-[#1c1c1e] dark:text-white")}>
          Aanwezig
        </ToggleGroupItem>
        <ToggleGroupItem value="leave" className={cn(dock && "min-h-9 rounded-full text-[14.5px] text-[#1c1c1e] dark:text-white")}>
          Afwezig
        </ToggleGroupItem>
      </ToggleGroup>
      {extra}
    </div>
  )
}

export default SessionStatus
