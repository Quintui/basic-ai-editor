import type { UIMessage } from "ai";
import type { TRange, Value } from "platejs";
import { z } from "zod";

export const editorToolNameSchema = z.enum(["edit", "generate"]);

const editorChildrenSchema = z.custom<Value>();
const editorSelectionSchema = z.custom<TRange>();
const uiMessageSchema = z.custom<UIMessage>();

export const editorContextSchema = z.object({
  children: editorChildrenSchema,
  selection: editorSelectionSchema.nullable(),
  toolName: editorToolNameSchema.nullable().optional(),
});

export const editorCommandRequestSchema = z.object({
  ctx: editorContextSchema,
  messages: z.array(uiMessageSchema).optional().default([]),
  model: z.string().optional(),
});

export const derivedEditorCommandSchema = editorCommandRequestSchema.extend({
  hasSelection: z.boolean(),
  isMultiBlocks: z.boolean(),
  toolName: editorToolNameSchema,
});

export const resolvedEditorCommandSchema = derivedEditorCommandSchema.extend({
  prompt: z.string(),
});

export const editorCommandResultSchema = z.object({
  branch: editorToolNameSchema,
  text: z.string(),
});

export const finalizedEditorCommandSchema = z.object({
  branch: editorToolNameSchema,
  text: z.string(),
});

export const copilotRequestSchema = z.object({
  model: z.string().optional(),
  prompt: z.string(),
  system: z.string().optional(),
});

export type EditorCommandRequest = z.infer<typeof editorCommandRequestSchema>;
export type DerivedEditorCommandRequest = z.infer<typeof derivedEditorCommandSchema>;
export type CopilotRequest = z.infer<typeof copilotRequestSchema>;
export type EditorToolName = z.infer<typeof editorToolNameSchema>;
