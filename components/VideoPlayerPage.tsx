import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, useNavigate, Link, useSearchParams } from 'react-router-dom';
import { ChevronLeft, Info, ListVideo, MonitorPlay, ShieldAlert, Sparkles, Smartphone, MessageCircle } from 'lucide-react';
import AIAssistantPanel from './AIAssistantPanel';
import { Recommendation } from '../types';
import { useSettingsStore } from '../utils/settingsStore';
import { useHistoryStore } from '../utils/historyStore';
import { generateLLMResponse } from '../utils/llmClient';

// A small component for the instruction overlay
const PipHint: React.FC<{ onClose: () => void }> = ({ onClose }) => (
  <div
    className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in"
    onClick={onClose}
    role="dialog"
  >
    <div
      className="bg-gray-900 border border-gray-800 p-6 rounded-2xl shadow-2xl w-full max-w-sm text-center transform scale-100"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex justify-center mb-4">
        <MonitorPlay className="w-10 h-10 text-red-500" />
      </div>
      <h3 className="text-xl font-bold text-white mb-2">
        Picture-in-Picture
      </h3>
      <p className="text-gray-400 text-sm leading-relaxed">
        To use Picture-in-Picture mode, <strong>right-click on the video</strong> (you may need to right-click twice) and select the "Picture-in-Picture" option from the browser menu.
      </p>
      <button
        onClick={onClose}
        className="mt-6 w-full px-4 py-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 transition-all active:scale-[0.98]"
      >
        Got it
      </button>
    </div>
  </div>
);

const VideoPlayerPage: React.FC = () => {
  const { videoId } = useParams<{ videoId: string }>();
  const [searchParams] = useSearchParams();
  const playlistId = searchParams.get('list');
  const playlistIndex = searchParams.get('index');
  
  const navigate = useNavigate();
  const [showControls, setShowControls] = useState(true);
  const [showPipHint, setShowPipHint] = useState(false);
  const { settings } = useSettingsStore();
  
  // Player Mode
  const [playerMode, setPlayerMode] = useState<'standard' | 'privacy'>('standard');
  
  // Recommendation State
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [isLoadingRecs, setIsLoadingRecs] = useState(false);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [recsError, setRecsError] = useState<string | null>(null);

  // Consider playlist when there's no actual video ID
  const actualVideoId = videoId === 'playlist' ? null : videoId;
  const isPlaylistMode = !!playlistId;

  useEffect(() => {
    if (!videoId && !playlistId) navigate('/');
    setIsPanelOpen(false);
    setRecommendations([]);
    setRecsError(null);
    setPlayerMode('standard'); 
  }, [videoId, playlistId, navigate]);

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
    window.addEventListener('click', show);
    show();

    return () => {
      clearTimeout(timer);
      window.removeEventListener('mousemove', show);
      window.removeEventListener('touchstart', show);
      window.removeEventListener('click', show);
    };
  }, []);

  const addToHistory = useHistoryStore(state => state.addToHistory);

  useEffect(() => {
    const recordHistory = async () => {
      const id = actualVideoId || playlistId;
      const type = actualVideoId ? 'video' : 'playlist';
      if (!id) return;

      let title = type === 'video' ? 'YouTube Video' : 'YouTube Playlist';
      let thumbnail = type === 'video' 
        ? `https://img.youtube.com/vi/${id}/mqdefault.jpg`
        : 'https://images.unsplash.com/photo-1611162616475-46b635cb6868?w=320&q=80'; // generic playlist thumbnail

      if (type === 'video') {
        try {
          const res = await fetch(`https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${id}&format=json`);
          if (res.ok) {
            const data = await res.json();
            title = data.title;
            thumbnail = data.thumbnail_url || thumbnail;
          }
        } catch (e) {
          console.error('Failed to fetch video title', e);
        }
      }

      addToHistory({ id, type, title, thumbnail });
    };

    recordHistory();
  }, [actualVideoId, playlistId, addToHistory]);

  const fetchRecommendations = useCallback(async () => {
    if (!actualVideoId && !playlistId) return;
    setIsLoadingRecs(true);
    setRecsError(null);
    setRecommendations([]);

    try {
      const systemPrompt = "You are a helpful assistant mapping outputs strictly into the requested JSON schema without any markdown blocks or additional prose.";
      const currentIdString = actualVideoId ? `video ID "${actualVideoId}"` : `playlist ID "${playlistId}"`;
      const userPrompt = `You are a video curator. The user is watching YouTube ${currentIdString}.
Suggest 5 related, high-quality videos (mix of Shorts, Live, Long-form).
Return JSON: [{"title": "String", "videoId": "11-char-string"}]`;

      const responseText = await generateLLMResponse([
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ], actualVideoId || playlistId, true);
      
      let parsedRecs: any[] = [];
      const cleanContent = responseText.replace(/^```json\s*/, '').replace(/\s*```$/, '').trim();
      
      try {
        parsedRecs = JSON.parse(cleanContent);
      } catch {
        const potentialJson = cleanContent.substring(cleanContent.indexOf('['), cleanContent.lastIndexOf(']') + 1);
        parsedRecs = JSON.parse(potentialJson.length > 0 ? potentialJson : cleanContent) || [];
      }

      if (Array.isArray(parsedRecs)) {
        parsedRecs = parsedRecs.filter((item: any) => item?.title && item?.videoId?.length === 11);
        setRecommendations(parsedRecs);
      } else if (parsedRecs?.recommendations && Array.isArray(parsedRecs.recommendations)) {
        parsedRecs = parsedRecs.recommendations.filter((item: any) => item?.title && item?.videoId?.length === 11);
        setRecommendations(parsedRecs);
      } else {
        setRecommendations([]);
      }

    } catch (error) {
      console.error("AI Error:", error);
      setRecsError("Could not load recommendations.");
    } finally {
      setIsLoadingRecs(false);
    }
  }, [actualVideoId, playlistId, settings]);

  const handleOpenRecsPanel = () => {
    setIsPanelOpen(true);
    if (recommendations.length === 0 && !recsError) {
      fetchRecommendations();
    }
  };

  const togglePlayerMode = () => setPlayerMode(prev => prev === 'standard' ? 'privacy' : 'standard');

  if (!videoId && !playlistId) return null;

  const getEmbedUrl = (id: string, mode: 'standard' | 'privacy') => {
    const domain = mode === 'standard' ? 'www.youtube.com' : 'www.youtube-nocookie.com';
    const params: Record<string, string> = {
      autoplay: '1', modestbranding: '1', rel: '0', iv_load_policy: '3', fs: '1', playsinline: '1', disablekb: '0'
    };
    
    if (playlistId) {
      params.list = playlistId;
      params.listType = 'playlist';
      if (playlistIndex) {
        params.index = playlistIndex;
      }
    }

    const embedPath = actualVideoId ? actualVideoId : 'videoseries';
    return `https://${domain}/embed/${embedPath}?${new URLSearchParams(params).toString()}`;
  };

  const openAppUrl = actualVideoId 
    ? `https://youtube.com/watch?v=${actualVideoId}${playlistId ? `&list=${playlistId}` : ''}${playlistIndex ? `&index=${playlistIndex}` : ''}`
    : `https://youtube.com/playlist?list=${playlistId}`;

  return (
    <div className="fixed inset-0 bg-black flex flex-col md:flex-row overflow-hidden">
      {/* Mobile-friendly Header Overlay Component */}
      <div className={`absolute top-0 inset-x-0 p-4 sm:p-6 z-40 bg-gradient-to-b from-black/90 via-black/50 to-transparent flex justify-between items-start pointer-events-none transition-opacity duration-300 ${showControls ? 'opacity-100' : 'opacity-0'}`}>
        <Link 
          to="/"
          className="flex items-center justify-center w-10 h-10 rounded-full bg-gray-900/60 backdrop-blur-md text-white shadow-lg pointer-events-auto hover:bg-white/20 transition-colors"
        >
          <ChevronLeft className="w-6 h-6" />
        </Link>
        <div className="flex flex-col items-end gap-2 pointer-events-auto">
          <button
            onClick={togglePlayerMode}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-full text-xs font-semibold backdrop-blur-md shadow-md transition-all active:scale-95 ${
              playerMode === 'standard' ? 'bg-blue-600/80 text-white' : 'bg-green-600/80 text-white'
            }`}
          >
            {playerMode === 'standard' ? <ShieldAlert className="w-3.5 h-3.5" /> : <ShieldAlert className="w-3.5 h-3.5 opacity-80" />}
            <span>Server {playerMode === 'standard' ? '1' : '2'}</span>
          </button>
        </div>
      </div>

      {/* Main Video Area */}
      <div className="flex-1 w-full bg-black relative flex items-center justify-center z-10 group mt-16 pb-20 md:mt-0 md:pb-0">
        <iframe
          key={`${actualVideoId || playlistId}-${playerMode}`}
          className="w-full h-[40vh] sm:h-[50vh] md:h-full md:w-full aspect-video md:aspect-auto border-0 bg-black"
          src={getEmbedUrl(actualVideoId || '', playerMode)}
          title="YouTube video player"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
          referrerPolicy={playerMode === 'standard' ? 'strict-origin-when-cross-origin' : 'no-referrer'}
          allowFullScreen
        ></iframe>
      </div>

      {/* Persistent Mobile Bottom Navigation / Action Bar */}
      <div className={`md:hidden absolute bottom-0 inset-x-0 z-40 border-t border-gray-800/80 bg-gray-900/95 backdrop-blur-md flex flex-row items-center justify-around p-3 gap-2 transition-transform duration-300 ${showControls ? 'translate-y-0' : 'translate-y-full'}`}>
        <button
          onClick={() => setShowPipHint(true)}
          className="flex flex-col items-center justify-center flex-1 rounded-xl hover:bg-white/10 active:bg-white/20 transition-all p-2 text-gray-300 hover:text-white"
        >
          <MonitorPlay className="w-6 h-6 mb-1" />
          <span className="text-[10px] font-medium tracking-wide opacity-80 mt-0.5">PiP</span>
        </button>

        <button
          onClick={handleOpenRecsPanel}
          className="flex flex-col items-center justify-center flex-1 rounded-xl hover:bg-white/10 active:bg-white/20 transition-all p-2 text-red-500 hover:text-red-400"
        >
          <MessageCircle className="w-6 h-6 mb-1" />
          <span className="text-[10px] items-center font-medium tracking-wide opacity-80 mt-0.5">AI Chat / Recs</span>
        </button>

        <a
          href={openAppUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col items-center justify-center flex-1 rounded-xl hover:bg-white/10 active:bg-white/20 transition-all p-2 text-gray-300 hover:text-white"
        >
          <Smartphone className="w-6 h-6 mb-1" />
          <span className="text-[10px] font-medium tracking-wide opacity-80 mt-0.5">Open App</span>
        </a>
      </div>

      {showPipHint && <PipHint onClose={() => setShowPipHint(false)} />}
      
      <AIAssistantPanel
        isOpen={isPanelOpen}
        onClose={() => setIsPanelOpen(false)}
        videoId={actualVideoId || playlistId || 'unknown'}
        recommendations={recommendations}
        isLoadingRecs={isLoadingRecs}
        recsError={recsError}
        onRetryRecs={fetchRecommendations}
      />
    </div>
  );
};

export default VideoPlayerPage;