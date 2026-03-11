import { Mastra } from "@mastra/core";
import { copilotAgent } from "./agents/copilot-agent";
import { editAgent } from "./agents/edit-agent";
import { generateAgent } from "./agents/generate-agent";
import { editorCommandWorkflow } from "./workflows/editor-command-workflow";

export const mastra = new Mastra({
  agents: {
    copilotAgent,
    editAgent,
    generateAgent,
  },
  workflows: {
    editorCommandWorkflow,
  },
});
