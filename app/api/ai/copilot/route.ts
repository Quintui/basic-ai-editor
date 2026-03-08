import { createOpenRouter } from "@openrouter/ai-sdk-provider";
import { generateText } from "ai";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const { apiKey: key, model, prompt, system } = await req.json();
  const apiKey = key || process.env.OPENROUTER_API_KEY;

  if (!apiKey) {
    return NextResponse.json({ error: "Missing OpenRouter API key." }, { status: 401 });
  }

  try {
    const openrouter = createOpenRouter({ apiKey });
    const result = await generateText({
      abortSignal: req.signal,
      maxOutputTokens: 50,
      model: openrouter(resolveModel(model, "openai/gpt-4o-mini")),
      prompt,
      system,
      temperature: 0.7,
    });

    return NextResponse.json({ text: result.text });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      return NextResponse.json(null, { status: 408 });
    }

    return NextResponse.json({ error: "Failed to process AI request" }, { status: 500 });
  }
}

function resolveModel(model: string | undefined, fallback: string) {
  if (!model) return fallback;
  return model;
}
