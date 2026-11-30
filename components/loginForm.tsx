import { GoogleAuthProvider, isSignInWithEmailLink, sendSignInLinkToEmail, signInWithEmailLink, signInWithRedirect, signInWithEmailAndPassword } from 'firebase/auth'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { BsGoogle } from 'react-icons/bs'
import { KeyRoundIcon, MailIcon } from 'lucide-react'

import { authInstance } from '../lib/firebaseConfig'
import uppercaseFirst from '../lib/upperCaseFirst'
import { useAppSettings } from '../lib/appSettingsDBO'

import PageLoader from './pageLoader'
import { IS_MOCK } from '../lib/mockMode'
// Alleen in mock-modus; in productie valt deze require er bij het bouwen uit (zie lib/mockMode.ts).
const mockAuth: typeof import('../lib/mock/mockAuth') | null = process.env.ZVB_MOCK === "1" ? require('../lib/mock/mockAuth') : null
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

const provider = new GoogleAuthProvider()
provider.addScope('email')
provider.addScope('openid')
provider.addScope('profile')

type loggingInState = { errorMessage?: string, loggingIn: boolean, linkSent?: boolean }

const LoginForm = () => {
  const [loginWithEmail, setLoginWithEmail] = useState<boolean>(false)
  const [loginWithPassword, setLoginWithPassword] = useState<boolean>(false)
  const [loggingInState, setLoggingInState] = useState<loggingInState>({ loggingIn: false })
  const { appSettings } = useAppSettings("");

  const loginWithGoogle = () => {
    setLoggingInState({ ...loggingInState, loggingIn: true })
    signInWithRedirect(authInstance, provider)
      .then(() => {
        setLoggingInState({ ...loggingInState, loggingIn: false })
      })
      .catch((error) => {
        setLoggingInState({ ...loggingInState, loggingIn: false, errorMessage: error.message })
      })
  }

  if (!IS_MOCK && isSignInWithEmailLink(authInstance, typeof window !== 'undefined' ? window.location.href : '')) {
    let email = window.localStorage.getItem('emailForSignIn')
    if (!email) {
      email = window.prompt('Met welk mailadres wil je inloggen?')
    }

    signInWithEmailLink(authInstance, email ?? '', window.location.href)
      .then(() => {
        setLoggingInState({ ...loggingInState, loggingIn: true })
      })
      .catch((error) => {
        setLoggingInState({ ...loggingInState, errorMessage: error.message })
      })
  }

  return (
    <div className="flex min-h-dvh items-center justify-center bg-[url('/bg.jpg')] bg-cover px-4 text-neutral-100">
      <main className="w-full max-w-sm animate-in fade-in-0 duration-300">
        <h1 className="m-0 mb-6 text-center text-3xl font-bold drop-shadow-md">
          {uppercaseFirst(appSettings?.title)}
        </h1>

        {
          loggingInState.errorMessage && (<p className="mb-4 rounded-md bg-black/50 px-3 py-2 text-sm">Er is een probleem: {loggingInState.errorMessage}</p>)
        }

        {
          (loggingInState.loggingIn) ?
            <PageLoader /> :
            (loggingInState.linkSent) ?
              <p className="rounded-md bg-black/50 px-3 py-2">Login link is verstuurd! Check je mail (ook spam folder).</p> :
              <>
                { loginWithEmail && <EmailLinkForm setLoggingInState={setLoggingInState} setLoginWithEmail={setLoginWithEmail} loggingInState={loggingInState} loginWithEmail={loginWithEmail} /> }
                { loginWithPassword && <SignInWithPasswordForm setLoggingInState={setLoggingInState} setLoginWithPassword={setLoginWithPassword} loggingInState={loggingInState} loginWithPassword={loginWithPassword} /> }
                { IS_MOCK && !loginWithEmail && !loginWithPassword && (
                  <Button size="lg" className="mb-4 h-14 w-full bg-amber-400 text-black hover:bg-amber-300" onClick={mockAuth?.mockLogin}>Inloggen met testaccount (mock data)</Button>
                )}
                { !IS_MOCK && !loginWithEmail && !loginWithPassword && (
                  <div className="flex flex-col gap-4 animate-in fade-in-0 duration-200">
                    <Button size="lg" className="h-14 shadow-md" onClick={loginWithGoogle}><BsGoogle /> Login met Google</Button>
                    <Button size="lg" variant="secondary" className="h-14 shadow-md" onClick={() => setLoginWithEmail(!loginWithEmail)}><MailIcon /> Login met e-mail</Button>
                    <Button size="lg" variant="secondary" className="h-14 shadow-md" onClick={() => setLoginWithPassword(!loginWithPassword)}><KeyRoundIcon /> Login met wachtwoord</Button>
                  </div>
                )}
              </>
        }
      </main>
    </div>
  )
}

function EmailLinkForm({setLoggingInState, setLoginWithEmail, loggingInState, loginWithEmail} : {setLoggingInState: (state: loggingInState) => void, setLoginWithEmail: (loginWithEmail: boolean) => void, loggingInState: loggingInState, loginWithEmail: boolean}) {
  const emailInputRef = useRef<null | HTMLInputElement>(null)
  const actionCodeSettings = useMemo(() => ({
    url: typeof window !== 'undefined' ? window.location.href : '',
    handleCodeInApp: true
  }), [])

  const loginWithCustomAccount = useCallback(() => {
    setLoggingInState({ ...loggingInState, loggingIn: true })
    const sentLinkTo = emailInputRef?.current?.value ?? ''
    sendSignInLinkToEmail(authInstance, sentLinkTo, actionCodeSettings)
      .then(() => {
        window.localStorage.setItem('emailForSignIn', sentLinkTo)
        setLoggingInState({ ...loggingInState, loggingIn: false, linkSent: true })
      })
      .catch((error) => {
        setLoggingInState({ ...loggingInState, loggingIn: false, errorMessage: error.message })
      })
  }, [actionCodeSettings, loggingInState])

  useEffect(() => {
    const keyDownHandler = (event: KeyboardEvent) => {
      if (event.key === 'Enter') {
        event.preventDefault()
        loginWithCustomAccount()
      }
    }

    document.addEventListener('keydown', keyDownHandler)
    return () => {
      document.removeEventListener('keydown', keyDownHandler)
    }
  }, [loginWithCustomAccount])

  return <div className="flex flex-col gap-3 animate-in fade-in-0 duration-200">
    <Button variant="secondary" className="shadow-md" onClick={() => setLoginWithEmail(!loginWithEmail)}>Terug naar opties</Button>
    <div className="flex flex-col gap-1.5">
      <Label htmlFor="login-email">Email</Label>
      <Input ref={emailInputRef} id="login-email" type="email" className="text-foreground" placeholder="jouw@email.com" defaultValue={window.localStorage.getItem('emailForSignIn') ?? ''} />
    </div>
    <Button size="lg" onClick={loginWithCustomAccount}>Mail inlog link</Button>
  </div>
}

function SignInWithPasswordForm({setLoggingInState, setLoginWithPassword, loginWithPassword, loggingInState} : {setLoggingInState: (state: loggingInState) => void, setLoginWithPassword: (loginWithPassword: boolean) => void, loggingInState: loggingInState, loginWithPassword: boolean}) {
  const emailInputRef = useRef<null | HTMLInputElement>(null)
  const passwordInputRef = useRef<null | HTMLInputElement>(null)

  const loginPasswordFlow = useCallback(() => {
    setLoggingInState({ ...loggingInState, loggingIn: true })
    const email = emailInputRef?.current?.value ?? ''
    const password = passwordInputRef?.current?.value ?? ''
    signInWithEmailAndPassword(authInstance, email, password)
      .then(() => {
        window.localStorage.setItem('emailForSignIn', email)
        setLoggingInState({ ...loggingInState, loggingIn: false, linkSent: false })
      })
      .catch((error) => {
        setLoggingInState({ ...loggingInState, loggingIn: false, errorMessage: error.message })
      })
  }, [loggingInState])

  useEffect(() => {
    const keyDownHandler = (event: KeyboardEvent) => {
      if (event.key === 'Enter') {
        event.preventDefault()
        loginPasswordFlow()
      }
    }

    document.addEventListener('keydown', keyDownHandler)
    return () => {
      document.removeEventListener('keydown', keyDownHandler)
    }
  }, [loginWithPassword])

  return <div className="flex flex-col gap-3 animate-in fade-in-0 duration-200">
    <Button variant="secondary" className="shadow-md" onClick={() => setLoginWithPassword(!loginWithPassword)}>Terug naar opties</Button>
    <div className="flex flex-col gap-1.5">
      <Label htmlFor="login-email">Email</Label>
      <Input ref={emailInputRef} id="login-email" type="email" className="text-foreground" placeholder="jouw@email.com" defaultValue={window.localStorage.getItem('emailForSignIn') ?? ''} />
    </div>
    <div className="flex flex-col gap-1.5">
      <Label htmlFor="login-password">Wachtwoord</Label>
      <Input ref={passwordInputRef} id="login-password" type="password" className="text-foreground" />
    </div>
    <Button size="lg" onClick={loginPasswordFlow}>Login</Button>
  </div>
}

export default LoginForm