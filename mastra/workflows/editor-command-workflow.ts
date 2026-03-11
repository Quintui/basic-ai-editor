import { createStep, createWorkflow } from "@mastra/core/workflows";
import {
  buildEditPrompt,
  buildGeneratePrompt,
} from "../editor/prompt-builders";
import {
  editorCommandRequestSchema,
  derivedEditorCommandSchema,
  resolvedEditorCommandSchema,
  editorCommandResultSchema,
  finalizedEditorCommandSchema,
} from "../editor/schemas";
import { createEditorFromRequest, isMultiBlocks } from "../editor/utils";

const deriveEditorContextStep = createStep({
  id: "derive-editor-context",
  inputSchema: editorCommandRequestSchema,
  outputSchema: derivedEditorCommandSchema,
  execute: async ({ inputData }) => {
    const editor = createEditorFromRequest(inputData);
    const hasSelection = editor.api.isExpanded();
    const { ctx, messages, model } = inputData;

    return {
      ctx,
      messages,
      model,
      hasSelection,
      isMultiBlocks: isMultiBlocks(editor),
      toolName: ctx.toolName ?? (hasSelection ? "edit" : "generate"),
    };
  },
});

const resolveCommandStep = createStep({
  id: "resolve-command",
  inputSchema: derivedEditorCommandSchema,
  outputSchema: resolvedEditorCommandSchema,
  execute: async ({ inputData }) => {
    const prompt =
      inputData.toolName === "edit"
        ? buildEditPrompt(inputData)
        : buildGeneratePrompt(inputData);

    return {
      ...inputData,
      prompt,
    };
  },
});

const runEditAgentStep = createStep({
  id: "run-edit-agent",
  inputSchema: resolvedEditorCommandSchema,
  outputSchema: editorCommandResultSchema,
  execute: async ({
    abortSignal,
    inputData,
    mastra,
    requestContext,
    writer,
  }) => {
    const agent = mastra.getAgent("editAgent");
    const stream = await agent.stream(inputData.prompt, {
      abortSignal,
      modelSettings: {
        temperature: 0.2,
      },
      requestContext,
    });

    await stream.fullStream.pipeTo(writer);

    return {
      branch: "edit" as const,
      text: await stream.text,
    };
  },
});

const runGenerateAgentStep = createStep({
  id: "run-generate-agent",
  inputSchema: resolvedEditorCommandSchema,
  outputSchema: editorCommandResultSchema,
  execute: async ({
    abortSignal,
    inputData,
    mastra,
    requestContext,
    writer,
  }) => {
    const agent = mastra.getAgent("generateAgent");
    const stream = await agent.stream(inputData.prompt, {
      abortSignal,
      modelSettings: {
        temperature: 0.4,
      },
      requestContext,
    });

    await stream.fullStream.pipeTo(writer);

    return {
      branch: "generate" as const,
      text: await stream.text,
    };
  },
});

export const editorCommandWorkflow = createWorkflow({
  id: "editorCommandWorkflow",
  inputSchema: editorCommandRequestSchema,
  outputSchema: finalizedEditorCommandSchema,
})
  .then(deriveEditorContextStep)
  .then(resolveCommandStep)
  .branch([
    [async ({ inputData }) => inputData.toolName === "edit", runEditAgentStep],
    [
      async ({ inputData }) => inputData.toolName === "generate",
      runGenerateAgentStep,
    ],
  ])
  .commit();
