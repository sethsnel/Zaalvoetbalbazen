import { NextPage } from "next"

import { useNotifications } from "../lib/useNotifications"
import { useUser } from "../lib/useUser"
import PageShell from "../components/pageShell"
import ThemePicker from "../components/themePicker"
import { Card } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { PageTitle } from "@/components/ui/page-title"
import { Switch } from "@/components/ui/switch"

/** Instellingen voor dit apparaat: eerst de herinneringen (pushberichten), dan het thema. Was /voorkeuren (redirect in next.config.js). */
const Instellingen: NextPage = () => {
    const { user } = useUser()
    const { isDeviceSubscribed, canRegisterDevice, subscribeDevice, unSubscribeDevice } = useNotifications(user?.id || '')

    const onToggleNotifications = (checked: boolean) => {
        if (checked) {
            subscribeDevice()
        }
        else {
            unSubscribeDevice()
        }
    }

    return (
        <PageShell>
            <PageTitle className="mb-4">Instellingen</PageTitle>


            <Card className="flex min-h-14 items-center p-4">
                {
                    canRegisterDevice ?
                        <div className="flex w-full items-center justify-between gap-3">
                            <Label htmlFor="notifications" className="text-base font-normal">Ontvang herinneringen op dit apparaat</Label>
                            <Switch id="notifications" checked={isDeviceSubscribed} onCheckedChange={onToggleNotifications} />
                        </div> :
                        <p className="m-0">Push berichten zijn niet ondersteund op dit apparaat.</p>
                }
            </Card>

            <div className="mt-4"><ThemePicker /></div>
        </PageShell>
    )
}

export default Instellingen
