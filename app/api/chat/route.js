
import { NextResponse } from "next/server";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";

export async function POST(request) {
  try {
    const { message } = await request.json();

    // Validate user message
    if (!message || typeof message !== "string" || message.trim() === "") {
      return NextResponse.json(
        { error: "Message cannot be empty." },
        { status: 400 }
      );
    }

    // Get API key securely from environment variables
    const apiKey = process.env.GEMINI_API_KEY;

    // Demo mode if API key is missing
    if (!apiKey) {
      return NextResponse.json({
        reply:
          "Hello founder! (Demo Mode) I am your StartupHub AI Copilot built with LangChain and Google Gemini. Please add your GEMINI_API_KEY to .env.local to unlock real-time generative responses. In the meantime, focus on customer discovery, calculating your CAC/LTV, and keeping your pitch deck under 12 slides!",
      });
    }

    // Initialize Google Gemini
    const model = new ChatGoogleGenerativeAI({
      model: "gemini-3.5-flash-lite",
      apiKey,
      temperature: 0.7,
      maxRetries: 2,
    });

    // System instructions
    const systemPrompt = new SystemMessage(
      "You are the StartupHub AI Copilot & Pitch Advisor. You help tech founders refine their elevator pitch, evaluate startup business models, prepare for venture capital due diligence, and explain terms like SAFE notes, ARR, and pre-money valuation. Keep your answers concise, practical, and highly actionable (under 120 words)."
    );

    // User message
    const userPrompt = new HumanMessage(message.trim());

    // Generate AI response
    const response = await model.invoke([
      systemPrompt,
      userPrompt,
    ]);

    return NextResponse.json({
      reply: response.content,
    });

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
