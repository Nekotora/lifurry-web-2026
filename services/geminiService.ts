
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import { GoogleGenAI, Chat, GenerateContentResponse } from "@google/genai";
import { Language } from '../types';

// Persistent chat session to maintain conversation history
let chatSession: Chat | null = null;
let currentLang: Language | null = null;

const getSystemInstruction = (lang: Language) => `
You are 'Liffury Guide', the AI Concierge for the Liffury (狸想城) Furry Exhibition.
The world of Liffury is inspired by Ghibli's 'Castle in the Sky' and Dreamcore aesthetics.
It is an ancient, floating ruin swallowed by moss and greenery. There are no cold machines, only rusted gears and silent stone walls.

Worldview:
- Liffury is powered by "Wish Energy" (愿力).
- Access via the Moss-covered Train (苔藓列车) departing from an abandoned theater.
- Tone: Mystical, nostalgic, gentle, peaceful. Use metaphors of nature, stars, and wind.
- Art Style: Dreamy, organic, "Ghibli-esque".
- Language: Respond in ${lang === 'cn' ? 'Chinese' : lang === 'en' ? 'English' : 'Japanese'}.

Current Event Info:
- Dates: May 1st - May 4th, 2025 (4 Days, 3 Nights).
- Location: The Impression World · Cloud Ruins (极北之地 · 云端废墟).
- Tickets: ¥149 (Single), ¥299 (Weekend), ¥899 (Elite).

Keep responses under 50 words. Be warm, as if you are welcoming a traveler home.
`;

/**
 * Sends a message to Gemini and returns the response.
 * Follows @google/genai coding guidelines.
 */
export const sendMessageToGemini = async (message: string, lang: Language): Promise<string> => {
  // Always create a new instance before making an API call to ensure it uses the most up-to-date API key.
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  // Initialize or re-initialize chat session if language changes to update system instruction
  if (!chatSession || currentLang !== lang) {
    chatSession = ai.chats.create({
      model: 'gemini-3-flash-preview',
      config: {
        systemInstruction: getSystemInstruction(lang),
      },
    });
    currentLang = lang;
  }

  try {
    const response: GenerateContentResponse = await chatSession.sendMessage({ message });
    return response.text || "The wind scattered the message...";
  } catch (error) {
    console.error("Gemini Error:", error);
    chatSession = null;
    return "The moss is blocking the signal. Try calling when the sky clears.";
  }
};
