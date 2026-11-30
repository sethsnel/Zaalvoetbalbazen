import { useEffect, useState } from "react"

import { applyTheme, getStoredTheme, ThemeId, THEMES } from "../lib/themes"
import { Card, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"

/** Thema kiezen in Profiel; geldt voor dit apparaat. */
const ThemePicker = () => {
  const [theme, setTheme] = useState<ThemeId>("standaard")
  useEffect(() => setTheme(getStoredTheme()), [])

  return (
    <Card className="mt-4 p-4 text-left">
      <CardTitle className="mb-2.5" data-emoji="🎨">Thema</CardTitle>
      <div className="grid grid-cols-2 gap-2.5" role="radiogroup" aria-label="Thema">
        {THEMES.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={theme === id}
            className={cn("theme-option", theme === id && "theme-option-on")}
            onClick={() => {
              setTheme(id)
              applyTheme(id)
            }}
          >
            <span className={cn("theme-swatch", `theme-swatch-${id}`)} aria-hidden />
            {label}
          </button>
        ))}
      </div>
      <p className="m-0 mt-2.5 text-[12.5px] text-muted-foreground">Geldt voor dit apparaat. Licht of donker volgt je telefoon.</p>
    </Card>
  )
}

export default ThemePicker
