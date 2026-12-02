import { CountBadge } from "@/components/ui/count-badge"
import { Profiles } from "../lib/DBOTypes"
import { sortByPhotoFirst } from "../lib/sortByPhoto"
import PlayerAvatar from "./playerAvatar"

type AvatarStackProps = { userIds: string[]; profiles: Profiles; count: number; limit: number; max?: number }

/**
 * Wie er komt in één blik: 4 avatars (spelers met foto eerst, business rule) en de teller (CountBadge, overal dezelfde).
 */
const AvatarStack = ({ userIds, profiles, count, limit, max = 4 }: AvatarStackProps) => (
  <div className="flex items-center gap-2">
    {userIds.length > 0 && (
      <span className="stack flex">
        {sortByPhotoFirst(userIds, profiles)
          .slice(0, max)
          .map((id) => (
            <PlayerAvatar
              key={id}
              name={profiles[id]?.name || profiles[id]?.email || ""}
              src={profiles[id]?.profilePic}
              size={26}
              className="-mr-2 border-2 border-card last:mr-0"
            />
          ))}
      </span>
    )}
    <CountBadge count={count} limit={limit} />
  </div>
)

export default AvatarStack
