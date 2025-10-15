
import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { extractVideoId } from '../utils/youtubeUtils';
import { PlayIcon } from './icons/PlayIcon';

const HomePage: React.FC = () => {
  const [url, setUrl] = useState('');
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleSubmit = useCallback((e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    if (!url.trim()) {
      setError('Please paste a YouTube URL.');
      return;
    }
    const videoId = extractVideoId(url);
    if (videoId) {
      navigate(`/view/${videoId}`);
    } else {
      setError('Invalid YouTube URL. Please check the URL and try again.');
    }
  }, [url, navigate]);

  return (
    <div className="flex-grow flex flex-col items-center justify-center text-center">
      <div className="w-full max-w-xl p-6 md:p-8 bg-gray-800 rounded-xl shadow-2xl space-y-6">
        <h1 className="text-3xl sm:text-4xl font-bold text-red-500">FocusTube</h1>
        <p className="text-gray-300 text-sm sm:text-base">
          Paste a YouTube video or live stream URL for an immersive, distraction-free viewing experience.
        </p>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="youtube-url" className="sr-only">YouTube URL</label>
            <input
              id="youtube-url"
              type="text"
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                if (error) setError(null); // Clear error on new input
              }}
              placeholder="Paste any YouTube video or live stream URL"
              className="w-full px-4 py-3 bg-gray-700 text-gray-100 border border-gray-600 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition-shadow placeholder-gray-500"
              aria-describedby={error ? "url-error" : undefined}
            />
          </div>
          {error && (
            <p id="url-error" className="text-red-400 text-sm text-left px-1">
              {error}
            </p>
          )}
          <button
            type="submit"
            className="w-full flex items-center justify-center px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 focus:ring-offset-gray-800 transition-colors duration-150 group"
          >
            <PlayIcon className="w-5 h-5 mr-2 group-hover:scale-110 transition-transform" />
            Watch Large
          </button>
        </form>
      </div>
       <p className="mt-8 text-xs text-gray-500">
          Tip: You can also bookmark or share the URL of a video once it's playing.
        </p>
    </div>
  );
};

export default HomePage;