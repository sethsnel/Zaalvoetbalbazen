import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { cn } from "@/lib/utils"

const COLORS = ["#2563eb", "#0891b2", "#7c3aed", "#db2777", "#ea580c", "#16a34a", "#ca8a04", "#475569", "#9333ea", "#0d9488"]

/** Vaste kleur per naam, zodat iemand zonder foto altijd dezelfde kleur houdt. */
export const colorFor = (name: string) => {
  let h = 0
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return COLORS[h % COLORS.length]
}

/** Initialen: de eerste letters van de woorden met een hoofdletter ("Bas de Vries" -> "BV"). */
export const initialsFor = (name: string) =>
  name
    .split(" ")
    .filter((w) => w[0] && w[0] === w[0].toUpperCase())
    .slice(0, 2)
    .map((w) => w[0])
    .join("") || name.slice(0, 1).toUpperCase()

type PlayerAvatarProps = { name?: string; src?: string | null; size?: number; className?: string }

/** Profielfoto, of initialen op een vaste kleur als er geen foto is. */
const PlayerAvatar = ({ name = "", src, size = 32, className }: PlayerAvatarProps) => (
  <Avatar
    className={cn("av size-[var(--av)] shrink-0", className)}
    style={{ "--av": `${size}px`, "--av-bg": colorFor(name) } as React.CSSProperties}
  >
    {src && <AvatarImage src={src} alt={name ? `Foto van ${name}` : "Profielfoto"} />}
    <AvatarFallback className="bg-[var(--av-bg)] text-white" style={{ fontSize: Math.round(size * 0.38) }}>
      {initialsFor(name)}
    </AvatarFallback>
  </Avatar>
)

export default PlayerAvatar
