import { handleWorkflowStream } from "@mastra/ai-sdk";
import { createUIMessageStreamResponse, type UIMessageChunk } from "ai";
import { NextResponse } from "next/server";

import { mastra } from "@/mastra";
import { editorCommandRequestSchema } from "@/mastra/editor/schemas";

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

    return createUIMessageStreamResponse({ stream: stream as ReadableStream<UIMessageChunk> });
  } catch {
    return NextResponse.json(
      { error: "Failed to process AI request" },
      { status: 500 },
    );
  }
}
