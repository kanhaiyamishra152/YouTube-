
import React, { useState } from 'react';
import { HashRouter, Routes, Route, Outlet, Link } from 'react-router-dom';
import HomePage from './components/HomePage';
import VideoPlayerPage from './components/VideoPlayerPage';
import AboutModal from './components/AboutModal';
import { BrandIcon } from './components/icons/BrandIcon';

const AppLayout: React.FC = () => {
  const [showAboutModal, setShowAboutModal] = useState(false);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col">
      <header className="p-4 sm:p-6 flex justify-between items-center shadow-md bg-gray-800/50 backdrop-blur-md sticky top-0 z-50">
        <Link to="/" className="flex items-center space-x-2 hover:opacity-80 transition-opacity">
          <BrandIcon className="h-8 w-8 text-red-500" />
          <span className="text-xl sm:text-2xl font-semibold">FocusTube</span>
        </Link>
        <button 
          onClick={() => setShowAboutModal(true)}
          className="text-sm text-gray-400 hover:text-red-400 transition-colors"
        >
          About
        </button>
      </header>
      <main className="flex-grow flex flex-col p-4 sm:p-6">
        <Outlet />
      </main>
      <footer className="p-4 text-center text-xs text-gray-500 border-t border-gray-700/50">
        FocusTube &copy; {new Date().getFullYear()} | Watch YouTube without distractions.
      </footer>
      {showAboutModal && <AboutModal onClose={() => setShowAboutModal(false)} />}
    </div>
  );
};


const App: React.FC = () => {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<AppLayout />}>
          <Route index element={<HomePage />} />
        </Route>
        <Route path="/view/:videoId" element={<VideoPlayerPage />} />
      </Routes>
    </HashRouter>
  );
};

export default App;
