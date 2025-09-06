import React from 'react';
import { Link } from 'react-router-dom';
import { Recommendation } from '../types';
import { ChevronRightIcon } from './icons/ChevronRightIcon';
import { BrandIcon } from './icons/BrandIcon';

interface RecommendationPanelProps {
  isOpen: boolean;
  onClose: () => void;
  isLoading: boolean;
  error: string | null;
  recommendations: Recommendation[];
  onRetry: () => void;
}

const SkeletonLoader: React.FC = () => (
  <div className="space-y-4 animate-pulse">
    {[...Array(5)].map((_, i) => (
      <div key={i} className="flex items-center space-x-4">
        <div className="w-28 h-16 bg-gray-700 rounded-md"></div>
        <div className="flex-1 space-y-2">
          <div className="h-4 bg-gray-700 rounded w-3/4"></div>
          <div className="h-3 bg-gray-700 rounded w-1/2"></div>
        </div>
      </div>
    ))}
  </div>
);


const RecommendationPanel: React.FC<RecommendationPanelProps> = ({
  isOpen,
  onClose,
  isLoading,
  error,
  recommendations,
  onRetry,
}) => {
  return (
    <div
      className={`fixed inset-0 z-50 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="recommendation-panel-title"
    >
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm"></div>
      
      <aside
        className={`absolute top-0 right-0 h-full w-full max-w-sm bg-gray-900/90 shadow-2xl transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-full flex flex-col">
          <header className="flex items-center justify-between p-4 border-b border-gray-700/50">
            <h2 id="recommendation-panel-title" className="text-lg font-semibold text-red-500 flex items-center">
              <BrandIcon className="w-5 h-5 mr-2" />
              AI Recommendations
            </h2>
            <button
              onClick={onClose}
              aria-label="Close recommendations"
              className="p-2 text-gray-400 rounded-full hover:bg-gray-700 hover:text-white transition-colors"
            >
              <ChevronRightIcon className="w-6 h-6" />
            </button>
          </header>
          
          <div className="flex-grow p-4 overflow-y-auto">
            {isLoading && <SkeletonLoader />}
            
            {!isLoading && error && (
              <div className="text-center text-gray-300 space-y-4 pt-8">
                <p>Oops! Something went wrong.</p>
                <p className="text-sm text-gray-400">{error}</p>
                <button
                  onClick={onRetry}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                >
                  Try Again
                </button>
              </div>
            )}
            
            {!isLoading && !error && recommendations.length === 0 && !isLoading && (
              <p className="text-center text-gray-400 pt-8">No recommendations found for this video.</p>
            )}

            {!isLoading && !error && recommendations.length > 0 && (
              <ul className="space-y-3">
                {recommendations.map((rec) => (
                  <li key={rec.videoId}>
                    <Link
                      to={`/view/${rec.videoId}`}
                      className="flex items-center space-x-4 p-2 rounded-lg hover:bg-gray-800 transition-colors group"
                    >
                      <img
                        src={`https://img.youtube.com/vi/${rec.videoId}/mqdefault.jpg`}
                        alt={`Thumbnail for ${rec.title}`}
                        className="w-28 h-16 object-cover rounded-md flex-shrink-0 bg-gray-700"
                      />
                      <span className="text-sm text-gray-200 group-hover:text-red-400 transition-colors">
                        {rec.title}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
};

export default RecommendationPanel;
