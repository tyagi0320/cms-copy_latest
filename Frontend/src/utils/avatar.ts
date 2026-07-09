import { avatarMap } from "../types/avatar.types";
export const getAvatarUrl = (profile: any) => {
  if (profile?.avatar_url) {
    return profile.avatar_url;
  }

  if (profile?.avatar_id) {
    return avatarMap[
      profile.avatar_id as keyof typeof avatarMap
    ];
  }

  return undefined;
};