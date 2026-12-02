import Link from "next/link"
import { useRouter } from "next/router"

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"

const ITEMS = [
  { href: "/sessie-management", label: "Sessies" },
  { href: "/seizoenen", label: "Seizoenen" },
  { href: "/aanwezigheid", label: "Aanwezigheid" },
]

/** Tabs bovenin Beheer (Sessies, Seizoenen, Aanwezigheid): dezelfde Tabs als de speeldatums. */
const BeheerNav = () => {
  const { pathname } = useRouter()
  return (
    <Tabs value={pathname}>
      <TabsList aria-label="Beheer" className="mb-1 flex-wrap">
        {ITEMS.map(({ href, label }) => (
          <TabsTrigger key={href} value={href} asChild>
            <Link href={href}>{label}</Link>
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  )
}

export default BeheerNav
