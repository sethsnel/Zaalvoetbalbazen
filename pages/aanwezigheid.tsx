import type { NextPage } from "next"
import { useRef, useState } from "react"
import dayjs from "dayjs"

import { useProfiles, useSessions } from "../lib/seasonDBO"
import { useAppSettings } from "../lib/appSettingsDBO"
import { Profile, Session } from "../lib/DBOTypes"
import PageShell from "../components/pageShell"
import TitleBall from "../components/titleBall"
import BeheerNav from "../components/beheerNav"
import PlayerAvatar from "../components/playerAvatar"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

const SessionManagement: NextPage = () => {
  const { appSettings } = useAppSettings("")
  const activeSeason = appSettings?.activeSeason || ""
  const { historicSessions, getHistoricSessions } = useSessions(activeSeason)
  const { profiles } = useProfiles()
  const [isValid, setIsValid] = useState(false)
  const datePickerFromRef = useRef<HTMLInputElement | null>(null)
  const datePickerToRef = useRef<HTMLInputElement | null>(null)

  const verifyExportFormIsValid = () => {
    setIsValid(!isNaN(dayjs(`${datePickerFromRef.current?.value}`).unix()) && !isNaN(dayjs(`${datePickerToRef.current?.value}`).unix()))
  }

  type ProfileWithSessionsJoined = Profile & { sessionsJoined: number }
  const activeProfiles = Object.entries(profiles).reduce<ProfileWithSessionsJoined[]>((acc, [userId, profile]) => {
    const sessionsJoined = countHistoricSessionsJoined(userId, historicSessions)
    if (sessionsJoined > 0) {
      acc.push({ ...profile, sessionsJoined })
    }

    return acc
  }, [])

  const exportHistoricSessions = async (dateFrom: number, dateTo: number) => {
    const selectedHistoricSessions = getHistoricSessions(dateFrom, dateTo)
    var profilesWithSessionsData = Object.entries(profiles).reduce<ProfileWithSessionsJoined[]>((acc, [userId, profile]) => {
      const sessionsJoined = countHistoricSessionsJoined(userId, selectedHistoricSessions)
      if (sessionsJoined > 0) {
        acc.push({ ...profile, sessionsJoined })
      }

      return acc
    }, [])

    const csvString = [
      ["Voetballer", "E-mail", "Aanwezigheid"],
      ...profilesWithSessionsData.map((item) => [item.name, item.email, item.sessionsJoined])
    ]
      .map((e) => e.join(","))
      .join("\n")

    let link = document.createElement("a")
    link.id = "aanwezigheid"
    link.setAttribute("href", "data:text/plain;charset=utf-8," + encodeURIComponent(csvString))
    link.setAttribute(
      "download",
      `aaanwezigheid-${dayjs.unix(dateFrom).format("DD-MM-YYYY")}-${dayjs.unix(dateTo).format("DD-MM-YYYY")}.csv`
    )
    link.click()
  }

  return (
    <PageShell>
      <BeheerNav />
      <h3 className="page-title s m-0 mt-4 mb-3 text-xl font-bold">Aanwezigheid<TitleBall /></h3>
      <Card className="flex flex-col gap-3 p-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="datetime-from">Van</Label>
            <Input type="date" id="datetime-from" onChange={verifyExportFormIsValid} ref={datePickerFromRef} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="datetime-to">Tot</Label>
            <Input type="date" id="datetime-to" onChange={verifyExportFormIsValid} ref={datePickerToRef} />
          </div>
        </div>
        <Button
          variant="outline"
          size="lg"
          onClick={() => {
            exportHistoricSessions(dayjs(`${datePickerFromRef.current?.value}`).unix(), dayjs(`${datePickerToRef.current?.value}`).unix())
          }}
          disabled={!isValid}
        >
          Exporteren
        </Button>
      </Card>

      <Card className="mt-4">
        {Object.values(activeProfiles).map((profile, index) => (
          <div key={index} className="list-row flex min-h-12 items-center gap-3 border-t border-border py-1.5 first:border-t-0">
            <PlayerAvatar name={profile.name || profile.email || ""} src={profile.profilePic} size={40} />
            <span className="flex-1">{profile.name || profile.email}</span>
            <span className="tabular-nums">{profile.sessionsJoined}</span>
          </div>
        ))}
      </Card>
    </PageShell>
  )
}

export function countHistoricSessionsJoined(userId: string, sessions: Session[]): number {
  return sessions.filter((session) => session[userId]?.isPresent === true).length
}

export default SessionManagement
