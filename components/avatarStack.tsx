import { UserIcon } from "lucide-react"

import { Profiles } from "../lib/DBOTypes"
import { sortByPhotoFirst } from "../lib/sortByPhoto"
import PlayerAvatar from "./playerAvatar"

type AvatarStackProps = { userIds: string[]; profiles: Profiles; count: number; full: boolean; max?: number }

/**
 * Wie er komt in één blik: 4 avatars (spelers met foto eerst, business rule) en een telpil
 * in dezelfde stijl als de datum-chips: alleen het aantal, rood bolletje als het vol is.
 */
const AvatarStack = ({ userIds, profiles, count, full, max = 4 }: AvatarStackProps) => (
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
    <span className="cntpill count-pill inline-flex items-center gap-1 rounded-full bg-black/5 px-2.5 py-[3px] text-[14px] font-semibold whitespace-nowrap dark:bg-muted" aria-label={`${count} aanwezig${full ? ", vol" : ""}`}>
      <UserIcon className="size-3.5" aria-hidden /> {count}
      {full && <i className="dot full-dot" />}
    </span>
  </div>
)

export default AvatarStack
