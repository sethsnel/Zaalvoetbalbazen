import { createSeed } from "./seed"

/*
 * Nep-Realtime Database voor lokaal testen (NEXT_PUBLIC_MOCK_DATA=1).
 * De hele boom staat in localStorage; schrijven verandert alleen deze kopie.
 * Werkt pad-gebaseerd, net als Firebase: subscribe/write/patch/erase op "/a/b/c".
 */

const STORAGE_KEY = "zvb-mock-db-v2" // v2 (2 dec 2026): verse seed, oude kopieën hadden een verschoven week

type Tree = Record<string, any>
type Listener = {
  path: string[]
  callback: (value: any) => void
  last?: string
  onlyOnce: boolean
}

let tree: Tree | undefined
const listeners = new Set<Listener>()

const split = (path: string) => path.split("/").filter(Boolean).map(decodeSegment)
const decodeSegment = (s: string) => s

function load(): Tree {
  if (tree) return tree
  if (typeof window === "undefined") return (tree = createSeed())
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    tree = raw ? JSON.parse(raw) : createSeed()
  } catch {
    tree = createSeed()
  }
  persist()
  window.addEventListener("storage", (e) => {
    if (e.key !== STORAGE_KEY || !e.newValue) return
    tree = JSON.parse(e.newValue)
    notifyAll()
  })
  return tree!
}

function persist() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tree))
  } catch (e) {
    console.warn("[mock] kon testdata niet opslaan", e)
  }
}

function getAt(path: string[]): any {
  let node: any = load()
  for (const key of path) {
    if (node === null || typeof node !== "object" || !(key in node)) return null
    node = node[key]
  }
  return node === undefined ? null : clone(node)
}

function setAt(path: string[], value: any) {
  const root = load()
  if (path.length === 0) {
    tree = value ?? {}
    return
  }
  let node: any = root
  for (const key of path.slice(0, -1)) {
    if (node[key] === null || typeof node[key] !== "object") node[key] = {}
    node = node[key]
  }
  const last = path[path.length - 1]
  if (value === null || value === undefined) delete node[last]
  else node[last] = clone(value)
  prune(root, path)
}

/** Firebase bewaart geen lege objecten: ruim lege ouders op. */
function prune(root: Tree, path: string[]) {
  for (let depth = path.length - 1; depth >= 1; depth--) {
    const node = getRaw(root, path.slice(0, depth))
    if (node && typeof node === "object" && Object.keys(node).length === 0) {
      delete getRaw(root, path.slice(0, depth - 1))[path[depth - 1]]
    } else break
  }
}

function getRaw(root: Tree, path: string[]) {
  let node: any = root
  for (const key of path) node = node?.[key]
  return node
}

const clone = <T,>(v: T): T => (v === undefined ? v : JSON.parse(JSON.stringify(v)))

function deliver(listener: Listener) {
  const value = getAt(listener.path)
  const serialized = JSON.stringify(value)
  if (serialized === listener.last) return
  listener.last = serialized
  listener.callback(value)
  if (listener.onlyOnce) listeners.delete(listener)
}

function notifyAll() {
  // Async, zoals Firebase: callbacks komen nooit synchroon binnen de write.
  setTimeout(() => listeners.forEach(deliver), 0)
}

export function subscribe(
  path: string,
  callback: (value: any) => void,
  options: { onlyOnce?: boolean } = {}
): () => void {
  const listener: Listener = { path: split(path), callback, onlyOnce: !!options.onlyOnce }
  listeners.add(listener)
  setTimeout(() => listeners.has(listener) && deliver(listener), 0)
  return () => {
    listeners.delete(listener)
  }
}

export async function write(path: string, value: unknown) {
  setAt(split(path), value)
  persist()
  notifyAll()
}

export async function patch(path: string, value: Record<string, unknown>) {
  const base = split(path)
  Object.entries(value).forEach(([key, v]) => setAt([...base, ...split(key)], v))
  persist()
  notifyAll()
}

export async function erase(path: string) {
  setAt(split(path), null)
  persist()
  notifyAll()
}

/** Zet de testdata terug naar de beginstand. */
export function resetMockData() {
  tree = createSeed()
  persist()
  notifyAll()
}
