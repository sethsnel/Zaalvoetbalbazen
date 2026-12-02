import Link from 'next/link'
import { SettingsIcon } from 'lucide-react'
import { ChangeEvent, useRef, useState } from 'react'

import { useProfileManagement } from '../lib/seasonDBO'
import { UserProfile, useUser } from '../lib/useUser'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { PageTitle } from '@/components/ui/page-title'
import PageShell from './pageShell'
import PlayerAvatar from './playerAvatar'

type UpdateProfileProps = {
  user: UserProfile
  children?: React.ReactNode
}

const UpdateProfile = ({ user, children }: UpdateProfileProps) => {
  const { profile, upsertProfile, uploadFile } = useProfileManagement(user.id)
  const [profileSaved, setProfileSaved] = useState<boolean>(false)
  const [profileError, setProfileError] = useState<boolean>(false)
  const { logout } = useUser()

  const nameInputRef = useRef<null | HTMLInputElement>(null)
  const emailInputRef = useRef<null | HTMLInputElement>(null)
  const [fileUrl, setFileUrl] = useState<string | null>(null)

  const myProfile = {
    name: user.name,
    email: user.email,
    profilePic: user.profilePic ?? '',
    ...profile
  }

  const onFileSelect = async (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target && e.target.files) {
      const url = await uploadFile(user.id, e.target.files[0])
      setFileUrl(url)
    }
  }

  const submitProfile = () => {
    if (nameInputRef?.current?.value) {
      upsertProfile(user.id, {
        name: nameInputRef?.current?.value || '',
        email: emailInputRef?.current?.value || '',
        profilePic: fileUrl ?? myProfile.profilePic
      })
      setProfileSaved(true)
      setProfileError(false)
    }
    else {
      setProfileSaved(false)
      setProfileError(true)
    }
  }

  return (
    <PageShell className="text-center">
      <PageTitle className="mb-4" data-emoji="🙂">Vul je profiel aan</PageTitle>

      <PlayerAvatar name={myProfile.name || ''} src={fileUrl || myProfile.profilePic} size={80} className="mx-auto" />

      <Card className="pform mt-4 flex flex-col gap-3 p-4 text-left">
        <div className="field flex flex-col gap-1.5" key={myProfile.name}>
          <Label htmlFor="name">Naam</Label>
          <Input ref={nameInputRef} id="name" type="text" placeholder="naam" defaultValue={myProfile.name || ''} />
        </div>
        <div className="field flex flex-col gap-1.5">
          <Label htmlFor="email">Email</Label>
          <Input disabled ref={emailInputRef} id="email" type="email" placeholder="jouw@email.com" defaultValue={myProfile.email || ''} />
        </div>
        <div className="field flex flex-col gap-1.5">
          <Label htmlFor="afbeelding">Profielfoto</Label>
          <Input onChange={onFileSelect} id="afbeelding" type="file" accept="image/*" className="pt-1.5" />
        </div>
        <Button size="lg" className="mt-1" onClick={submitProfile}>Profiel bijwerken</Button>
        <Button size="lg" variant="outline" asChild>
          <Link href='/wachtwoord-wijzigen'>Wachtwoord wijzigen</Link>
        </Button>
      </Card>

      {profileSaved && <Alert variant="success" className="mt-4 text-left">
        Profiel bijgewerkt, <Link href="/" className="underline">ga naar home</Link>
      </Alert>}

      {profileError && <Alert variant="destructive" className="mt-4 text-left">
        Profiel niet opgeslagen, geef minimaal een naam op. Bij voorkeur ook een profielfoto.
      </Alert>}

      {children}

      {/* Mobiel: Instellingen (thema, pushberichten) via Profiel; op desktop zit het achter je avatar */}
      <Button variant="outline" size="lg" className="mt-4 w-full md:hidden" asChild>
        <Link href="/instellingen"><SettingsIcon /> Instellingen</Link>
      </Button>

      <Button variant="outline-destructive" size="lg" className="mt-6 w-full md:hidden" onClick={logout} type='button'>
        Uitloggen
      </Button>
    </PageShell>
  );
}

export default UpdateProfile
