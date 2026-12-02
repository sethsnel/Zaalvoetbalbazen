import { useTheme } from "../lib/useTheme"
import Ball3D from "./ball3d"
import { useIsDesktop } from "../lib/useMediaQuery"

/** FIFA 2000: de leren 3D-bal in het embleem van de titel op de overzichtspagina (alleen home; de andere titels hebben alleen zonnestralen). Sleep om te draaien, tik = draai. */
const TitleBall = () => {
  const theme = useTheme()
  return theme === "fifa-2000" ? <Ball3D variant="fifa2000" mode="inertia" className="r2k-ball3d md:-mt-[31px]! md:left-[31px]! md:size-[62px]!" hostClass="r2k-3d" /> : null
}

/**
 * Glas: de futsalbal van het app-icoon links van de titel, in een kuiltje. Hij rolt binnen en draait; op mobiel
 * komt hij na 5 seconden tot rust met de naam naar je toe en tekent hij daarna niks meer (batterij), op desktop blijft hij draaien.
 * Het kuiltje is ingedrukt: schaduw binnen bovenin, een lichte rand onderin (inset highlight),
 * en de schaduw ligt óver de bal heen, zodat hij in de achtergrond lijkt te zakken.
 */
export const GlasTitleBall = ({ children }: { children: React.ReactNode }) => {
  const theme = useTheme()
  // desktop: blijft draaien (geen batterij); mobiel: 5 s en dan stil
  const isDesktop = useIsDesktop()
  if (theme !== "standaard") return <>{children}</>
  // bal links, titel ernaast; loopt de titel over twee regels, dan blijft de bal ervoor staan
  return (
    <span className="flex items-center gap-3">
    <span
      aria-hidden="true"
      className="relative inline-flex size-[2.2em] shrink-0 items-center justify-center rounded-full bg-black/[.06]  shadow-[inset_0_-1px_0_rgba(255,255,255,.9),0_1px_0_rgba(255,255,255,.6)] after:pointer-events-none after:absolute after:inset-0 after:rounded-full after:shadow-[inset_0_3px_5px_rgba(0,0,0,.32)] dark:bg-white/[.06] dark:shadow-[inset_0_-1px_0_rgba(255,255,255,.14)] dark:after:shadow-[inset_0_3px_5px_rgba(0,0,0,.7)]"
    >
      <Ball3D variant="futsal" mode="inertia" spinFor={isDesktop ? undefined : 5} fadeRoll className="block size-[88%] cursor-grab touch-none rounded-full [&>canvas]:block [&>canvas]:size-full [&>canvas]:rounded-full" hostClass="glas-3d" />
    </span>
    <span className="min-w-0">{children}</span>
    </span>
  )
}

export default TitleBall
