
import { Language } from '../types';

export const sendMessageToGemini = async (message: string, lang: Language): Promise<string> => {
  try {
    const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
    const response = await fetch(`${apiBase}/ai/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, lang }),
    });

    const data = await response.json().catch(() => null) as any;

    if (!response.ok || !data?.success) {
      return data?.error || 'The moss is blocking the signal. Try calling when the sky clears.';
    }

    return data?.data?.text || 'The wind scattered the message...';
  } catch (error) {
    console.error('AI Error:', error);
    return 'The moss is blocking the signal. Try calling when the sky clears.';
  }
};
