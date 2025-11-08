import React, { useState } from 'react';

interface InterestsScreenProps {
  username: string;
  onComplete: (interestAudio: string) => void;
}

/**
 * A screen that prompts the user to describe their interests using their voice.
 * @param username The username of the current user.
 * @param onComplete A callback function to be invoked when the audio recording is complete.
 */
const InterestsScreen: React.FC<InterestsScreenProps> = ({ username, onComplete }) => {
  const [isRecording, setIsRecording] = useState(false);

  /**
   * Handles the microphone button click.
   * Toggles the recording state and, if stopping the recording, calls the onComplete callback
   * with a mock base64 encoded string.
   */
  const handleMicClick = () => {
    if (isRecording) {
      // For now, we'll just simulate a recording and return a mock base64 string.
      // In a real application, you would handle the audio recording and encoding here.
      onComplete('mock-b64-audio-string');
    }
    setIsRecording(!isRecording);
  };

  return (
    <div>
      <h1>Welcome, {username}!</h1>
      <p>Please describe your interests so we can generate content for you.</p>
      <button onClick={handleMicClick}>
        {isRecording ? 'Stop Recording' : 'Start Recording'}
      </button>
      {isRecording && <p>Recording...</p>}
    </div>
  );
};

export default InterestsScreen;
