import { cmsApi } from "../api/cmsApi";

import type {
  Category,
  CreatePostPayload,
  Post,
  Tag,
  Template,
  UpdatePostPayload,
} from "../types/cms.types";

export const cmsService = {
  async getTemplates(): Promise<Template[]> {
    const response = await cmsApi.getTemplates();
    return response.data.data;
  },

  async getCategories(): Promise<Category[]> {
    const response = await cmsApi.getCategories();
    return response.data.data;
  },

  async getTags(): Promise<Tag[]> {
    const response = await cmsApi.getTags();
    return response.data.data;
  },

  async createPost(payload: CreatePostPayload): Promise<Post> {
    const response = await cmsApi.createPost(payload);
    return response.data.data;
  },

  async updatePost(postId: string, payload: UpdatePostPayload): Promise<Post> {
    const response = await cmsApi.updatePost(postId, payload);
    return response.data.data;
  },

  async publishPost(postId: string): Promise<Post> {
    const response = await cmsApi.publishPost(postId);
    return response.data.data;
  },

  async getPost(postId: string): Promise<Post> {
    const response = await cmsApi.getPost(postId);
    return response.data.data;
  },

  async getMyDrafts(): Promise<Post[]> {
    const response = await cmsApi.getMyDrafts();
    return response.data.data;
  },

  async deletePost(postId: string): Promise<void> {
    await cmsApi.deletePost(postId);
  },

  async getMyPublished(): Promise<Post[]> {
    const response = await cmsApi.getMyPublished();
    return response.data.data;
  },

  async getPublishedPosts(skip = 0, limit = 10, sort="latest"): Promise<Post[]> {
    const response = await cmsApi.getPublishedPosts(skip, limit, sort);
    return response.data.data;
  },

  async getTemplate(templateId: string): Promise<Template> {
    const response = await cmsApi.getTemplate(templateId);
    return response.data.data;
  },

  async unpublishPost(postId: string): Promise<Post> {
    const response = await cmsApi.unpublishPost(postId);
    return response.data.data;
  },
};
