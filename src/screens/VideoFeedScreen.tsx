import React, { useState, useRef, useEffect } from 'react';
import { User, Video, Choice } from '../types';
import { getFeed, getVideoWithChoices, selectChoice, getVideoDownloadUrl } from '../services/api';

interface VideoFeedScreenProps {
  user: User;
}

/**
 * A TikTok-like video feed screen with interactive storyline choices.
 * When a video ends, the user can choose between different paths to continue the story.
 * @param user The current user.
 */
const VideoFeedScreen: React.FC<VideoFeedScreenProps> = ({ user }) => {
  const [feedVideos, setFeedVideos] = useState<Video[]>([]);
  const [currentFeedIndex, setCurrentFeedIndex] = useState<number>(0);
  const [currentVideo, setCurrentVideo] = useState<Video | null>(null);
  const [currentChoices, setCurrentChoices] = useState<Choice[]>([]);
  const [showChoices, setShowChoices] = useState(false);
  const [loading, setLoading] = useState(true);
  const [videoLoading, setVideoLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const isScrollingRef = useRef<boolean>(false);
  const touchStartY = useRef<number>(0);

  // Load the user's feed on mount
  useEffect(() => {
    const loadFeed = async () => {
      try {
        setLoading(true);
        const response = await getFeed(user.id);
        
        if (response.videos.length === 0) {
          setError('No videos available in your feed.');
          setLoading(false);
          return;
        }
        
        setFeedVideos([...response.videos, ...response.videos, ...response.videos, ...response.videos, ...response.videos, ...response.videos, ...response.videos]);
        // Load the first video from the feed
        await loadVideo(response.videos[0].id);
        setLoading(false);
      } catch (err) {
        console.error('Failed to load feed:', err);
        setError('Failed to load feed. Please try again.');
        setLoading(false);
      }
    };

    loadFeed();
  }, [user.id]);

  // Handle scroll navigation through feed videos
  useEffect(() => {
    if (feedVideos.length === 0) return;

    // Navigate to a specific index in the feed
    const navigateToIndex = (newIndex: number) => {
      // Use ref for synchronous check to prevent race conditions
      if (newIndex >= 0 && newIndex < feedVideos.length && !isScrollingRef.current) {
        isScrollingRef.current = true;
        setCurrentFeedIndex(newIndex);
        setShowChoices(false);
        loadVideo(feedVideos[newIndex].id).finally(() => {
          setTimeout(() => {
            isScrollingRef.current = false;
          }, 800);
        });
      }
    };

    // Handle wheel events for desktop scrolling with debouncing
    const handleWheel = (e: WheelEvent) => {
      // Prevent default scroll behavior
      e.preventDefault();
      
      // Ignore if already scrolling (synchronous check)
      if (isScrollingRef.current) return;

      if (e.deltaY > 0) {
        // Scroll down - next video
        navigateToIndex(currentFeedIndex + 1);
      } else if (e.deltaY < 0) {
        // Scroll up - previous video
        navigateToIndex(currentFeedIndex - 1);
      }
    };

    // Handle touch events for mobile swiping
    const handleTouchStart = (e: TouchEvent) => {
      touchStartY.current = e.touches[0].clientY;
    };

    const handleTouchEnd = (e: TouchEvent) => {
      // Synchronous check to prevent double-firing
      if (isScrollingRef.current) return;

      const touchEndY = e.changedTouches[0].clientY;
      const diff = touchStartY.current - touchEndY;

      // Swipe up (scroll down) - next video
      if (diff > 50) {
        navigateToIndex(currentFeedIndex + 1);
      }
      // Swipe down (scroll up) - previous video
      else if (diff < -50) {
        navigateToIndex(currentFeedIndex - 1);
      }
    };

    // Use passive: false to allow preventDefault
    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('touchstart', handleTouchStart);
    window.addEventListener('touchend', handleTouchEnd);

    return () => {
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, [currentFeedIndex, feedVideos]);

  /**
   * Loads a specific video and its choices from the API
   * @param videoId The ID of the video to load
   */
  const loadVideo = async (videoId: number) => {
    try {
      setVideoLoading(true);
      const response = await getVideoWithChoices(videoId);
      setCurrentVideo(response.video);
      setCurrentChoices(response.choices);
      setShowChoices(false);
      console.log('Loaded video:', response.video);
      console.log('Video URL will be:', getVideoDownloadUrl(response.video.id));
    } catch (err) {
      console.error('Failed to load video:', err);
      setError('Failed to load video. Please try again.');
      setVideoLoading(false);
    }
  };

  /**
   * Handles when the video ends - shows choice buttons if available
   * or indicates story completion if no choices remain
   */
  const handleVideoEnd = () => {
    if (currentChoices && currentChoices.length > 0) {
      setShowChoices(true);
    } else {
      // Story ended, show completion message
      setShowChoices(true);
    }
  };

  /**
   * Handles when a choice is selected - navigates to the chosen video
   * @param choiceId The ID of the choice selected
   */
  const handleChoiceSelect = async (choiceId: number) => {
    if (!currentVideo) return;

    try {
      setShowChoices(false);
      
      // Select the choice and get the next video
      const response = await selectChoice(currentVideo.id, choiceId);
      
      // Load the next video and its choices
      await loadVideo(response.video_id);
      
      // Reset and play the new video
      if (videoRef.current) {
        videoRef.current.currentTime = 0;
        videoRef.current.play().catch(error => {
          console.error('Error playing video:', error);
        });
      }
    } catch (err) {
      console.error('Failed to select choice:', err);
      setError('Failed to load next video. Please try again.');
    }
  };

  /**
   * Handles returning to the feed after a story ends
   * Moves to the next video in the feed
   */
  const handleReturnToFeed = () => {
    const nextIndex = currentFeedIndex + 1;
    
    if (nextIndex < feedVideos.length) {
      setCurrentFeedIndex(nextIndex);
      loadVideo(feedVideos[nextIndex].id);
    } else {
      // No more videos in feed
      setError('You have reached the end of your feed!');
    }
  };

  // Show loading state
  if (loading) {
    return (
      <div className="fixed inset-0 w-screen h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-white text-xl animate-pulse">Loading your feed...</div>
      </div>
    );
  }

  // Show error state
  if (error || !currentVideo) {
    return (
      <div className="fixed inset-0 w-screen h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center p-8">
          <div className="text-red-400 text-xl mb-4">{error || 'No video available'}</div>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-3 bg-purple-600 text-white rounded-full hover:bg-purple-700 transition"
          >
            Reload
          </button>
        </div>
      </div>
    );
  }

  /**
   * Handles logout - clears localStorage and reloads the page
   */
  const handleLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) {
      localStorage.clear();
      window.location.reload();
    }
  };

  return (
    <div className="fixed inset-0 w-screen bg-black overflow-hidden" style={{ height: '100dvh' }}>


      {/* Full-screen video player - covers entire screen on mobile */}
      <video
        ref={videoRef}
        src={getVideoDownloadUrl(currentVideo.id)}
        className="absolute inset-0 w-full h-full object-cover"
        autoPlay
        playsInline
        muted={false}
        onEnded={handleVideoEnd}
        onError={(e) => {
          console.error('Video error:', e);
          console.error('Video URL:', getVideoDownloadUrl(currentVideo.id));
          console.error('Video element error:', videoRef.current?.error);
          setError(`Failed to load video: ${videoRef.current?.error?.message || 'Unknown error'}`);
          setVideoLoading(false);
        }}
        onLoadStart={() => {
          console.log('Video loading started');
          setVideoLoading(true);
        }}
        onLoadedData={() => {
          console.log('Video data loaded');
          setVideoLoading(false);
        }}
        onCanPlay={() => console.log('Video can play')}
      />

      {/* Video loading indicator */}
      {videoLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/80 z-20">
          <div className="text-white text-xl animate-pulse">Loading video...</div>
        </div>
      )}

      {/* Dark overlay when choices are displayed */}
      {showChoices && (
        <div 
          className="absolute inset-0 bg-black transition-opacity duration-500"
          style={{ opacity: 0.6 }}
        />
      )}

      {/* Choice buttons overlay - only show when video ends and choices are available */}
      {showChoices && currentChoices.length > 0 && (
        <div className="absolute bottom-32 left-0 right-0 flex flex-col items-center pb-8 px-6 z-10">
          {/* Pulsating prompt text with light shimmer */}
          <p className="shimmer-text text-sm font-medium mb-4 tracking-wide">
            Choose your path
          </p>
          
          {/* Glassmorphic choice buttons */}
          <div className="w-full max-w-md space-y-4">
            {currentChoices.map((choice) => (
              <button
                key={choice.id}
                onClick={() => handleChoiceSelect(choice.id)}
                className="w-full px-6 py-3 text-white text-lg font-semibold rounded-full
                         backdrop-blur-md bg-white bg-opacity-10
                         border border-white border-opacity-30
                         shadow-xl
                         hover:bg-opacity-30 hover:scale-105
                         active:scale-95
                         transition-all duration-200
                         transform"
                style={{
                  boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.3)'
                }}
              >
                {choice.choice_text}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Story complete overlay - show when video ends and no choices remain */}
      {showChoices && currentChoices.length === 0 && (
        <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
          <div className="text-center p-8 backdrop-blur-md bg-white/10 rounded-2xl border border-white/20">
            <h2 className="text-white text-3xl font-bold mb-4">Story Complete!</h2>
            <p className="text-gray-300 mb-6">
              You've reached the end of this story.
            </p>
            <button
              onClick={handleReturnToFeed}
              className="px-8 py-3 bg-white text-gray-900 rounded-full font-semibold
                       hover:scale-110 hover:shadow-xl transition-all duration-300"
            >
              Next Story
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default VideoFeedScreen;
