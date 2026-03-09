import { handleWorkflowStream } from "@mastra/ai-sdk";
import { createUIMessageStreamResponse } from "ai";
import { NextResponse } from "next/server";

import { mastra } from "@/src/mastra";
import { editorCommandRequestSchema } from "@/src/mastra/editor/schemas";

export const maxDuration = 30;

export async function POST(req: Request) {
  const body = editorCommandRequestSchema.parse(await req.json());
  const apiKey = process.env.OPENROUTER_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: "Missing OpenRouter API key." },
      { status: 401 },
    );
  }

  try {
    const stream = await handleWorkflowStream({
      mastra,
      params: {
        inputData: body,
      },
      workflowId: "editorCommandWorkflow",
    });

    return createUIMessageStreamResponse({ stream: stream as never });
  } catch {
    return NextResponse.json(
      { error: "Failed to process AI request" },
      { status: 500 },
    );
  }
}
