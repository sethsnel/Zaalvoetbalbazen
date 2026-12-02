import { NextPage } from "next"

import PageLoader from "../components/pageLoader"
import UpdatePassword from "../components/updatePassword"
import { useUser } from "../lib/useUser"

const WachtwoordWijzigen: NextPage = () => {
    const { user } = useUser()

    return (user?.id) ?
        <UpdatePassword user={user} /> :
        <PageLoader fullscreen={true} />
}

export default WachtwoordWijzigen
