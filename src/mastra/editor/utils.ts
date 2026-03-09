import { getMarkdown } from "@platejs/ai";
import { serializeMd } from "@platejs/markdown";
import type { UIMessage } from "ai";
import dedent from "dedent";
import { RangeApi, type SlateEditor, createSlateEditor } from "platejs";

import { EditorBaseKit } from "@/components/editor/editor-base-kit";

import type { EditorCommandRequest } from "./schemas";

const SELECTION_START = "<Selection>";
const SELECTION_END = "</Selection>";

export const tag = (tagName: string, content?: string | null) => {
  if (!content) return "";

  return [`<${tagName}>`, content, `</${tagName}>`].join("\n");
};

export const sections = (items: (boolean | string | null | undefined)[]) =>
  items.filter(Boolean).join("\n\n");

export const buildStructuredPrompt = ({
  backgroundData,
  examples,
  history,
  outputFormatting,
  prefilledResponse,
  rules,
  task,
}: {
  backgroundData?: string;
  examples?: string[];
  history?: string;
  outputFormatting?: string;
  prefilledResponse?: string;
  rules?: string;
  task?: string;
}) => {
  const formattedExamples = examples?.map((example) => tag("example", example)).join("\n");

  const context = sections([
    backgroundData &&
      dedent`
        Here is the background data you should reference:
        <backgroundData>
          ${backgroundData}
        </backgroundData>
      `,
    rules &&
      dedent`
        Here are the rules:
        ${rules}
      `,
    formattedExamples &&
      dedent`
        Here are examples:
        ${tag("examples", formattedExamples)}
      `,
    history &&
      dedent`
        Here is the conversation history:
        ${tag("history", history)}
      `,
  ]);

  return sections([
    tag("context", context),
    task,
    outputFormatting && tag("outputFormatting", outputFormatting),
    prefilledResponse !== undefined && tag("prefilledResponse", prefilledResponse),
  ]);
};

export function getTextFromMessage(message: UIMessage) {
  return message.parts
    .filter((part) => part.type === "text")
    .map((part) => part.text)
    .join("");
}

export function formatTextFromMessages(messages: UIMessage[], options?: { limit?: number }) {
  const historyMessages = options?.limit ? messages.slice(-options.limit) : messages;

  return historyMessages
    .map((message) => {
      const text = getTextFromMessage(message).trim();

      if (!text) return null;

      return `${message.role.toUpperCase()}: ${text}`;
    })
    .filter(Boolean)
    .join("\n");
}

export const addSelection = (editor: SlateEditor) => {
  if (!editor.selection) return;
  if (editor.api.isExpanded()) {
    const [start, end] = RangeApi.edges(editor.selection);

    editor.tf.withoutNormalizing(() => {
      editor.tf.insertText(SELECTION_END, { at: end });
      editor.tf.insertText(SELECTION_START, { at: start });
    });
  }
};

const removeEscapeSelection = (editor: SlateEditor, text: string) => {
  let newText = text.replace(`\\${SELECTION_START}`, SELECTION_START).replace(`\\${SELECTION_END}`, SELECTION_END);

  if (!newText.includes(SELECTION_END) && editor.selection) {
    const [, end] = RangeApi.edges(editor.selection);
    const node = editor.api.block({ at: end.path });

    if (!node) return newText;
    if (editor.api.isVoid(node[0])) {
      const voidString = serializeMd(editor, { value: [node[0]] });
      const index = newText.lastIndexOf(voidString);

      if (index !== -1) {
        newText =
          newText.slice(0, index) +
          voidString.trimEnd() +
          SELECTION_END +
          newText.slice(index + voidString.length);
      }
    }
  }

  return newText;
};

export const isMultiBlocks = (editor: SlateEditor) => editor.api.blocks({ mode: "highest" }).length > 1;

export const getMarkdownWithSelection = (editor: SlateEditor) =>
  removeEscapeSelection(editor, getMarkdown(editor, { type: "block" }));

export function createEditorFromRequest(request: Pick<EditorCommandRequest, "ctx">) {
  return createSlateEditor({
    plugins: EditorBaseKit,
    selection: request.ctx.selection as never,
    value: request.ctx.children as never,
  });
}
