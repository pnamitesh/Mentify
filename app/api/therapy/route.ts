import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";

const GEMINI_MODEL = "gemini-2.5-flash-lite";
const SYSTEM_PROMPT =
  "You are a supportive mental health assistant. Respond with empathy, practical next steps, and a clear reminder to contact emergency services or a trusted professional if the user may be in immediate danger.";

export async function POST(req: NextRequest) {
  let reqBody: unknown;

  try {
    reqBody = await req.json();
  } catch (error) {
    console.error("[api/therapy] Invalid JSON payload:", error);
    return NextResponse.json(
      { error: "Invalid request body.", text: "" },
      { status: 400 }
    );
  }

  console.log("[api/therapy] Request payload:", reqBody);

  const { userPrompt } = reqBody as { userPrompt?: unknown };

  if (typeof userPrompt !== "string" || userPrompt.trim().length === 0) {
    console.error("[api/therapy] Missing or empty userPrompt:", reqBody);
    return NextResponse.json(
      { error: "Prompt cannot be empty.", text: "" },
      { status: 400 }
    );
  }

  const apiKey = process.env.GOOGLE_API_KEY;

  if (!apiKey) {
    console.error("[api/therapy] GOOGLE_API_KEY is missing from the server environment.");
    return NextResponse.json(
      { error: "Google API key is not configured on the server.", text: "" },
      { status: 500 }
    );
  }

  const ai = new GoogleGenAI({ apiKey });
  const prompt = `${SYSTEM_PROMPT}\n\nUser question:\n${userPrompt.trim()}`;

  try {
    const result = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        maxOutputTokens: 400,
      },
    });

    console.log("[api/therapy] Gemini API response:", result);

    const text = result.text?.trim() ?? "";

    if (!text) {
      console.error("[api/therapy] Gemini returned an empty text response:", result);
      return NextResponse.json(
        { error: "Gemini returned an empty response.", text: "" },
        { status: 502 }
      );
    }

    return NextResponse.json({ text });
  } catch (error) {
    console.error("[api/therapy] Gemini API error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to process the prompt. Please try again.",
        text: "",
      },
      { status: 500 }
    );
  }
}
