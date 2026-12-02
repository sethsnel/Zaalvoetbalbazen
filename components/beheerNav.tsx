import { useRouter } from "next/router"

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

const ITEMS = [
  { href: "/sessie-management", label: "Sessies" },
  { href: "/seizoenen", label: "Seizoenen" },
  { href: "/aanwezigheid", label: "Aanwezigheid" },
]

/** Wissel bovenin Beheer tussen Sessies, Seizoenen en Aanwezigheid (ToggleGroup, usage nav). */
const BeheerNav = () => {
  const router = useRouter()
  return (
    <ToggleGroup
      type="single"
      usage="nav"
      value={router.pathname}
      onValueChange={(href) => href && href !== router.pathname && router.push(href)}
      aria-label="Beheer"
      className="mb-1"
    >
      {ITEMS.map(({ href, label }) => (
        <ToggleGroupItem key={href} value={href} aria-current={router.pathname === href ? "page" : undefined}>
          {label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}

export default BeheerNav
