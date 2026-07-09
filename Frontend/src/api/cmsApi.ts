import axiosInstance from "./axios";

import type {
  ApiResponse,
  Category,
  CreatePostPayload,
  Post,
  Tag,
  Template,
  UpdatePostPayload,
} from "../types/cms.types";

export const cmsApi = {
  getTemplates() {
    return axiosInstance.get<ApiResponse<Template[]>>("/templates/");
  },

  getTemplate(templateId: string) {
    return axiosInstance.get<ApiResponse<Template>>(`/templates/${templateId}`);
  },

  getCategories() {
    return axiosInstance.get<ApiResponse<Category[]>>("/taxonomy/categories");
  },

  getTags() {
    return axiosInstance.get<ApiResponse<Tag[]>>("/taxonomy/tags");
  },

  createPost(data: CreatePostPayload) {
    return axiosInstance.post<ApiResponse<Post>>("/posts", data);
  },

  updatePost(postId: string, data: UpdatePostPayload) {
    return axiosInstance.put<ApiResponse<Post>>(`/posts/${postId}`, data);
  },

  publishPost(postId: string) {
    return axiosInstance.post<ApiResponse<Post>>(`/posts/${postId}/publish`);
  },

  getPost(postId: string) {
    return axiosInstance.get<ApiResponse<Post>>(`/posts/${postId}`);
  },

  getMyDrafts() {
    return axiosInstance.get<ApiResponse<Post[]>>("/posts/my-drafts");
  },

  getMyPublished() {
    return axiosInstance.get<ApiResponse<Post[]>>("/posts/my-published");
  },

  getPublishedPosts(skip=0, limit=10,sort="latest") {
    return axiosInstance.get<ApiResponse<Post[]>>(`/posts/published?skip=${skip}&limit=${limit}&sort=${sort}`);
  },

  deletePost(postId: string) {
    return axiosInstance.delete<ApiResponse<boolean>>(`/posts/${postId}`);
  },

  unpublishPost(postId: string) {
    return axiosInstance.patch<ApiResponse<Post>>(`/posts/${postId}/unpublish`);
  },
};
