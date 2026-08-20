import { useSettingsStore } from './settingsStore';

interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export const generateLLMResponse = async (messages: ChatMessage[], videoId?: string | null, isJsonFormat: boolean = false): Promise<string> => {
  const { settings } = useSettingsStore.getState();
  
  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ 
         messages,
         videoId,
         isJsonFormat,
        provider: settings.llmProvider,
        apiKey: settings.llmProvider === 'google' ? settings.googleApiKey : settings.openaiApiKey,
        baseUrl: settings.openaiBaseUrl,
        model: settings.llmProvider === 'google' ? settings.googleModel : settings.openaiModel
      })
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.error || `Server error: ${res.statusText}`);
    }

    const data = await res.json();
    return data?.text || '';
  } catch (error) {
    console.error("LLM Generation Error:", error);
    throw error;
  }
};
