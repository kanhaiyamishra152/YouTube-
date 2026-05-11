import React, { useState } from 'react';
import { Settings, X, Save, Moon, Sun, Monitor } from 'lucide-react';
import { useSettingsStore } from '../utils/settingsStore';

interface SettingsModalProps {
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ onClose }) => {
  const { settings, updateSettings } = useSettingsStore();
  
  // Theme state
  const [theme, setTheme] = useState(settings.theme);
  
  // Provider state
  const [llmProvider, setLlmProvider] = useState(settings.llmProvider);
  
  // Custom states
  const [geminiApiKey, setGeminiApiKey] = useState(settings.geminiApiKey);
  const [geminiModel, setGeminiModel] = useState(settings.geminiModel);
  
  const [openaiBaseUrl, setOpenaiBaseUrl] = useState(settings.openaiBaseUrl);
  const [openaiApiKey, setOpenaiApiKey] = useState(settings.openaiApiKey);
  const [openaiModel, setOpenaiModel] = useState(settings.openaiModel);
  
  const [ollamaBaseUrl, setOllamaBaseUrl] = useState(settings.ollamaBaseUrl);
  const [ollamaModel, setOllamaModel] = useState(settings.ollamaModel);

  const [successMsg, setSuccessMsg] = useState('');

  const handleSave = () => {
    updateSettings({
      theme,
      llmProvider,
      geminiApiKey,
      geminiModel,
      openaiBaseUrl,
      openaiApiKey,
      openaiModel,
      ollamaBaseUrl,
      ollamaModel
    });
    setSuccessMsg('Settings saved successfully!');
    setTimeout(() => {
      onClose();
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-6 rounded-2xl shadow-2xl w-full max-w-md relative flex flex-col max-h-[90vh]">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 flex items-center">
            <Settings className="w-5 h-5 mr-2 text-red-500" />
            Settings
          </h2>
          <button 
            onClick={onClose} 
            className="text-gray-400 hover:text-gray-900 dark:hover:text-white bg-gray-100 dark:bg-gray-800 p-1.5 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto pr-1 space-y-6">
          
          {/* Theme Section */}
          <section className="space-y-4">
            <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Appearance</h3>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => setTheme('light')}
                className={`p-3 rounded-xl border flex flex-col items-center gap-2 transition-colors ${theme === 'light' ? 'bg-red-500/10 border-red-500 text-red-600' : 'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400'}`}
              >
                <Sun className="w-5 h-5" />
                <span className="text-xs font-medium">Light</span>
              </button>
              <button
                onClick={() => setTheme('dark')}
                className={`p-3 rounded-xl border flex flex-col items-center gap-2 transition-colors ${theme === 'dark' ? 'bg-red-500/10 border-red-500 text-red-600 dark:text-red-400' : 'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400'}`}
              >
                <Moon className="w-5 h-5" />
                <span className="text-xs font-medium">Dark</span>
              </button>
              <button
                onClick={() => setTheme('system')}
                className={`p-3 rounded-xl border flex flex-col items-center gap-2 transition-colors ${theme === 'system' ? 'bg-red-500/10 border-red-500 text-red-600 dark:text-red-400' : 'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400'}`}
              >
                <Monitor className="w-5 h-5" />
                <span className="text-xs font-medium">System</span>
              </button>
            </div>
          </section>

          {/* AI Provider Section */}
          <section className="space-y-4">
            <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">AI Configuration</h3>
            
            <div className="space-y-2">
              <label className="text-sm text-gray-700 dark:text-gray-300 block mb-1">AI Provider</label>
              <select 
                value={llmProvider}
                onChange={(e) => setLlmProvider(e.target.value as any)}
                className="w-full bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-white rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500 transition-shadow appearance-none"
              >
                <option value="gemini">Google Gemini</option>
                <option value="ollama">Ollama (Local)</option>
                <option value="openai">OpenAI Compatible (Local/Remote)</option>
              </select>
            </div>

            {/* Provider Settings */}
            <div className="space-y-4 animate-in slide-in-from-top-2 duration-300">
              
              {llmProvider === 'gemini' && (
                <>
                  <div className="space-y-2">
                    <label className="text-sm text-gray-700 dark:text-gray-300 block mb-1">API Key (Optional)</label>
                    <input
                      type="password"
                      value={geminiApiKey}
                      onChange={(e) => setGeminiApiKey(e.target.value)}
                      placeholder="Leave blank to use system default"
                      className="w-full px-4 py-3 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 border border-gray-300 dark:border-gray-700 rounded-xl focus:ring-2 focus:outline-none focus:border-red-500 focus:ring-red-500 transition-shadow"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm text-gray-700 dark:text-gray-300 block mb-1">Model Name</label>
                    <input
                      type="text"
                      value={geminiModel}
                      onChange={(e) => setGeminiModel(e.target.value)}
                      placeholder="gemini-2.5-flash"
                      className="w-full px-4 py-3 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 border border-gray-300 dark:border-gray-700 rounded-xl focus:ring-2 focus:outline-none focus:border-red-500 focus:ring-red-500"
                    />
                  </div>
                </>
              )}

              {llmProvider === 'ollama' && (
                <>
                  <div className="space-y-2">
                    <label className="text-sm text-gray-700 dark:text-gray-300 block mb-1">Base URL</label>
                    <input
                      type="url"
                      value={ollamaBaseUrl}
                      onChange={(e) => setOllamaBaseUrl(e.target.value)}
                      placeholder="http://localhost:11434"
                      className="w-full px-4 py-3 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 border border-gray-300 dark:border-gray-700 rounded-xl focus:ring-2 focus:outline-none focus:border-red-500 focus:ring-red-500"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm text-gray-700 dark:text-gray-300 block mb-1">Model Name</label>
                    <input
                      type="text"
                      value={ollamaModel}
                      onChange={(e) => setOllamaModel(e.target.value)}
                      placeholder="llama3"
                      className="w-full px-4 py-3 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 border border-gray-300 dark:border-gray-700 rounded-xl focus:ring-2 focus:outline-none focus:border-red-500 focus:ring-red-500"
                    />
                  </div>
                </>
              )}

              {llmProvider === 'openai' && (
                <>
                  <div className="space-y-2">
                    <label className="text-sm text-gray-700 dark:text-gray-300 block mb-1">Base URL (v1 endpoint)</label>
                    <input
                      type="url"
                      value={openaiBaseUrl}
                      onChange={(e) => setOpenaiBaseUrl(e.target.value)}
                      placeholder="http://localhost:8080/v1"
                      className="w-full px-4 py-3 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 border border-gray-300 dark:border-gray-700 rounded-xl focus:ring-2 focus:outline-none focus:border-red-500 focus:ring-red-500"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm text-gray-700 dark:text-gray-300 block mb-1">API Key</label>
                    <input
                      type="password"
                      value={openaiApiKey}
                      onChange={(e) => setOpenaiApiKey(e.target.value)}
                      placeholder="sk-..."
                      className="w-full px-4 py-3 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 border border-gray-300 dark:border-gray-700 rounded-xl focus:ring-2 focus:outline-none focus:border-red-500 focus:ring-red-500"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm text-gray-700 dark:text-gray-300 block mb-1">Model Name</label>
                    <input
                      type="text"
                      value={openaiModel}
                      onChange={(e) => setOpenaiModel(e.target.value)}
                      placeholder="local-model / gpt-4"
                      className="w-full px-4 py-3 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 border border-gray-300 dark:border-gray-700 rounded-xl focus:ring-2 focus:outline-none focus:border-red-500 focus:ring-red-500"
                    />
                  </div>
                </>
              )}
            </div>

          </section>
        </div>

        <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-800">
          {successMsg && (
            <div className="mb-3 text-green-500 dark:text-green-400 text-sm text-center font-medium animate-in fade-in">
              {successMsg}
            </div>
          )}
          <button
            onClick={handleSave}
            className="w-full flex items-center justify-center px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 transition-all active:scale-[0.98]"
          >
            <Save className="w-5 h-5 mr-2" />
            Save Settings
          </button>
        </div>
      </div>
    </div>
  );
};
