import { NextResponse } from "next/server";

import { mastra } from "@/mastra";
import { copilotRequestSchema } from "@/mastra/editor/schemas";

export async function POST(req: Request) {
  const { prompt, system } = copilotRequestSchema.parse(await req.json());

  try {
    const result = await mastra.getAgent("copilotAgent").generate(prompt, {
      abortSignal: req.signal,
      instructions: system,
      modelSettings: {
        maxOutputTokens: 50,
        temperature: 0.7,
      },
    });

    return NextResponse.json({ text: result.text });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      return NextResponse.json(null, { status: 408 });
    }

    return NextResponse.json(
      { error: "Failed to process AI request" },
      { status: 500 },
    );
  }
}
