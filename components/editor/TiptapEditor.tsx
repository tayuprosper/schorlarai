'use client';

import { useEditor, EditorContent, Editor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import CharacterCount from '@tiptap/extension-character-count';
import { useEffect, useRef, forwardRef, useImperativeHandle } from 'react';

interface TiptapEditorProps {
  content: string;
  chapterId: string | null; // Added so editor knows when to fully reload
  onChange: (content: string) => void;
  onMention: (coords: { top: number; left: number }) => void;
  readOnly?: boolean;
}

export interface TiptapEditorHandle {
  getEditor: () => Editor | null;
}

const TiptapEditor = forwardRef<TiptapEditorHandle, TiptapEditorProps>(
  ({ content, chapterId, onChange, onMention, readOnly }, ref) => {
    const isInternalUpdate = useRef(false);
    const lastChapterId = useRef<string | null>(null);

    const editor = useEditor({
      extensions: [
        StarterKit.configure({
          heading: { levels: [1, 2, 3] },
        }),
        Placeholder.configure({
          placeholder: 'Start writing or use the AI panel to generate content... Type @ to insert a citation.',
        }),
        CharacterCount,
      ],
      content: content,
      immediatelyRender: false,
      onUpdate: ({ editor }) => {
        if (isInternalUpdate.current) return; // Skip onChange during programmatic updates
        onChange(editor.getHTML());

        const { state } = editor;
        const { selection } = state;
        const { $from } = selection;
        const textBefore = $from.parent.textBetween(Math.max(0, $from.parentOffset - 1), $from.parentOffset, undefined, "\0");

        if (textBefore === "@") {
          const { view } = editor;
          const coords = view.coordsAtPos($from.pos);
          onMention({ top: coords.top, left: coords.left });
        }
      },
      editable: !readOnly,
    });

    useImperativeHandle(ref, () => ({
      getEditor: () => editor,
    }));

    // Reload editor content when switching chapters (chapterId changed)
    useEffect(() => {
      if (!editor) return;
      if (chapterId !== lastChapterId.current) {
        lastChapterId.current = chapterId;
        isInternalUpdate.current = true;
        editor.commands.setContent(content || '', false);
        isInternalUpdate.current = false;
      }
    }, [chapterId, content, editor]);

    // Sync external content changes (e.g. after AI generation) without triggering onChange
    useEffect(() => {
      if (!editor) return;
      if (chapterId === lastChapterId.current && content !== editor.getHTML()) {
        isInternalUpdate.current = true;
        editor.commands.setContent(content, false);
        isInternalUpdate.current = false;
      }
    }, [content]); // eslint-disable-line react-hooks/exhaustive-deps

    useEffect(() => {
      if (editor) {
        editor.setEditable(!readOnly);
      }
    }, [readOnly, editor]);

    if (!editor) return null;

    return (
      <div className="prose prose-invert max-w-none tiptap-container">
        <style jsx global>{`
          .tiptap-container .tiptap {
            min-height: 700px;
            outline: none;
            color: #d4d4d8;
            font-size: 1.05rem;
            line-height: 1.8;
          }
          .tiptap-container .tiptap p {
            margin-bottom: 1.25rem;
          }
          .tiptap-container .tiptap h1 {
            font-size: 2rem;
            font-weight: 800;
            margin-top: 2.5rem;
            margin-bottom: 1.5rem;
            color: white;
          }
          .tiptap-container .tiptap h2 {
            font-size: 1.5rem;
            font-weight: 700;
            margin-top: 2rem;
            margin-bottom: 1rem;
            color: white;
            border-bottom: 1px solid rgba(255,255,255,0.1);
            padding-bottom: 0.5rem;
          }
          .tiptap-container .tiptap h3 {
            font-size: 1.25rem;
            font-weight: 600;
            margin-top: 3rem;
            margin-bottom: 1.5rem;
            color: #f4f4f5;
            border-bottom: 1px solid rgba(255,255,255,0.05);
            padding-bottom: 0.5rem;
          }
          .tiptap-container .tiptap h3 + p,
          .tiptap-container .tiptap h3 ~ p {
            margin-bottom: 1rem;
            font-size: 0.95rem;
            color: #a1a1aa;
          }
          .tiptap-container .tiptap blockquote {
            border-left: 4px solid #3b82f6;
            padding-left: 1.5rem;
            font-style: italic;
            color: #a1a1aa;
            margin: 2rem 0;
          }
          .tiptap-container .tiptap ul {
            list-style-type: disc;
            padding-left: 1.5rem;
            margin-bottom: 1.5rem;
          }
          .tiptap-container .tiptap ol {
            list-style-type: decimal;
            padding-left: 1.5rem;
            margin-bottom: 1.5rem;
          }
          .tiptap-container .tiptap li {
            margin-bottom: 0.5rem;
          }
          .tiptap p.is-editor-empty:first-child::before {
            color: #52525b;
            content: attr(data-placeholder);
            float: left;
            height: 0;
            pointer-events: none;
          }
        `}</style>
        <EditorContent editor={editor} />
      </div>
    );
  }
);

TiptapEditor.displayName = 'TiptapEditor';

export default TiptapEditor;
