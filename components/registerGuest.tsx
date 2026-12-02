import { useEffect, useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import ResponsiveDialog from "./responsiveDialog"

type RegisterGuestProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  dateLabel: string
  placesLeft: number
  onRegister: (name: string) => void
}

/** Gast aanmelden: naam in een bottom sheet (mobiel) of dialog (desktop). Enter verstuurt. */
const RegisterGuest = ({ open, onOpenChange, dateLabel, placesLeft, onRegister }: RegisterGuestProps) => {
  const [name, setName] = useState("")
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!open) return
    setName("")
    const t = setTimeout(() => inputRef.current?.focus(), 150)
    return () => clearTimeout(t)
  }, [open])

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const guest = name.trim()
    if (!guest) return
    onRegister(guest)
    onOpenChange(false)
  }

  return (
    <ResponsiveDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Gast aanmelden"
      description={`Voor ${dateLabel}. Je gast telt mee: nog ${placesLeft} ${placesLeft === 1 ? "plek" : "plekken"}.`}
    >
      <form onSubmit={submit} className="flex flex-col gap-3">
        <Input ref={inputRef} value={name} onChange={(e) => setName(e.target.value)} placeholder="Naam van je gast" autoComplete="off" aria-label="Naam van je gast" enterKeyHint="send" />
        <div className="flex gap-2">
          <Button type="button" variant="outline" size="lg" className="flex-1" onClick={() => onOpenChange(false)}>Annuleren</Button>
          <Button type="submit" size="lg" className="flex-1" disabled={!name.trim()}>Aanmelden</Button>
        </div>
      </form>
    </ResponsiveDialog>
  )
}

export default RegisterGuest
