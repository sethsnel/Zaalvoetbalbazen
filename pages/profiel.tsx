import { NextPage } from "next"

import PageLoader from "../components/pageLoader"
import UpdateProfile from "../components/updateProfile"
import ThemePicker from "../components/themePicker"
import { useUser } from "../lib/useUser"

const Profiel: NextPage = () => {
    const { user } = useUser()

    return (user?.id) ?
        <UpdateProfile user={user}><ThemePicker /></UpdateProfile> :
        <PageLoader fullscreen={true} />
}

export default Profiel
