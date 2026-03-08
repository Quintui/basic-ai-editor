import { createOpenRouter } from "@openrouter/ai-sdk-provider";
import { streamText, type UIMessage } from "ai";
import { NextResponse } from "next/server";
import { createSlateEditor } from "platejs";

import { EditorBaseKit } from "@/components/editor/editor-base-kit";
import { markdownJoinerTransform } from "@/lib/markdown-joiner-transform";

import { getEditPrompt, getGeneratePrompt } from "./prompts";

export const maxDuration = 30;

type RequestBody = {
  apiKey?: string;
  ctx: {
    children: unknown[];
    selection: unknown | null;
    toolName?: "edit" | "generate" | null;
  };
  messages?: UIMessage[];
  model?: string;
};

export async function POST(req: Request) {
  const { apiKey: key, ctx, messages = [], model }: RequestBody = await req.json();
  const apiKey = key || process.env.OPENROUTER_API_KEY;

  if (!apiKey) {
    return NextResponse.json({ error: "Missing OpenRouter API key." }, { status: 401 });
  }

  const editor = createSlateEditor({
    plugins: EditorBaseKit,
    selection: ctx.selection as never,
    value: ctx.children as never,
  });

  const toolName = ctx.toolName || (editor.api.isExpanded() ? "edit" : "generate");
  const openrouter = createOpenRouter({ apiKey });
  const prompt =
    toolName === "edit"
      ? getEditPrompt(editor, { messages })
      : getGeneratePrompt(editor, { messages });

  try {
    const result = streamText({
      experimental_transform: markdownJoinerTransform(),
      model: openrouter(resolveModel(model, "openai/gpt-4o-mini")),
      prompt,
    });

    return result.toUIMessageStreamResponse();
  } catch {
    return NextResponse.json({ error: "Failed to process AI request" }, { status: 500 });
  }
}

function resolveModel(model: string | undefined, fallback: string) {
  if (!model) return fallback;
  return model;
}
