import { getMarkdown } from "@platejs/ai";
import type { UIMessage } from "ai";
import dedent from "dedent";

import type { EditorCommandRequest } from "./schemas";
import {
  addSelection,
  buildStructuredPrompt,
  createEditorFromRequest,
  formatTextFromMessages,
  getMarkdownWithSelection,
  isMultiBlocks,
} from "./utils";

export function buildGeneratePrompt(request: EditorCommandRequest) {
  const editor = createEditorFromRequest(request);
  const messages = request.messages as UIMessage[];

  if (!isMultiBlocks(editor) && editor.api.isExpanded()) {
    addSelection(editor);
  }

  const backgroundData = editor.api.isExpanded()
    ? getMarkdownWithSelection(editor)
    : getMarkdown(editor, { type: "block" });

  return buildStructuredPrompt({
    backgroundData,
    examples: [
      "USER: Summarize the selected text. -> Return a concise summary.",
      "USER: Explain this paragraph. -> Return a plain-language explanation.",
      "USER: Continue writing. -> Return the next fitting markdown content only.",
    ],
    history: formatTextFromMessages(messages),
    rules: dedent`
      - Use the background data as the source of truth.
      - If <Selection> is present, prioritize it.
      - Return markdown only.
      - Do not wrap the result in code fences.
      - Do not add explanations before or after the result.
    `,
    task: dedent`
      You are an AI writing assistant inside a rich-text editor.
      Generate the result requested in the latest user message using the background data.
    `,
  });
}

export function buildEditPrompt(request: EditorCommandRequest) {
  const editor = createEditorFromRequest(request);
  const messages = request.messages as UIMessage[];

  if (isMultiBlocks(editor)) {
    const backgroundData = getMarkdownWithSelection(editor);

    return buildStructuredPrompt({
      backgroundData,
      history: formatTextFromMessages(messages),
      outputFormatting: "markdown",
      rules: dedent`
        - Return only the replacement content.
        - Preserve overall markdown structure unless the user asks to change it.
        - Do not include commentary.
        - Do not include code fences.
      `,
      task: "Edit the selected markdown content according to the user's request.",
    });
  }

  addSelection(editor);

  const backgroundData = getMarkdownWithSelection(editor);
  const endIndex = backgroundData.indexOf("<Selection>");
  const prefilledResponse = backgroundData.slice(0, endIndex);

  return buildStructuredPrompt({
    backgroundData,
    history: formatTextFromMessages(messages),
    outputFormatting: "markdown",
    prefilledResponse,
    rules: dedent`
      - Only modify text inside <Selection>.
      - Return only the replacement text for <Selection>.
      - Keep the output natural and grammatically correct.
      - Do not include the <Selection> tags.
    `,
    task: dedent`
      The background data contains a selected fragment marked with <Selection>.
      Rewrite only that fragment based on the user's request.
    `,
  });
}
