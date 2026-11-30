import dayjs from "dayjs"
import { useEffect, useState } from "react"

import firebaseApp from "./firebaseConfig"
import { erase, patch, subscribe, write } from "./db"
import { IS_MOCK } from "./mockMode"
import useLocalStorage from "./useLocalStorage"
import { Notifications, Profile, Profiles, Session, Sessions, DeviceSubscription, ParticipantData } from "./DBOTypes"

const useSeasonDatesManagement = (seasonKey: string) => {
  const [seasonDates, setSeasonDates] = useLocalStorage<{ [key: string]: number }>(`seasonDatesMgt`)

  useEffect(() => {
    return subscribe(`/seasons/${seasonKey}/dates`, (value) => {
      setSeasonDates({ ...value })
    })
  }, [seasonKey])

  function addSessionDate(date: number) {
    patch(`/seasons/${seasonKey}/dates`, {
      ...seasonDates,
      [date]: date
    })
  }

  function removeSessionDate(date: number) {
    if (Object.values(seasonDates || {}).includes(date)) {
      erase(`/seasons/${seasonKey}/sessions/${date}`)
      erase(`/seasons/${seasonKey}/dates/${date}`)
    }
  }

  /** Ongedaan maken van removeSessionDate: zet de datum én de reacties terug. */
  function restoreSessionDate(date: number, session?: Session | null) {
    patch(`/seasons/${seasonKey}/dates`, { [date]: date })
    if (session && Object.keys(session).length > 0) write(`/seasons/${seasonKey}/sessions/${date}`, session)
  }

  return { seasonDates, addSessionDate, removeSessionDate, restoreSessionDate }
}

const useSeasonDates = (seasonKey: string) => {
  const [seasonDates, setSeasonDates] = useLocalStorage<{
    [key: string]: number
  }>(`seasonDates`)

  useEffect(() => {
    return subscribe(`/seasons/${seasonKey}/dates`, (value) => {
        setSeasonDates({ ...value })
      },
      { onlyOnce: true }
    )
  }, [seasonKey])

  const getPreviousDate = (sessionDate: number): number => {
    return Object.values(seasonDates)
      .filter((s) => s < sessionDate && s > dayjs().add(-12, "hours").unix())
      .sort((d1, d2) => d2 - d1)[0]
  }

  const getNextDate = (sessionDate: number): number => {
    return Object.values(seasonDates)
      .filter((s) => s > sessionDate)
      .sort((d1, d2) => d1 - d2)[0]
  }

  return { seasonDates, getPreviousDate, getNextDate }
}

const useSessions = (seasonKey: string) => {
  const [sessions, setSessions] = useLocalStorage<Sessions>(`sessions`, {})

  useEffect(() => {
    return subscribe(`/seasons/${seasonKey}/sessions`, (value) => {
      setSessions({ ...value })
    })
  }, [seasonKey])

  const historicSessions = Object.entries(sessions)
    .filter(([date, session]) => (date as unknown as number) < dayjs().unix())
    .map(([date, session]) => session)

  const getHistoricSessions = (dateFrom: number, dateTo: number) => {
    return Object.entries(sessions)
      .filter(([date, session]) => (date as unknown as number) >= dateFrom && (date as unknown as number) <= dateTo)
      .map(([date, session]) => session)
  }

  return { sessions, historicSessions, getHistoricSessions }
}

const useSessionData = (season: string, date: string) => {
  const [sessionData, setSessionData] = useLocalStorage<Session>(`session-${date}`, {})

  useEffect(() => {
    if (!date) return
    return subscribe(`/seasons/${season}/sessions/${date}`, (value) => {
      setSessionData(value || {})
    })
  }, [season, date])

  function joinSession(userId: string) {
    if (!date) return
    write(`/seasons/${season}/sessions/${date}/${userId}`, {
      responded_at: dayjs().unix(),
      isPresent: true
    })
  }

  function leaveSession(userId: string) {
    if (!date) return
    write(`/seasons/${season}/sessions/${date}/${userId}`, {
      responded_at: dayjs().unix(),
      isPresent: false
    })
  }

  function registerGuest(userId: string, guest: string) {
    if (!date) return
    write(`/seasons/${season}/sessions/${date}/${userId}`, {
      ...sessionData[userId],
      guests: [...(sessionData[userId]?.guests || []), guest]
    })
  }

  function removeGuest(userId: string, guest: string) {
    if (!date) return
    const guests = sessionData[userId]?.guests.filter((g) => g !== guest) || []
    write(`/seasons/${season}/sessions/${date}/${userId}`, {
      ...sessionData[userId],
      guests
    })
  }

  /** Zet iemands reactie terug zoals hij was (voor Ongedaan maken). */
  function restoreParticipant(userId: string, data: ParticipantData) {
    if (!date) return
    write(`/seasons/${season}/sessions/${date}/${userId}`, data)
  }

  return { sessionData, joinSession, leaveSession, registerGuest, removeGuest, restoreParticipant }
}

/**
 * Aanwezig/Afwezig zetten voor een willekeurige sessie (overzicht, rij per week).
 * Zelfde pad als joinSession/leaveSession. Doet niks als je al in die stand staat (dan blijven
 * responded_at en je gasten staan). Afmelden haalt je gasten weg, net als leaveSession;
 * bewaar `current` als je dat wilt kunnen terugdraaien (restorePresence).
 */
function setPresence(season: string, date: number, userId: string, isPresent: boolean, current?: ParticipantData | null) {
  if (current && current.isPresent === isPresent) return Promise.resolve()
  return write(`/seasons/${season}/sessions/${date}/${userId}`, {
    ...(isPresent && current?.guests?.length ? { guests: current.guests } : {}),
    responded_at: dayjs().unix(),
    isPresent
  })
}

/** Zet een reactie terug zoals hij was (Ongedaan maken op het overzicht). */
function restorePresence(season: string, date: number, userId: string, data: ParticipantData) {
  return write(`/seasons/${season}/sessions/${date}/${userId}`, data)
}

const useProfiles = () => {
  const initialValue = {}
  const [profiles, setProfiles] = useLocalStorage<Profiles>(`profiles`, initialValue)
  const [isLoading, setIsLoading] = useState<boolean>(profiles === initialValue)

  useEffect(() => {
    return subscribe(`/profiles`, (value) => {
        const profiles = value
        if (profiles !== null) {
          setProfiles(profiles)
          setIsLoading(false)
        }
      },
      { onlyOnce: true }
    )
  }, [])

  return { profiles, isLoading }
}

const useMyProfile = (userId: string) => {
  const initialValue = {}
  const [profile, setProfile] = useLocalStorage<Profile>(`profile`, initialValue)
  const [isLoading, setIsLoading] = useState<boolean>(profile === initialValue)

  useEffect(() => {
    if (userId) {
      return subscribe(`/profiles/${userId}`, (value) => {
          const profile = value
          if (profile !== null) {
            setProfile(profile)
          }
          setIsLoading(false)
        },
        {
          onError: (error) => {
            if (error.message.includes("permission_denied")) {
              window.location.reload()
            } else {
              setIsLoading(false)
            }
          }
        }
      )
    }
  }, [userId])

  return { profile, isLoading }
}

const useProfileManagement = (userId: string) => {
  const [profile, setProfile] = useLocalStorage<Profile>(`profileMgt`, {})

  useEffect(() => {
    if (!userId) return
    return subscribe(`/profiles/${userId}`, (value) => {
      setProfile(value || {})
    })
  }, [userId])

  function upsertProfile(userId: string, updatedProfile: Profile) {
    if (profile) {
      write(`/profiles/${userId}`, { ...profile, ...updatedProfile })
    } else {
      write(`/profiles/${userId}`, profile)
    }
  }

  const uploadFile = async (userId: string, file: File): Promise<string> => {
    if (IS_MOCK) return fileToDataUrl(file)
    // Firebase Storage pas laden bij een upload (niet in de eerste bundel)
    const { getDownloadURL, getStorage, ref: storageRef, uploadBytes } = await import("firebase/storage")
    const storageInstance = getStorage(firebaseApp)
    const imagesRef = storageRef(storageInstance, `profilePictures/${userId}/profile.${file.name.split(".").pop()}`)
    const uploadTask = await uploadBytes(imagesRef, file)
    return await getDownloadURL(uploadTask.ref)
  }

  return { profile, upsertProfile, uploadFile }
}

const useNotificationManagement = (userId: string) => {
  const [notifications, setNotifications] = useLocalStorage<Notifications>(`notifications`, {})

  useEffect(() => {
    if (!userId) return
    return subscribe(`/notifications/${userId}`, (value) => {
      setNotifications(value || {})
    })
  }, [userId])

  function upsertNotification(token: string) {
    const newDeviceSubscription: DeviceSubscription = {
      tokenId: token,
      lastSuccesFullSendData: dayjs().unix(),
      hasFailed: false
    }

    write(`/notifications/${userId}`, {
      [token]: newDeviceSubscription,
      ...notifications
    })
  }

  function removeNotification(token: string) {
    erase(`/notifications/${userId}/${token}`)
  }

  return { notifications, upsertNotification, removeNotification }
}

/** Mock-modus: geen upload naar Firebase Storage, de foto wordt een verkleinde data-URL. */
function fileToDataUrl(file: File, size = 256): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement("canvas")
      const scale = Math.min(1, size / Math.max(img.width, img.height))
      canvas.width = Math.round(img.width * scale)
      canvas.height = Math.round(img.height * scale)
      canvas.getContext("2d")?.drawImage(img, 0, 0, canvas.width, canvas.height)
      URL.revokeObjectURL(img.src)
      resolve(canvas.toDataURL("image/jpeg", 0.85))
    }
    img.onerror = reject
    img.src = URL.createObjectURL(file)
  })
}

export {
  setPresence,
  restorePresence,
  useSeasonDates,
  useSeasonDatesManagement,
  useSessions,
  useSessionData,
  useProfiles,
  useMyProfile,
  useProfileManagement,
  useNotificationManagement
}
