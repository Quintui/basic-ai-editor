import { BaseBasicBlocksPlugin, BaseBasicMarksPlugin } from "@platejs/basic-nodes";
import { MarkdownPlugin, remarkMdx, remarkMention } from "@platejs/markdown";
import { BaseSuggestionPlugin } from "@platejs/suggestion";
import { KEYS } from "platejs";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";

export const EditorBaseKit = [
  BaseBasicBlocksPlugin,
  BaseBasicMarksPlugin,
  BaseSuggestionPlugin,
  MarkdownPlugin.configure({
    options: {
      plainMarks: [KEYS.suggestion],
      remarkPlugins: [remarkMath, remarkGfm, remarkMdx, remarkMention],
    },
  }),
];
