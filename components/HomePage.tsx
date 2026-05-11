import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { extractVideoId } from '../utils/youtubeUtils';
import { Play } from 'lucide-react';
import { BrandIcon } from './icons/BrandIcon';

const HomePage: React.FC = () => {
  const [url, setUrl] = useState('');
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleSubmit = useCallback((e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const trimmedUrl = url.trim();
    if (!trimmedUrl) {
      setError('Please paste a YouTube URL.');
      return;
    }
    
    // Attempt extraction
    const videoId = extractVideoId(trimmedUrl);
    
    if (videoId) {
      navigate(`/view/${videoId}`);
    } else {
      setError('Invalid URL. Please use a full YouTube link or Short link.');
    }
  }, [url, navigate]);

  return (
    <div className="flex-grow flex flex-col items-center justify-center text-center px-6 mt-[-8vh]">
      <div className="w-full space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
        
        {/* Mobile App Branding Logo */}
        <div className="flex flex-col items-center justify-center space-y-3">
          <div className="w-20 h-20 bg-red-600/10 rounded-3xl flex items-center justify-center shadow-[0_0_40px_-10px_rgba(220,38,38,0.3)] border border-red-500/20">
            <BrandIcon className="w-10 h-10 text-red-500" />
          </div>
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-br from-gray-900 to-gray-600 dark:from-white dark:to-gray-400 bg-clip-text text-transparent tracking-tight">FocusTube</h1>
            <p className="text-gray-500 dark:text-gray-400 text-sm mt-1 font-medium tracking-wide">Distraction-free viewing</p>
          </div>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative group">
            <input
              id="youtube-url"
              type="url"
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Paste YouTube Link..."
              className={`w-full px-5 py-4 bg-white dark:bg-gray-900 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 rounded-2xl focus:outline-none transition-all shadow-inner border
                ${error ? 'border-red-500/50 focus:border-red-500' : 'border-gray-200 dark:border-gray-800 focus:border-red-500/50'}
              `}
              autoComplete="off"
            />
          </div>
          
          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-600 dark:text-red-400 text-sm text-left font-medium animate-in slide-in-from-top-2">
              {error}
            </div>
          )}
          
          <button
            type="submit"
            className="w-full flex items-center justify-center px-6 py-4 bg-red-600 hover:bg-red-500 text-white font-semibold rounded-2xl shadow-[0_0_20px_-5px_rgba(220,38,38,0.4)] transition-all active:scale-[0.98]"
          >
            <Play className="w-5 h-5 mr-2 fill-current" />
            Watch Now
          </button>
        </form>

        <div className="pt-6 border-t border-gray-200 dark:border-gray-800/50">
          <p className="text-xs text-gray-400 dark:text-gray-500 font-medium">
            Supports Standard, Shorts, & Live Streams
          </p>
        </div>
      </div>
    </div>
  );
};

export default HomePage;