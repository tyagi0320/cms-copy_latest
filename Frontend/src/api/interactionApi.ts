import axiosInstance from "./axios";

import type { ApiResponse, Comment, LikeResponse } from "../types/interaction.types";

export const interactionApi = {
  getComments(postId: string, skip=0, limit=20) {
    return axiosInstance.get<ApiResponse<Comment[]>>(
      `/interactions/posts/${postId}/comments?skip=${skip}&limit=${limit}`,
    );
  },

  addComment(postId: string, content: string) {
    return axiosInstance.post<ApiResponse<Comment>>(
      `/interactions/posts/${postId}/comments`,
      {
        content,
      },
    );
  },

   deleteComment(commentId: string) {
    return axiosInstance.delete(
      `/interactions/comments/${commentId}`,
    );
  },

  toggleLike(postId: string) {
    return axiosInstance.post<ApiResponse<LikeResponse>>(
      "/interactions/likes/toggle",
      {
        post_id: postId,
      },
    );
  },
};
