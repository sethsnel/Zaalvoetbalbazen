import dayjs from 'dayjs'
import type { NextPage } from 'next'
import { useRouter } from 'next/router'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ChevronLeftIcon, UserPlusIcon, XIcon } from 'lucide-react'
import { toast } from "@/lib/toast"

import { useProfiles, useSeasonDates, useSessionData, useSessions } from '../../lib/seasonDBO'
import { useAppSettings } from '../../lib/appSettingsDBO'
import { useUser } from '../../lib/useUser'
import { DockAccessory } from '../../lib/dockSlot'
import { useAnimatedList } from '../../lib/useAnimatedList'
import { ParticipantData } from '../../lib/DBOTypes'
import { countPresent, isSessionOver, placesTaken, spotsHint } from '../../lib/sessionCounts'
import { takeSwipeIn, useSwipe } from '../../lib/useSwipe'
import { backTarget, canPopBack } from '../../lib/backTarget'
import DateStrip from '../../components/dateStrip'
import { CountBadge } from '@/components/ui/count-badge'
import { useIsDesktop } from '../../lib/useMediaQuery'
import RegisterGuest from '../../components/registerGuest'
import AvatarDialog from '../../components/avatarDialog'
import SessionStatus from '../../components/sessionStatus'
import { GuestRow, Highlight, PlayerRow } from '../../components/playerRow'
import { Button } from '@/components/ui/button'
import { PageTitle } from '@/components/ui/page-title'
import { cn } from '@/lib/utils'
import { countHistoricSessionsJoined } from '../aanwezigheid'

type Participant = [string, ParticipantData]

const SessionPage: NextPage = () => {
  const router = useRouter()
  const { user } = useUser()
  const sessionDate = parseInt(router.query.session as string)

  const { appSettings } = useAppSettings(user?.id || '')
  const { sessionData, joinSession, leaveSession, registerGuest, restoreParticipant } = useSessionData(router.query.season as string, router.query.session as string)
  const { profiles } = useProfiles()
  const { seasonDates } = useSeasonDates(appSettings?.activeSeason || '')
  const { sessions, historicSessions } = useSessions(appSettings?.activeSeason || '')
  const allDates = Object.values(seasonDates || {}).sort((a, b) => a - b)
  const [photoOf, setPhotoOf] = useState<string | null>(null)
  const [photoOpen, setPhotoOpen] = useState(false)
  const [guestOpen, setGuestOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const isDesktop = useIsDesktop()
  useEffect(() => setMounted(true), [])
  const showPhoto = (userId: string) => { setPhotoOf(userId); setPhotoOpen(true) }

  const myId = user?.id ?? ''
  // Jijzelf staat altijd bovenaan je lijst; de rest op volgorde van reageren
  const meFirst = (a: string, b: string) => Number(b === myId) - Number(a === myId)
  const participients: Participant[] = Object.entries(sessionData).sort((a, b) => meFirst(a[0], b[0]) || a[1].responded_at - b[1].responded_at)
  // Alleen gasten van aanwezige spelers (zie lib/sessionCounts)
  const guests = participients.filter(p => p[1].isPresent && p[1].guests?.length > 0).reduce((acc: string[], [, participient]) => {
    return acc.concat(participient.guests)
  }, [])
  const activeProfiles = Object
    .entries(profiles)
    .reduce<string[]>((acc, [userId]) => {
      const sessionsJoined = countHistoricSessionsJoined(userId, historicSessions)
      if (sessionsJoined > 0) {
        acc.push(userId)
      }
      return acc
    }, [])
  const didNotReact = Object.keys(profiles).filter((userId) => !(userId in sessionData) && activeProfiles.includes(userId)).sort(meFirst)
  const present = participients.filter(p => p[1].isPresent)
  const absent = participients.filter(p => !p[1].isPresent)

  const sessionLimit = appSettings?.sessionLimit || 0
  const hasntResponded = !Object.keys(sessionData).includes(myId)
  const isPresent = sessionData[myId]?.isPresent ?? false
  const amountJoined = present.length + guests.length
  const canJoin = isPresent || amountJoined < sessionLimit
  const me = profiles[myId]

  const presentRows = useAnimatedList(present, ([userId]) => userId)
  const absentRows = useAnimatedList(absent, ([userId]) => userId)
  const notReactedRows = useAnimatedList(didNotReact, (userId) => userId)
  // Altijd de nieuwste data voor Ongedaan maken (de toast leeft langer dan deze render)
  const latest = useRef(sessionData)
  latest.current = sessionData

  /** Zet je reactie terug zoals hij was, maar nooit boven de limiet: wat niet past, zeggen we. */
  const undoTo = (before: ParticipantData) => {
    const others = countPresent(latest.current) - placesTaken(latest.current[myId])
    const free = sessionLimit - others
    if (placesTaken(before) <= free) return restoreParticipant(myId, before)
    if (before.isPresent && free >= 1) {
      const fits = (before.guests || []).slice(0, free - 1)
      restoreParticipant(myId, { ...before, guests: fits })
      const left = (before.guests?.length || 0) - fits.length
      return toast(`Niet alles kon terug: de sessie is inmiddels vol (${left} ${left === 1 ? 'gast' : 'gasten'} niet teruggezet)`)
    }
    toast('Niet teruggezet: de sessie is inmiddels vol')
  }

  // Vanaf de dag na de sessie staat alles op slot (zie isSessionOver)
  const isOver = isSessionOver(sessionDate)

  const onChangeStatus = (join: boolean) => {
    if (isOver) return
    if (join) return joinSession(myId)
    const before = sessionData[myId]
    leaveSession(myId)
    // Afmelden haalt ook je gasten weg; zeg dat, en laat het terugdraaien.
    if (before?.guests?.length) {
      toast(`Je ${before.guests.length === 1 ? 'gast is' : 'gasten zijn'} ook afgemeld`, {
        action: { label: 'Ongedaan maken', onClick: () => undoTo(before) },
      })
    }
  }

  const onRemoveGuest = (guest: string, index: number) => {
    if (isOver) return
    const before = sessionData[myId]
    if (!before) return
    restoreParticipant(myId, { ...before, guests: (before.guests || []).filter((_, i) => i !== index) })
    toast(`${guest} afgemeld`, { action: { label: 'Ongedaan maken', onClick: () => undoTo(before) } })
  }

  const guestsOf = (userId: string) => sessionData[userId]?.guests || []
  const canAddGuest = isPresent && amountJoined < sessionLimit
  // Kan het niet, dan zegt de knop waarom in plaats van stil grijs te blijven
  const onGuestClick = () => {
    if (isOver) return toast('Deze sessie is voorbij. Je kunt hem niet meer wijzigen.')
    if (!isPresent) return toast('Meld jezelf eerst aan als aanwezig, dan kun je een gast meenemen.')
    if (amountJoined >= sessionLimit) return toast(`De sessie is vol (${amountJoined}/${sessionLimit}). Er kan geen gast meer bij.`)
    setGuestOpen(true)
  }
  const dateLabel = dayjs.unix(sessionDate).format('dd D MMMM')

  const nameOf = (userId: string) => profiles[userId]?.name || profiles[userId]?.email || ''
  const respondedOn = (p: ParticipantData) => dayjs.unix(p.responded_at).format('D MMMM')

  const status = (variant: 'dock' | 'inline') => (
    <SessionStatus
      variant={variant}
      name={me?.name}
      src={me?.profilePic}
      isPresent={isPresent}
      hasResponded={!hasntResponded}
      canJoin={canJoin}
      locked={isOver}
      onChange={onChangeStatus}
    />
  )

  const countFor = (date: number) => countPresent(date === sessionDate ? sessionData : sessions[date])
  const season = appSettings?.activeSeason || (router.query.season as string)
  const strip = (className?: string) => (
    <DateStrip season={season} dates={allDates} current={sessionDate} countFor={countFor} limit={sessionLimit} className={className} />
  )

  // Andere datum gekozen: alleen de inhoud fadet in, niet bij de eerste keer laden
  // (key={sessionDate} bouwt de inhoud opnieuw op, dus de animatie speelt één keer per datum)
  const firstDate = useRef<number | null>(sessionDate)
  if (firstDate.current !== null && firstDate.current !== sessionDate) firstDate.current = null
  const dateSwapped = firstDate.current === null

  // Terug = waar je deze sessie vandaan opende (Overzicht, Historie, Beheer > Sessies)
  const back = mounted ? backTarget() : { href: '/', label: 'Overzicht' }
  // Echte stap terug als je net van de herkomst kwam (geen extra item in de browsergeschiedenis)
  const onBack = (e: React.MouseEvent) => {
    if (!canPopBack()) return
    e.preventDefault()
    router.back()
  }

  const neighbour = (direction: 'next' | 'prev') => allDates[allDates.indexOf(sessionDate) + (direction === 'next' ? 1 : -1)]
  const swipe = useSwipe(
    (direction) => {
      const target = neighbour(direction)
      if (target) router.replace(`/${season}/${target}`, undefined, { scroll: false })
    },
    (direction) => !!neighbour(direction),
  )
  // Kwam je hier door te swipen, dan glijdt de nieuwe dag binnen van die kant (in plaats van de fade)
  const swipeIn = useRef<{ date: number; dir: 'next' | 'prev' | null } | null>(null)
  if (swipeIn.current?.date !== sessionDate) swipeIn.current = { date: sessionDate, dir: takeSwipeIn() }
  const enterClass = swipeIn.current.dir ? `swipe-in-${swipeIn.current.dir}` : dateSwapped && "date-swap"

  return (
    <>
      {/* Mobiel: ronde glazen terugknop linksboven, blijft staan bij scrollen.
          Via een portal buiten de pagina-animatie, anders schuift hij mee met de slide. */}
      {mounted && !isDesktop && createPortal(
        <div className="session-head iosh md:hidden">
          <Link href={back.href} onClick={onBack} data-nav="back" className="ib glass back-btn" aria-label={`Terug naar ${back.label}`}>
            <ChevronLeftIcon className="size-[22px]" />
          </Link>
          {strip('date-strip-ios')}
        </div>,
        document.body
      )}

      {/* Desktop: dezelfde ronde terugknop als op mobiel, links naast de datum-strip */}
      {isDesktop && <>
      <div className="session-stripbar iosh sticky top-14 z-30 hidden border-b border-border bg-ground md:block">
        {/* z-10: boven de strip, anders vangt de strip (slepen/scrollen) de klik */}
        <Link href={back.href} onClick={onBack} data-nav="back" className="ib glass back-btn z-10" aria-label={`Terug naar ${back.label}`}>
          <ChevronLeftIcon className="size-[22px]" />
        </Link>
        {strip('date-strip-ios')}
      </div>
      </>}

      {/* overflow-x-clip: tijdens het swipen schuift de inhoud buiten beeld; zonder klem wordt de pagina op mobiel breder */}
      <div className="overflow-x-clip">
      <div key={sessionDate} className={cn("wrap mx-auto w-full max-w-[48em] touch-pan-y px-4 pt-[78px] pb-52 md:pt-6 md:pb-16", enterClass)} {...swipe}>
        <PageTitle variant="session" data-emoji="⚽" className="mt-1.5 mb-3 flex flex-wrap items-center gap-x-2 md:justify-center md:text-center r2000:-mt-2! md:r2000:mt-0!">
          {dayjs.unix(sessionDate).format('dd D MMMM · HH:mm')}
        </PageTitle>

        {isDesktop ? <div className="mb-4">{status('inline')}</div> : <DockAccessory>{status('dock')}</DockAccessory>}

        <section className="sect pool pool-on on mt-[18px]">
          <PoolLabel
            emoji="✅"
            title="Aanwezig"
            count={<CountBadge count={amountJoined} limit={sessionLimit} />}
            sub={spotsHint(amountJoined, sessionLimit, true)}
            action={
              // Gast staat bij de lijst waar hij in komt; kan het niet, dan zegt de knop waarom (toast)
              <Button variant="secondary" size="sm" aria-disabled={!canAddGuest || isOver} onClick={onGuestClick} aria-label="Gast aanmelden">
                <UserPlusIcon /> Gast
              </Button>
            }
          />
          <div className={cn("rows pool-rows rounded-[24px] bg-card px-4 py-1", present.length === 0 && "pool-empty py-3")}>
            {present.length === 0 && <span className="mut text-muted-foreground">Nog niemand</span>}
            {presentRows.map(({ item: [userId, p], key, enter, leaving }) => (
              <MaybeHighlight key={key} on={userId === myId}>
              <PlayerWithGuests
                host={
                  <PlayerRow
                    name={nameOf(userId)}
                    isMe={userId === myId}
                src={profiles[userId]?.profilePic}
                    meta={respondedOn(p)}
                    title={dayjs.unix(p.responded_at).format('D MMMM HH:mm')}
                    onAvatarClick={() => showPhoto(userId)}
                    animate={{ enter, leaving }}
                  />
                }
                guests={leaving ? [] : guestsOf(userId)}
                renderAction={(guest, index) => userId === myId && !isOver && (
                  <Button variant="ghost" size="icon" className="-my-1.5 -mr-2.5" onClick={() => onRemoveGuest(guest, index)} aria-label={`${guest} afmelden`}>
                    <XIcon className="size-[18px]" />
                  </Button>
                )}
              />
              </MaybeHighlight>
            ))}
          </div>
        </section>

        <section className="sect pool mt-[18px]">
          <PoolLabel emoji="❌" title="Afwezig" count={absent.length} />
          <div className={cn("rows pool-rows rounded-[24px] bg-card px-4 py-1", absent.length === 0 && "pool-empty py-3")}>
            {absent.length === 0 && <span className="mut text-muted-foreground">Nog niemand</span>}
            {absentRows.map(({ item: [userId, p], key, enter, leaving }) => (
              <PlayerRow
                key={key}
                name={nameOf(userId)}
                isMe={userId === myId}
                src={profiles[userId]?.profilePic}
                meta={respondedOn(p)}
                title={dayjs.unix(p.responded_at).format('D MMMM HH:mm')}
                onAvatarClick={() => showPhoto(userId)}
                animate={{ enter, leaving }}
              />
            ))}
          </div>
        </section>

        {didNotReact.length > 0 && (
          <section className="sect pool mt-[18px]">
            <PoolLabel emoji="🤔" title="Nog niet gereageerd" count={didNotReact.length} />
            <div className="rows pool-rows rounded-[24px] bg-card px-4 py-1">
              {notReactedRows.map(({ item: userId, key, enter, leaving }) => (
                <MaybeHighlight key={key} on={userId === myId}>
                <PlayerRow
                  name={nameOf(userId)}
                  isMe={userId === myId}
                src={profiles[userId]?.profilePic}
                  onAvatarClick={() => showPhoto(userId)}
                  animate={{ enter, leaving }}
                />
                </MaybeHighlight>
              ))}
            </div>
          </section>
        )}
      </div>
      </div>

      <RegisterGuest
        open={guestOpen}
        onOpenChange={setGuestOpen}
        dateLabel={dateLabel}
        placesLeft={Math.max(0, sessionLimit - amountJoined)}
        onRegister={(guest) => registerGuest(myId, guest)}
      />

      <AvatarDialog
        open={photoOpen}
        onOpenChange={setPhotoOpen}
        name={photoOf ? nameOf(photoOf) : ''}
        src={photoOf ? profiles[photoOf]?.profilePic : undefined}
      />
    </>
  );
}

/**
 * Kop boven een lijst op de sessiepagina, iOS-stijl: de titel groot (20px, zoals Title 3), het aantal
 * ernaast klein en grijs (geen haakjes) met eventueel een toelichting, en rechts eventueel een actie (+ Gast).
 */
const PoolLabel = ({ emoji, title, count, sub, action }: { emoji: string; title: string; count: React.ReactNode; sub?: string; action?: React.ReactNode }) => (
  <div className="mb-2 flex items-center gap-3">
    <div className="min-w-0 flex-1">
      <p className="pool-label m-0 flex items-center gap-x-2 text-xl leading-tight font-semibold text-foreground" data-emoji={emoji}>
        <span>{title}</span>
        <span className="pool-count text-sm font-normal text-muted-foreground tabular-nums">{count}</span>
      </p>
      {/* bv. "Nog 2 spelers nodig": direct onder de kop, bij de teller waar het over gaat */}
      {sub && <p className="pool-sub m-0 mt-0.5 text-xs text-muted-foreground">{sub}</p>}
    </div>
    {action && <span className="shrink-0">{action}</span>}
  </div>
)

/** Jouw eigen rij krijgt het highlight-vlak; Afwezig niet (daar sta je alleen bovenaan). */
function MaybeHighlight({ on, children }: { on: boolean; children: React.ReactNode }) {
  return on ? <Highlight>{children}</Highlight> : <>{children}</>
}

/** Speler met zijn gasten er direct onder ("↳ Gast: Naam"); gasten faden in en uit. */
function PlayerWithGuests({ host, guests, renderAction }: { host: React.ReactNode; guests: string[]; renderAction: (guest: string, index: number) => React.ReactNode }) {
  // Unieke key ook bij twee gasten met dezelfde naam
  const keyed = guests.map((guest, index) => ({ guest, index, key: `${guest}#${guests.slice(0, index).filter((g) => g === guest).length}` }))
  const rows = useAnimatedList(keyed, (g) => g.key)
  return (
    <>
      {host}
      {rows.map(({ item: { guest, index }, key, enter, leaving }) => (
        <GuestRow key={key} name={guest} animate={{ enter, leaving }} action={!leaving && renderAction(guest, index)} />
      ))}
    </>
  )
}

export default SessionPage
