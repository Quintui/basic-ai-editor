import { Agent } from "@mastra/core/agent";

export const editAgent = new Agent({
  id: "editAgent",
  name: "Edit Agent",
  description:
    "Rewrites selected editor content while preserving markdown structure and the user's intent.",
  instructions:
    "You rewrite selected content inside a rich-text editor. Return only the edited markdown content with no commentary, no code fences, and no extra framing.",
  model: "openrouter/openai/gpt-5.4",
});
