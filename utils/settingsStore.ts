import { create } from 'zustand';

interface AppSettings {
  theme: 'light' | 'dark' | 'system';
  llmProvider: 'gemini' | 'ollama' | 'openai';
  
  geminiApiKey: string;
  geminiModel: string;
  
  openaiBaseUrl: string;
  openaiApiKey: string;
  openaiModel: string;
  
  ollamaBaseUrl: string;
  ollamaModel: string;
}

interface SettingsStore {
  settings: AppSettings;
  updateSettings: (settings: Partial<AppSettings>) => void;
}

const defaultSettings: AppSettings = {
  theme: 'system',
  llmProvider: 'gemini',
  
  geminiApiKey: '',
  geminiModel: 'gemini-2.5-flash',
  
  openaiBaseUrl: 'http://localhost:8080/v1',
  openaiApiKey: '',
  openaiModel: 'local-model',
  
  ollamaBaseUrl: 'http://localhost:11434',
  ollamaModel: 'llama3'
};

const loadSettings = (): AppSettings => {
  const saved = localStorage.getItem('focustube-settings-v2'); // new key to avoid conflicts
  if (saved) {
    try {
      return { ...defaultSettings, ...JSON.parse(saved) };
    } catch {}
  }
  // migrate from v1 if needed
  const oldSaved = localStorage.getItem('focustube-settings');
  if (oldSaved) {
    try {
      const old = JSON.parse(oldSaved);
      return {
        ...defaultSettings,
        llmProvider: old.llmProvider === 'custom' ? 'openai' : 'gemini',
        openaiBaseUrl: old.customBaseUrl || defaultSettings.openaiBaseUrl,
        openaiApiKey: old.customApiKey || defaultSettings.openaiApiKey,
      };
    } catch {}
  }
  return defaultSettings;
};

export const useSettingsStore = create<SettingsStore>((set) => ({
  settings: loadSettings(),
  updateSettings: (newSettings) => set((state) => {
    const updated = { ...state.settings, ...newSettings };
    localStorage.setItem('focustube-settings-v2', JSON.stringify(updated));
    return { settings: updated };
  })
}));
