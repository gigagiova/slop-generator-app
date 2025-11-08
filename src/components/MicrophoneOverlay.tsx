import React, { useState } from 'react';

interface MicrophoneOverlayProps {
  onRecord: (audioPrompt: string) => void;
}

/**
 * A component that displays a microphone icon as an overlay.
 * When clicked, it simulates audio recording and invokes a callback with the mock audio data.
 * @param onRecord A callback function to be invoked when a recording is completed.
 */
const MicrophoneOverlay: React.FC<MicrophoneOverlayProps> = ({ onRecord }) => {
  const [isRecording, setIsRecording] = useState(false);

  /**
   * Handles the click event on the microphone button.
   * Toggles the recording state. When stopping, it calls the onRecord callback with mock data.
   */
  const handleMicClick = () => {
    if (isRecording) {
      // In a real app, you would stop the recording and get the audio data.
      onRecord('mock-b64-audio-for-next-segment');
    }
    setIsRecording(!isRecording);
  };

  return (
    <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }}>
      <button onClick={handleMicClick}>
        {isRecording ? 'Stop' : '🎤'}
      </button>
      {isRecording && <p>Recording prompt...</p>}
    </div>
  );
};

export default MicrophoneOverlay;
