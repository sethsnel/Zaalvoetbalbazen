import { useRouter } from "next/router"
import Link from "next/link"
import { ClockIcon, ListIcon, SlidersHorizontalIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { useScrollDirection } from "../lib/useScrollDirection"
import PlayerAvatar from "./playerAvatar"

const PROFILE_PATHS = ["/profiel", "/wachtwoord-wijzigen", "/instellingen"]
export const BEHEER_PATHS = ["/sessie-management", "/seizoenen", "/aanwezigheid"]

/** Welke tab hoort bij een pagina; de sessiepagina valt onder Overzicht. */
export function activeTab(pathname: string) {
  if (pathname === "/verleden") return "historie"
  if (PROFILE_PATHS.includes(pathname)) return "profiel"
  if (BEHEER_PATHS.includes(pathname)) return "beheer"
  return "overzicht"
}

export const TAB_ORDER = ["overzicht", "historie", "profiel", "beheer"]

/**
 * iOS 26: zwevende glazen tabbalk onderin (alleen mobiel). Admins krijgen een 4e tab Beheer.
 * Scroll je omlaag, dan schuift de tabbalk weg (0,3 s) en zakt de accessory erboven
 * (je status op de sessiepagina) mee; omhoog scrollen brengt hem terug.
 */
const NavbarMobile = ({ isAdmin, profileUrl, profileName, accessoryRef }: { isAdmin: boolean; profileUrl?: string; profileName?: string; accessoryRef?: (el: HTMLDivElement | null) => void }) => {
  const { pathname } = useRouter()
  const scrolledDown = useScrollDirection()
  const current = activeTab(pathname)

  return (
    <div className={cn("dock md:hidden", scrolledDown && "dock-min")} data-slot="dock">
      <div ref={accessoryRef} className="dock-accessory empty:hidden" />
      <nav className="tabbar glass" aria-label="Hoofdmenu">
        <TabItem name="Overzicht" href="/" active={current === "overzicht"}>
          <span className="tab-icon" data-emoji="📋"><ListIcon /></span>
        </TabItem>
        <TabItem name="Historie" href="/verleden" active={current === "historie"}>
          <span className="tab-icon" data-emoji="🕘"><ClockIcon /></span>
        </TabItem>
        <TabItem name="Profiel" href="/profiel" active={current === "profiel"}>
          <PlayerAvatar name={profileName} src={profileUrl} size={24} />
        </TabItem>
        {isAdmin && (
          <TabItem name="Beheer" href="/sessie-management" active={current === "beheer"}>
            <span className="tab-icon" data-emoji="🛠️"><SlidersHorizontalIcon /></span>
          </TabItem>
        )}
      </nav>
    </div>
  )
}

function TabItem({ name, href, active, children }: { name: string; href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link href={href} className={cn("tab", active && "tab-on on")} aria-current={active ? "page" : undefined}>
      {children}
      {name}
    </Link>
  )
}

export default NavbarMobile
