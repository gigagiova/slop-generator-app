import {
  CreateUserRequest,
  CreateUserResponse,
  FeedResponse,
  NextVideoResponse,
  VideoWithChoicesResponse,
  InterestsResponse
} from '../types';

// Base URL for the API - using the production endpoint
const API_BASE_URL = 'https://palle.samu3l.wtf/sito/api';

/**
 * Gets the list of available interests that users can select from.
 * @returns The list of interests.
 */
export const getInterests = async (): Promise<InterestsResponse> => {
  const response = await fetch(`${API_BASE_URL}/interests`);
  if (!response.ok) {
    throw new Error('Failed to get interests');
  }
  return response.json();
};

/**
 * Creates a new user with selected interests.
 * If the user already exists, returns the existing user.
 * @param userData The user data for creation.
 * @returns The response from the user creation endpoint.
 */
export const createUser = async (userData: CreateUserRequest): Promise<CreateUserResponse> => {
  console.log('Creating user with data:', userData);
  
  const response = await fetch(`${API_BASE_URL}/users`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(userData)
  });
  
  console.log('Response status:', response.status);
  
  if (!response.ok) {
    const errorText = await response.text();
    console.error('Error response:', errorText);
    throw new Error(`Failed to create user: ${response.status} - ${errorText}`);
  }
  
  const data = await response.json();
  console.log('API Response:', data);
  
  return data;
};

/**
 * Gets the video feed for a user.
 * Returns an array of root videos (story entries).
 * @param userId The ID of the user.
 * @returns The feed response containing an array of videos.
 */
export const getFeed = async (userId: number): Promise<FeedResponse> => {
  const response = await fetch(`${API_BASE_URL}/users/${userId}/feed`);
  if (!response.ok) {
    throw new Error('Failed to get feed');
  }
  return response.json();
};

/**
 * Gets a video with its available choices.
 * @param videoId The ID of the video.
 * @returns The video with its choices.
 */
export const getVideoWithChoices = async (videoId: number): Promise<VideoWithChoicesResponse> => {
  const response = await fetch(`${API_BASE_URL}/videos/${videoId}/choices`);
  if (!response.ok) {
    throw new Error('Failed to get video with choices');
  }
  return response.json();
};

/**
 * Selects a choice and gets the next video in the story.
 * @param videoId The ID of the current video.
 * @param choiceId The ID of the selected choice.
 * @returns The next video in the story.
 */
export const selectChoice = async (videoId: number, choiceId: number): Promise<NextVideoResponse> => {
  const response = await fetch(`${API_BASE_URL}/videos/${videoId}/next`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ choice_id: choiceId })
  });
  if (!response.ok) {
    throw new Error('Failed to select choice');
  }
  return response.json();
};

/**
 * Gets the direct download URL for a video.
 * This uses the API proxy to avoid CORS issues.
 * @param videoId The ID of the video.
 * @returns The full URL to use as video source.
 */
export const getVideoDownloadUrl = (videoId: number): string => {
  const url = `${API_BASE_URL}/videos/${videoId}/download`;
  console.log('Generated video URL:', url);
  console.log('API_BASE_URL:', API_BASE_URL);
  return url;
};
