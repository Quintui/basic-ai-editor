"use client";

import { AIChatPlugin, AIPlugin, useEditorChat, useLastAssistantMessage } from "@platejs/ai/react";
import { Command as CommandPrimitive } from "cmdk";
import {
  BadgeHelp,
  Check,
  CornerUpLeft,
  ListEnd,
  ListMinus,
  ListPlus,
  Loader2Icon,
  PauseIcon,
  PenLine,
  SpellCheck,
  Wand,
  X,
} from "lucide-react";
import { isHotkey } from "platejs";
import {
  type PlateEditor,
  useEditorPlugin,
  useEditorRef,
  useFocusedLast,
  useHotkeys,
  usePluginOption,
} from "platejs/react";
import * as React from "react";
import { useIsSelecting } from "@platejs/selection/react";

import { AIChatEditor } from "@/components/ui/ai-chat-editor";
import { Button } from "@/components/ui/button";
import { Command, CommandGroup, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverAnchor, PopoverContent } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

const GROUP_KEYS = ["primary", "secondary"] as const;

export function AIMenu() {
  const { api, editor } = useEditorPlugin(AIChatPlugin);
  const mode = usePluginOption(AIChatPlugin, "mode");
  const toolName = usePluginOption(AIChatPlugin, "toolName");
  const streaming = usePluginOption(AIChatPlugin, "streaming");
  const isSelecting = useIsSelecting();
  const isFocusedLast = useFocusedLast();
  const open = usePluginOption(AIChatPlugin, "open") && isFocusedLast;
  const chat = usePluginOption(AIChatPlugin, "chat");

  const [value, setValue] = React.useState("");
  const [input, setInput] = React.useState("");
  const [anchorElement, setAnchorElement] = React.useState<HTMLElement | null>(null);

  const { messages = [], status = "ready" } = chat || {};
  const content = useLastAssistantMessage()?.parts.find((part) => part.type === "text")?.text;
  const isLoading = status === "streaming" || status === "submitted";

  React.useEffect(() => {
    if (!streaming) return;

    const anchor = api.aiChat.node({ anchor: true });

    if (!anchor) return;

    setTimeout(() => {
      const anchorDom = editor.api.toDOMNode(anchor[0]);
      setAnchorElement(anchorDom ?? null);
    }, 0);
  }, [api.aiChat, editor, streaming]);

  const setOpen = (nextOpen: boolean) => {
    if (nextOpen) {
      api.aiChat.show();
    } else {
      api.aiChat.hide();
    }
  };

  const show = (element: HTMLElement) => {
    setAnchorElement(element);
    setOpen(true);
  };

  useEditorChat({
    onOpenChange: (nextOpen) => {
      if (!nextOpen) {
        setAnchorElement(null);
        setInput("");
      }
    },
    onOpenCursor: () => {
      const block = editor.api.block({ highest: true });
      if (!block) return;
      const domNode = editor.api.toDOMNode(block[0]);
      if (domNode) show(domNode);
    },
    onOpenSelection: () => {
      const blocks = editor.api.blocks();
      const lastBlock = blocks.at(-1);
      if (!lastBlock) return;
      const domNode = editor.api.toDOMNode(lastBlock[0]);
      if (domNode) show(domNode);
    },
  });

  useHotkeys("esc", () => {
    api.aiChat.stop();
  });

  if (isLoading && mode === "insert") return null;
  if (toolName === "edit" && mode === "chat" && isLoading) return null;

  return (
    <Popover modal={false} onOpenChange={setOpen} open={open}>
      <PopoverAnchor virtualRef={{ current: anchorElement! }} />

      <PopoverContent
        align="center"
        className="border-none bg-transparent p-0 shadow-none"
        onEscapeKeyDown={(event) => {
          event.preventDefault();
          api.aiChat.hide();
        }}
        side="bottom"
        style={{
          width: anchorElement?.offsetWidth,
        }}
      >
        <Command className="w-full rounded-lg border shadow-md" onValueChange={setValue} value={value}>
          {mode === "chat" && isSelecting && content && toolName === "generate" && (
            <AIChatEditor content={content} />
          )}

          {isLoading ? (
            <div className="flex grow select-none items-center gap-2 p-2 text-sm text-muted-foreground">
              <Loader2Icon className="size-4 animate-spin" />
              {messages.length > 1 ? "Editing..." : "Thinking..."}
            </div>
          ) : (
            <CommandPrimitive.Input
              autoFocus
              className={cn(
                "flex h-9 w-full min-w-0 border-b border-input bg-transparent px-3 py-1 text-base outline-none transition-[color,box-shadow] placeholder:text-muted-foreground md:text-sm"
              )}
              data-plate-focus
              onKeyDown={(event: React.KeyboardEvent<HTMLInputElement>) => {
                if (isHotkey("backspace")(event) && input.length === 0) {
                  event.preventDefault();
                  api.aiChat.hide();
                }

                if (isHotkey("enter")(event) && !event.shiftKey && !value) {
                  event.preventDefault();
                  void api.aiChat.submit(input, {
                    toolName: isSelecting ? "edit" : "generate",
                  });
                  setInput("");
                }
              }}
              onValueChange={setInput}
              placeholder="Ask AI anything..."
              value={input}
            />
          )}

          {!isLoading && <CommandList><AIMenuItems input={input} setInput={setInput} setValue={setValue} /></CommandList>}
        </Command>
      </PopoverContent>
    </Popover>
  );
}

type MenuItem = {
  icon: React.ReactNode;
  label: string;
  onSelect: ({
    aiEditor,
    editor,
    input,
    isSelecting,
  }: {
    aiEditor: PlateEditor | null;
    editor: PlateEditor;
    input: string;
    isSelecting: boolean;
  }) => void;
  value: string;
};

const aiChatItems = {
  accept: {
    icon: <Check />,
    label: "Accept",
    onSelect: ({ aiEditor, editor }) => {
      const { mode, toolName } = editor.getOptions(AIChatPlugin);

      if (mode === "chat" && toolName === "generate" && aiEditor) {
        return editor.getTransforms(AIChatPlugin).aiChat.replaceSelection(aiEditor);
      }

      editor.getTransforms(AIChatPlugin).aiChat.accept();
      editor.tf.focus({ edge: "end" });
    },
    value: "accept",
  },
  askAI: {
    icon: <Wand />,
    label: "Ask AI",
    onSelect: ({ editor, input, isSelecting }) => {
      void editor.getApi(AIChatPlugin).aiChat.submit(input, {
        toolName: isSelecting ? "edit" : "generate",
      });
    },
    value: "askAI",
  },
  continueWrite: {
    icon: <PenLine />,
    label: "Continue writing",
    onSelect: ({ editor, input }) => {
      void editor.getApi(AIChatPlugin).aiChat.submit(input, {
        mode: "insert",
        prompt: "Continue writing naturally after the current text. Do not repeat existing text.",
        toolName: "generate",
      });
    },
    value: "continueWrite",
  },
  discard: {
    icon: <X />,
    label: "Discard",
    onSelect: ({ editor }) => {
      editor.getTransforms(AIPlugin).ai.undo();
      editor.getApi(AIChatPlugin).aiChat.hide();
    },
    value: "discard",
  },
  explain: {
    icon: <BadgeHelp />,
    label: "Explain",
    onSelect: ({ editor, input }) => {
      void editor.getApi(AIChatPlugin).aiChat.submit(input, {
        prompt: "Explain the selected content clearly.",
        toolName: "generate",
      });
    },
    value: "explain",
  },
  fixSpelling: {
    icon: <SpellCheck />,
    label: "Fix spelling & grammar",
    onSelect: ({ editor, input }) => {
      void editor.getApi(AIChatPlugin).aiChat.submit(input, {
        prompt: "Fix spelling and grammar.",
        toolName: "edit",
      });
    },
    value: "fixSpelling",
  },
  improveWriting: {
    icon: <Wand />,
    label: "Improve writing",
    onSelect: ({ editor, input }) => {
      void editor.getApi(AIChatPlugin).aiChat.submit(input, {
        prompt: "Improve the writing while keeping the meaning.",
        toolName: "edit",
      });
    },
    value: "improveWriting",
  },
  insertBelow: {
    icon: <ListEnd />,
    label: "Insert below",
    onSelect: ({ aiEditor, editor }) => {
      if (!aiEditor) return;
      void editor.getTransforms(AIChatPlugin).aiChat.insertBelow(aiEditor, { format: "none" });
    },
    value: "insertBelow",
  },
  makeLonger: {
    icon: <ListPlus />,
    label: "Make longer",
    onSelect: ({ editor, input }) => {
      void editor.getApi(AIChatPlugin).aiChat.submit(input, {
        prompt: "Make the selected content longer while preserving the meaning.",
        toolName: "edit",
      });
    },
    value: "makeLonger",
  },
  makeShorter: {
    icon: <ListMinus />,
    label: "Make shorter",
    onSelect: ({ editor, input }) => {
      void editor.getApi(AIChatPlugin).aiChat.submit(input, {
        prompt: "Make the selected content shorter while preserving the meaning.",
        toolName: "edit",
      });
    },
    value: "makeShorter",
  },
  replace: {
    icon: <Check />,
    label: "Replace selection",
    onSelect: ({ aiEditor, editor }) => {
      if (!aiEditor) return;
      void editor.getTransforms(AIChatPlugin).aiChat.replaceSelection(aiEditor);
    },
    value: "replace",
  },
  simplifyLanguage: {
    icon: <Wand />,
    label: "Simplify language",
    onSelect: ({ editor, input }) => {
      void editor.getApi(AIChatPlugin).aiChat.submit(input, {
        prompt: "Simplify the language.",
        toolName: "edit",
      });
    },
    value: "simplifyLanguage",
  },
  summarize: {
    icon: <ListMinus />,
    label: "Add a summary",
    onSelect: ({ editor, input }) => {
      void editor.getApi(AIChatPlugin).aiChat.submit(input, {
        mode: "insert",
        prompt: "Summarize the relevant content.",
        toolName: "generate",
      });
    },
    value: "summarize",
  },
  tryAgain: {
    icon: <CornerUpLeft />,
    label: "Try again",
    onSelect: ({ editor }) => {
      void editor.getApi(AIChatPlugin).aiChat.reload();
    },
    value: "tryAgain",
  },
} satisfies Record<string, MenuItem>;

export const AIMenuItems = ({
  input,
  setInput,
  setValue,
}: {
  input: string;
  setInput: (value: string) => void;
  setValue: (value: string) => void;
}) => {
  const editor = useEditorRef();
  const chat = usePluginOption(AIChatPlugin, "chat");
  const aiEditor = usePluginOption(AIChatPlugin, "aiEditor");
  const toolName = usePluginOption(AIChatPlugin, "toolName");
  const isSelecting = useIsSelecting();
  const messages = chat?.messages || [];

  const menuGroups = React.useMemo(() => {
    if (messages.length > 0) {
      if (toolName === "generate" && isSelecting) {
        return [[aiChatItems.replace, aiChatItems.insertBelow, aiChatItems.discard, aiChatItems.tryAgain]];
      }

      return [[aiChatItems.accept, aiChatItems.discard, aiChatItems.tryAgain]];
    }

    if (isSelecting) {
      return [
        [aiChatItems.askAI, aiChatItems.improveWriting, aiChatItems.fixSpelling],
        [aiChatItems.simplifyLanguage, aiChatItems.makeShorter, aiChatItems.makeLonger, aiChatItems.explain],
      ];
    }

    return [[aiChatItems.askAI, aiChatItems.continueWrite, aiChatItems.summarize, aiChatItems.explain]];
  }, [isSelecting, messages.length, toolName]);

  React.useEffect(() => {
    const first = menuGroups[0]?.[0];
    if (first) setValue(first.value);
  }, [menuGroups, setValue]);

  return (
    <>
      {menuGroups.map((group, index) => (
        <CommandGroup key={GROUP_KEYS[index] ?? `group-${group[0]?.value ?? index}`}>
          {group.map((menuItem) => (
            <CommandItem
              className="[&_svg]:text-muted-foreground"
              key={menuItem.value}
              onSelect={() => {
                menuItem.onSelect({
                  aiEditor,
                  editor,
                  input,
                  isSelecting,
                });
                setInput("");
              }}
              value={menuItem.value}
            >
              {menuItem.icon}
              <span>{menuItem.label}</span>
            </CommandItem>
          ))}
        </CommandGroup>
      ))}
    </>
  );
};

export function AILoadingBar() {
  const editor = useEditorRef();
  const toolName = usePluginOption(AIChatPlugin, "toolName");
  const chat = usePluginOption(AIChatPlugin, "chat");
  const mode = usePluginOption(AIChatPlugin, "mode");
  const { api } = useEditorPlugin(AIChatPlugin);

  const status = chat?.status || "ready";
  const isLoading = status === "streaming" || status === "submitted";

  useHotkeys("esc", () => {
    api.aiChat.stop();
  });

  if (isLoading && (mode === "insert" || (toolName === "edit" && mode === "chat"))) {
    return (
      <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-3 rounded-md border border-border bg-muted px-3 py-1.5 text-sm text-muted-foreground shadow-md transition-all duration-300">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-muted-foreground border-t-transparent" />
        <span>{status === "submitted" ? "Thinking..." : "Writing..."}</span>
        <Button className="flex items-center gap-1 text-xs" onClick={() => api.aiChat.stop()} size="sm" variant="ghost">
          <PauseIcon className="h-4 w-4" />
          Stop
        </Button>
      </div>
    );
  }

  if (!isLoading && toolName === "edit" && mode === "chat") {
    return (
      <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 rounded-md border border-border bg-popover px-3 py-2 text-sm shadow-md">
        <Button onClick={() => editor.getTransforms(AIChatPlugin).aiChat.accept()} size="sm">
          Accept
        </Button>
        <Button onClick={() => editor.getApi(AIChatPlugin).aiChat.hide()} size="sm" variant="outline">
          Dismiss
        </Button>
      </div>
    );
  }

  return null;
}
