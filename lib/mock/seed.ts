import dayjs from "dayjs"

/*
 * Testdata voor de mock-modus. Alles hier is nep: namen, mailadressen en "foto's".
 * Seizoen 2026-2027 met sessies op maandag 20:30 (datums relatief aan vandaag), sessionLimit 14,
 * de ingelogde testgebruiker is admin.
 */

export const MOCK_USER_ID = "mock-me"
export const MOCK_USER_NAME = "Sam de Jong"
export const MOCK_USER_EMAIL = "sam@example.com"

const ACTIVE_SEASON = "2026-2027"
const OLD_SEASON = "2025-2026"

type Player = { id: string; name: string; photo: boolean }

const PLAYERS: Player[] = [
  { id: "p01", name: "Bas de Vries", photo: false },
  { id: "p02", name: "Thijs Bakker", photo: true },
  { id: "p03", name: "Joost Smit", photo: false },
  { id: "p04", name: "Niels Visser", photo: true },
  { id: "p05", name: "Rick Meijer", photo: true },
  { id: "p06", name: "Tim de Boer", photo: false },
  { id: "p07", name: "Lars Mulder", photo: true },
  { id: "p08", name: "Wouter Bos", photo: false },
  { id: "p09", name: "Jesse Kok", photo: true },
  { id: "p10", name: "Sven Jansen", photo: false },
  { id: "p11", name: "Mats Peters", photo: true },
  { id: "p12", name: "Gijs Hendriks", photo: false },
  { id: "p13", name: "Stijn Dekker", photo: true },
  { id: "p14", name: "Ruud Willems", photo: false },
  { id: "p15", name: "Luuk van Dam", photo: true },
]

const PHOTO_COLORS = ["#2563eb", "#0891b2", "#7c3aed", "#db2777", "#ea580c", "#16a34a", "#ca8a04", "#475569"]

/** Nep-profielfoto: een silhouet op een kleurvlak, als data-URL (geen netwerk nodig). */
export function mockPhoto(seed: string) {
  let h = 0
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0
  const bg = PHOTO_COLORS[h % PHOTO_COLORS.length]
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${bg}" stop-opacity=".55"/><stop offset="1" stop-color="${bg}"/></linearGradient></defs><rect width="120" height="120" fill="url(#g)"/><circle cx="60" cy="48" r="22" fill="#fff" fill-opacity=".85"/><path d="M18 120c4-26 22-40 42-40s38 14 42 40z" fill="#fff" fill-opacity=".85"/></svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

const mondays = (from: dayjs.Dayjs, count: number) =>
  Array.from({ length: count }, (_, i) => from.add(i, "week").hour(20).minute(30).second(0).millisecond(0).unix())

type Plan = { present: string[]; absent: string[]; guests?: { host: string; name: string }[] }

export function createSeed() {
  const ids = PLAYERS.map((p) => p.id)
  // Relatief aan vandaag: week 0 = vandaag als het maandag is, anders de volgende maandag.
  const today = dayjs().startOf("day")
  const week0 = today.add((8 - today.day()) % 7, "day")
  const dates = mondays(week0.subtract(8, "week"), 18) // 8 weken terug t/m 9 weken vooruit
  const at = (week: number) => week0.add(week, "week").hour(20).minute(30).second(0).millisecond(0).unix()

  // Per datum wie er komt; datums zonder plan krijgen een vaste mix (verleden) of niks (toekomst).
  const plans: Record<number, Plan> = {
    [at(-2)]: { present: [...ids.slice(0, 13)], absent: ["p14"], guests: [{ host: "p01", name: "Pieter" }] },
    [at(-1)]: {
      present: [...ids.slice(0, 11), MOCK_USER_ID],
      absent: ids.slice(11, 14),
      guests: [{ host: "p01", name: "Pieter" }],
    },
    [at(0)]: {
      present: ids.slice(0, 8),
      absent: ["p12", "p13", "p11"],
      guests: [{ host: "p01", name: "Pieter" }],
    },
    [at(1)]: { present: ids.slice(0, 12), absent: ["p14"], guests: [{ host: "p02", name: "Kees" }] },
    [at(2)]: { present: ids.slice(4, 8), absent: [] },
    [at(3)]: { present: ["p06", "p07"], absent: ["p01", "p02", "p03"] },
  }

  const sessions: Record<number, Record<string, any>> = {}
  dates.forEach((date, n) => {
    let plan = plans[date]
    if (!plan && date < at(-2)) {
      // Oudere sessies: steeds een iets andere groep, zodat Historie en Aanwezigheid gevuld zijn.
      const present = ids.filter((_, i) => (i + n) % 4 !== 0)
      plan = { present: [...present, ...(n % 2 ? [MOCK_USER_ID] : [])], absent: ids.filter((_, i) => (i + n) % 4 === 0) }
    }
    if (!plan) return
    const session: Record<string, any> = {}
    plan.present.forEach((id, i) => {
      session[id] = { responded_at: date - (6 - (i % 5)) * 86400 + i * 600, isPresent: true }
    })
    plan.absent.forEach((id, i) => {
      session[id] = { responded_at: date - (4 - (i % 3)) * 86400 + i * 900, isPresent: false }
    })
    plan.guests?.forEach(({ host, name }) => {
      session[host] = { ...session[host], guests: [...(session[host]?.guests || []), name] }
    })
    sessions[date] = session
  })

  const profiles: Record<string, any> = {
    [MOCK_USER_ID]: { name: MOCK_USER_NAME, email: MOCK_USER_EMAIL, profilePic: mockPhoto(MOCK_USER_NAME) },
  }
  PLAYERS.forEach((p) => {
    profiles[p.id] = {
      name: p.name,
      email: `${p.name.split(" ")[0].toLowerCase()}@example.com`,
      ...(p.photo ? { profilePic: mockPhoto(p.name) } : {}),
    }
  })

  const oldDates = mondays(week0.subtract(34, "week"), 6)

  return {
    appSettings: {
      title: "Zaalvoetbalbazen",
      activeSeason: ACTIVE_SEASON,
      sessionLimit: 14,
      seasons: { [OLD_SEASON]: OLD_SEASON, [ACTIVE_SEASON]: ACTIVE_SEASON },
      admins: { [MOCK_USER_ID]: true },
    },
    seasons: {
      [OLD_SEASON]: {
        title: OLD_SEASON,
        dates: Object.fromEntries(oldDates.map((d) => [d, d])),
      },
      [ACTIVE_SEASON]: {
        title: ACTIVE_SEASON,
        dates: Object.fromEntries(dates.map((d) => [d, d])),
        sessions,
      },
    },
    profiles,
    notifications: {},
  }
}
