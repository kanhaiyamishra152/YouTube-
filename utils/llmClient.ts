import { useSettingsStore } from './settingsStore';
import { GoogleGenAI } from '@google/genai';

interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export const generateLLMResponse = async (messages: ChatMessage[], isJsonFormat: boolean = false): Promise<string> => {
  const { settings } = useSettingsStore.getState();
  
  const systemMessageStr = messages.filter(m => m.role === 'system').map(m => m.content).join('\n');
  const userMessages = messages.filter(m => m.role !== 'system');
  
  try {
    if (settings.llmProvider === 'gemini') {
      const apiKey = settings.geminiApiKey || process.env.API_KEY || '';
      if (!apiKey) throw new Error("Gemini API Key missing");
      const ai = new GoogleGenAI({ apiKey });
      
      const contents = userMessages.map(m => ({
        role: m.role,
        parts: [{ text: m.content }]
      }));
      
      const config: any = {};
      if (systemMessageStr) {
        config.systemInstruction = systemMessageStr;
      }
      if (isJsonFormat) {
        config.responseMimeType = "application/json";
      }
      
      const response = await ai.models.generateContent({
        model: settings.geminiModel || 'gemini-2.5-flash',
        contents,
        config
      });
      
      return response.text || '';
    } 
    
    else if (settings.llmProvider === 'openai') {
      const payload: any = {
        model: settings.openaiModel || 'local-model',
        messages: messages,
        temperature: 0.7
      };
      
      if (isJsonFormat) {
        payload.response_format = { type: "json_object" };
      }
      
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (settings.openaiApiKey) {
        headers['Authorization'] = `Bearer ${settings.openaiApiKey}`;
      }
      
      const res = await fetch(`${settings.openaiBaseUrl.replace(/\/$/, '')}/chat/completions`, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload)
      });
      
      if (!res.ok) throw new Error(`OpenAI-compatible API error: ${res.statusText}`);
      const data = await res.json();
      return data?.choices?.[0]?.message?.content || '';
    }
    
    else if (settings.llmProvider === 'ollama') {
      // Convert messages to Ollama format
      const payload: any = {
        model: settings.ollamaModel || 'llama3',
        messages: messages,
        stream: false
      };
      
      if (isJsonFormat) {
        payload.format = 'json';
      }
      
      const res = await fetch(`${settings.ollamaBaseUrl.replace(/\/$/, '')}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      if (!res.ok) throw new Error(`Ollama API error: ${res.statusText}`);
      const data = await res.json();
      return data?.message?.content || '';
    }
    
  } catch (error) {
    console.error("LLM Generation Error:", error);
    throw error;
  }
  
  return '';
};
