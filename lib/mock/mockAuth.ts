import { useEffect, useState } from "react"
import { useRouter } from "next/router"

import type { UserProfile } from "../useUser"
import { MOCK_USER_EMAIL, MOCK_USER_ID, MOCK_USER_NAME } from "./seed"

/* Nep-login voor de mock-modus: geen Firebase Auth, altijd dezelfde testgebruiker (admin). */

const LOGGED_OUT_KEY = "zvb-mock-logged-out"
const listeners = new Set<() => void>()

const mockUser: UserProfile = {
  id: MOCK_USER_ID,
  email: MOCK_USER_EMAIL,
  name: MOCK_USER_NAME,
  profilePic: null,
  role: "admin",
  idToken: null,
  hasAdminRights: () => true,
  hasContributeRights: () => true,
}

const isLoggedIn = () => typeof window !== "undefined" && window.localStorage.getItem(LOGGED_OUT_KEY) !== "1"

function setLoggedIn(loggedIn: boolean) {
  if (loggedIn) window.localStorage.removeItem(LOGGED_OUT_KEY)
  else window.localStorage.setItem(LOGGED_OUT_KEY, "1")
  listeners.forEach((l) => l())
}

export const mockLogin = () => setLoggedIn(true)

export function useMockUser() {
  const router = useRouter()
  const [loggedIn, setState] = useState<boolean>(isLoggedIn)

  useEffect(() => {
    const update = () => setState(isLoggedIn())
    listeners.add(update)
    return () => {
      listeners.delete(update)
    }
  }, [])

  const logout = async () => {
    setLoggedIn(false)
    router.push("/")
  }

  return { user: loggedIn ? mockUser : undefined, logout }
}
