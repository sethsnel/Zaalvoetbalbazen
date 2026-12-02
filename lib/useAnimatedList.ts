import { useEffect, useRef, useState } from "react"

export type AnimatedEntry<T> = { item: T; key: string; enter: boolean; leaving: boolean }

/**
 * Houdt weggehaalde items nog even vast zodat ze kunnen uitfaden, en markeert nieuwe items
 * zodat ze infaden. Items die er bij de eerste render al waren, animeren niet.
 */
export function useAnimatedList<T>(items: T[], keyOf: (item: T) => string, duration = 240): AnimatedEntry<T>[] {
  const keys = items.map(keyOf)
  const signature = keys.join("\u0000")
  const initial = useRef<Set<string> | null>(null)
  if (initial.current === null) initial.current = new Set(keys)
  const previous = useRef<{ keys: string[]; items: T[] }>({ keys, items })
  const [leaving, setLeaving] = useState<Map<string, { item: T; index: number }>>(() => new Map())

  useEffect(() => {
    const prev = previous.current
    const removed = prev.keys.filter((k) => !keys.includes(k))
    previous.current = { keys, items }
    if (removed.length === 0) return
    removed.forEach((k) => initial.current?.delete(k))
    setLeaving((m) => {
      const next = new Map(m)
      removed.forEach((k) => next.set(k, { item: prev.items[prev.keys.indexOf(k)], index: prev.keys.indexOf(k) }))
      return next
    })
    const t = setTimeout(() => {
      setLeaving((m) => {
        const next = new Map(m)
        removed.forEach((k) => next.delete(k))
        return next
      })
    }, duration)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature])

  const entries: AnimatedEntry<T>[] = items.map((item, i) => ({
    item,
    key: keys[i],
    enter: !initial.current!.has(keys[i]),
    leaving: false,
  }))
  Array.from(leaving.entries())
    .filter(([k]) => !keys.includes(k))
    .sort((a, b) => a[1].index - b[1].index)
    .forEach(([key, { item, index }]) => entries.splice(Math.min(index, entries.length), 0, { item, key, enter: false, leaving: true }))
  return entries
}
