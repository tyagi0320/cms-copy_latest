export interface TemplateLimits {
  max_sections: number;
  max_columns_per_section: number;
  max_blocks_per_column: number;
}

export interface TemplateSchema {
  allowed_blocks: string[];
  limits: TemplateLimits;
}

export interface Template {
  id: string;
  name: string;
  schema: TemplateSchema;
}

export interface Category {
  id: string;
  name: string;
}

export interface Tag {
  id: string;
  name: string;
}

export type BlockType =
  | "text"
  | "image"
  | "video";

export interface Block {
  id: string;
  type: BlockType;
  data: Record<string, any>;
}

export interface ColumnData {
  id: string;
  blocks: Block[];
}

export interface SectionData {
  columns: ColumnData[];
}

export interface Section {
  id: string;
  type: "section";
  data: SectionData;
}

export interface Post {
  id: string;
  title: string;
  content: Section[];
  status: "draft" | "published";
  author_id: string;
  template_id: string;
  categories: Category[];
  tags: Tag[];
  published_at: string | null;
  created_at: string;
  updated_at: string;
  is_deleted: boolean;

  author_name: string;
  author_avatar_url?: string| null;
  author_avatar_id?: string| null;
  like_count?:number;
  comment_count?:number;
  is_liked_by_me?:boolean

}

export interface CreatePostPayload {
  title: string;
  content: Section[];
  template_id: string;
  category_ids: string[];
  tag_names: string[];
}

export interface UpdatePostPayload {
  title?: string;
  content?: Section[];
  status?: "draft" | "published";
  category_ids?: string[];
  tag_names?: string[];
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message: string;
}

