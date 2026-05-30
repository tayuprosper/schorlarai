'use client';

import { useEditor, EditorContent, Editor } from '@tiptap/react';
import { BubbleMenu } from '@tiptap/react/menus';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import CharacterCount from '@tiptap/extension-character-count';
import BubbleMenuExtension from '@tiptap/extension-bubble-menu';
import Underline from '@tiptap/extension-underline';
import TextAlign from '@tiptap/extension-text-align';
import { TextStyle } from '@tiptap/extension-text-style';
import Highlight from '@tiptap/extension-highlight';
import Subscript from '@tiptap/extension-subscript';
import Superscript from '@tiptap/extension-superscript';
import FontFamily from '@tiptap/extension-font-family';
import { useEffect, useRef, forwardRef, useImperativeHandle, useState } from 'react';
import {
  Bold, Italic, Underline as UnderlineIcon, Strikethrough, Code,
  Highlighter, Subscript as SubIcon, Superscript as SupIcon,
  Sparkles, Wand2, RefreshCw, AlignLeft as ExpandIcon, MessageSquare,
  ArrowRight, X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

interface TiptapEditorProps {
  content: string;
  onChange: (content: string) => void;
  onMention: (coords: { top: number; left: number }) => void;
  onAIAction?: (prompt: string, mode: string, range?: { from: number, to: number }) => void;
  readOnly?: boolean;
}

export interface TiptapEditorHandle {
  getEditor: () => Editor | null;
}

const TiptapEditor = forwardRef<TiptapEditorHandle, TiptapEditorProps>(
  ({ content, onChange, onMention, onAIAction, readOnly }, ref) => {
    const isInternalUpdate = useRef(false);
    const hasInitialized = useRef(false);
    const [showAiMenu, setShowAiMenu] = useState(false);
    const [contextMenuPos, setContextMenuPos] = useState<{ top: number, left: number } | null>(null);

    const editor = useEditor({
      extensions: [
        StarterKit.configure({
          heading: { levels: [1, 2, 3] },
        }),
        Placeholder.configure({
          placeholder: 'Start writing or use the smart panel to generate content... Type @ to insert a citation.',
        }),
        CharacterCount,
        BubbleMenuExtension,
        Underline,
        TextStyle,
        TextAlign.configure({
          types: ['heading', 'paragraph'],
        }),
        Highlight.configure({
          multicolor: false,
        }),
        Subscript,
        Superscript,
        FontFamily,
      ],
      content: content,
      immediatelyRender: false,
      onUpdate: ({ editor }) => {
        if (isInternalUpdate.current) return;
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

    // Set content only once on initial load
    useEffect(() => {
      if (!editor || hasInitialized.current) return;
      if (content) {
        hasInitialized.current = true;
        isInternalUpdate.current = true;
        editor.commands.setContent(content, { emitUpdate: false });
        isInternalUpdate.current = false;
      }
    }, [content, editor]);

    // Sync external content changes (e.g. after AI generation finishes and sets content)
    useEffect(() => {
      if (!editor || !hasInitialized.current) return;
      if (content !== editor.getHTML()) {
        isInternalUpdate.current = true;
        editor.commands.setContent(content, { emitUpdate: false });
        isInternalUpdate.current = false;
      }
    }, [content]);

    useEffect(() => {
      if (editor) {
        editor.setEditable(!readOnly);
      }
    }, [readOnly, editor]);

    if (!editor) return null;

    const handleAIApply = (prompt: string, mode: string) => {
      const { selection } = editor.state;
      const range = selection.empty ? undefined : { from: selection.from, to: selection.to };
      onAIAction?.(prompt, mode, range);
      setShowAiMenu(false);
    };

    const handleContextMenu = (e: React.MouseEvent) => {
      e.preventDefault();
      if (!editor) return;

      const { state } = editor;
      const { selection } = state;

      // If no selection, move the cursor to the click position
      if (selection.empty) {
        const pos = editor.view.posAtCoords({ left: e.clientX, top: e.clientY });
        if (pos) {
          editor.commands.setTextSelection(pos.pos);
        }
      }

      setContextMenuPos({ top: e.clientY, left: e.clientX });
      setShowAiMenu(true);
    };

    // Formatting button helper
    const FmtBtn = ({ active, onClick, title, children }: { active?: boolean; onClick: () => void; title: string; children: React.ReactNode }) => (
      <button
        onMouseDown={(e) => { e.preventDefault(); onClick(); }}
        title={title}
        className={`p-1.5 rounded-md transition-all ${
          active
            ? 'bg-brand-600/40 text-brand-300'
            : 'text-zinc-400 hover:text-white hover:bg-white/10'
        }`}
      >
        {children}
      </button>
    );

    return (
      <div
        className="prose prose-invert max-w-none tiptap-container relative"
        onContextMenu={handleContextMenu}
      >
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
          .tiptap-container .tiptap mark {
            background-color: rgba(250, 204, 21, 0.3);
            color: inherit;
            padding: 0.1em 0.2em;
            border-radius: 0.2em;
          }
          .tiptap-container .tiptap sub {
            font-size: 0.75em;
          }
          .tiptap-container .tiptap sup {
            font-size: 0.75em;
          }
          .tiptap p.is-editor-empty:first-child::before {
            color: #52525b;
            content: attr(data-placeholder);
            float: left;
            height: 0;
            pointer-events: none;
          }
          /* Custom scrollbar */
          .custom-scrollbar::-webkit-scrollbar {
            width: 4px;
          }
          .custom-scrollbar::-webkit-scrollbar-track {
            background: transparent;
          }
          .custom-scrollbar::-webkit-scrollbar-thumb {
            background: rgba(255,255,255,0.1);
            border-radius: 2px;
          }
        `}</style>

        {/* BubbleMenu with formatting + AI */}
        {editor && (
          <BubbleMenu
            editor={editor}
            shouldShow={({ state }) => {
              return !state.selection.empty && !showAiMenu;
            }}
          >
            <BubbleToolbar editor={editor} onAIApply={handleAIApply} />
          </BubbleMenu>
        )}

        {/* Context menu AI overlay */}
        <AnimatePresence>
          {showAiMenu && contextMenuPos && (
            <div
              key="ai-context-menu"
              className="fixed inset-0 z-[100]"
              onClick={() => setShowAiMenu(false)}
              onContextMenu={(e) => {
                e.preventDefault();
                setContextMenuPos({ top: e.clientY, left: e.clientX });
              }}
            >
              <div
                className="absolute z-[101]"
                style={{
                  top: contextMenuPos.top,
                  left: contextMenuPos.left,
                  transform: 'translate(0, 10px)'
                }}
                onClick={(e) => e.stopPropagation()}
              >
                <BubbleToolbar editor={editor} onAIApply={handleAIApply} onClose={() => setShowAiMenu(false)} />
              </div>
            </div>
          )}
        </AnimatePresence>

        <EditorContent editor={editor} />
      </div>
    );
  }
);

TiptapEditor.displayName = 'TiptapEditor';
export default TiptapEditor;


// ─── BubbleToolbar: Combined formatting + AI quick actions ──────────────────

function BubbleToolbar({
  editor,
  onAIApply,
  onClose,
}: {
  editor: Editor;
  onAIApply: (prompt: string, mode: string) => void;
  onClose?: () => void;
}) {
  const [showAiInput, setShowAiInput] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (showAiInput) inputRef.current?.focus();
  }, [showAiInput]);

  const FmtBtn = ({ active, onClick, title, children }: { active?: boolean; onClick: () => void; title: string; children: React.ReactNode }) => (
    <button
      onMouseDown={(e) => { e.preventDefault(); onClick(); }}
      title={title}
      className={`p-1.5 rounded-md transition-all ${
        active
          ? 'bg-brand-600/40 text-brand-300'
          : 'text-zinc-400 hover:text-white hover:bg-white/10'
      }`}
    >
      {children}
    </button>
  );

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: 8 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: 8 }}
      className="bg-zinc-900/95 backdrop-blur-xl border border-white/10 rounded-xl shadow-2xl overflow-hidden"
    >
      {/* Row 1: Formatting buttons */}
      <div className="flex items-center gap-0.5 px-1.5 py-1 border-b border-white/5">
        <FmtBtn active={editor.isActive('bold')} onClick={() => editor.chain().focus().toggleBold().run()} title="Bold">
          <Bold className="w-3.5 h-3.5" />
        </FmtBtn>
        <FmtBtn active={editor.isActive('italic')} onClick={() => editor.chain().focus().toggleItalic().run()} title="Italic">
          <Italic className="w-3.5 h-3.5" />
        </FmtBtn>
        <FmtBtn active={editor.isActive('underline')} onClick={() => editor.chain().focus().toggleUnderline().run()} title="Underline">
          <UnderlineIcon className="w-3.5 h-3.5" />
        </FmtBtn>
        <FmtBtn active={editor.isActive('strike')} onClick={() => editor.chain().focus().toggleStrike().run()} title="Strikethrough">
          <Strikethrough className="w-3.5 h-3.5" />
        </FmtBtn>
        <FmtBtn active={editor.isActive('code')} onClick={() => editor.chain().focus().toggleCode().run()} title="Inline Code">
          <Code className="w-3.5 h-3.5" />
        </FmtBtn>

        <div className="w-px h-4 bg-white/10 mx-0.5" />

        <FmtBtn active={editor.isActive('highlight')} onClick={() => editor.chain().focus().toggleHighlight().run()} title="Highlight">
          <Highlighter className="w-3.5 h-3.5" />
        </FmtBtn>
        <FmtBtn active={editor.isActive('subscript')} onClick={() => editor.chain().focus().toggleSubscript().run()} title="Subscript">
          <SubIcon className="w-3.5 h-3.5" />
        </FmtBtn>
        <FmtBtn active={editor.isActive('superscript')} onClick={() => editor.chain().focus().toggleSuperscript().run()} title="Superscript">
          <SupIcon className="w-3.5 h-3.5" />
        </FmtBtn>
      </div>

      {/* Row 2: AI quick actions */}
      <div className="flex items-center gap-0.5 px-1.5 py-1">
        {[
          { id: 'improve', icon: RefreshCw, label: 'Improve', color: 'text-blue-400' },
          { id: 'expand', icon: ExpandIcon, label: 'Expand', color: 'text-purple-400' },
          { id: 'tone', icon: MessageSquare, label: 'Academic', color: 'text-emerald-400' },
        ].map(action => (
          <button
            key={action.id}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => onAIApply('', action.id)}
            className="flex items-center gap-1 px-2 py-1 rounded-md hover:bg-white/5 text-zinc-400 hover:text-white transition-all group"
          >
            <action.icon className={`w-3 h-3 ${action.color} group-hover:scale-110 transition-transform`} />
            <span className="text-[10px] font-medium">{action.label}</span>
          </button>
        ))}

        <div className="w-px h-4 bg-white/10 mx-0.5" />

        {/* AI custom prompt toggle */}
        {!showAiInput ? (
          <button
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => setShowAiInput(true)}
            className="flex items-center gap-1 px-2 py-1 rounded-md hover:bg-brand-600/20 text-brand-400 hover:text-brand-300 transition-all"
          >
            <Sparkles className="w-3 h-3" />
            <span className="text-[10px] font-medium">Ask Assistant</span>
          </button>
        ) : (
          <div className="flex items-center gap-1 flex-1 min-w-[160px]">
            <input
              ref={inputRef}
              type="text"
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && aiPrompt.trim()) {
                  onAIApply(aiPrompt, 'custom');
                  setAiPrompt('');
                  setShowAiInput(false);
                } else if (e.key === 'Escape') {
                  setShowAiInput(false);
                  setAiPrompt('');
                }
              }}
              placeholder="Ask Assistant..."
              className="bg-transparent border-none outline-none text-[11px] text-white placeholder-zinc-500 w-full py-0.5"
            />
            {aiPrompt.trim() ? (
              <button
                onClick={() => { onAIApply(aiPrompt, 'custom'); setAiPrompt(''); setShowAiInput(false); }}
                className="p-1 rounded-md bg-brand-600 text-white hover:bg-brand-500 transition-colors"
              >
                <ArrowRight className="w-3 h-3" />
              </button>
            ) : (
              <button
                onClick={() => { setShowAiInput(false); setAiPrompt(''); }}
                className="p-1 rounded-md hover:bg-white/5 text-zinc-500 transition-colors"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}
