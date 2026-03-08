"use client";

import { normalizeNodeId } from "platejs";
import { Plate, usePlateEditor } from "platejs/react";

import { EditorKit } from "@/components/editor/editor-kit";
import { Editor, EditorContainer } from "@/components/ui/editor";

export function PlateEditor() {
  const editor = usePlateEditor({
    plugins: EditorKit,
    value,
  });

  return (
    <div className="h-full w-full bg-[radial-gradient(circle_at_top,#eef4ff,transparent_35%),linear-gradient(to_bottom,#f8fbff,#ffffff)]">
      <Plate editor={editor}>
        <EditorContainer>
          <Editor variant="demo" />
        </EditorContainer>
      </Plate>
    </div>
  );
}

const value = normalizeNodeId([
  {
    children: [{ text: "Notion AI Editor" }],
    type: "h1",
  },
  {
    children: [
      { text: "This is the base Plate editor with inline AI commands and copilot completion. Press " },
      { kbd: true, text: "Cmd+J" },
      { text: " to open AI commands, or press " },
      { kbd: true, text: "Ctrl+Space" },
      { text: " for copilot suggestions." },
    ],
    type: "p",
  },
  {
    children: [{ text: "Try selecting this sentence and ask AI to improve, simplify, or shorten it." }],
    type: "p",
  },
  {
    children: [{ text: "Start typing in an empty paragraph and use Continue writing to generate more text." }],
    type: "blockquote",
  },
  {
    children: [{ text: "You can also write inline code like " }, { code: true, text: "const answer = 42" }, { text: " and keep editing naturally." }],
    type: "p",
  },
  {
    children: [{ text: "" }],
    type: "p",
  },
]);
