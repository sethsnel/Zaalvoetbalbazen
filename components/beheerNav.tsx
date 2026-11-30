import Link from "next/link"
import { useRouter } from "next/router"

import { cn } from "@/lib/utils"

const ITEMS = [
  { href: "/sessie-management", label: "Sessies" },
  { href: "/seizoenen", label: "Seizoenen" },
  { href: "/aanwezigheid", label: "Aanwezigheid" },
]

/** Wissel bovenin Beheer tussen Sessies, Seizoenen en Aanwezigheid (SelectButton-stijl). */
const BeheerNav = () => {
  const { pathname } = useRouter()
  return (
    <nav className="mb-1 flex gap-[3px] rounded-lg bg-black/[.05] p-[3px] dark:bg-white/10" aria-label="Beheer">
      {ITEMS.map(({ href, label }) => {
        const active = pathname === href
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex min-h-[38px] flex-1 items-center justify-center rounded-md text-sm font-medium text-muted-foreground transition-[background-color,color,box-shadow] duration-200",
              active && "bg-background text-foreground shadow-sm dark:bg-neutral-700"
            )}
          >
            {label}
          </Link>
        )
      })}
    </nav>
  )
}

export default BeheerNav
