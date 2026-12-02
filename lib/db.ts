import { getDatabase, onValue, ref, remove, set, update, Database } from "firebase/database"

import firebaseApp from "./firebaseConfig"
// Alleen in mock-modus; in productie valt deze require er bij het bouwen uit (zie lib/mockMode.ts).
const mockDb: typeof import("./mock/mockDb") | null = process.env.ZVB_MOCK === "1" ? require("./mock/mockDb") : null

/*
 * Eén ingang voor alle Realtime Database-calls.
 * Met NEXT_PUBLIC_MOCK_DATA=1 gaat alles naar een lokale nep-database
 * (localStorage), zodat lokaal testen nooit de echte data van de groep raakt.
 */

let realDb: Database | undefined
const getDb = () => (realDb ??= getDatabase(firebaseApp))

type SubscribeOptions = {
  onlyOnce?: boolean
  onError?: (error: Error) => void
}

export function subscribe(path: string, callback: (value: any) => void, options: SubscribeOptions = {}): () => void {
  if (mockDb) return mockDb.subscribe(path, callback, options)

  const { onlyOnce, onError } = options
  return onValue(
    ref(getDb(), path),
    (snapshot) => callback(snapshot.val()),
    (error) => onError?.(error),
    { onlyOnce: !!onlyOnce }
  )
}

export function write(path: string, value: unknown): Promise<void> {
  if (mockDb) return mockDb.write(path, value)
  return set(ref(getDb(), path), value)
}

export function patch(path: string, value: Record<string, unknown>): Promise<void> {
  if (mockDb) return mockDb.patch(path, value)
  return update(ref(getDb(), path), value)
}

export function erase(path: string): Promise<void> {
  if (mockDb) return mockDb.erase(path)
  return remove(ref(getDb(), path))
}
