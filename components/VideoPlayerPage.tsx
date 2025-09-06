
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ChevronLeftIcon } from './icons/ChevronLeftIcon'; // Simple back icon

const VideoPlayerPage: React.FC = () => {
  const { videoId } = useParams<{ videoId: string }>();
  const navigate = useNavigate();
  const [showControls, setShowControls] = useState(true); // Control visibility of custom back button

  useEffect(() => {
    if (!videoId) {
      // Should not happen if routing is correct, but good practice
      navigate('/');
    }
  }, [videoId, navigate]);

  // Hide custom controls after a delay if mouse is inactive over video area (simplified)
  useEffect(() => {
    let timer: number; // Changed NodeJS.Timeout to number
    const hide = () => setShowControls(false);
    const show = () => {
      setShowControls(true);
      clearTimeout(timer);
      timer = window.setTimeout(hide, 3000); // Use window.setTimeout for clarity
    };

    window.addEventListener('mousemove', show);
    window.addEventListener('touchstart', show); // For touch devices
    
    show(); // Initial call

    return () => {
      clearTimeout(timer);
      window.removeEventListener('mousemove', show);
      window.removeEventListener('touchstart', show);
    };
  }, []);

  if (!videoId) {
    return null; // Or a loading/error state
  }

  // YouTube Iframe Player API parameters for a cleaner experience:
  // autoplay=1: Start playing automatically.
  // rel=0: Prevent related videos from other channels at the end (shows from same channel).
  // modestbranding=1: Reduce YouTube logo in control bar.
  // iv_load_policy=3: Hide video annotations.
  // controls=1: Show YouTube's native player controls.
  // showinfo=0: Hides video title and uploader info (deprecated but good to keep).
  // autohide=1: Automatically hide controls.
  // fs=1: Enable fullscreen button.
  const videoSrc = `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1&iv_load_policy=3&controls=1&showinfo=0&autohide=1&fs=1`;

  return (
    <div className="w-screen h-screen bg-black flex items-center justify-center relative overflow-hidden">
       <Link 
        to="/"
        aria-label="Back to Homepage"
        className={`absolute top-4 left-4 z-50 p-2 bg-black/50 text-white rounded-full hover:bg-black/80 transition-all duration-300 ${showControls ? 'opacity-100 scale-100' : 'opacity-0 scale-90 pointer-events-none'}`}
      >
        <ChevronLeftIcon className="w-6 h-6" />
      </Link>
      <iframe
        className="w-full h-full border-0" // The iframe itself will be responsive within this full-screen container
        src={videoSrc}
        title="YouTube video player"
        frameBorder="0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen // Important for the native YouTube fullscreen button to work
      ></iframe>
    </div>
  );
};

export default VideoPlayerPage;
