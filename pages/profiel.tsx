import { NextPage } from "next"

import PageLoader from "../components/pageLoader"
import UpdateProfile from "../components/updateProfile"
import { useUser } from "../lib/useUser"

const Profiel: NextPage = () => {
    const { user } = useUser()

    return (user?.id) ?
        <UpdateProfile user={user} /> :
        <PageLoader fullscreen={true} />
}

export default Profiel
