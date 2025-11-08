export interface User {
  id: string;
  username: string;
}

export interface Video {
  id: string;
  url: string;
}

export interface CreateUserRequest {
  username: string;
  interestAudio: string; // b64 encoded audio
}

export interface CreateUserResponse {
  taskId: string;
}

export interface FeedResponse {
  url: string | null;
}

export interface NextVideoResponse {
  video_id: string;
}

export interface VideoResponse {
  url: string | null;
}
