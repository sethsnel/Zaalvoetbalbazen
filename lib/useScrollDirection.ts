import { useRouter } from "next/router"
import { useEffect, useState } from "react"

/**
 * true zodra je omlaag scrolt (tabbalk wegschuiven), false bij omhoog scrollen
 * of bovenaan de pagina. Drempel van 4px tegen trillen; bij een paginawissel terug naar false.
 */
export function useScrollDirection() {
  const [scrolledDown, setScrolledDown] = useState(false)
  const router = useRouter()

  useEffect(() => {
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      if (y < 8) setScrolledDown(false)
      else if (y > last + 4) setScrolledDown(true)
      else if (y < last - 4) setScrolledDown(false)
      last = y
    }
    const reset = () => {
      last = 0
      setScrolledDown(false)
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    router.events.on("routeChangeComplete", reset)
    return () => {
      window.removeEventListener("scroll", onScroll)
      router.events.off("routeChangeComplete", reset)
    }
  }, [router.events])

  return scrolledDown
}
