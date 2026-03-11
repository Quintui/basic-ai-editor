"use client";

import { type UseChatHelpers, useChat as useBaseChat } from "@ai-sdk/react";
import { AIChatPlugin } from "@platejs/ai/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import * as React from "react";
import { useEditorRef, usePluginOption } from "platejs/react";

import { aiChatPlugin } from "@/components/editor/plugins/ai-kit";

export type ToolName = "edit" | "generate";
type MessageDataPart = {
  toolName: "comment" | ToolName;
  comment?: {
    blockId: string;
    comment: string;
    content: string;
  };
};

export type ChatMessage = UIMessage<Record<string, never>, MessageDataPart>;
export type Chat = UseChatHelpers<ChatMessage>;

export const useChat = () => {
  const editor = useEditorRef();
  const chatOptions = usePluginOption(aiChatPlugin, "chatOptions");
  const transport = React.useMemo(
    () =>
      new DefaultChatTransport({
        api: chatOptions?.api || "/api/ai/command",
        body: chatOptions?.body || {},
      }),
    [chatOptions?.api, chatOptions?.body]
  );

  const chat = useBaseChat<ChatMessage>({
    id: "editor",
    transport,
  });

  const pluginChat = React.useMemo<Chat>(
    () => ({
      addToolApprovalResponse: chat.addToolApprovalResponse,
      addToolOutput: chat.addToolOutput,
      addToolResult: chat.addToolResult,
      clearError: chat.clearError,
      error: chat.error,
      id: chat.id,
      messages: chat.messages,
      regenerate: chat.regenerate,
      resumeStream: chat.resumeStream,
      sendMessage: chat.sendMessage,
      setMessages: chat.setMessages,
      status: chat.status,
      stop: chat.stop,
    }),
    [
      chat.addToolApprovalResponse,
      chat.addToolOutput,
      chat.addToolResult,
      chat.clearError,
      chat.error,
      chat.id,
      chat.messages,
      chat.regenerate,
      chat.resumeStream,
      chat.sendMessage,
      chat.setMessages,
      chat.status,
      chat.stop,
    ]
  );

  React.useEffect(() => {
    editor.setOption(AIChatPlugin, "chat", pluginChat);
  }, [editor, pluginChat]);

  return chat;
};
