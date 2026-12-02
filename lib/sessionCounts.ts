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
