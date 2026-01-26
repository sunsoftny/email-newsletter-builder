import { AiFeatures, EditorState } from './types';

// Helper to make API calls
async function callAiApi<T>(endpoint: string, body: any): Promise<T> {
  const response = await fetch(`/api/email-templates/ai/${endpoint}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || 'AI API request failed');
  }

  return response.json();
}

export const apiAiFeatures: AiFeatures = {
  onTextConnect: async (mode: string, context: string, prompt?: string) => {
    const result = await callAiApi<{ text: string }>('text', { mode, context, prompt });
    return result.text;
  },

  onImageConnect: async (prompt: string) => {
    const result = await callAiApi<{ url: string }>('image', { prompt });
    return result.url;
  },

  onLayoutConnect: async (prompt: string) => {
    const result = await callAiApi<{ layout: EditorState }>('layout', { prompt });

    // Basic validation to prevent UI crashes
    if (!result.layout) {
      throw new Error("AI did not return a layout");
    }
    if (!Array.isArray(result.layout.elements)) {
      throw new Error("Invalid layout: missing elements array");
    }
    if (!result.layout.canvasSettings || typeof result.layout.canvasSettings.width !== 'number') {
      // We could attempt to patch it here, or just throw
      console.warn("AI returned invalid canvasSettings, applying defaults");
      const defaults = {
        width: 600,
        backgroundColor: '#ffffff',
        fontFamily: 'Arial, sans-serif',
      };
      result.layout.canvasSettings = {
        ...defaults,
        ...result.layout.canvasSettings
      };
    }

    return result.layout;
  },

  onAnalyzeConnect: async (data: any, html: string) => {
    const result = await callAiApi<{ subjectLines: string[]; spamScore?: number }>('analyze', { data, html });
    return result;
  },
};
