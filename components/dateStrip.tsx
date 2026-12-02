import dayjs from "dayjs"
import Link from "next/link"
import { useEffect, useRef, useLayoutEffect } from "react"
import { UserIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { useDragScroll } from "@/lib/useDragScroll"

type DateStripProps = {
  season: string
  dates: number[]
  current: number
  countFor: (date: number) => number
  limit: number
  className?: string
}

/**
 * Rij met alle speeldatums. Per week alleen het aantal (geen "van 14"), een rood lampje links van de dag
 * bij de eerstvolgende sessie, het dagnummer van vandaag in een rood rondje (zoals Apple Agenda),
 * de gekozen week omlijnd in primary. Met de muis kun je de rij ook slepen (useDragScroll).
 */
const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect

const DateStrip = ({ season, dates, current, countFor, limit, className }: DateStripProps) => {
  const ref = useRef<HTMLDivElement>(null)
  useDragScroll(ref) // desktop: met de muis slepen scrollt de rij

  // De gekozen dag staat in het midden. De eerste keer staat hij er meteen (vóór het eerste beeld,
  // dus geen schuiven vanaf links); pas bij een wissel naar een andere dag schuift de rij mee.
  // Let op: behavior "auto" volgt de CSS (scroll-behavior: smooth), daarom expliciet "instant".
  const placed = useRef(false)
  useIsomorphicLayoutEffect(() => {
    const strip = ref.current
    const chip = strip?.querySelector<HTMLElement>('[aria-current="page"]')
    if (!strip || !chip) return
    const left = chip.offsetLeft - strip.clientWidth / 2 + chip.clientWidth / 2
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    strip.scrollTo({ left, behavior: placed.current && !reduce ? "smooth" : "instant" })
    placed.current = true
  }, [current, dates.length])

  return (
    <div ref={ref} className={cn("strip date-strip", className)} role="list" aria-label="Speeldatums">
      {dates.map((date, i) => {
        const d = dayjs.unix(date)
        const count = countFor(date)
        const full = count >= limit
        const isToday = d.isSame(dayjs(), "day")
        const isPast = d.isBefore(dayjs(), "day")
        const month = d.format("MMM").replace(".", "")
        // eerstvolgende sessie: de eerste datum vanaf vandaag (krijgt het lampje links van de dag)
        const isNext = !isPast && (i === 0 || dayjs.unix(dates[i - 1]).isBefore(dayjs(), "day"))
        return (
          <Link
            key={date}
            role="listitem"
            href={`/${season}/${date}`}
            replace
            scroll={false}
            aria-current={date === current ? "page" : undefined}
            className={cn("chip date-chip", isPast && "date-chip-past past", date === current && "on")}
          >
            <span className="cd date-chip-day">
              {isNext && <i className="dot next-dot mr-1.5 inline-block size-[7px] rounded-full bg-today align-[2px]" title="Eerstvolgende" aria-label="eerstvolgende" />}
              {d.format("dd")}{" "}
              {isToday ? (
                <>
                  <b className="tday today-dot inline-flex h-6 min-w-6 items-center justify-center rounded-[12px] bg-today px-[5px] text-[13px] leading-none font-semibold text-white" aria-label="vandaag">{d.date()}</b> {month}
                </>
              ) : (
                `${d.date()} ${month}`
              )}
            </span>
            <small aria-label={`${count} aanwezig${full ? ", vol" : ""}`}>
              <UserIcon className="size-[11px]" aria-hidden /> {count}
            </small>
          </Link>
        )
      })}
    </div>
  )
}

export default DateStrip
