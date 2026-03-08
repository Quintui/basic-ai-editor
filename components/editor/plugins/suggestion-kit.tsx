"use client";

import { BaseSuggestionPlugin } from "@platejs/suggestion";
import { toPlatePlugin } from "platejs/react";

import { SuggestionLeaf } from "@/components/ui/suggestion-node";

export const suggestionPlugin = toPlatePlugin(BaseSuggestionPlugin).configure({
  render: {
    node: SuggestionLeaf,
  },
});

export const SuggestionKit = [suggestionPlugin];
