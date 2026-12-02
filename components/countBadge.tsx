import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { MIN_PLAYERS } from "../lib/sessionCounts"

/** Kleur van de teller: groen = genoeg om te spelen (vanaf MIN_PLAYERS), oranje = bijna, rood = te weinig. */
export const countTone = (count: number) => (count < 8 ? "red" : count < MIN_PLAYERS ? "amber" : "green")

/**
 * Het aantal aanwezigen als tag ("5/14"), overal hetzelfde: overzicht, sessiepagina, Beheer.
 * `neutral` = zonder kleur (Toekomst: weken ver weg, nog niet relevant).
 */
export const CountBadge = ({ count, limit, neutral, className }: { count: number; limit: number; neutral?: boolean; className?: string }) => (
  <Badge
    variant={neutral ? "light" : countTone(count)}
    className={cn("cnt w-[3.2rem]", className)}
    aria-label={`${count} van ${limit} aanwezig${count >= limit ? ", vol" : ""}`}
  >
    {count}/{limit}
  </Badge>
)
