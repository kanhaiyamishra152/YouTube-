import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { GoogleGenAI, Type } from '@google/genai';
import { ChevronLeftIcon } from './icons/ChevronLeftIcon';
import { PipIcon } from './icons/PipIcon';
import { LightbulbIcon } from './icons/LightbulbIcon';
import RecommendationPanel from './RecommendationPanel';
import { Recommendation } from '../types';

// A small component for the instruction overlay
const PipHint: React.FC<{ onClose: () => void }> = ({ onClose }) => (
  <div
    className="absolute inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
    onClick={onClose}
    role="dialog"
    aria-modal="true"
    aria-labelledby="pip-hint-title"
  >
    <div
      className="bg-gray-800 p-6 rounded-xl shadow-2xl w-full max-w-sm text-center"
      onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside
    >
      <div className="flex justify-center mb-4">
        <PipIcon className="w-8 h-8 text-red-500" />
      </div>
      <h3 id="pip-hint-title" className="text-xl font-bold text-gray-100">
        Picture-in-Picture
      </h3>
      <p className="mt-2 text-gray-300 text-sm">
        To use Picture-in-Picture mode, <strong>right-click on the video</strong> (you may need to right-click twice) and select the "Picture-in-Picture" option from the browser menu.
      </p>
      <button
        onClick={onClose}
        className="mt-6 w-full px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 focus:ring-offset-gray-800 transition-colors"
      >
        Got It
      </button>
    </div>
  </div>
);

const VideoPlayerPage: React.FC = () => {
  const { videoId } = useParams<{ videoId: string }>();
  const navigate = useNavigate();
  const [showControls, setShowControls] = useState(true);
  const [showPipHint, setShowPipHint] = useState(false);
  
  // State for AI recommendations
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [isLoadingRecs, setIsLoadingRecs] = useState(false);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [recsError, setRecsError] = useState<string | null>(null);


  useEffect(() => {
    if (!videoId) {
      navigate('/');
    }
     // When videoId changes, close panel and reset recommendations
    setIsPanelOpen(false);
    setRecommendations([]);
    setRecsError(null);
  }, [videoId, navigate]);

  useEffect(() => {
    let timer: number;
    const hide = () => setShowControls(false);
    const show = () => {
      setShowControls(true);
      clearTimeout(timer);
      timer = window.setTimeout(hide, 3000);
    };

    window.addEventListener('mousemove', show);
    window.addEventListener('touchstart', show);
    show();

    return () => {
      clearTimeout(timer);
      window.removeEventListener('mousemove', show);
      window.removeEventListener('touchstart', show);
    };
  }, []);

  const fetchRecommendations = useCallback(async () => {
    if (!videoId) return;

    setIsLoadingRecs(true);
    setRecsError(null);
    setRecommendations([]);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `Based on the YouTube video with ID "${videoId}", suggest 5 other similar videos. Provide only the video title and the 11-character video ID for each.`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: {
                  type: Type.STRING,
                  description: "The title of the suggested video."
                },
                videoId: {
                  type: Type.STRING,
                  description: "The 11-character unique YouTube video ID."
                },
              },
              required: ["title", "videoId"],
            },
          },
        },
      });

      const resultJson = response.text.trim();
      let parsedRecs = JSON.parse(resultJson);
      
      if (Array.isArray(parsedRecs)) {
        parsedRecs = parsedRecs.filter(item => item && typeof item.title === 'string' && typeof item.videoId === 'string' && item.videoId.length === 11);
        setRecommendations(parsedRecs);
      } else {
        throw new Error("AI response was not in the expected format.");
      }

    } catch (error) {
      console.error("Error fetching AI recommendations:", error);
      setRecsError("Failed to load recommendations. Please try again later.");
    } finally {
      setIsLoadingRecs(false);
    }
  }, [videoId]);

  const handleOpenRecsPanel = () => {
    setIsPanelOpen(true);
    if (recommendations.length === 0 && !recsError) {
      fetchRecommendations();
    }
  };


  if (!videoId) {
    return null;
  }

  const videoSrc = `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1&iv_load_policy=3&controls=1&showinfo=0&autohide=1&fs=1`;

  return (
    <div className="w-screen h-screen bg-black flex items-center justify-center relative overflow-hidden">
      <div
        className={`absolute top-4 left-4 z-40 flex items-center space-x-2 transition-all duration-300 ${showControls ? 'opacity-100 scale-100' : 'opacity-0 scale-90 pointer-events-none'}`}
      >
        <Link 
          to="/"
          aria-label="Back to Homepage"
          className="p-2 bg-black/50 text-white rounded-full hover:bg-black/80"
        >
          <ChevronLeftIcon className="w-6 h-6" />
        </Link>
        <button
          onClick={() => setShowPipHint(true)}
          aria-label="Show Picture-in-Picture instructions"
          className="p-2 bg-black/50 text-white rounded-full hover:bg-black/80"
        >
          <PipIcon className="w-6 h-6" />
        </button>
        <button
          onClick={handleOpenRecsPanel}
          aria-label="Get AI video recommendations"
          className="p-2 bg-black/50 text-white rounded-full hover:bg-black/80"
        >
          <LightbulbIcon className="w-6 h-6" />
        </button>
      </div>
      
      <iframe
        key={videoId} // Force re-mount on videoId change for reliability
        className="w-full h-full border-0"
        src={videoSrc}
        title="YouTube video player"
        frameBorder="0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
      ></iframe>

      {showPipHint && <PipHint onClose={() => setShowPipHint(false)} />}
      
      <RecommendationPanel
        isOpen={isPanelOpen}
        onClose={() => setIsPanelOpen(false)}
        isLoading={isLoadingRecs}
        error={recsError}
        recommendations={recommendations}
        onRetry={fetchRecommendations}
      />
    </div>
  );
};

export default VideoPlayerPage;