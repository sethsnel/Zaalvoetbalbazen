import Link from 'next/link'
import { getAuth, updatePassword } from "firebase/auth"
import { useRef, useState } from 'react'

import { UserProfile } from '../lib/useUser'
import { IS_MOCK } from '../lib/mockMode'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import PageShell from './pageShell'
import TitleBall from './titleBall'

type UpdateProfileProps = {
  user: UserProfile
}

const UpdatePassword = ({ user }: UpdateProfileProps) => {
  const [passwordSaved, setPasswordSaved] = useState<boolean>(false)
  const [passwordError, setPasswordError] = useState<string | undefined>(undefined)

  const passwordInputRef = useRef<null | HTMLInputElement>(null)
  const passwordConfirmInputRef = useRef<null | HTMLInputElement>(null)

  const submitNewPassword = async () => {
    if (!passwordInputRef?.current?.value) {
      setPasswordError('er is geen nieuw wachtwoord opgegeven.')
      return
    }

    if (passwordInputRef?.current?.value !== passwordConfirmInputRef?.current?.value) {
      setPasswordError('opgegeven wachtworden komen niet overeen.')
      return
    }

    if (IS_MOCK) {
      // Mock-modus: niks naar Firebase Auth, alleen doen alsof het gelukt is.
      setPasswordError(undefined)
      setPasswordSaved(true)
      return
    }

    const auth = getAuth();

    if (auth.currentUser === null) {
      setPasswordError('sessie is verlopen.')
      return;
    }

    try {
      await updatePassword(auth.currentUser, passwordInputRef?.current?.value)
      setPasswordError(undefined)
      setPasswordSaved(true)
    }
    catch (e: any) {
      if (e.code.includes('requires-recent-login')) {
        setPasswordError('je moet opnieuw inloggen om je wachtwoord aan te kunnen passen.')
        return
      }

      if (e.code.includes('weak-password')) {
        setPasswordError('het opgegeven wachtwoord is te zwak. (' + e?.message + ')')
        return
      }

      setPasswordError('er is een technische fout opgetreden: ' + e?.message)
    }
  }

  return (
    <PageShell className="text-center">
      <h3 className="page-title s m-0 mb-4 text-xl font-bold">Wijzig of maak nieuw wachtwoord aan<TitleBall /></h3>

      <Card className="flex flex-col gap-3 p-4 text-left">
        <div className="flex flex-col gap-1.5" key={user.name}>
          <Label htmlFor="password">Nieuw wachtwoord</Label>
          <Input ref={passwordInputRef} id="password" type="password" placeholder="wachtwoord" autoComplete="new-password" />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="password-repeat">Herhaal wachtwoord</Label>
          <Input ref={passwordConfirmInputRef} id="password-repeat" type="password" placeholder="herhaal wachtwoord" autoComplete="new-password" />
        </div>
        <Button size="lg" className="mt-1" onClick={submitNewPassword}>Wachtwoord opslaan</Button>
        <Button size="lg" variant="outline" asChild>
          <Link href='/profiel' data-nav="back">Terug naar profiel</Link>
        </Button>
      </Card>

      {passwordSaved && <Alert variant="success" className="mt-4 text-left">
        Wachtwoord bijgewerkt, <Link href="/" className="underline">ga naar home</Link>
      </Alert>}

      {passwordError && <Alert variant="destructive" className="mt-4 text-left">
        Wachtwoord niet opgeslagen: {passwordError}
      </Alert>}
    </PageShell>
  );
}

export default UpdatePassword
