import { UserIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { MIN_PLAYERS } from "@/lib/sessionCounts"

/** Kleur van de teller: groen = genoeg om te spelen (vanaf MIN_PLAYERS), oranje = bijna, rood = te weinig. */
export const countTone = (count: number) => (count < 8 ? "red" : count < MIN_PLAYERS ? "amber" : "green")

/**
 * De teller van een sessie, overal precies hetzelfde (overzicht, Toekomst, Eerstvolgende, sessiepagina, Beheer):
 * een ronde pil met een poppetje en "aanwezig/limiet", gekleurd naar hoeveel er zijn.
 * `className` alleen voor layout (bv. ruimte eromheen), nooit voor het uiterlijk.
 */
export const CountBadge = ({ count, limit, className }: { count: number; limit: number; className?: string }) => (
  <Badge
    variant={countTone(count)}
    className={cn("cnt min-w-[4.4rem] gap-1 rounded-full px-2.5 py-[3px] text-[13px] font-semibold", className)}
    aria-label={`${count} van ${limit} aanwezig${count >= limit ? ", vol" : ""}`}
  >
    <UserIcon className="size-3.5" aria-hidden />
    {count}/{limit}
  </Badge>
)
