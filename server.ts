import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { YoutubeTranscript } from 'youtube-transcript';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Proxy route to LLM providers
  app.post("/api/chat", async (req, res) => {
    try {
      const { 
        messages,
        videoId,
        isJsonFormat, 
        provider, 
        apiKey, 
        baseUrl, 
        model 
      } = req.body;
      
      let systemMessageStr = messages.filter((m: any) => m.role === 'system').map((m: any) => m.content).join('\n');
      
      if (videoId) {
        try {
          const transcriptData = await YoutubeTranscript.fetchTranscript(videoId);
          if (transcriptData && transcriptData.length > 0) {
            const fullTranscript = transcriptData.map(t => t.text).join(' ');
            const truncated = fullTranscript.slice(0, 15000); // Prevent context limit explosion
            systemMessageStr += `\n\nHere is the video transcript for context:\n${truncated}${fullTranscript.length > 15000 ? '...' : ''}`;
          }
        } catch (e) {
          console.warn('Could not fetch transcript for video:', videoId);
          systemMessageStr += `\n\n(Note: The transcript for this video could not be retrieved. Proceed with general knowledge.)`;
        }
      }

      const userMessages = messages.filter((m: any) => m.role !== 'system');

      if (provider === 'google') {
        const finalApiKey = apiKey || process.env.GEMINI_API_KEY;
        if (!finalApiKey) {
          return res.status(400).json({ error: "Google Gemini API Key is missing. Please configure it in settings." });
        }
        
        const ai = new GoogleGenAI({ apiKey: finalApiKey });
        const contents = userMessages.map((m: any) => ({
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
        
        try {
          const response = await ai.models.generateContent({
            model: model || 'gemini-2.5-flash',
            contents,
            config
          });
          return res.json({ text: response.text || '' });
        } catch (genAiError: any) {
          let errorMessage = genAiError.message || "Google AI Error";
          try {
            const parsed = JSON.parse(errorMessage);
            if (parsed.error && parsed.error.message) {
              errorMessage = parsed.error.message;
            }
          } catch (e) {}
          if (!apiKey && errorMessage.toLowerCase().includes('api key')) {
            errorMessage += " (Please add your personal API Key in the Settings)";
          }
          return res.status(400).json({ error: errorMessage });
        }
      } 
      
      else if (provider === 'openai') {
        if (!apiKey) {
          return res.status(400).json({ error: "OpenAI API Key is missing. Please configure it in settings." });
        }
        
        const openaiMessages = [
          ...(systemMessageStr ? [{ role: 'system', content: systemMessageStr }] : []),
          ...userMessages
        ];

        const payload: any = {
          model: model || 'gpt-4o-mini',
          messages: openaiMessages,
          temperature: 0.7
        };
        
        if (isJsonFormat) {
          payload.response_format = { type: "json_object" };
        }

        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        };

        const fetchUrl = `${baseUrl.replace(/\/$/, '')}/chat/completions`;
        const openaiRes = await fetch(fetchUrl, {
          method: "POST",
          headers,
          body: JSON.stringify(payload)
        });

        if (!openaiRes.ok) {
          const errText = await openaiRes.text();
          console.error("OpenAI-compatible Error:", errText);
          
          let errMsg = `API error: ${openaiRes.statusText}`;
          try {
            const parsed = JSON.parse(errText);
            if (parsed.error && parsed.error.message) {
              errMsg = parsed.error.message;
            } else if (parsed.error && typeof parsed.error === 'string') {
              errMsg = parsed.error;
            }
          } catch (e) {
            // keep default
          }
          
          return res.status(openaiRes.status).json({ error: errMsg });
        }

        const data = await openaiRes.json();
        return res.json({ text: data?.choices?.[0]?.message?.content || '' });
      }
      
      return res.status(400).json({ error: "Invalid provider selected." });

    } catch (error: any) {
      console.error("Server API Error:", error);
      
      let errorMessage = error.message || "Internal Server Error";
      try {
        const parsed = JSON.parse(errorMessage);
        if (parsed.error && parsed.error.message) {
          errorMessage = parsed.error.message;
        }
      } catch (e) {
        // Not a JSON string, keep the original message
      }
      
      res.status(500).json({ error: errorMessage });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
