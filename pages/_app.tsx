import '../styles/globals.css'
import '../styles/themes/zaal.css'

import type { AppProps } from 'next/app'
import { useRouter } from 'next/router'
import Head from 'next/head'

import uppercaseFirst from '../lib/upperCaseFirst'
import { useUser } from '../lib/useUser'
import { useMyProfile } from '../lib/seasonDBO'
import { useAppSettings } from '../lib/appSettingsDBO'
import LoginForm from '../components/loginForm'
import UpdateProfile from '../components/updateProfile'
import PageLoader from '../components/pageLoader'
import dynamic from 'next/dynamic'
import dayjs from 'dayjs'
import 'dayjs/locale/nl'
import { useEffect, useState } from 'react'
import { Baloo_2, Geist } from 'next/font/google'
import { initializeTheme } from "../lib/themeManager"
import { IS_MOCK } from "../lib/mockMode"
import MockBadge from "../components/mockBadge"
import { DockSlotContext } from "../lib/dockSlot"
import { useNavDirection } from "../lib/useNavDirection"
import { Toaster } from "@/components/ui/sonner"

const NavbarDesktop = dynamic(() => import('../components/navbarDesktop').then((mod) => mod.default), {
  ssr: false,
})
const NavbarMobile = dynamic(() => import('../components/navbarMobile').then((mod) => mod.default), {
  ssr: false,
})

dayjs.locale('nl')

const geist = Geist({ subsets: ['latin'], weight: ['400', '500', '600', '700'] })
// Thema-fonts niet preloaden: wie Standaard gebruikt, downloadt ze dan niet.
const baloo = Baloo_2({ subsets: ['latin'], weight: ['500', '600', '700', '800'], preload: false })

function ZaalvoetbalbazenApp({ Component, pageProps }: AppProps) {
  const { user, logout } = useUser()
  const { appSettings, isAdmin, isLoading } = useAppSettings(user?.id || '')
  const { profile, isLoading: isLoadingProfile } = useMyProfile(user?.id || '')
  const [dockSlot, setDockSlot] = useState<HTMLElement | null>(null)
  const router = useRouter()
  const navDirection = useNavDirection()

  useEffect(() => {
    const cleanup = initializeTheme();
    return cleanup;  // Dit zorgt voor proper cleanup bij component unmount
  }, []);

  return <>
    <Head>
      <title>{uppercaseFirst(appSettings?.title)}</title>
      <meta name="description" content={appSettings?.title} />
      <link rel="icon" href="data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2280%22>⚽</text></svg>"></link>
    </Head>
    <style jsx global>{`
      :root { --font-geist: ${geist.style.fontFamily}; --font-baloo: ${baloo.style.fontFamily}; }
    `}</style>
    {IS_MOCK && <MockBadge />}
    {
      (isLoading) ?
        <PageLoader fullscreen={true} /> :
        (user) ?
          // Alleen de eerste keer laden toont de loader; als er al een profiel is (bv. na opslaan) blijft de app staan.
          (isLoadingProfile && !profile?.name) ?
            <PageLoader fullscreen={true} /> :
            (profile && profile.name) ?
              <DockSlotContext.Provider value={dockSlot}>
                <NavbarDesktop isAdmin={isAdmin()} profileUrl={profile.profilePic} profileName={profile.name} title={uppercaseFirst(appSettings?.title)} logout={logout} />
                <main key={router.asPath} className={navDirection === 'none' ? undefined : `page-${navDirection}`}>
                  <Component {...pageProps} />
                </main>
                <NavbarMobile isAdmin={isAdmin()} profileUrl={profile.profilePic} profileName={profile.name} accessoryRef={setDockSlot} />
                <Toaster position="bottom-center" offset={24} mobileOffset={{ bottom: 150, left: 12, right: 12 }} duration={5000} />
              </DockSlotContext.Provider>
              : <UpdateProfile user={user} />
          : <LoginForm />
    }
  </>
}

export default ZaalvoetbalbazenApp
