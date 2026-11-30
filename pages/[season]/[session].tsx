import dayjs from 'dayjs'
import type { NextPage } from 'next'
import { useRouter } from 'next/router'
import Link from 'next/link'
import { useState } from 'react'
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'

import { useProfiles, useSeasonDates, useSessionData, useSessions } from '../../lib/seasonDBO'
import { useAppSettings } from '../../lib/appSettingsDBO'
import { useUser } from '../../lib/useUser'
import { DockAccessory } from '../../lib/dockSlot'
import { useAnimatedList } from '../../lib/useAnimatedList'
import { ParticipantData } from '../../lib/DBOTypes'
import RegisterGuest from '../../components/registerGuest'
import AvatarDialog from '../../components/avatarDialog'
import SessionStatus from '../../components/sessionStatus'
import { GuestRow, PlayerRow } from '../../components/playerRow'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { countHistoricSessionsJoined } from '../aanwezigheid'

type Participant = [string, ParticipantData]

const SessionPage: NextPage = () => {
  const router = useRouter()
  const { user } = useUser()
  const sessionDate = parseInt(router.query.session as string)

  const { appSettings } = useAppSettings(user?.id || '')
  const { sessionData, joinSession, leaveSession, removeGuest } = useSessionData(router.query.season as string, router.query.session as string)
  const { profiles } = useProfiles()
  const { getPreviousDate, getNextDate } = useSeasonDates(appSettings?.activeSeason || '')
  const { historicSessions } = useSessions(appSettings?.activeSeason || '')
  const previousSession = getPreviousDate(sessionDate)
  const nextSession = getNextDate(sessionDate)
  const [photoOf, setPhotoOf] = useState<string | null>(null)
  const [photoOpen, setPhotoOpen] = useState(false)
  const showPhoto = (userId: string) => { setPhotoOf(userId); setPhotoOpen(true) }

  const participients: Participant[] = Object.entries(sessionData).sort(function (a, b) { return a[1].responded_at - b[1].responded_at })
  const guests = participients.filter(p => p[1].guests?.length > 0).reduce((acc: string[], [userId, participient]) => {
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
  const didNotReact = Object.keys(profiles).filter((userId) => !(userId in sessionData) && activeProfiles.includes(userId))
  const present = participients.filter(p => p[1].isPresent)
  const absent = participients.filter(p => !p[1].isPresent)

  const myId = user?.id ?? ''
  const sessionLimit = appSettings?.sessionLimit || 0
  const hasntResponded = !Object.keys(sessionData).includes(myId)
  const isPresent = sessionData[myId]?.isPresent ?? false
  const amountJoined = present.length + guests.length
  const canJoin = isPresent || amountJoined < sessionLimit
  const canDeleteGuest = (guest: string) => sessionData[myId]?.guests?.includes(guest) ?? false
  const me = profiles[myId]

  const presentRows = useAnimatedList(present, ([userId]) => userId)
  const absentRows = useAnimatedList(absent, ([userId]) => userId)
  const notReactedRows = useAnimatedList(didNotReact, (userId) => userId)
  const guestRows = useAnimatedList(guests, (guest) => guest)

  const onChangeStatus = (join: boolean) => {
    if (join) joinSession(myId)
    else leaveSession(myId)
  }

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
      onChange={onChangeStatus}
    />
  )

  const weekLink = (date: number | undefined, direction: 'prev' | 'next') => date && (
    <Button variant="ghost" size="icon" asChild>
      <Link href={`/${appSettings?.activeSeason}/${date}`} aria-label={direction === 'prev' ? 'Vorige sessie' : 'Volgende sessie'}>
        {direction === 'prev' ? <ChevronLeftIcon className="size-5" /> : <ChevronRightIcon className="size-5" />}
      </Link>
    </Button>
  )

  return (
    <>
      {/* Mobiel: ronde glazen terugknop linksboven, blijft staan bij scrollen */}
      <div className="session-head md:hidden">
        <Link href="/" className="glass back-btn" aria-label="Terug naar overzicht">
          <ChevronLeftIcon className="size-[22px]" />
        </Link>
      </div>

      {/* Desktop: vaste balk met terugknop */}
      <div className="sticky top-14 z-30 hidden h-[52px] items-center border-b border-border bg-background px-2 md:flex">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/" aria-label="Terug naar overzicht"><ChevronLeftIcon className="size-[22px]" /></Link>
        </Button>
        <span className="flex-1 pr-11 text-center font-semibold">Sessie</span>
      </div>

      <div className="mx-auto w-full max-w-[48em] px-4 pt-[66px] pb-52 md:pt-6 md:pb-16">
        <h3 className="page-title session-title m-0 mt-1.5 mb-3 flex items-center gap-1 text-2xl font-bold md:justify-center">
          {weekLink(previousSession, 'prev')}
          <span>{dayjs.unix(sessionDate).format('dd D MMMM · HH:mm')}</span>
          {weekLink(nextSession, 'next')}
        </h3>

        <div className="mb-4 hidden md:block">{status('inline')}</div>
        <DockAccessory>{status('dock')}</DockAccessory>

        <section className="pool pool-on">
          <p className="pool-label">Aanwezig ({amountJoined}/{sessionLimit})</p>
          <div className={cn("pool-rows", present.length === 0 && "pool-empty")}>
            {present.length === 0 && <span className="text-muted-foreground">Nog niemand</span>}
            {canJoin && <RegisterGuest hasntResponded={hasntResponded} />}
            {presentRows.map(({ item: [userId, p], key, enter, leaving }) => (
              <PlayerRow
                key={key}
                name={nameOf(userId)}
                src={profiles[userId]?.profilePic}
                meta={respondedOn(p)}
                title={dayjs.unix(p.responded_at).format('D MMMM HH:mm')}
                onAvatarClick={() => showPhoto(userId)}
                animate={{ enter, leaving }}
              />
            ))}
          </div>
        </section>

        {guests.length > 0 && (
          <section className="pool">
            <p className="pool-label">Gasten</p>
            <div className="pool-rows">
              {guestRows.map(({ item: guest, key, enter, leaving }) => (
                <GuestRow
                  key={key}
                  name={guest}
                  animate={{ enter, leaving }}
                  action={canDeleteGuest(guest) && (
                    <Button variant="outline-destructive" size="sm" onClick={() => removeGuest(myId, guest)}>gast afmelden</Button>
                  )}
                />
              ))}
            </div>
          </section>
        )}

        <section className="pool">
          <p className="pool-label">Afwezig ({absent.length})</p>
          <div className={cn("pool-rows", absent.length === 0 && "pool-empty")}>
            {absent.length === 0 && <span className="text-muted-foreground">Nog niemand</span>}
            {absentRows.map(({ item: [userId, p], key, enter, leaving }) => (
              <PlayerRow
                key={key}
                name={nameOf(userId)}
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
          <section className="pool">
            <p className="pool-label">Nog niet gereageerd ({didNotReact.length})</p>
            <div className="pool-rows">
              {notReactedRows.map(({ item: userId, key, enter, leaving }) => (
                <PlayerRow
                  key={key}
                  name={nameOf(userId)}
                  src={profiles[userId]?.profilePic}
                  onAvatarClick={() => showPhoto(userId)}
                  animate={{ enter, leaving }}
                />
              ))}
            </div>
          </section>
        )}
      </div>

      <AvatarDialog
        open={photoOpen}
        onOpenChange={setPhotoOpen}
        name={photoOf ? nameOf(photoOf) : ''}
        src={photoOf ? profiles[photoOf]?.profilePic : undefined}
      />
    </>
  );
}

export default SessionPage
