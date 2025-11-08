import React, { useCallback, useState } from 'react';

interface LoginScreenProps {
  onLogin: (username: string) => void;
}

/**
 * A screen that prompts the user to enter their username.
 * @param onLogin A callback function to be invoked when the user logs in.
 */
const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('');

  /**
   * Handles the form submission.
   * Prevents the default form submission and calls the onLogin callback with the username.
   * @param e The form event.
   */
  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim()) {
      onLogin(username);
    }
  }, [onLogin, username]);

  return (
    <div className="bg-gray-900 min-h-screen w-full flex flex-col items-center justify-center text-white relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-gray-900 via-gray-900 to-purple-900 opacity-50"></div>
      <div className="relative z-10 flex flex-col items-center p-4">
        <h1 className="text-4xl font-bold mb-8">Enter your username</h1>
        <form onSubmit={handleSubmit} className="flex items-center">
          <input
            type="text"
            value={username}
            onChange={e => setUsername(e.target.value)}
            placeholder="Username"
            className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-full py-2 px-6 text-white
            placeholder:gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 transition duration-300"
          />
          <button
            type="submit"
            className="bg-white rounded-full w-10 h-10 flex items-center justify-center text-gray-900 ml-4 transform hover:scale-110 transition duration-300"
            aria-label="Continue"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M14 5l7 7m0 0l-7 7m7-7H3"
              />
            </svg>
          </button>
        </form>
      </div>
    </div>
  );
};

export default LoginScreen;
