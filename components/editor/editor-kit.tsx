"use client";

import { TrailingBlockPlugin, type Value } from "platejs";
import { type TPlateEditor, useEditorRef } from "platejs/react";
import { BlockSelectionPlugin } from "@platejs/selection/react";

import { AIKit } from "@/components/editor/plugins/ai-kit";
import { BasicNodesKit } from "@/components/editor/plugins/basic-nodes-kit";
import { BlockPlaceholderKit } from "@/components/editor/plugins/block-placeholder-kit";
import { CopilotKit } from "@/components/editor/plugins/copilot-kit";
import { MarkdownKit } from "@/components/editor/plugins/markdown-kit";
import { SuggestionKit } from "@/components/editor/plugins/suggestion-kit";

export const EditorKit = [
  ...CopilotKit,
  ...AIKit,
  ...BasicNodesKit,
  ...SuggestionKit,
  BlockSelectionPlugin,
  TrailingBlockPlugin,
  ...MarkdownKit,
  ...BlockPlaceholderKit,
];

export type MyEditor = TPlateEditor<Value, (typeof EditorKit)[number]>;

export const useEditor = () => useEditorRef<MyEditor>();
