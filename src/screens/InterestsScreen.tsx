import React, { useState, useEffect } from 'react';
import { getInterests } from '../services/api';

interface InterestsScreenProps {
  username: string;
  onComplete: (selectedInterests: string[]) => void;
}

/**
 * A screen that prompts the user to select their interests from a list.
 * @param username The username of the current user.
 * @param onComplete A callback function to be invoked when interests are selected.
 */
const InterestsScreen: React.FC<InterestsScreenProps> = ({ username, onComplete }) => {
  const [availableInterests, setAvailableInterests] = useState<string[]>([]);
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load available interests on mount
  useEffect(() => {
    const loadInterests = async () => {
      try {
        const response = await getInterests();
        setAvailableInterests(response.interests);
        setLoading(false);
      } catch (err) {
        console.error('Failed to load interests:', err);
        setError('Failed to load interests. Please try again.');
        setLoading(false);
      }
    };
    
    loadInterests();
  }, []);

  /**
   * Toggles the selection of an interest.
   * @param interest The interest to toggle.
   */
  const toggleInterest = (interest: string) => {
    if (selectedInterests.includes(interest)) {
      setSelectedInterests(selectedInterests.filter(i => i !== interest));
    } else {
      setSelectedInterests([...selectedInterests, interest]);
    }
  };

  /**
   * Handles the continue button click.
   * Requires at least 2 interests to be selected.
   */
  const handleContinue = () => {
    if (selectedInterests.length >= 2) {
      onComplete(selectedInterests);
    }
  };

  return (
    <div className="bg-gray-900 min-h-screen w-full flex flex-col items-center justify-center text-white relative overflow-hidden">
      {/* Background gradient overlay matching LoginScreen */}
      <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-gray-900 via-gray-900 to-purple-900 opacity-50"></div>
      
      {/* Content container */}
      <div className="relative z-10 flex flex-col items-center p-4 max-w-2xl w-full">
        {/* Welcome message */}
        <h1 className="text-4xl font-bold mb-4">Welcome {username}!</h1>
        
        {/* Instructions text */}
        <p className="text-center text-gray-300 mb-8">
          Select at least 2 interests so that Mossad can get to know you better.
        </p>
        
        {/* Loading state */}
        {loading && (
          <div className="text-purple-300 animate-pulse">Loading interests...</div>
        )}
        
        {/* Error state */}
        {error && (
          <div className="text-red-400 mb-4">{error}</div>
        )}
        
        {/* Interests grid */}
        {!loading && !error && (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8 w-full">
              {availableInterests.map((interest) => (
                <button
                  key={interest}
                  onClick={() => toggleInterest(interest)}
                  className={`px-6 py-3 rounded-lg font-medium text-sm capitalize
                    transition-all duration-200 transform hover:scale-105
                    ${
                      selectedInterests.includes(interest)
                        ? 'bg-purple-600 text-white border-2 border-purple-400 shadow-lg'
                        : 'bg-white/10 text-gray-300 border-2 border-white/20 hover:bg-white/20'
                    }`}
                >
                  {interest}
                </button>
              ))}
            </div>
            
            {/* Selected count indicator */}
            <p className="text-sm text-gray-400 mb-4">
              {selectedInterests.length} selected {selectedInterests.length < 2 && `(minimum 2 required)`}
            </p>
            
            {/* Continue button */}
            <button
              onClick={handleContinue}
              disabled={selectedInterests.length < 2}
              className={`px-8 py-3 rounded-full font-semibold text-lg
                transform transition-all duration-300
                ${
                  selectedInterests.length >= 2
                    ? 'bg-white text-gray-900 hover:scale-110 hover:shadow-xl cursor-pointer'
                    : 'bg-gray-600 text-gray-400 cursor-not-allowed opacity-50'
                }`}
            >
              Continue
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default InterestsScreen;
