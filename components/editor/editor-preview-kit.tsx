"use client";

import { BasicNodesKit } from "@/components/editor/plugins/basic-nodes-kit";
import { MarkdownKit } from "@/components/editor/plugins/markdown-kit";

export const EditorPreviewKit = [...BasicNodesKit, ...MarkdownKit];
