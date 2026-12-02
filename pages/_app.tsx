import '../styles/globals.css'
// De thema-CSS (Zaal, FIFA 2000, FIFA 2002) zit niet in deze bundel: die laadt alleen als dat thema gekozen is,
// zie public/themes/ en lib/themes.ts (themeCssBootScript in pages/_document.tsx, ensureThemeCss bij wisselen).

import type { AppProps } from 'next/app'
import { useRouter } from 'next/router'
import Head from 'next/head'

import uppercaseFirst from '../lib/upperCaseFirst'
import { useUser } from '../lib/useUser'
import { useMyProfile } from '../lib/seasonDBO'
import { useAppSettings } from '../lib/appSettingsDBO'
import PageLoader from '../components/pageLoader'
import dynamic from 'next/dynamic'
import dayjs from 'dayjs'
import 'dayjs/locale/nl'
import { useEffect, useState } from 'react'
import { Baloo_2, Exo_2, Nunito } from 'next/font/google'
import { initializeTheme } from "../lib/themeManager"
import { IS_MOCK } from "../lib/mockMode"
import { useIsDesktop } from "../lib/useMediaQuery"
import { DockSlotContext } from "../lib/dockSlot"
import { useNavDirection } from "../lib/useNavDirection"
import { BEHEER_PATHS } from '../components/navbarMobile'
import ThemeRoot from "../components/themeRoot"
import { cn } from '@/lib/utils'

/**
 * Achtergrond van de pagina in FIFA 2000 en 2002: op desktop een andere (tokens --scr-bg-md in de thema-CSS).
 * Beheer houdt in FIFA 2000 zijn rustige achtergrond; op de sessiepagina op mobiel begint die onder de glazen kop.
 */
const scrThemeClasses = (isSession: boolean, isBeheer: boolean) => cn(
  'md:r2002:[background-image:var(--scr-bg-md)]!',
  !isBeheer && 'md:r2000:[background-image:var(--scr-bg-md)]! md:r2000:[background-size:var(--scr-bg-size-md)]!',
  isSession && 'r2000:[background-position:0_40px,0_100%]! md:r2000:[background-position:0_0,0_100%]!'
)

// Niet nodig voor de eerste paint van een ingelogde gebruiker: apart laden.
const LoginForm = dynamic(() => import('../components/loginForm'), { loading: () => <PageLoader fullscreen={true} /> })
const UpdateProfile = dynamic(() => import('../components/updateProfile'), { loading: () => <PageLoader fullscreen={true} /> })
const Toaster = dynamic(() => import('@/components/ui/toaster').then((mod) => mod.Toaster), { ssr: false })
// Alleen in mock-modus; in productie valt deze import er bij het bouwen uit (zie lib/mockMode.ts).
// Via dynamic (alleen in de browser): het label gebruikt Button, en een gewone require van een module die
// Radix (ESM) laadt geeft op de server een Promise, waardoor het label daar ontbrak en de hydration faalde.
const MockBadge = process.env.ZVB_MOCK === "1" ? dynamic(() => import("../components/mockBadge"), { ssr: false }) : null

const NavbarDesktop = dynamic(() => import('../components/navbarDesktop').then((mod) => mod.default), {
  ssr: false,
})
const NavbarMobile = dynamic(() => import('../components/navbarMobile').then((mod) => mod.default), {
  ssr: false,
})

dayjs.locale('nl')

// Thema-fonts niet preloaden: wie Glas gebruikt, downloadt ze dan niet.
const baloo = Baloo_2({ subsets: ['latin'], weight: ['500', '600', '700', '800'], preload: false })
const exo2 = Exo_2({ subsets: ['latin'], weight: ['400', '500', '600', '700', '800', '900'], style: ['normal', 'italic'], preload: false })
const nunito = Nunito({ subsets: ['latin'], weight: ['600', '700', '800', '900'], preload: false })

function ZaalvoetbalbazenApp({ Component, pageProps }: AppProps) {
  const { user, logout } = useUser()
  const { appSettings, isAdmin, isLoading } = useAppSettings(user?.id || '')
  const { profile, isLoading: isLoadingProfile } = useMyProfile(user?.id || '')
  const [dockSlot, setDockSlot] = useState<HTMLElement | null>(null)
  const router = useRouter()
  const navDirection = useNavDirection()
  const isSession = router.pathname === '/[season]/[session]'
  const isBeheer = BEHEER_PATHS.includes(router.pathname)
  // Alleen de balk renderen die past: thema's kijken met :has() welke balken er zijn.
  const isDesktop = useIsDesktop()

  useEffect(() => {
    const cleanup = initializeTheme();
    return cleanup;  // Dit zorgt voor proper cleanup bij component unmount
  }, []);

  return <>
    <Head>
      <title>{uppercaseFirst(appSettings?.title)}</title>
      <meta name="description" content={appSettings?.title} />
      {/* favicon: de futsalbal van het app-icoon (zelfde als de draaiende bal in Glas) */}
      <link rel="icon" type="image/png" sizes="32x32" href="/icons/favicon-32.png" />
      <link rel="icon" type="image/png" sizes="64x64" href="/icons/favicon-64.png" />
    </Head>
    <style jsx global>{`
      :root { --font-baloo: ${baloo.style.fontFamily}; --font-exo2: ${exo2.style.fontFamily}; --font-nunito: ${nunito.style.fontFamily}; }
    `}</style>
    <ThemeRoot direction={navDirection} />
    {IS_MOCK && MockBadge && <MockBadge />}
    {
      (isLoading) ?
        <PageLoader fullscreen={true} /> :
        (user) ?
          // Alleen de eerste keer laden toont de loader; als er al een profiel is (bv. na opslaan) blijft de app staan.
          (isLoadingProfile && !profile?.name) ?
            <PageLoader fullscreen={true} /> :
            (profile && profile.name) ?
              <DockSlotContext.Provider value={dockSlot}>
                {isDesktop && <NavbarDesktop isAdmin={isAdmin()} profileUrl={profile.profilePic} profileName={profile.name} title={uppercaseFirst(appSettings?.title)} logout={logout} />}
                {/* overflow-x-clip: de pagina schuift bij een wissel 32px binnen; zonder klem wordt de pagina op mobiel
                    even breder en zoomt de browser uit (van ~92% terug naar 100%) */}
                <div className="overflow-x-clip">
                <main key={isSession ? router.pathname : isBeheer ? 'beheer' : router.asPath} className={cn('scr min-h-dvh', navDirection !== 'none' && `page-${navDirection}`, scrThemeClasses(isSession, isBeheer))}>
                  <Component {...pageProps} />
                </main>
                </div>
                {!isDesktop && <NavbarMobile isAdmin={isAdmin()} profileUrl={profile.profilePic} profileName={profile.name} accessoryRef={setDockSlot} />}
                <Toaster />
              </DockSlotContext.Provider>
              : <UpdateProfile user={user} />
          : <LoginForm />
    }
  </>
}

export default ZaalvoetbalbazenApp
