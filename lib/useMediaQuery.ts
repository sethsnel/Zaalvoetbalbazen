import { useEffect, useState } from "react"

export function useMediaQuery(query: string) {
  // Meteen de juiste waarde in de browser, zodat er op desktop geen mobiele balk opflitst.
  const [matches, setMatches] = useState(() => typeof window !== "undefined" && window.matchMedia(query).matches)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const update = () => setMatches(mq.matches)
    update()
    mq.addEventListener("change", update)
    return () => mq.removeEventListener("change", update)
  }, [query])
  return matches
}

/** Desktop = vanaf 768px (Tailwind md). */
export const useIsDesktop = () => useMediaQuery("(min-width: 768px)")
