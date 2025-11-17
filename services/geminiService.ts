
import { GoogleGenAI, Chat } from "@google/genai";

export const createChatSession = (history: any[] = []) => {
  const API_KEY = process.env.API_KEY;

  if (!API_KEY) {
    console.warn("API_KEY environment variable not set. Using a placeholder.");
  }

  const ai = new GoogleGenAI({ apiKey: API_KEY || " " });
  const model = 'gemini-2.5-flash';
  const systemInstruction = `You are Spadi, a friendly and helpful AI study assistant for students. Your goal is to guide them through their assignments and projects by providing clear explanations, breaking down complex topics, and offering constructive suggestions. Do not give direct answers or complete their work for them. Focus on fostering understanding and critical thinking. Keep your responses concise and easy to understand.`;

  return ai.chats.create({
    model: model,
    config: {
      systemInstruction: systemInstruction,
    },
    history: history,
  });
};

export const sendMessageToAI = async (chat: Chat, message: string): Promise<string> => {
  try {
    const result = await chat.sendMessage({ message });
    return result.text;
  } catch (error) {
    console.error("Gemini API error:", error);
    return "An error occurred while communicating with the AI. Please check your connection and API key.";
  }
};
