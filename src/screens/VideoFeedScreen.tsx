import React, { useState, useEffect } from 'react';
import { User, Video as VideoType } from '../types';
import { getFeed, pollForVideo, getNextVideoSegment, getVideo } from '../services/api';
import MicrophoneOverlay from '../components/MicrophoneOverlay';

interface VideoFeedScreenProps {
  user: User;
}

/**
 * A screen that displays a TikTok-like video feed for the given user.
 * It polls for new videos, allows recording prompts for subsequent video segments,
 * and allows the user to navigate to the next video.
 * @param user The current user.
 */
const VideoFeedScreen: React.FC<VideoFeedScreenProps> = ({ user }) => {
  const [video, setVideo] = useState<VideoType | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showMic, setShowMic] = useState(false);

  /**
   * Fetches the next video from the main feed.
   */
  const fetchNextVideo = async () => {
    setIsLoading(true);
    setShowMic(false);
    try {
      const feedVideo = await pollForVideo(() => getFeed(user.id));
      if (feedVideo.url) {
        setVideo({ id: 'some-id', url: feedVideo.url }); // This ID should come from the API
      }
    } catch (error) {
      console.error('Failed to fetch video:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchNextVideo();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.id]);

  /**
   * Handles the recording of a prompt for the next video segment.
   * @param audioPrompt The base64 encoded audio prompt.
   */
  const handleRecord = async (audioPrompt: string) => {
    if (!video) return;

    setIsLoading(true);
    setShowMic(false);

    try {
      const nextVideoResponse = await getNextVideoSegment(video.id, audioPrompt);
      const newVideo = await pollForVideo(() => getVideo(nextVideoResponse.video_id));
      if (newVideo.url) {
        setVideo({ id: nextVideoResponse.video_id, url: newVideo.url });
      }
    } catch (error) {
      console.error('Failed to get next video segment:', error);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Renders the video player and microphone overlay.
   */
  const renderVideo = () => {
    if (isLoading) {
      return <p>Loading video...</p>;
    }

    if (video) {
      return (
        <div style={{ position: 'relative' }}>
          <video
            src={video.url}
            autoPlay
            controls
            onEnded={() => setShowMic(true)}
            style={{ width: '100%', maxWidth: '400px' }}
          />
          {showMic && <MicrophoneOverlay onRecord={handleRecord} />}
        </div>
      );
    }

    return <p>No video available.</p>;
  };

  return (
    <div>
      {renderVideo()}
      <button onClick={fetchNextVideo} disabled={isLoading}>
        Next Video in Feed
      </button>
    </div>
  );
};

export default VideoFeedScreen;
