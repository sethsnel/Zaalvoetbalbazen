import dayjs from "dayjs"
import { ParticipantData, Session } from "./DBOTypes"

/**
 * Hoeveel plekken een deelnemer inneemt: zichzelf + zijn gasten, alleen als hij aanwezig is.
 * Gasten van iemand die afwezig is tellen niet mee (en staan ook nergens in de lijst);
 * zo zijn de telling, de datum-strip, het overzicht en Beheer overal gelijk.
 */
export const placesTaken = (p?: ParticipantData | null) => (p?.isPresent ? 1 + (p.guests?.length || 0) : 0)

export function countPresent(session?: Session | null) {
  return Object.values(session || {}).reduce((n, p) => n + placesTaken(p), 0)
}

/**
 * Een sessie is voorbij vanaf de dag ná de speeldag. Daarna kan niemand (ook een admin niet)
 * zijn aanwezigheid of gasten nog wijzigen, zodat de historie en de statistiek kloppen.
 * Op de speeldag zelf kan alles nog, ook na afloop.
 */
export const isSessionOver = (date: number) => dayjs.unix(date).isBefore(dayjs(), "day")

/** Minimaal aantal spelers om fijn te kunnen spelen (Diederick, 2 dec 2026: "liefst 12 minimum"). */
export const MIN_PLAYERS = 12

/** Voetregel onder Aanwezig: hoeveel er nog nodig zijn tot het minimum, daarna hoeveel plekken er nog vrij zijn. */
export function spotsHint(present: number, limit: number, capitalize = false): string {
  let text: string
  if (present >= limit) text = "vol"
  else if (present < MIN_PLAYERS) {
    const n = MIN_PLAYERS - present
    text = `nog ${n} ${n === 1 ? "speler" : "spelers"} nodig`
  } else {
    const n = limit - present
    text = `nog ${n} ${n === 1 ? "plek" : "plekken"} vrij`
  }
  return capitalize ? text[0].toUpperCase() + text.slice(1) : text
}
