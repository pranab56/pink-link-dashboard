"use client";

import { cn } from "@/lib/utils";
import Link from "@tiptap/extension-link";
import Underline from "@tiptap/extension-underline";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  Bold,
  Code,
  Italic,
  Link2,
  List,
  ListOrdered,
  Maximize2,
  Underline as UnderlineIcon,
} from "lucide-react";
import type { ReactNode } from "react";

interface TiptapEditorProps {
  content: string;
  onChange: (richText: string) => void;
}

export default function TiptapEditor({ content, onChange }: TiptapEditorProps) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit,
      Underline,
      Link.configure({
        openOnClick: false,
      }),
    ],
    content: content,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class:
          "tiptap prose prose-sm prose-invert focus:outline-none max-w-none min-h-[350px] p-6 text-zinc-200",
      },
    },
  });

  if (!editor) {
    return null;
  }

  const toggleBold = () => editor.chain().focus().toggleBold().run();
  const toggleItalic = () => editor.chain().focus().toggleItalic().run();
  const toggleUnderline = () => editor.chain().focus().toggleUnderline().run();
  const toggleBulletList = () => editor.chain().focus().toggleBulletList().run();
  const toggleOrderedList = () => editor.chain().focus().toggleOrderedList().run();
  const toggleCode = () => editor.chain().focus().toggleCode().run();

  const setLink = () => {
    const previousUrl = editor.getAttributes("link").href;
    const url = window.prompt("URL", previousUrl);

    if (url === null) {
      return;
    }

    if (url === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }

    editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
  };

  const ToolbarButton = ({
    onClick,
    isActive = false,
    children,
  }: {
    onClick: () => void;
    isActive?: boolean;
    children: ReactNode;
  }) => (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "cursor-pointer rounded p-1.5 transition-colors",
        isActive
          ? "bg-emerald-600 text-white shadow-sm"
          : "text-zinc-400 hover:bg-emerald-800/50 hover:text-zinc-200"
      )}
    >
      {children}
    </button>
  );

  return (
    <div className="overflow-hidden border border-emerald-800/60 bg-emerald-900/40">
      {/* Toolbar */}
      <div className="flex items-center gap-1 border-b border-emerald-800/50 bg-emerald-900/60 p-2">
        <ToolbarButton onClick={toggleBold} isActive={editor.isActive("bold")}>
          <Bold className="size-4" />
        </ToolbarButton>
        <ToolbarButton onClick={toggleItalic} isActive={editor.isActive("italic")}>
          <Italic className="size-4" />
        </ToolbarButton>
        <ToolbarButton onClick={toggleUnderline} isActive={editor.isActive("underline")}>
          <UnderlineIcon className="size-4" />
        </ToolbarButton>

        <div className="mx-1 h-4 w-px bg-emerald-800/60" role="separator" />

        <ToolbarButton onClick={toggleBulletList} isActive={editor.isActive("bulletList")}>
          <List className="size-4" />
        </ToolbarButton>
        <ToolbarButton onClick={toggleOrderedList} isActive={editor.isActive("orderedList")}>
          <ListOrdered className="size-4" />
        </ToolbarButton>

        <div className="mx-1 h-4 w-px bg-emerald-800/60" role="separator" />
        <div className="flex-1" />
      </div>

      <EditorContent editor={editor} />

      <style jsx global>{`
        .tiptap p.is-editor-empty:first-child::before {
          content: attr(data-placeholder);
          float: left;
          color: #71717a;
          pointer-events: none;
          height: 0;
        }
        .tiptap:focus {
          outline: none;
        }
        .tiptap ul {
          list-style-type: disc;
          padding-left: 1.5rem;
        }
        .tiptap ol {
          list-style-type: decimal;
          padding-left: 1.5rem;
        }
        .tiptap a {
          color: #34d399;
          text-decoration: underline;
        }
        .tiptap h1,
        .tiptap h2,
        .tiptap h3 {
          color: #fafafa;
          font-weight: 700;
        }
        .tiptap strong {
          color: #fafafa;
        }
        .tiptap code {
          background: rgb(6 78 59 / 0.5);
          border-radius: 0.25rem;
          padding: 0.125rem 0.25rem;
          color: #6ee7b7;
        }
      `}</style>
    </div>
  );
}
