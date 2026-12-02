import type { NextPage } from 'next'
import dayjs from 'dayjs'
import Link from 'next/link'

import { useMyProfile, useSeasonDates, useSessions } from '../lib/seasonDBO'
import { useAppSettings } from '../lib/appSettingsDBO'
import { useUser } from '../lib/useUser'
import PageShell from '../components/pageShell'
import PlayerAvatar from '../components/playerAvatar'
import { Badge } from '@/components/ui/badge'
import { Card, CardTitle } from '@/components/ui/card'

const Home: NextPage = () => {
  const { user } = useUser()
  const { appSettings } = useAppSettings('')
  const { profile } = useMyProfile(user?.id || '')
  const { seasonDates } = useSeasonDates(appSettings?.activeSeason || '')
  const { sessions } = useSessions(appSettings?.activeSeason || '')
  const oldSessions = Object.values(seasonDates || {}).filter(date => date < dayjs().unix())

  const getMyBadge = (session: { [key: string]: { isPresent: boolean } }) => {
    if (!session || !session[user?.id || '']) return <Badge variant="secondary">reageren</Badge>
    if (session[user?.id || '']?.isPresent) return <Badge variant="green">aanwezig</Badge>
    return <Badge variant="amber">afwezig</Badge>
  }

  return (
    <PageShell>
      <PlayerAvatar name={profile?.name || ''} src={profile?.profilePic} size={80} className="mx-auto" />

      <Card className="mt-4">
        <CardTitle className="page-section-title" data-emoji="🕘">Verleden</CardTitle>
        {
          oldSessions.map((date) =>
            <Link
              key={date}
              href={`/${appSettings?.activeSeason}/${date}`}
              className="list-row flex min-h-11 items-center gap-2 border-t border-border py-2 first-of-type:border-t-0"
            >
              <span className="flex-1">{dayjs.unix(date).format('D MMMM')}</span>
              <Badge variant="light">{Object.values(sessions[date] || {}).filter((s: any) => s.isPresent).length}/{appSettings?.sessionLimit}</Badge>
              {getMyBadge(sessions[date])}
            </Link>)
        }
      </Card>
    </PageShell>
  )
}

export default Home
