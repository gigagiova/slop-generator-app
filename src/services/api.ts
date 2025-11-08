import {
  CreateUserRequest,
  CreateUserResponse,
  FeedResponse,
  NextVideoResponse,
  VideoResponse,
  User,
} from '../types';

const API_BASE_URL = '/api'; // Assuming a proxy is set up for development

/**
 * Checks if a user exists.
 * @param username The username to check.
 * @returns The user object if they exist, otherwise null.
 */
export const checkUserExists = async (username: string): Promise<User | null> => {
  const response = await fetch(`${API_BASE_URL}/users/${username}`);
  if (response.status === 404) {
    return null;
  }
  if (!response.ok) {
    throw new Error('Failed to check user existence');
  }
  return response.json();
};

/**
 * Creates a new user.
 * @param userData The user data for creation.
 * @returns The response from the user creation endpoint.
 */
export const createUser = async (userData: CreateUserRequest): Promise<CreateUserResponse> => {
  const response = await fetch(`${API_BASE_URL}/users`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(userData),
  });
  if (!response.ok) {
    throw new Error('Failed to create user');
  }
  return response.json();
};

/**
 * Gets the video feed for a user.
 * @param userId The ID of the user.
 * @returns The feed response containing a video URL or null.
 */
export const getFeed = async (userId: string): Promise<FeedResponse> => {
  const response = await fetch(`${API_BASE_URL}/users/${userId}/feed`);
  if (!response.ok) {
    throw new Error('Failed to get feed');
  }
  return response.json();
};

/**
 * Requests the next segment of a video.
 * @param videoId The ID of the current video.
 * @param audioPrompt The base64 encoded audio prompt.
 * @returns The response containing the new video ID.
 */
export const getNextVideoSegment = async (videoId: string, audioPrompt: string): Promise<NextVideoResponse> => {
  const response = await fetch(`${API_BASE_URL}/videos/${videoId}/next`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ audioPrompt }), // Assuming the API expects this body
  });
  if (!response.ok) {
    throw new Error('Failed to get next video segment');
  }
  return response.json();
};

/**
 * Gets the details of a specific video.
 * @param videoId The ID of the video to retrieve.
 * @returns The video response containing a URL or null.
 */
export const getVideo = async (videoId: string): Promise<VideoResponse> => {
  const response = await fetch(`${API_BASE_URL}/videos/${videoId}`);
  if (!response.ok) {
    throw new Error('Failed to get video');
  }
  return response.json();
};

/**
 * Polls a function until it returns a truthy value for the 'url' property.
 * @param pollingFunction The function to call repeatedly.
 * @param interval The interval in milliseconds between polls.
 * @param timeout The maximum time in milliseconds to poll.
 * @returns A promise that resolves with the response containing the URL.
 */
export const pollForVideo = async <T extends { url: string | null }>(
  pollingFunction: () => Promise<T>,
  interval = 2000,
  timeout = 60000
): Promise<T> => {
  const startTime = Date.now();

  const poll = async (resolve: (value: T) => void, reject: (reason?: any) => void) => {
    if (Date.now() - startTime > timeout) {
      return reject(new Error('Polling timed out'));
    }

    try {
      const result = await pollingFunction();
      if (result.url) {
        return resolve(result);
      } else {
        setTimeout(() => poll(resolve, reject), interval);
      }
    } catch (error) {
      return reject(error);
    }
  };

  return new Promise(poll);
};
