import { useRouter } from "next/router"

import { cn } from "@/lib/utils"

const ITEMS = [
  { href: "/sessie-management", label: "Sessies" },
  { href: "/seizoenen", label: "Seizoenen" },
  { href: "/aanwezigheid", label: "Aanwezigheid" },
]

/** Wissel bovenin Beheer tussen Sessies, Seizoenen en Aanwezigheid (SelectButton-stijl, .subnav). */
const BeheerNav = () => {
  const router = useRouter()
  return (
    <nav className="subnav mb-1 flex gap-[3px] rounded-full bg-[rgba(118,118,128,.12)] p-[3px] dark:bg-[rgba(118,118,128,.24)]" aria-label="Beheer">
      {ITEMS.map(({ href, label }) => {
        const active = router.pathname === href
        return (
          <button
            key={href}
            type="button"
            aria-current={active ? "page" : undefined}
            onClick={() => !active && router.push(href)}
            className={cn(
              "flex min-h-[38px] flex-1 cursor-pointer items-center justify-center rounded-full text-sm font-medium text-muted-foreground transition-[background-color,color,box-shadow] duration-200",
              active && "on bg-background text-foreground shadow-sm dark:bg-neutral-700"
            )}
          >
            {label}
          </button>
        )
      })}
    </nav>
  )
}

export default BeheerNav
