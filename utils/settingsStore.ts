import { create } from 'zustand';

interface AppSettings {
  theme: 'light' | 'dark' | 'system';
  llmProvider: 'google' | 'openai';
  
  googleApiKey: string;
  googleModel: string;
  
  openaiBaseUrl: string;
  openaiApiKey: string;
  openaiModel: string;
}

interface SettingsStore {
  settings: AppSettings;
  updateSettings: (settings: Partial<AppSettings>) => void;
}

const defaultSettings: AppSettings = {
  theme: 'system',
  llmProvider: 'google',
  googleApiKey: '',
  googleModel: 'gemini-2.5-flash',
  openaiBaseUrl: 'https://api.openai.com/v1',
  openaiApiKey: '',
  openaiModel: 'gpt-4o-mini'
};

const loadSettings = (): AppSettings => {
  const saved = localStorage.getItem('focustube-settings-v4');
  if (saved) {
    try {
      return { ...defaultSettings, ...JSON.parse(saved) };
    } catch {}
  }
  return defaultSettings;
};

export const useSettingsStore = create<SettingsStore>((set) => ({
  settings: loadSettings(),
  updateSettings: (newSettings) => set((state) => {
    const updated = { ...state.settings, ...newSettings };
    localStorage.setItem('focustube-settings-v4', JSON.stringify(updated));
    return { settings: updated };
  })
}));
