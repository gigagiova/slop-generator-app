// User-related types
export interface User {
  id: number;
  username: string;
  interest_string: string;
  created_at: string;
}

// Video-related types
export interface Video {
  id: number;
  link: string;
  prompt: string;
  created_at: string;
  duration: number;
  previous_video_id: number | null;
}

// Choice-related types
export interface Choice {
  id: number;
  choice_text: string;
  choice_order: number;
  video_ready: boolean;
  child_video_id: number;
}

// API Request types
export interface CreateUserRequest {
  username: string;
  interests: string[];
}

// API Response types
export interface CreateUserResponse {
  status: 'success' | 'exists';
  message: string;
  user: User;
  user_id: number;
}

export interface InterestsResponse {
  interests: string[];
}

export interface FeedResponse {
  videos: Video[];
  generating_new: boolean;
}

export interface VideoWithChoicesResponse {
  video: Video;
  choices: Choice[];
}

export interface NextVideoResponse {
  video_id: number;
  video: Video;
}
