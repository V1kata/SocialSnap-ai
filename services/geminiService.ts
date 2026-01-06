
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult } from "../types";

export const analyzeImage = async (base64Image: string, mimeType: string): Promise<AnalysisResult> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const prompt = `
    Analyze this image in detail and generate engaging social media content.
    Provide an 'instagram' version which is punchy, uses emojis, and is conversational.
    Provide a 'facebook' version which is slightly more informative and community-focused.
    Include a set of relevant hashtags for each platform.
    Also provide a short 'description' of the image itself for context.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: mimeType,
            data: base64Image
          }
        },
        { text: prompt }
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          description: { type: Type.STRING },
          instagram: {
            type: Type.OBJECT,
            properties: {
              text: { type: Type.STRING },
              hashtags: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["text", "hashtags"]
          },
          facebook: {
            type: Type.OBJECT,
            properties: {
              text: { type: Type.STRING },
              hashtags: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["text", "hashtags"]
          }
        },
        required: ["description", "instagram", "facebook"]
      }
    }
  });

  const result = JSON.parse(response.text || "{}");
  return result as AnalysisResult;
};
