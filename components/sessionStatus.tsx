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
 * Mobiel als glazen accessory boven de tabbalk (variant dock, .status-dock), desktop in de pagina (inline, .status-inline).
 * De thema's stylen die twee varianten, niet de schermbreedte.
 */
const SessionStatus = ({ name, src, isPresent, hasResponded, canJoin, onChange, extra, variant }: SessionStatusProps) => {
  const value = isPresent ? "join" : hasResponded ? "leave" : ""
  const dock = variant === "dock"

  return (
    <div className={cn("status flex items-center", dock ? "status-dock glass gap-1.5 rounded-full p-[5px]" : "status-inline gap-3")}>
      <PlayerAvatar name={name} src={src} size={34} />
      <ToggleGroup
        type="single"
        value={value}
        onValueChange={(v) => v && onChange(v === "join")}
        aria-label="Jouw status"
        className="flex-1"
      >
        <ToggleGroupItem value="join" tone="primary" disabled={!canJoin}>
          Aanwezig
        </ToggleGroupItem>
        <ToggleGroupItem value="leave">
          Afwezig
        </ToggleGroupItem>
      </ToggleGroup>
      {extra}
    </div>
  )
}

export default SessionStatus
