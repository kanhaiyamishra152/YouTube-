import React, { useState, useEffect, useRef } from 'react';
import { ChevronRight, Sparkles, MessageCircle, Send, Plus } from 'lucide-react';
import { Recommendation } from '../types';
import { useChatStore } from '../utils/chatStore';
import { generateLLMResponse } from '../utils/llmClient';

interface AIAssistantPanelProps {
  isOpen: boolean;
  onClose: () => void;
  videoId: string | null;
  recommendations: Recommendation[];
  isLoadingRecs: boolean;
  recsError: string | null;
  onRetryRecs: () => void;
}

const AIAssistantPanel: React.FC<AIAssistantPanelProps> = ({
  isOpen, onClose, videoId, recommendations, isLoadingRecs, recsError, onRetryRecs
}) => {
  const [activeTab, setActiveTab] = useState<'chat' | 'recs'>('chat');
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  
  const { getMessages, addMessage, clearHistory } = useChatStore();
  const messages = videoId ? getMessages(videoId) : [];
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, activeTab]);

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim() || !videoId) return;

    const userMsg = inputText.trim();
    setInputText('');
    addMessage(videoId, { role: 'user', content: userMsg });
    setIsTyping(true);

    try {
      const history = getMessages(videoId).map(m => ({ role: m.role, content: m.content }));
      
      const systemPrompt = `You are FocusTube AI Assistant.
FocusTube is an ad-free, minimal YouTube client. You are chatting with the user about the current video (Video ID: ${videoId}) or helping them with the app. Keep your answers concise, helpful, and friendly. Do not use markdown headers if possible. Keep to max 3 paragraphs.`;

      const responseText = await generateLLMResponse([
        { role: 'system', content: systemPrompt },
        ...history
      ]);

      addMessage(videoId, { role: 'assistant', content: responseText });
    } catch (error: any) {
      addMessage(videoId, { role: 'assistant', content: `Error: ${error.message || 'Unable to reach AI'}` });
    } finally {
      setIsTyping(false);
    }
  };

  const handleClear = () => {
    if (videoId) clearHistory(videoId);
  };

  return (
    <div className={`fixed inset-0 z-50 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} role="dialog">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      
      <aside className={`absolute top-0 right-0 h-full w-full sm:w-[400px] bg-white dark:bg-gray-900 shadow-2xl transform transition-transform duration-300 ease-out border-l border-gray-200 dark:border-gray-800 flex flex-col ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        
        <header className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900 shrink-0">
          <div className="flex bg-gray-200 dark:bg-gray-800 p-1 rounded-xl">
            <button
              onClick={() => setActiveTab('chat')}
              className={`flex items-center px-4 py-1.5 text-sm font-medium rounded-lg transition-all ${
                activeTab === 'chat' ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
              }`}
            >
              <MessageCircle className="w-4 h-4 mr-2" />
              Chat
            </button>
            <button
              onClick={() => setActiveTab('recs')}
              className={`flex items-center px-4 py-1.5 text-sm font-medium rounded-lg transition-all ${
                activeTab === 'recs' ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
              }`}
            >
              <Sparkles className="w-4 h-4 mr-2" />
              Related
            </button>
          </div>
          
          <button onClick={onClose} className="p-2 text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-800 rounded-full transition-colors">
            <ChevronRight className="w-5 h-5" />
          </button>
        </header>

        {activeTab === 'chat' && (
          <div className="flex-1 flex flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.length === 0 && (
                <div className="text-center text-gray-500 dark:text-gray-400 mt-10">
                  <MessageCircle className="w-12 h-12 mx-auto mb-3 opacity-20" />
                  <p className="text-sm">Hi! I'm your FocusTube AI Assistant. Ask me anything about this video or the app!</p>
                </div>
              )}
              {messages.map(msg => (
                <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] rounded-2xl px-4 py-2 text-sm ${msg.role === 'user' ? 'bg-red-600 text-white rounded-br-none' : 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 rounded-bl-none'}`}>
                    {msg.content}
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-gray-100 dark:bg-gray-800 rounded-2xl rounded-bl-none px-4 py-3 flex space-x-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
            
            <div className="p-3 border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shrink-0">
              {messages.length > 0 && (
                <div className="flex justify-between items-center mb-2 px-1">
                  <span className="text-xs text-gray-400">Context: ~{(JSON.stringify(messages).length / 4).toFixed(0)} tokens</span>
                  <button onClick={handleClear} className="text-xs text-red-500 hover:text-red-400 flex items-center">
                    <Plus className="w-3 h-3 mr-1 rotate-45" /> Clear
                  </button>
                </div>
              )}
              <form onSubmit={handleSend} className="relative flex items-center">
                <input
                  type="text"
                  value={inputText}
                  onChange={e => setInputText(e.target.value)}
                  placeholder="Ask the AI Assistant..."
                  disabled={isTyping}
                  className="w-full pl-4 pr-12 py-3 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-500 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500/50 transition-shadow disabled:opacity-50"
                  autoComplete="off"
                />
                <button
                  type="submit"
                  disabled={!inputText.trim() || isTyping}
                  className="absolute right-2 p-2 bg-red-600 text-white rounded-lg disabled:opacity-50 hover:bg-red-500 transition-colors"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>
        )}

        {activeTab === 'recs' && (
          <div className="flex-1 overflow-y-auto p-4">
            {isLoadingRecs ? (
              <div className="space-y-4 animate-pulse">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="flex space-x-4">
                    <div className="w-32 h-20 bg-gray-200 dark:bg-gray-800 rounded-lg shrink-0" />
                    <div className="flex-1 space-y-2 py-1">
                      <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded w-full" />
                      <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded w-2/3" />
                    </div>
                  </div>
                ))}
              </div>
            ) : recsError ? (
              <div className="text-center p-6 bg-red-50 dark:bg-red-900/10 rounded-xl border border-red-100 dark:border-red-900/30">
                <p className="text-sm text-red-600 dark:text-red-400 mb-4">{recsError}</p>
                <button onClick={onRetryRecs} className="px-4 py-2 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded-lg text-sm font-medium hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors">
                  Retry
                </button>
              </div>
            ) : recommendations.length === 0 ? (
              <p className="text-center text-sm text-gray-500 my-10">No recommendations found.</p>
            ) : (
              <div className="space-y-4">
                {recommendations.map(rec => (
                   <a 
                    href={`#/view/${rec.videoId}`} 
                    key={rec.videoId}
                    onClick={onClose}
                    className="flex space-x-3 group hover:bg-gray-50 dark:hover:bg-gray-800/50 p-2 -mx-2 rounded-xl transition-colors"
                  >
                     <img src={`https://img.youtube.com/vi/${rec.videoId}/mqdefault.jpg`} alt="" className="w-32 h-20 object-cover rounded-lg bg-gray-200 dark:bg-gray-800 shrink-0" />
                     <h4 className="text-sm font-medium text-gray-900 dark:text-gray-100 group-hover:text-red-500 line-clamp-3">
                       {rec.title}
                     </h4>
                   </a>
                ))}
              </div>
            )}
          </div>
        )}
      </aside>
    </div>
  );
};

export default AIAssistantPanel;
