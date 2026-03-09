import { Mastra } from "@mastra/core";

import { copilotAgent } from "@/src/mastra/agents/copilot-agent";
import { editAgent } from "@/src/mastra/agents/edit-agent";
import { generateAgent } from "@/src/mastra/agents/generate-agent";
import { editorCommandWorkflow } from "@/src/mastra/workflows/editor-command-workflow";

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
