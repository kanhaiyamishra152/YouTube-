import { create } from 'zustand';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
}

export interface ChatSession {
  videoId: string;
  messages: ChatMessage[];
  updatedAt: number;
}

interface ChatStore {
  sessions: Record<string, ChatSession>;
  addMessage: (videoId: string, message: Omit<ChatMessage, 'id' | 'timestamp'>) => void;
  clearHistory: (videoId: string) => void;
  getMessages: (videoId: string) => ChatMessage[];
}

const loadSessions = (): Record<string, ChatSession> => {
  const saved = localStorage.getItem('focustube-chats');
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch {}
  }
  return {};
};

export const useChatStore = create<ChatStore>((set, get) => ({
  sessions: loadSessions(),
  addMessage: (videoId, msg) => set((state) => {
    const newMessage: ChatMessage = {
      ...msg,
      id: crypto.randomUUID(),
      timestamp: Date.now()
    };
    
    // Check tokens or just string length for a crude 3.6k token cap.
    // 1 token ~ 4 chars for English, so 3.6k tokens ~ 14,400 chars.
    // Let's implement pruning if history gets too long.
    const currentSession = state.sessions[videoId] || { videoId, messages: [], updatedAt: Date.now() };
    const newMessages = [...currentSession.messages, newMessage];
    
    let totalLength = newMessages.reduce((sum, m) => sum + m.content.length, 0);
    const MAX_CHARS = 14400; // ~3.6k tokens
    
    // Prune old messages if exceeding max length (keep system prompts if any, but they are usually added dynamically)
    while (totalLength > MAX_CHARS && newMessages.length > 2) {
      const removed = newMessages.shift();
      if (removed) totalLength -= removed.content.length;
    }

    const newSessions = {
      ...state.sessions,
      [videoId]: {
        videoId,
        messages: newMessages,
        updatedAt: Date.now()
      }
    };
    
    localStorage.setItem('focustube-chats', JSON.stringify(newSessions));
    return { sessions: newSessions };
  }),
  clearHistory: (videoId) => set((state) => {
    const newSessions = { ...state.sessions };
    delete newSessions[videoId];
    localStorage.setItem('focustube-chats', JSON.stringify(newSessions));
    return { sessions: newSessions };
  }),
  getMessages: (videoId) => {
    return get().sessions[videoId]?.messages || [];
  }
}));
