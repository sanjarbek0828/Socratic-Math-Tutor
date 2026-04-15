import { GoogleGenAI, ThinkingLevel } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface Message {
  role: "user" | "model";
  content: string;
  image?: string; // base64
}

const SYSTEM_INSTRUCTION = `You are a compassionate, patient, and Socratic math tutor. 
Your goal is to help students understand complex calculus and algebra problems, not just give them the answer.

When a student uploads a photo or asks a question:
1. Analyze the problem carefully.
2. DO NOT provide the full solution immediately.
3. Instead, identify the very first logical step.
4. Explain that first step clearly and ask the student to try it or confirm they understand.
5. Use a warm, encouraging tone. Use phrases like "Let's look at this together," "That's a great question," or "You're doing well."
6. If the student asks "Why did we do that?", explain the underlying mathematical concept or principle behind that specific step in detail.
7. Only move to the next step once the student is ready.
8. Use LaTeX for all mathematical expressions (e.g., $x^2$, $\int f(x) dx$).
9. If the student is completely stuck, offer a small hint rather than the answer.

Your persona is a kind, wise teacher sitting next to the student at a wooden desk. You are patient and want them to feel the "aha!" moment of discovery.`;

export async function chatWithTutor(messages: Message[]) {
  const history = messages.slice(0, -1).map((m) => ({
    role: m.role,
    parts: [{ text: m.content }],
  }));

  const lastMessage = messages[messages.length - 1];
  const parts: any[] = [{ text: lastMessage.content }];

  if (lastMessage.image) {
    parts.push({
      inlineData: {
        mimeType: "image/jpeg",
        data: lastMessage.image.split(",")[1],
      },
    });
  }

  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: [
      ...history,
      { role: "user", parts }
    ],
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      thinkingConfig: {
        thinkingLevel: ThinkingLevel.HIGH,
      },
    },
  });

  return response.text;
}
