import { Profiles } from "./DBOTypes"

/**
 * Business rule: in de avatar-stapel op de home-widget (kaart Eerstvolgende) staan
 * spelers mét profielfoto eerst, zodat je in één blik herkent wie er komt.
 * Geldt NIET voor de lijsten op de sessiepagina; die houden de volgorde van reageren.
 *
 * Stabiel: binnen "met foto" en "zonder foto" blijft de volgorde van de invoer staan
 * (meestal op responded_at).
 */
export const hasPhoto = (profiles: Profiles, userId: string): boolean => !!profiles[userId]?.profilePic

export function sortByPhotoFirst(userIds: string[], profiles: Profiles): string[] {
  return userIds
    .map((id, index) => ({ id, index, photo: hasPhoto(profiles, id) }))
    .sort((a, b) => Number(b.photo) - Number(a.photo) || a.index - b.index)
    .map(({ id }) => id)
}
