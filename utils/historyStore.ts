import { create } from 'zustand';

export interface HistoryItem {
  id: string; // videoId or playlistId
  type: 'video' | 'playlist';
  title: string;
  thumbnail: string;
  timestamp: number;
}

interface HistoryStore {
  history: HistoryItem[];
  addToHistory: (item: Omit<HistoryItem, 'timestamp'>) => void;
  clearHistory: () => void;
  removeHistoryItem: (id: string) => void;
}

export const useHistoryStore = create<HistoryStore>((set) => ({
  history: (() => {
    try {
      const saved = localStorage.getItem('focustube-history');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  })(),
  addToHistory: (newItem) => set((state) => {
    const filteredHistory = state.history.filter(item => item.id !== newItem.id);
    const updatedHistory = [
      { ...newItem, timestamp: Date.now() },
      ...filteredHistory
    ].slice(0, 30); // Keep last 30 items
    
    try {
      localStorage.setItem('focustube-history', JSON.stringify(updatedHistory));
    } catch (e) {
      console.error('Failed to save history', e);
    }
    
    return { history: updatedHistory };
  }),
  removeHistoryItem: (id) => set((state) => {
    const updatedHistory = state.history.filter(item => item.id !== id);
    try {
      localStorage.setItem('focustube-history', JSON.stringify(updatedHistory));
    } catch (e) {
      console.error('Failed to save history', e);
    }
    return { history: updatedHistory };
  }),
  clearHistory: () => set(() => {
    try {
      localStorage.removeItem('focustube-history');
    } catch (e) {}
    return { history: [] };
  })
}));
