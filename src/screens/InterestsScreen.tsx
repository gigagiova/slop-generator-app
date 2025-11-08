import React, { useState } from 'react';
import { Mic } from 'lucide-react';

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
    <div className="bg-gray-900 min-h-screen w-full flex flex-col items-center justify-center text-white relative overflow-hidden">
      {/* Background gradient overlay matching LoginScreen */}
      <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-gray-900 via-gray-900 to-purple-900 opacity-50"></div>
      
      {/* Content container */}
      <div className="relative z-10 flex flex-col items-center p-4 max-w-md">
        {/* Welcome message */}
        <h1 className="text-4xl font-bold mb-4">Welcome {username}!</h1>
        
        {/* Instructions text */}
        <p className="text-center text-gray-300 mb-12">
          Please describe your interests so Mossad can generate content for you.
        </p>
        
        {/* Microphone button with circular design */}
        <button
          onClick={handleMicClick}
          className={`rounded-full w-20 h-20 flex items-center justify-center transform transition-all duration-300 ${
            isRecording
              ? 'bg-red-500 hover:bg-red-600 scale-110'
              : 'bg-white hover:bg-gray-100 hover:scale-110'
          }`}
          aria-label={isRecording ? 'Stop Recording' : 'Start Recording'}
        >
          {/* Show microphone icon when not recording */}
          {!isRecording && (
            <Mic className="w-8 h-8 text-gray-900" />
          )}
          
          {/* Show animated audio bars when recording */}
          {isRecording && (
            <div className="flex items-center gap-1.5 h-full justify-center">
              <div className="bg-white rounded-full w-2 animate-audio-wave-1" />
              <div className="bg-white rounded-full w-2 animate-audio-wave-2" />
              <div className="bg-white rounded-full w-2 animate-audio-wave-3" />
            </div>
          )}
        </button>
        
        {/* Recording status text */}
        <p className="mt-6 text-purple-300 animate-pulse">{isRecording ? 'Recording...' : 'Click to record'}</p>
      </div>
    </div>
  );
};

export default InterestsScreen;
