import { useRouter } from "next/router"
import Link from "next/link"
import { ChevronDownIcon, LogOutIcon, SettingsIcon, UserIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import PlayerAvatar from "./playerAvatar"
import { BEHEER_PATHS } from "./navbarMobile"

/** Bovenbalk op desktop (vanaf 768px); Beheer zit in een dropdown voor admins, Profiel, Instellingen en Uitloggen achter je avatar. */
const NavbarDesktop = ({ logout, isAdmin, profileUrl, profileName, title }: { logout: () => void; isAdmin: boolean; profileUrl?: string; profileName?: string; title?: string }) => {
  const { pathname } = useRouter()

  return (
    <nav className="top-nav dnav sticky top-0 z-40 hidden h-14 items-center gap-5 border-b border-border bg-background/90 px-6 backdrop-blur-md md:flex" aria-label="Hoofdmenu">
      <Link href="/" className="brand mr-2 text-[17px] font-bold">{title || "Zaalvoetbalbazen"}</Link>
      <MenuItem name="Overzicht" href="/" active={pathname === "/" || pathname === "/[season]/[session]"} />
      <MenuItem name="Verleden" href="/verleden" active={pathname === "/verleden"} />
      {isAdmin && (
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <a
              role="button"
              tabIndex={0}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1 text-[14.5px] text-muted-foreground transition-colors hover:text-foreground data-[state=open]:text-foreground",
                BEHEER_PATHS.includes(pathname) && "on font-medium text-foreground"
              )}
            >
              Beheer <ChevronDownIcon className="size-3.5" />
            </a>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="dd">
            <DropdownMenuItem asChild><Link href="/sessie-management">Sessies</Link></DropdownMenuItem>
            <DropdownMenuItem asChild><Link href="/seizoenen">Seizoenen</Link></DropdownMenuItem>
            <DropdownMenuItem asChild><Link href="/aanwezigheid">Aanwezigheid</Link></DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
      <span className="sp flex-1" />
      {/* Profiel, Instellingen en Uitloggen zitten achter je avatar */}
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            aria-label="Jouw account"
            className={cn(
              "inline-flex cursor-pointer items-center gap-1 rounded-full text-muted-foreground transition-colors hover:text-foreground data-[state=open]:text-foreground",
              ["/profiel", "/wachtwoord-wijzigen", "/instellingen"].includes(pathname) && "on text-foreground"
            )}
          >
            <PlayerAvatar name={profileName} src={profileUrl} size={32} />
            <ChevronDownIcon className="size-3.5" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="dd">
          <DropdownMenuItem asChild><Link href="/profiel"><UserIcon /> Profiel</Link></DropdownMenuItem>
          <DropdownMenuItem asChild><Link href="/instellingen"><SettingsIcon /> Instellingen</Link></DropdownMenuItem>
          <DropdownMenuItem variant="destructive" onSelect={logout}><LogOutIcon /> Uitloggen</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </nav>
  )
}

function MenuItem({ name, href, active }: { name: string; href: string; active: boolean }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn("text-[14.5px] text-muted-foreground transition-colors hover:text-foreground", active && "on font-medium text-foreground")}
    >
      {name}
    </Link>
  )
}

export default NavbarDesktop
