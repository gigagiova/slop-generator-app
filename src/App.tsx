import React, { useCallback, useMemo, useState } from 'react';
import LoginScreen from './screens/LoginScreen';
import InterestsScreen from './screens/InterestsScreen';
import VideoFeedScreen from './screens/VideoFeedScreen'; // Import VideoFeedScreen
import { checkUserExists, createUser } from './services/api';
import { User } from './types';

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [username, setUsername] = useState<string>('gigagiova');
  const [showInterestsScreen, setShowInterestsScreen] = useState(true);

  /**
   * Handles the login process.
   * Checks if the user exists. If so, sets the user.
   * Otherwise, prepares to show the interests screen.
   * @param username The username entered by the user.
   */
  const handleLogin = useCallback(async (username: string) => {
    try {
      const existingUser = await checkUserExists(username);
      if (existingUser) {
        setUser(existingUser);
      } else {
        setUsername(username);
        setShowInterestsScreen(true);
      }
    } catch (error) {
      console.error('Login failed:', error);
      // Here you might want to show an error message to the user
    }
  }, []);

  /**
   * Handles the completion of the interests recording.
   * Creates a new user with the provided username and audio data.
   * @param interestAudio The base64 encoded audio of the user's interests.
   */
  const handleInterestsComplete = useCallback(async (interestAudio: string) => {
    try {
      // Since createUser returns a taskId, we can't set the user object directly.
      // For this example, we'll assume the user is created and we could
      // potentially poll for the user object or receive it via another mechanism.
      // For now, let's just simulate the user being "logged in" by setting a mock user object.
      await createUser({ username, interestAudio });
      setUser({ id: 'temp-id', username }); // Mock user object
      setShowInterestsScreen(false);
    } catch (error) {
      console.error('Failed to create user:', error);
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
      <header className="bg-gray-900 min-h-screen flex flex-col items-center justify-center text-white">
        {memoizedContent}
      </header>
    </div>
  )
}

export default App;
