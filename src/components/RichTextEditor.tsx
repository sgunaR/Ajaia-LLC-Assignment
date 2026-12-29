"use client";

import Placeholder from "@tiptap/extension-placeholder";
import Underline from "@tiptap/extension-underline";
import { EditorContent, useEditor, type JSONContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useEffect, useRef } from "react";
import { EditorToolbar } from "./EditorToolbar";

type Props = {
  initialContent: JSONContent;
  onUpdate: (json: JSONContent) => void;
  editable?: boolean;
};

export function RichTextEditor({
  initialContent,
  onUpdate,
  editable = true,
}: Props) {
  const seeded = useRef(false);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
      }),
      Underline,
      Placeholder.configure({
        placeholder: "Start writing…",
      }),
    ],
    content: initialContent,
    editable,
    editorProps: {
      attributes: {
        class:
          "prose prose-slate max-w-none min-h-[420px] px-6 py-5 focus:outline-none",
      },
    },
    onUpdate: ({ editor: ed }) => {
      onUpdate(ed.getJSON());
    },
  });

  useEffect(() => {
    if (!editor || seeded.current) return;
    editor.commands.setContent(initialContent);
    seeded.current = true;
  }, [editor, initialContent]);

  useEffect(() => {
    if (!editor) return;
    editor.setEditable(editable);
  }, [editor, editable]);

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      {editable ? <EditorToolbar editor={editor} /> : null}
      <EditorContent editor={editor} />
    </div>
  );
}