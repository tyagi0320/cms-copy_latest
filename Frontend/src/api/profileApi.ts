import axiosInstance from "./axios";

export const profileApi = {
  updateAvatar(payload: { avatar_id?: string; avatar_url?: string }) {
    return axiosInstance.patch("/auth/avatar", payload);
  },

  uploadAvatar(formData: FormData) {
    return axiosInstance.post("/auth/avatar/upload", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
  },
};
