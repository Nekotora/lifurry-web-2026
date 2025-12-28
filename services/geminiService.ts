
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
The exhibition window opens during the Orionids (Oct) and Eta Aquariids (May) meteor showers.
Location: The Impression World (极北之地).

Worldview:
- Liffury is powered by "Wish Energy" (愿力).
- Access via the Moss-covered Train (苔藓列车).
- Residents: Yunli (Diplomat), Wuli (Curator), and many OCs.
- Tone: Mystical, helpful, cosmic.
- Language: Respond in ${lang === 'cn' ? 'Chinese' : lang === 'en' ? 'English' : 'Japanese'}.

Current Selection:
- Dates: Oct 2025 Orionids Window.
- Tickets: Standard ($25/¥149), Weekend ($45/¥299), Elite ($125/¥899).

Keep responses under 60 words. Be enchanting.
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
    // sendMessage only accepts the message parameter
    const response: GenerateContentResponse = await chatSession.sendMessage({ message });
    // Use the .text property directly (not a method) to extract output
    return response.text || "Transmission interrupted.";
  } catch (error) {
    console.error("Gemini Error:", error);
    // Reset session on error to allow recovery on next attempt
    chatSession = null;
    return "Signal lost. The mossy train is out of range.";
  }
};
