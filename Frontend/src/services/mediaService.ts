import { mediaApi } from "../api/mediaApi";

export const mediaService = {
  async uploadMedia(postId: string, file: File) {
    const formData = new FormData();

    formData.append("post_id", postId);
    formData.append("file", file);
    const response = await mediaApi.uploadMedia(formData);

    return response.data;
  },

  async getMyMedia() {
    const response = await mediaApi.getMyMedia();

    return response.data;
  },

  async deleteMedia(mediaId: string) {
    await mediaApi.deleteMedia(mediaId);
  },

  async updateMedia(mediaId: string, file: File) {
    const formData = new FormData();
    formData.append("file", file);

    const response = await mediaApi.updateMedia(mediaId, formData);

    return response.data;
  },
};
