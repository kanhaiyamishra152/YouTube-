
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Outlet, Link, useLocation } from 'react-router-dom';
import HomePage from './components/HomePage';
import VideoPlayerPage from './components/VideoPlayerPage';
import AboutModal from './components/AboutModal';
import { SettingsModal } from './components/SettingsModal';
import { PlaySquare, Info, Settings } from 'lucide-react';
import { useSettingsStore } from './utils/settingsStore';

const AppLayout: React.FC = () => {
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const location = useLocation();
  const isVideoPage = location.pathname.startsWith('/view/');
  const { settings } = useSettingsStore();

  useEffect(() => {
    const root = window.document.documentElement;
    const isSystemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    if (settings.theme === 'dark' || (settings.theme === 'system' && isSystemDark)) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.theme]);

  return (
    <div className="bg-gray-100 dark:bg-black min-h-screen flex justify-center w-full transition-colors">
      {/* App Shell wrapping to simulate mobile container on desktop, full on mobile */}
      <div className="w-full max-w-md bg-white dark:bg-gray-950 min-h-[100dvh] flex flex-col shadow-2xl relative border-x border-gray-200 dark:border-gray-900 transition-colors">
        
        {/* Main Content Area filling remaining space */}
        <div className="flex-grow flex flex-col relative overflow-hidden pb-[72px]">
          <Outlet />
        </div>

        {/* Global Persistent Bottom Navigation styling for App feel */}
        {!isVideoPage && (
          <nav className="absolute bottom-0 w-full bg-white/90 dark:bg-gray-900/90 backdrop-blur-xl border-t border-gray-200 dark:border-gray-800 flex justify-around items-center p-2 pb-safe z-50 rounded-t-xl transition-all">
            <Link 
              to="/" 
              className={`flex flex-col items-center justify-center w-16 h-12 rounded-xl transition-colors ${location.pathname === '/' ? 'text-red-600 dark:text-white bg-red-50 dark:bg-gray-800/80' : 'text-gray-500 hover:text-gray-900 dark:hover:text-gray-300'}`}
            >
              <PlaySquare className="w-5 h-5 mb-1" />
              <span className="text-[10px] font-medium tracking-wide">Home</span>
            </Link>

            <button 
              onClick={() => setShowSettingsModal(true)}
              className="flex flex-col items-center justify-center w-16 h-12 rounded-xl text-gray-500 hover:text-gray-900 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800/50 transition-colors"
            >
              <Settings className="w-5 h-5 mb-1" />
              <span className="text-[10px] font-medium tracking-wide">LLM Config</span>
            </button>
          </nav>
        )}

        {showSettingsModal && <SettingsModal onClose={() => setShowSettingsModal(false)} />}
      </div>
    </div>
  );
};


const App: React.FC = () => {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<AppLayout />}>
          <Route index element={<HomePage />} />
          <Route path="/view/:videoId" element={<VideoPlayerPage />} />
        </Route>
      </Routes>
    </HashRouter>
  );
};

export default App;
