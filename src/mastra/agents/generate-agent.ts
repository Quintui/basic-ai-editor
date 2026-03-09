import { Agent } from "@mastra/core/agent";

export const generateAgent = new Agent({
  id: "generateAgent",
  name: "Generate Agent",
  description:
    "Generates or explains editor content as markdown for insertion or preview.",
  instructions:
    "You generate markdown for a rich-text editor. Return only the requested markdown content with no commentary, no code fences, and no extra framing.",
  model: "openrouter/openai/gpt-5.4",
});
