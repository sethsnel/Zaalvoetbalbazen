import type { NextPage } from "next"
import { useRef } from "react"
import { toast } from "@/lib/toast"
import Link from "next/link"
import dayjs from "dayjs"
import { CheckIcon, ChevronRightIcon, LockIcon, XIcon } from "lucide-react"

import { restorePresence, setPresence, useMyProfile, useProfiles, useSeasonDates, useSessions } from "../lib/seasonDBO"
import { useAppSettings } from "../lib/appSettingsDBO"
import { useUser } from "../lib/useUser"
import { ParticipantData, Session } from "../lib/DBOTypes"
import { countPresent, isSessionOver, placesTaken } from "../lib/sessionCounts"
import { useAnimatedList } from "../lib/useAnimatedList"
import PageShell from "../components/pageShell"
import PlayerAvatar from "../components/playerAvatar"
import AvatarStack from "../components/avatarStack"
import TitleBall, { GlasTitleBall } from "../components/titleBall"
import RetroFlag from "../components/retroFlag"
import { Badge } from "@/components/ui/badge"
import { Card, CardTitle } from "@/components/ui/card"
import { PageTitle } from "@/components/ui/page-title"
import { Toggle } from "@/components/ui/toggle"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"

const Home: NextPage = () => {
  const { user } = useUser()
  const { appSettings } = useAppSettings("")
  const season = appSettings?.activeSeason || ""
  const { seasonDates } = useSeasonDates(season)
  const { sessions } = useSessions(season)
  const { profiles } = useProfiles()
  const { profile } = useMyProfile(user?.id || "")
  const myId = user?.id || ""
  const limit = appSettings?.sessionLimit || 0

  const future = Object.values(seasonDates || {})
    .filter((date) => date > dayjs().add(-12, "hours").unix())
    .sort((a, b) => a - b)
  const [upcommingDate, ...commingWeeks] = future.filter((date) => date < dayjs().add(4, "weeks").unix())
  const later = future.filter((date) => date > dayjs().add(4, "weeks").unix())
  const weekRows = useAnimatedList(commingWeeks, String)
  const laterRows = useAnimatedList(later, String)

  const info = (date: number) => {
    const session: Session = sessions[date] || {}
    const present = Object.entries(session)
      .filter(([, p]) => p.isPresent)
      .sort((a, b) => a[1].responded_at - b[1].responded_at)
      .map(([id]) => id)
    const count = countPresent(session)
    const mine = session[myId]
    return { present, count, full: count >= limit, me: mine ? mine.isPresent : undefined }
  }

  // Nieuwste data voor Ongedaan maken (de toast leeft langer dan deze render)
  const latest = useRef(sessions)
  latest.current = sessions

  const respond = (date: number, isPresent: boolean) => {
    // Sessies van gisteren of eerder staan op slot (zie isSessionOver)
    if (isSessionOver(date)) return
    const before = sessions[date]?.[myId]
    if (before && before.isPresent === isPresent) return
    setPresence(season, date, myId, isPresent, before)
    // Afmelden haalt ook je gasten weg: zeg dat en laat het terugdraaien, zoals op de sessiepagina.
    if (!isPresent && before?.guests?.length) {
      toast(`Je ${before.guests.length === 1 ? "gast is" : "gasten zijn"} ook afgemeld`, {
        action: { label: "Ongedaan maken", onClick: () => undoTo(date, before) },
      })
    }
  }

  /** Terugzetten, maar nooit boven de limiet; wat niet past zeggen we. */
  const undoTo = (date: number, before: ParticipantData) => {
    const now = latest.current[date] || {}
    const free = limit - (countPresent(now) - placesTaken(now[myId]))
    if (placesTaken(before) <= free) return restorePresence(season, date, myId, before)
    if (before.isPresent && free >= 1) {
      const fits = (before.guests || []).slice(0, free - 1)
      restorePresence(season, date, myId, { ...before, guests: fits })
      return toast("Niet alles kon terug: de sessie is inmiddels vol")
    }
    toast("Niet teruggezet: de sessie is inmiddels vol")
  }
  const href = (date: number) => `/${season}/${date}`

  const first = upcommingDate ? info(upcommingDate) : undefined

  return (
    <PageShell>
      <PageTitle variant="hero" className="pt-2 md:pt-0"><GlasTitleBall>Welkom bij {appSettings?.title}!<span className="theme-only-zaal"> ⚽</span></GlasTitleBall><RetroFlag /><TitleBall /></PageTitle>

      {/* Eerstvolgende: hier reageer je meteen */}
      {upcommingDate && first && (
        <Card className="mt-3.5 px-4 pt-2.5 pb-4">
          <CardTitle data-emoji="👉">Eerstvolgende</CardTitle>
          <div className="big">
          <Link href={href(upcommingDate)} className="bhit flex items-center justify-between gap-2 pt-2.5">
            <div>
              <div className="d text-xl leading-tight font-bold">{dayjs.unix(upcommingDate).format("dd D MMMM · HH:mm")}</div>
              <div className="who mt-2 mb-3">
                <AvatarStack userIds={first.present} profiles={profiles} count={first.count} full={first.full} />
              </div>
            </div>
            <span className="mut inline-flex"><ChevronRightIcon className="size-5 text-muted-foreground" aria-hidden /></span>
          </Link>
          <ToggleGroup
            type="single"
            value={first.me === true ? "join" : first.me === false ? "leave" : ""}
            onValueChange={(v) => v && respond(upcommingDate, v === "join")}
            aria-label="Jouw status voor de eerstvolgende sessie"
           
          >
            <ToggleGroupItem value="join" tone="primary" disabled={first.full && first.me !== true}>Aanwezig</ToggleGroupItem>
            <ToggleGroupItem value="leave">Afwezig</ToggleGroupItem>
          </ToggleGroup>
          </div>
        </Card>
      )}

      {/* Komende weken: ✓/✗ per rij */}
      {commingWeeks.length > 0 && (
        <Card className="mt-3.5 px-4 pt-2.5 pb-2">
          <CardTitle data-emoji="📅">Komende weken</CardTitle>
          {weekRows.map(({ item: date, key, enter, leaving }) => {
            const s = info(date)
            return (
              <div key={key} className={cn("week-row rowl", enter && "row-enter", leaving && "row-leave")}>
                <Link href={href(date)} className="flex min-h-11 flex-1 items-center">{dayjs.unix(date).format("D MMMM")}</Link>
                <span className="rr flex items-center gap-3">
                <span className="ovs flex items-center gap-1.5">
                  <Toggle
                    tone="yes"
                    pressed={s.me === true}
                    aria-label={`Aanwezig op ${dayjs.unix(date).format("D MMMM")}`}
                    disabled={s.full && s.me !== true}
                    onClick={() => respond(date, true)}
                  >
                    <CheckIcon className="size-4" />
                  </Toggle>
                  <Toggle
                    tone="no"
                    pressed={s.me === false}
                    aria-label={`Afwezig op ${dayjs.unix(date).format("D MMMM")}`}
                    onClick={() => respond(date, false)}
                  >
                    <XIcon className="size-4" />
                  </Toggle>
                </span>
                <CountBadge count={s.count} limit={limit} colored />
                </span>
              </div>
            )
          })}
        </Card>
      )}

      {/* Toekomst */}
      {later.length > 0 && (
        <Card className="mt-3.5 px-4 pt-2.5 pb-2">
          <CardTitle data-emoji="🔭">Toekomst</CardTitle>
          {laterRows.map(({ item: date, key, enter, leaving }) => {
            const s = info(date)
            return (
              <Link key={key} href={href(date)} className={cn("week-row rowl", enter && "row-enter", leaving && "row-leave")}>
                <span className="flex min-h-11 flex-1 items-center">{dayjs.unix(date).format("D MMMM")}</span>
                <span className="rr flex items-center gap-3">
                {s.full && s.me === undefined ? (
                  <span className="mut inline-flex"><LockIcon className="size-[18px] text-muted-foreground" aria-label="Vol" /></span>
                ) : (
                  <span className="relative inline-flex">
                    <PlayerAvatar name={profile?.name} src={profile?.profilePic} size={30} />
                    {s.me === true && <StatusMark present />}
                    {s.me === false && <StatusMark present={false} />}
                  </span>
                )}
                <CountBadge count={s.count} limit={limit} />
                </span>
              </Link>
            )
          })}
        </Card>
      )}
    </PageShell>
  )
}

/** Aantal/limiet; in de komende weken rood onder 6, oranje onder 10, anders groen (vaste drempels van vandaag). */
const CountBadge = ({ count, limit, colored }: { count: number; limit: number; colored?: boolean }) => (
  <Badge variant={!colored ? "light" : count < 6 ? "red" : count < 10 ? "amber" : "green"} className="cnt w-[3.2rem]">
    {count}/{limit}
  </Badge>
)

/** Groen vinkje / rood kruisje rechtsboven op je avatar in Toekomst: jouw antwoord voor die week. */
const StatusMark = ({ present }: { present: boolean }) => (
  <span
    className={cn("mk status-mark absolute -top-[5px] -right-[7px] flex size-4 items-center justify-center rounded-full border-2 border-card text-white", present ? "bg-[#198754]" : "bg-[#dc3545]")}
    aria-label={present ? "Jij bent aanwezig" : "Jij bent afwezig"}
  >
    {present ? <CheckIcon className="size-2.5" /> : <XIcon className="size-2.5" />}
  </span>
)

export default Home
