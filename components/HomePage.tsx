import React, { useState, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { extractYouTubeData } from '../utils/youtubeUtils';
import { Play, History, X, ListVideo } from 'lucide-react';
import { BrandIcon } from './icons/BrandIcon';
import { useHistoryStore } from '../utils/historyStore';

const HomePage: React.FC = () => {
  const [url, setUrl] = useState('');
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const { history, removeHistoryItem } = useHistoryStore();

  const handleSubmit = useCallback((e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const trimmedUrl = url.trim();
    if (!trimmedUrl) {
      setError('Please paste a YouTube URL.');
      return;
    }
    
    // Attempt extraction
    const data = extractYouTubeData(trimmedUrl);
    
    if (data && (data.videoId || data.playlistId)) {
      const queryParams = new URLSearchParams();
      if (data.playlistId) queryParams.set('list', data.playlistId);
      if (data.index) queryParams.set('index', data.index);
      const queryString = queryParams.toString() ? `?${queryParams.toString()}` : '';

      if (data.videoId) {
        navigate(`/view/${data.videoId}${queryString}`);
      } else {
        navigate(`/view/playlist${queryString}`);
      }
    } else {
      setError('Invalid URL. Please use a full YouTube link, Short link, or Playlist link.');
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

        {history.length > 0 && (
          <div className="pt-6 text-left animate-in fade-in duration-500">
            <div className="flex items-center text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4 px-2">
              <History className="w-4 h-4 mr-2 opacity-70" />
              Recent
            </div>
            <div className="flex overflow-x-auto pb-4 snap-x snap-mandatory hide-scrollbar space-x-3 px-2">
              {history.map((item) => (
                <div key={`${item.id}-${item.timestamp}`} className="relative group shrink-0 snap-start w-36 sm:w-40">
                  <Link 
                    to={`/view/${item.type === 'video' ? item.id : `playlist?list=${item.id}`}`}
                    className="block hover:opacity-80 transition-opacity"
                  >
                    <div className="relative aspect-video rounded-xl overflow-hidden bg-gray-200 dark:bg-gray-800 shadow-sm border border-gray-200 dark:border-gray-800">
                      <img 
                        src={item.thumbnail} 
                        alt={item.title} 
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                      {item.type === 'playlist' && (
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                          <ListVideo className="w-8 h-8 text-white/80" />
                        </div>
                      )}
                    </div>
                    <div className="mt-2 text-xs font-medium text-gray-800 dark:text-gray-200 line-clamp-2 leading-snug">
                      {item.title}
                    </div>
                  </Link>
                  <button 
                    onClick={(e) => {
                      e.preventDefault();
                      removeHistoryItem(item.id);
                    }}
                    className="absolute -top-2 -right-2 p-1.5 bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-400 rounded-full shadow-md border border-gray-200 dark:border-gray-700 opacity-0 group-hover:opacity-100 hover:text-red-500 hover:scale-110 transition-all z-10"
                    title="Remove from history"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default HomePage;