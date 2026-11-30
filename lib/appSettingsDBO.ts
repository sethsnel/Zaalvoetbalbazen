import { useEffect, useState } from "react"
import { AppSettings } from "./DBOTypes"

import { subscribe, write } from "./db"
import useLocalStorage from "./useLocalStorage"

const useAppSettings = (userId: string) => {
    const [appSettings, setAppSettings] = useLocalStorage<AppSettings>('appsettings')
    const [isLoading, setIsLoading] = useState<boolean>(true)

    useEffect(() => {
        return subscribe(`/appSettings`, (value) => {
            setAppSettings(value)
            setIsLoading(false)
        }, { onError: () => setIsLoading(false), onlyOnce: true })
    }, [])

    function isAdmin(): boolean {
        return appSettings?.admins[userId] ?? false
    }

    function setCurrentSeason(season: string) {
        write(`/appSettings/activeSeason`, season)
        setAppSettings({ ...appSettings, activeSeason: season })
    }

    function addSeason(season: string) {
        const urlEncodedSeason = encodeURI(season)
        const newSeasons = { ...appSettings.seasons, [urlEncodedSeason]: urlEncodedSeason }
        write(`/appSettings/seasons`, newSeasons)
        write(`/seasons/${urlEncodedSeason}/title`, season)
        setAppSettings({ ...appSettings, seasons: newSeasons })
    }

    return { isLoading, appSettings, isAdmin, setCurrentSeason, addSeason }
}

export { useAppSettings }