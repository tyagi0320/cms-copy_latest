export interface UserSummary {
  id: string;
  name: string;
  avatar_url?: string | null;
  avatar_id?: string | null;
}

export interface Comment {
  id: string;
  content: string;
  post_id: string;
  user_id: string;
  user_detail: UserSummary | null;
  created_at: string;
}

export interface LikeResponse {
  post_id: string;
  total_likes: number;
  is_liked_by_me: boolean;
} 

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message: string;
}