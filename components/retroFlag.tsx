import { useTheme } from "../lib/useTheme"
import Ball3D from "./ball3d"

/**
 * FIFA 2002: de Nederlandse vlag als 3D-bol in de chromen ring naast de titel van het overzicht.
 * Sleep om te draaien, loslaten = terugveren, tik = korte wiebel. De ring zelf is CSS (.r2-ring).
 */
const RetroFlag = () => {
  const theme = useTheme()
  return theme === "fifa-2002" ? (
    <Ball3D variant="nl-flag" mode="spring" className="r2-medal md:-mt-[88px]! md:-left-2.5! md:size-[176px]!" hostClass="r2-js">
      <i className="r2-ring" />
    </Ball3D>
  ) : null
}

export default RetroFlag
