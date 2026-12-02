import { useTheme } from "../lib/useTheme"
import Ball3D from "./ball3d"

/** FIFA 2000: de leren 3D-bal in het embleem van de titel op de overzichtspagina (alleen home; de andere titels hebben alleen zonnestralen). Sleep om te draaien, tik = draai. */
const TitleBall = () => {
  const theme = useTheme()
  return theme === "fifa-2000" ? <Ball3D variant="fifa2000" mode="inertia" className="r2k-ball3d md:-mt-[31px]! md:left-[31px]! md:size-[62px]!" hostClass="r2k-3d" /> : null
}

export default TitleBall
