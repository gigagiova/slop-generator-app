import React, { useCallback, useMemo, useState, useEffect } from 'react';
import LoginScreen from './screens/LoginScreen';
import InterestsScreen from './screens/InterestsScreen';
import VideoFeedScreen from './screens/VideoFeedScreen';
import { createUser } from './services/api';
import { User } from './types';

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [username, setUsername] = useState<string>('');
  const [showInterestsScreen, setShowInterestsScreen] = useState(false);

  // Load user from localStorage on mount
  useEffect(() => {
    const storedUserId = localStorage.getItem('user_id');
    const storedUsername = localStorage.getItem('username');
    const storedInterests = localStorage.getItem('interests');
    
    if (storedUserId && storedUsername && storedInterests) {
      setUser({
        id: parseInt(storedUserId),
        username: storedUsername,
        interest_string: storedInterests,
        created_at: ''
      });
    }
  }, []);

  /**
   * Handles the login process.
   * Just captures the username and shows the interests screen.
   * The user will be created after selecting interests.
   * @param username The username entered by the user.
   */
  const handleLogin = useCallback(async (username: string) => {
    setUsername(username);
    setShowInterestsScreen(true);
  }, []);

  /**
   * Handles the completion of the interests selection.
   * Creates a new user with the provided username and selected interests.
   * @param selectedInterests The array of selected interests.
   */
  const handleInterestsComplete = useCallback(async (selectedInterests: string[]) => {
    try {
      // Create user with username and selected interests
      const response = await createUser({ 
        username: "pippo",
        interests: selectedInterests 
      });
      
      console.log('Create user response:', response);
      
      // Check if response has the expected structure
      if (!response || !response.user_id) {
        console.error('Invalid response structure:', response);
        throw new Error('Invalid response from server. Please check console for details.');
      }
      
      // Save user data locally
      localStorage.setItem('user_id', response.user_id.toString());
      setUser({
        id: response.user_id,
        username: username,
        interest_string: "geirge",
        created_at: "droyd"
      });
      // Set user state to show video feed
      setShowInterestsScreen(false);
    } catch (error) {
      console.error('Failed to create user:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to create user. Please try again.';
      alert(errorMessage);
    }
  }, [username]);

  /**
   * Renders the main content of the application based on the current state.
   * - If the user is logged in, it shows a welcome message (placeholder for the video feed).
   * - If the interests screen should be shown, it renders the InterestsScreen component.
   * - Otherwise, it renders the LoginScreen component.
   */
  const memoizedContent = useMemo(() => {
    if (user) return <VideoFeedScreen user={user} />; // Show VideoFeedScreen when user is logged in
    if (showInterestsScreen) return <InterestsScreen username={username} onComplete={handleInterestsComplete} />;
    return <LoginScreen onLogin={handleLogin} />;
  }, [user, showInterestsScreen, username, handleInterestsComplete, handleLogin]);

  return (
    <div className="App">
      {user ? (
        // For VideoFeedScreen, render without any wrapper to allow full-screen experience
        memoizedContent
      ) : (
        // For Login and Interests screens, use the centered header wrapper
        <header className="bg-gray-900 min-h-screen flex flex-col items-center justify-center text-white">
          {memoizedContent}
        </header>
      )}
    </div>
  )
}

export default App;
