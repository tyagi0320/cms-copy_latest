import { profileApi } from "../api/profileApi";

export const profileService = {
  updateAvatar: async (
    payload: {
      avatar_id?: string;
      avatar_url?: string;
    }
  ) => {
    const response =
      await profileApi.updateAvatar(
        payload
      );

    return response.data;
  },
};