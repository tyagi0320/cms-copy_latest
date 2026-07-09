import { interactionApi } from "../api/interactionApi";

export const interactionService = {
  async getComments(postId: string) {
    const response = await interactionApi.getComments(postId);

    return response.data.data;
  },

  async addComment(postId: string, content: string) {
    const response = await interactionApi.addComment(postId, content);

    return response.data.data;
  },

  async deleteComment(commentId: string) {
    await interactionApi.deleteComment(commentId);
  },


  async toggleLike(postId: string) {
    const response = await interactionApi.toggleLike(postId);

    return response.data.data;
  },
};
