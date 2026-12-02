import { useEffect, useState } from "react"

import { DEFAULT_THEME, getStoredTheme, ThemeId } from "./themes"

/** Het gekozen thema op dit apparaat; volgt wisselingen in Profiel (event "zvb-theme"). */
export function useTheme(): ThemeId {
  const [theme, setTheme] = useState<ThemeId>(DEFAULT_THEME)
  useEffect(() => {
    setTheme(getStoredTheme())
    const onChange = (e: Event) => setTheme((e as CustomEvent<ThemeId>).detail)
    window.addEventListener("zvb-theme", onChange)
    return () => window.removeEventListener("zvb-theme", onChange)
  }, [])
  return theme
}
