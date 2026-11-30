import { Dispatch, SetStateAction, useState } from "react"

import { IS_MOCK } from "./mockMode"

function useLocalStorage<T>(baseKey: string, initialValue?: T) {
  // Mock-modus krijgt eigen sleutels, zodat testdata en echte data in de cache nooit door elkaar lopen.
  const key = IS_MOCK ? `mock:${baseKey}` : baseKey
  const [storedValue, setStoredValue] = useState<T>(() => {
    if (typeof window === "undefined") {
      return initialValue
    }

    try {
      const item = window.localStorage.getItem(key)
      return item ? JSON.parse(item) : initialValue
    } catch (error) {
      return initialValue
    }
  })

  const setValue = (value: T | ((val: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value

      setStoredValue(valueToStore)
      if (typeof window !== "undefined") {
        window.localStorage.setItem(key, JSON.stringify(valueToStore))
      }
    } catch (error) {
      console.log(error)
    }
  }

  return [storedValue, setValue as Dispatch<SetStateAction<T>>] as const
}

export default useLocalStorage