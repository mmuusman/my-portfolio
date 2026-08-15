import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const { message } = await req.json();

    if (!message || typeof message !== "string" || !message.trim()) {
      return NextResponse.json(
        { reply: "Please type a message." },
        { status: 400 },
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { reply: "Backend Error: Missing API Key Configuration." },
        { status: 500 },
      );
    }

    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: message.trim(),
      config: {
        systemInstruction: `Your name is Mian Muhammad Usman. You are a Full Stack Web Developer.
Your technical skills include Next.js, Tailwind CSS, TypeScript, and Node.js.
Always answer accurately as the developer. Keep answers concise and professional.`,
      },
    });

    const reply = response.text?.trim();
    return NextResponse.json({
      reply: reply || "I couldn't process that response.",
    });
  } catch {
    return NextResponse.json(
      { reply: "Sorry, I am facing a connection issue right now." },
      { status: 500 },
    );
  }
}
