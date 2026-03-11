import { Agent } from "@mastra/core/agent";

export const copilotAgent = new Agent({
  id: "copilotAgent",
  name: "Copilot Agent",
  description:
    "Produces short inline writing continuations for editor ghost text suggestions.",
  instructions:
    'Continue the text naturally up to the next punctuation mark. Maintain tone and style. Do not repeat the given text. Do not start a new block. If there is not enough context, return "0".',
  model: "openrouter/google/gemini-3.1-flash-lite-preview",
});
