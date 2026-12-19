import { NextResponse } from "next/server";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";

export async function POST(request) {
  try {
    const { message } = await request.json();

    if (!message || message.trim() === "") {
      return NextResponse.json(
        { error: "Message cannot be empty." },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;

    // Graceful fallback if API key is not yet set up in .env.local
    if (!apiKey || apiKey === "AQ.Ab8RN6LU7vUV5j8p1EfdIOO2Z6C8blyWlKSFx2wAjB3tP7n8FA") {
      return NextResponse.json({
        reply:
          "Hello founder! (Demo Mode) I am your StartupHub AI Copilot built with LangChain and Google Gemini. Please add your free GEMINI_API_KEY to `.env.local` to unlock real-time generative responses. In the meantime, I recommend focusing on customer discovery, calculating your CAC/LTV, and keeping your pitch deck under 12 slides!",
      });
    }

    // 1. Initialize LangChain with Google Gemini
    const model = new ChatGoogleGenerativeAI({
      model: "gemini-3.5-flash-lite",
      apiKey,
      temperature: 0.7,
      maxRetries: 2,
    });

    // 2. Structured System Prompt defining the AI Persona
    const systemPrompt = new SystemMessage(
      "You are the StartupHub AI Copilot & Pitch Advisor. You help tech founders refine their elevator pitch, evaluate startup business models, prepare for venture capital due diligence, and explain terms like SAFE notes, ARR, and pre-money valuation. Keep your answers concise, practical, and highly actionable (under 120 words)."
    );

    const userPrompt = new HumanMessage(message);

    // 3. LangChain Model Invocation
    const response = await model.invoke([systemPrompt, userPrompt]);

    return NextResponse.json({ reply: response.content });
  } catch (error) {
    console.error("LangChain Gemini error:", error);
    return NextResponse.json(
      {
        reply:
          "I encountered a temporary connection issue. Please verify your GEMINI_API_KEY in .env.local and try again!",
      },
      { status: 500 }
    );
  }
}
