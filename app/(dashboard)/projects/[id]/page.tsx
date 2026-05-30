"use client";
import { useState, useRef, useEffect, useMemo } from "react";
import { useParams } from "next/navigation";
import { useCompletion } from "@ai-sdk/react";
import { marked } from "marked";
import { getProjectDocument, updateProjectDocument } from "@/app/actions/document";
import {
  Sparkles, FileText, Quote, Bold, Italic, List, Heading1, Heading2, Heading3,
  Download, ChevronDown, Wand2, RefreshCw, BookOpen, MessageSquare,
  PenLine, Lightbulb, AlignLeft, AlignCenter, AlignRight, AlignJustify, Hash,
  Underline, Strikethrough, ListOrdered, Highlighter, Subscript, Superscript,
} from "lucide-react";
import { getSavedCitations, Citation } from "@/app/actions/citations";
import CitationMention from "@/components/editor/CitationMention";
import TiptapEditor, { TiptapEditorHandle } from "@/components/editor/TiptapEditor";
import WritingGuide from "@/components/editor/WritingGuide";

const aiModes = [
  { id: "write", icon: Wand2, label: "Auto-Write", desc: "AI drafts the full section" },
  { id: "assist", icon: PenLine, label: "Assist Me", desc: "AI suggests as you type" },
  { id: "improve", icon: RefreshCw, label: "Improve", desc: "Polish selected text" },
  { id: "expand", icon: AlignLeft, label: "Expand", desc: "Make selected text longer" },
  { id: "tone", icon: MessageSquare, label: "Change Tone", desc: "Rewrite with a specific style" },
  { id: "gap", icon: Lightbulb, label: "Research Gaps", desc: "Find unexplored angles" },
];

// Extract headings from HTML for outline sidebar
function extractHeadings(html: string): { level: number; text: string; id: string }[] {
  if (typeof window === 'undefined') return [];
  const div = document.createElement('div');
  div.innerHTML = html;
  const headings: { level: number; text: string; id: string }[] = [];
  div.querySelectorAll('h1, h2, h3').forEach((el, i) => {
    const level = parseInt(el.tagName[1]);
    const text = el.textContent?.trim() || '';
    if (text) headings.push({ level, text, id: `heading-${i}` });
  });
  return headings;
}

export default function ProjectEditorPage() {
  const params = useParams();
  const projectId = params.id as string;

  const [project, setProject] = useState<any>(null);
  const [content, setContent] = useState("");
  const [aiMode, setAiMode] = useState("write");
  const [aiPrompt, setAiPrompt] = useState("");
  const [showAiPanel, setShowAiPanel] = useState(true);
  const [isInitializing, setIsInitializing] = useState(true);

  // Mention state
  const [savedCitations, setSavedCitations] = useState<Citation[]>([]);
  const [showMentions, setShowMentions] = useState(false);
  const [mentionCoords, setMentionCoords] = useState({ top: 0, left: 0 });
  const selectionRangeRef = useRef<{ from: number, to: number } | null>(null);
  const lastInsertPosRef = useRef<number | null>(null);
  const editorRef = useRef<TiptapEditorHandle>(null);
  const guideModeRef = useRef(false);
  const guideSectionTitleRef = useRef<string>('');

  // Writing Guide state — non-linear section picker
  const [generatedSections, setGeneratedSections] = useState<Set<string>>(new Set());
  const [loadingSection, setLoadingSection] = useState<string | null>(null);

  // Formatting state
  const [fontFamily, setFontFamily] = useState('Inter');
  const [fontSize, setFontSize] = useState('16');
  const [lineSpacing, setLineSpacing] = useState('1.8');

  // Document outline from headings
  const headings = useMemo(() => extractHeadings(content), [content]);

  // Fetch project document on mount
  useEffect(() => {
    if (!projectId) return;
    getProjectDocument(projectId).then(({ project, error }) => {
      if (project) {
        setProject(project);
        setContent(project.content || "");
      }
      setIsInitializing(false);
    });
    getSavedCitations(projectId).then(({ citations }) => {
      if (citations) setSavedCitations(citations as any);
    });
  }, [projectId]);

  // Autosave to projects table
  useEffect(() => {
    if (!projectId || isInitializing) return;
    const timeoutId = setTimeout(() => {
      const plainText = content.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      const wordCount = plainText ? plainText.split(' ').length : 0;
      updateProjectDocument(projectId, content, wordCount);
    }, 1000);
    return () => clearTimeout(timeoutId);
  }, [content, projectId, isInitializing]);

  const { complete, completion, isLoading, setCompletion } = useCompletion({
    api: "/api/ai/generate",
    streamProtocol: "text",
    onFinish: (_prompt, result) => {
      // ── 1. Convert markdown → HTML ────────────────────────────────────────
      marked.setOptions({ gfm: true, breaks: false });
      const fullHtml = result ? (marked.parse(result) as string).trim() : '';

      // ── 2. Split generated HTML into body vs. any References section ──────
      //    The AI writes "References" as plain text (no markdown), so marked
      //    produces <p>References</p> — a paragraph, not a heading.
      //    We split the blob here and handle references separately so they
      //    always land at the bottom of the document.
      let bodyHtml = fullHtml;
      let newRefsHtml = '';
      let generatedHasRefs = false;

      if (typeof window !== 'undefined' && fullHtml) {
        const div = document.createElement('div');
        div.innerHTML = fullHtml;
        const children = Array.from(div.children);
        let refsIndex = -1;

        children.forEach((el, i) => {
          const text = el.textContent?.trim() ?? '';
          if (/^references:?$/i.test(text)) refsIndex = i;
        });

        if (refsIndex !== -1) {
          generatedHasRefs = true;
          // Body = everything before the "References" label
          bodyHtml = children.slice(0, refsIndex).map(el => el.outerHTML).join('');
          // New refs = everything after the "References" label
          newRefsHtml = children.slice(refsIndex + 1).map(el => el.outerHTML).join('');
        }
      }

      const editor = editorRef.current?.getEditor();
      const range = selectionRangeRef.current;

      if (editor) {
        if (aiMode === "improve" || aiMode === "expand" || aiMode === "tone") {
          // For edit modes, use the full result without splitting
          if (range) {
            editor.chain().focus().deleteRange(range).insertContent(fullHtml).run();
          } else if (aiMode === "tone") {
            editor.commands.setContent(fullHtml);
          }
        } else if (aiMode === "write") {
          const sectionTitle = guideSectionTitleRef.current;
          // Save title before clearing it so we can mark it generated below
          const completedTitle = sectionTitle;
          guideSectionTitleRef.current = '';

          // Check if AI already starts with the section title as a heading
          // (it usually does because of the "use markdown headings" rule)
          // to avoid a duplicate heading.
          let aiStartsWithTitle = false;
          if (sectionTitle && bodyHtml && typeof window !== 'undefined') {
            const probe = document.createElement('div');
            probe.innerHTML = bodyHtml;
            const firstEl = probe.children[0];
            if (firstEl && /^h[1-6]$/i.test(firstEl.tagName)) {
              const txt = firstEl.textContent?.trim() ?? '';
              if (txt.toLowerCase() === sectionTitle.toLowerCase()) {
                aiStartsWithTitle = true;
              }
            }
          }

          const finalBodyHTML = sectionTitle && !aiStartsWithTitle
            ? `<h3>${sectionTitle}</h3>${bodyHtml}`
            : bodyHtml;

          if (range) {
            // Replacing an existing section — delete the old range and insert new body
            editor.chain().focus().deleteRange(range).insertContent(finalBodyHTML).run();
          } else {
            // ── Reliable insert-before-References using HTML string manipulation ──────
            // ProseMirror offset arithmetic is fragile (off-by-one, paragraph vs heading
            // node types, async state). String manipulation is deterministic.
            const currentHtml = editor.getHTML();

            // Match the References block — it may be <p>, <h2>, or <h3>
            const refsMatch = currentHtml.match(/<(p|h[1-6])[^>]*>\s*References\s*<\/(p|h[1-6])>/i);

            let newDocHtml: string;
            if (refsMatch && refsMatch.index !== undefined) {
              // Insert finalBodyHTML immediately BEFORE the References node
              newDocHtml =
                currentHtml.slice(0, refsMatch.index) +
                finalBodyHTML +
                currentHtml.slice(refsMatch.index);
            } else {
              // No References section yet — append to end
              newDocHtml = currentHtml + finalBodyHTML;
            }

            editor.commands.setContent(newDocHtml, { emitUpdate: false });
          }

          // Merge new references into the References section.
          // The AI writes "References" as plain text → <p>References</p> in Tiptap.
          // Check for BOTH heading and paragraph nodes with that text.
          if (generatedHasRefs) {
            let hasRefsLabel = false;
            editor.state.doc.forEach((node) => {
              if (
                (node.type.name === 'heading' || node.type.name === 'paragraph') &&
                /^references:?$/i.test(node.textContent.trim())
              ) {
                hasRefsLabel = true;
              }
            });

            // Build what to append: create the label on first use, then the items
            const refsPrefix = hasRefsLabel ? '' : '<p>References</p>';
            const toAppend = refsPrefix + newRefsHtml;
            if (toAppend) {
              const newDocSize = editor.state.doc.content.size;
              editor.chain().insertContentAt(newDocSize, toAppend).run();
            }
          }

          if (completedTitle) {
            setGeneratedSections(prev => new Set(prev).add(completedTitle));
          }
        }

        lastInsertPosRef.current = null;
        setTimeout(() => {
          setContent(editor.getHTML());
          if (guideModeRef.current) {
            setLoadingSection(null);
            guideModeRef.current = false;
          }
        }, 50);
      } else {
        setContent(prev => prev + fullHtml);
      }

      selectionRangeRef.current = null;
      setCompletion("");
    }
  });

  const getContextAroundCursor = (editor: any) => {
    const { state } = editor;
    const { selection } = state;
    const before = state.doc.textBetween(Math.max(0, selection.from - 2000), selection.from, "\n");
    const after = state.doc.textBetween(selection.to, Math.min(state.doc.content.size, selection.to + 2000), "\n");
    return { before, after };
  };

  const handleGenerate = () => {
    const editor = editorRef.current?.getEditor();
    const selection = editor?.state.selection;
    const from = selection?.from || 0;
    const to = selection?.to || 0;
    const selectedText = editor?.state.doc.textBetween(from, to, ' ');

    if ((aiMode === "improve" || aiMode === "expand" || aiMode === "tone") && (!selectedText || selectedText.trim().length < 2)) {
      if (aiMode === "tone") {
        if (!confirm("No text selected. Apply tone change to the whole document?")) return;
        selectionRangeRef.current = null;
      } else {
        alert("Please highlight some text first.");
        return;
      }
    } else if (from !== to) {
      selectionRangeRef.current = { from, to };
    } else {
      selectionRangeRef.current = null;
    }

    const { before, after } = getContextAroundCursor(editor);
    complete(aiPrompt, {
      body: {
        context: {
          topic: project?.topic,
          style: project?.style,
          sectionTitle: '',
          chapterName: '',
        },
        mode: aiMode,
        content: selectedText || content,
        beforeContext: before,
        afterContext: after,
      }
    });
  };

  const handleTextUpdate = (newContent: string) => setContent(newContent);

  // Writing Guide handler — non-linear, no confirm gate
  const handleGuideGenerate = (guidePrompt: string, sectionTitle: string, chapterName: string, customInstructions?: string) => {
    const editor = editorRef.current?.getEditor();
    if (!editor) return;
    guideModeRef.current = true;
    guideSectionTitleRef.current = sectionTitle || '';
    setLoadingSection(sectionTitle);

    // Smart Replacement: Check if this section heading already exists in the document
    let foundStart = -1;
    editor.state.doc.descendants((node, pos) => {
      if (node.type.name === 'heading' && node.textContent.trim() === sectionTitle) {
        foundStart = pos;
      }
    });

    if (foundStart !== -1) {
      // Section exists — replace it: find its extent up to the next heading
      let nextHeadingPos = editor.state.doc.content.size;
      let stop = false;
      editor.state.doc.nodesBetween(foundStart + 1, editor.state.doc.content.size, (node, pos) => {
        if (stop) return false;
        if (pos > foundStart && node.type.name === 'heading') {
          nextHeadingPos = pos;
          stop = true;
          return false;
        }
      });
      selectionRangeRef.current = { from: foundStart, to: nextHeadingPos };
      lastInsertPosRef.current = null;
    } else {
      // New section — find the correct append position:
      // Insert BEFORE the "References" block if one exists, otherwise at end of doc.
      //
      // IMPORTANT: The AI writes "References" as plain text (per the system prompt:
      // "no markdown, not bolded"), so marked converts it to <p>References</p> —
      // a 'paragraph' node, NOT a 'heading'. We must check both types.
      selectionRangeRef.current = null;
      let appendPos = editor.state.doc.content.size;
      editor.state.doc.forEach((node, offset) => {
        if (
          (node.type.name === 'heading' || node.type.name === 'paragraph') &&
          /^references:?$/i.test(node.textContent.trim())
        ) {
          appendPos = offset; // position BEFORE the References node
        }
      });
      lastInsertPosRef.current = appendPos;
    }

    const { before, after } = getContextAroundCursor(editor);
    const finalPrompt = customInstructions 
      ? `${guidePrompt}\n\nAdditional User Instructions:\n${customInstructions}`
      : guidePrompt;

    complete(finalPrompt, {
      body: {
        context: {
          topic: project?.topic,
          style: project?.style,
          sectionTitle,
          chapterName,
        },
        mode: 'write',
        content: content,
        beforeContext: before,
        afterContext: after,
      }
    });
  };

  const handleMentionTrigger = (coords: { top: number; left: number }) => {
    setMentionCoords({ top: coords.top + 25, left: coords.left });
    setShowMentions(true);
  };

  const insertCitation = (citation: Citation) => {
    const editor = editorRef.current?.getEditor();
    if (!editor) return;
    const style = project?.style || "APA 7th";
    const author = citation.authors[0]?.split(',')[0] || "Unknown";
    const year = citation.year;
    let citationText = "";
    let referenceHTML = "";

    if (style === "IEEE") {
      const textBeforeCursor = editor.state.doc.textBetween(0, editor.state.selection.$from.pos - 1, ' ');
      const matchesBefore = textBeforeCursor.match(/\[\d+\]/g);
      const numbersBefore = matchesBefore ? matchesBefore.map(m => parseInt(m.replace(/[\[\]]/g, ''))) : [];
      const nextNum = numbersBefore.length > 0 ? Math.max(...numbersBefore) + 1 : 1;
      citationText = `[${nextNum}]`;
      const authors = citation.authors.join(", ");
      referenceHTML = `<p>[${nextNum}] ${authors}, "${citation.title}," <i>${citation.journal}</i>, ${year}.</p>`;
    } else if (style === "MLA 9th") {
      citationText = `(${author}${citation.authors.length > 1 ? ' et al.' : ''} ${year})`;
    } else {
      citationText = `(${author}${citation.authors.length > 1 ? ' et al.' : ''}, ${year})`;
    }

    editor.chain().focus()
      .deleteRange({ from: editor.state.selection.$from.pos - 1, to: editor.state.selection.$from.pos })
      .insertContent(citationText).run();

    if (style === "IEEE" && referenceHTML) {
      const currentHTML = editor.getHTML();
      const refHeaderMatch = currentHTML.match(/<(h[1-6]|p)>References<\/(h[1-6]|p)>/i);
      const refHeaderText = refHeaderMatch ? refHeaderMatch[0] : "<h3>References</h3>";

      if (currentHTML.includes(citation.title)) {
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = currentHTML;
        const existingRef = Array.from(tempDiv.querySelectorAll('p, li')).find(el => el.textContent?.includes(citation.title));
        if (existingRef) {
          const match = existingRef.textContent?.match(/^\[(\d+)\]/);
          if (match) {
            editor.chain().focus().deleteRange({ from: editor.state.selection.$from.pos - citationText.length, to: editor.state.selection.$from.pos }).insertContent(`[${match[1]}]`).run();
            referenceHTML = "";
          }
        }
      }

      if (referenceHTML) {
        if (!refHeaderMatch) {
          editor.chain().focus().insertContentAt(editor.state.doc.content.size, `<br/>${refHeaderText}${referenceHTML}`).run();
        } else {
          editor.chain().focus().insertContentAt(editor.state.doc.content.size, referenceHTML).run();
        }
      }
    }
    setShowMentions(false);
  };

  // Scroll to heading in editor
  const scrollToHeading = (headingText: string) => {
    const editor = editorRef.current?.getEditor();
    if (!editor) return;
    editor.state.doc.descendants((node, pos) => {
      if (node.type.name === 'heading' && node.textContent.trim() === headingText) {
        editor.chain().focus().setTextSelection(pos + 1).run();
        const domNode = editor.view.domAtPos(pos + 1);
        if (domNode?.node) {
          const el = domNode.node instanceof HTMLElement ? domNode.node : (domNode.node as any).parentElement;
          el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        return false;
      }
    });
  };

  const plainText = content.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const totalWords = plainText ? plainText.split(' ').length : 0;

  if (isInitializing) {
    return <div className="flex h-full items-center justify-center text-zinc-500">Loading editor...</div>;
  }

  return (
    <div className="flex h-full">
      {/* Document Outline Sidebar */}
      <div className="hidden lg:flex flex-col w-52 border-r border-white/5 bg-surface-900/50 shrink-0">
        <div className="p-4 border-b border-white/5">
          <div className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1">Document Outline</div>
          <div className="text-[10px] text-zinc-600 line-clamp-2">{project?.topic || "Untitled Project"}</div>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-0.5">
          {headings.length === 0 ? (
            <p className="text-[10px] text-zinc-600 px-3 py-2">Start writing to see your outline here...</p>
          ) : (
            headings.map((h, i) => (
              <button
                key={i}
                onClick={() => scrollToHeading(h.text)}
                className="w-full text-left px-3 py-2 rounded-lg hover:bg-white/5 transition-all group"
                style={{ paddingLeft: `${(h.level - 1) * 12 + 12}px` }}
              >
                <div className="flex items-center gap-1.5">
                  <Hash className="w-3 h-3 text-zinc-600 shrink-0" />
                  <span className={`text-xs ${h.level === 1 ? 'font-semibold text-zinc-300' : h.level === 2 ? 'font-medium text-zinc-400' : 'text-zinc-500'} line-clamp-1`}>
                    {h.text}
                  </span>
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Main editor area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Toolbar */}
        <div className="border-b border-white/5 flex items-center gap-0.5 px-3 py-1.5 bg-surface-900/30 shrink-0 flex-wrap">
          {/* Text formatting */}
          <div className="flex items-center gap-0.5 border-r border-white/8 pr-2 mr-1">
            <button onClick={() => editorRef.current?.getEditor()?.chain().focus().toggleBold().run()} title="Bold" className="p-1.5 rounded-md transition-all text-zinc-500 hover:text-zinc-200 hover:bg-white/5"><Bold className="w-3.5 h-3.5" /></button>
            <button onClick={() => editorRef.current?.getEditor()?.chain().focus().toggleItalic().run()} title="Italic" className="p-1.5 rounded-md transition-all text-zinc-500 hover:text-zinc-200 hover:bg-white/5"><Italic className="w-3.5 h-3.5" /></button>
            <button onClick={() => editorRef.current?.getEditor()?.chain().focus().toggleUnderline().run()} title="Underline" className="p-1.5 rounded-md transition-all text-zinc-500 hover:text-zinc-200 hover:bg-white/5"><Underline className="w-3.5 h-3.5" /></button>
            <button onClick={() => editorRef.current?.getEditor()?.chain().focus().toggleStrike().run()} title="Strikethrough" className="p-1.5 rounded-md transition-all text-zinc-500 hover:text-zinc-200 hover:bg-white/5"><Strikethrough className="w-3.5 h-3.5" /></button>
            <button onClick={() => editorRef.current?.getEditor()?.chain().focus().toggleHighlight().run()} title="Highlight" className="p-1.5 rounded-md transition-all text-zinc-500 hover:text-zinc-200 hover:bg-white/5"><Highlighter className="w-3.5 h-3.5" /></button>
          </div>
          {/* Headings & structure */}
          <div className="flex items-center gap-0.5 border-r border-white/8 pr-2 mr-1">
            <button onClick={() => editorRef.current?.getEditor()?.chain().focus().toggleHeading({ level: 1 }).run()} title="Heading 1" className="p-1.5 rounded-md transition-all text-zinc-500 hover:text-zinc-200 hover:bg-white/5"><Heading1 className="w-3.5 h-3.5" /></button>
            <button onClick={() => editorRef.current?.getEditor()?.chain().focus().toggleHeading({ level: 2 }).run()} title="Heading 2" className="p-1.5 rounded-md transition-all text-zinc-500 hover:text-zinc-200 hover:bg-white/5"><Heading2 className="w-3.5 h-3.5" /></button>
            <button onClick={() => editorRef.current?.getEditor()?.chain().focus().toggleHeading({ level: 3 }).run()} title="Heading 3" className="p-1.5 rounded-md transition-all text-zinc-500 hover:text-zinc-200 hover:bg-white/5"><Heading3 className="w-3.5 h-3.5" /></button>
            <button onClick={() => editorRef.current?.getEditor()?.chain().focus().toggleBulletList().run()} title="Bullet List" className="p-1.5 rounded-md transition-all text-zinc-500 hover:text-zinc-200 hover:bg-white/5"><List className="w-3.5 h-3.5" /></button>
            <button onClick={() => editorRef.current?.getEditor()?.chain().focus().toggleOrderedList().run()} title="Numbered List" className="p-1.5 rounded-md transition-all text-zinc-500 hover:text-zinc-200 hover:bg-white/5"><ListOrdered className="w-3.5 h-3.5" /></button>
            <button onClick={() => editorRef.current?.getEditor()?.chain().focus().toggleBlockquote().run()} title="Quote" className="p-1.5 rounded-md transition-all text-zinc-500 hover:text-zinc-200 hover:bg-white/5"><Quote className="w-3.5 h-3.5" /></button>
          </div>
          {/* Alignment */}
          <div className="flex items-center gap-0.5 border-r border-white/8 pr-2 mr-1">
            <button onClick={() => editorRef.current?.getEditor()?.chain().focus().setTextAlign('left').run()} title="Align Left" className="p-1.5 rounded-md transition-all text-zinc-500 hover:text-zinc-200 hover:bg-white/5"><AlignLeft className="w-3.5 h-3.5" /></button>
            <button onClick={() => editorRef.current?.getEditor()?.chain().focus().setTextAlign('center').run()} title="Align Center" className="p-1.5 rounded-md transition-all text-zinc-500 hover:text-zinc-200 hover:bg-white/5"><AlignCenter className="w-3.5 h-3.5" /></button>
            <button onClick={() => editorRef.current?.getEditor()?.chain().focus().setTextAlign('right').run()} title="Align Right" className="p-1.5 rounded-md transition-all text-zinc-500 hover:text-zinc-200 hover:bg-white/5"><AlignRight className="w-3.5 h-3.5" /></button>
            <button onClick={() => editorRef.current?.getEditor()?.chain().focus().setTextAlign('justify').run()} title="Justify" className="p-1.5 rounded-md transition-all text-zinc-500 hover:text-zinc-200 hover:bg-white/5"><AlignJustify className="w-3.5 h-3.5" /></button>
          </div>
          {/* Sub/superscript */}
          <div className="flex items-center gap-0.5 border-r border-white/8 pr-2 mr-1">
            <button onClick={() => editorRef.current?.getEditor()?.chain().focus().toggleSubscript().run()} title="Subscript" className="p-1.5 rounded-md transition-all text-zinc-500 hover:text-zinc-200 hover:bg-white/5"><Subscript className="w-3.5 h-3.5" /></button>
            <button onClick={() => editorRef.current?.getEditor()?.chain().focus().toggleSuperscript().run()} title="Superscript" className="p-1.5 rounded-md transition-all text-zinc-500 hover:text-zinc-200 hover:bg-white/5"><Superscript className="w-3.5 h-3.5" /></button>
          </div>
          {/* Font selection + size + line spacing dropdowns */}
          <div className="flex items-center gap-1 border-r border-white/8 pr-2 mr-1">
            <select value={fontFamily} onChange={(e) => { setFontFamily(e.target.value); editorRef.current?.getEditor()?.chain().focus().setFontFamily(e.target.value).run(); }} title="Font Family" className="bg-surface-900 border border-white/8 rounded-md text-[10px] text-zinc-400 px-1.5 py-1 outline-none cursor-pointer max-w-[100px]">
              <option value="Inter">Inter</option>
              <option value="Arial">Arial</option>
              <option value="Times New Roman">Times New Roman</option>
              <option value="Helvetica">Helvetica</option>
              <option value="Georgia">Georgia</option>
              <option value="Courier New">Courier New</option>
            </select>
            <select value={fontSize} onChange={(e) => { setFontSize(e.target.value); const el = document.querySelector('.tiptap') as HTMLElement; if (el) el.style.fontSize = e.target.value + 'px'; }} title="Font Size" className="bg-surface-900 border border-white/8 rounded-md text-[10px] text-zinc-400 px-1.5 py-1 outline-none cursor-pointer">
              {['12','14','16','18','20','24'].map(s => <option key={s} value={s}>{s}px</option>)}
            </select>
            <select value={lineSpacing} onChange={(e) => { setLineSpacing(e.target.value); const el = document.querySelector('.tiptap') as HTMLElement; if (el) el.style.lineHeight = e.target.value; }} title="Line Spacing" className="bg-surface-900 border border-white/8 rounded-md text-[10px] text-zinc-400 px-1.5 py-1 outline-none cursor-pointer">
              {[{v:'1.0',l:'1.0'},{v:'1.15',l:'1.15'},{v:'1.5',l:'1.5'},{v:'1.8',l:'1.8'},{v:'2.0',l:'2.0'}].map(s => <option key={s.v} value={s.v}>{s.l}</option>)}
            </select>
          </div>
          {/* Style badge + actions */}
          <div className="flex items-center gap-1 border-r border-white/8 pr-2 mr-1">
            <span className="px-2 py-1 rounded-md text-[10px] text-zinc-500 bg-white/5"><FileText className="w-3 h-3 inline mr-1" />{project?.style || "APA 7th"}</span>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <span className="text-[10px] text-zinc-600">{totalWords.toLocaleString()} words</span>
            <button onClick={() => setShowAiPanel(!showAiPanel)} className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-medium transition-all ${showAiPanel ? "bg-brand-600 text-white" : "glass text-zinc-300 hover:text-white"}`}>
              <Sparkles className="w-3 h-3" /> AI
            </button>
            <button className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] glass text-zinc-400 hover:text-white transition-all">
              <Download className="w-3 h-3" /> Export
            </button>
          </div>
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* Editor */}
          <div className="flex-1 overflow-y-auto p-6 md:p-10">
            <div className="max-w-2xl mx-auto">
              <h2 className="text-xl font-bold text-white mb-1">{project?.title || "Untitled"}</h2>
              <div className="flex items-center gap-2 text-xs text-zinc-500 mb-8">
                <BookOpen className="w-3.5 h-3.5" /> Topic: {project?.topic || "Loading..."}
              </div>

              {isLoading && (
                <div className="flex items-center gap-2 text-xs text-brand-400 mb-4 animate-pulse">
                  <div className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-bounce" />
                  <div className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-bounce [animation-delay:150ms]" />
                  <div className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-bounce [animation-delay:300ms]" />
                  <span className="ml-1">Generating content...</span>
                </div>
              )}

              <TiptapEditor
                ref={editorRef}
                content={content}
                onChange={handleTextUpdate}
                onMention={handleMentionTrigger}
                onAIAction={(prompt, mode, range) => {
                  const editor = editorRef.current?.getEditor();
                  if (!editor) return;
                  setAiMode(mode === 'custom' ? 'write' : mode);
                  setAiPrompt(prompt);
                  selectionRangeRef.current = range || null;
                  const selectedText = range ? editor.state.doc.textBetween(range.from, range.to, ' ') : '';
                  const { before, after } = getContextAroundCursor(editor);
                  if (!range) lastInsertPosRef.current = editor.state.selection.to;
                  complete(prompt || (mode === 'improve' ? 'Improve the text' : mode === 'expand' ? 'Expand the text' : 'Write academic content'), {
                    body: {
                      context: { topic: project?.topic, style: project?.style, sectionTitle: '', chapterName: '' },
                      mode: mode === 'custom' ? 'write' : mode,
                      content: selectedText || content,
                      beforeContext: before,
                      afterContext: after,
                    }
                  });
                }}
                readOnly={isLoading}
              />

              {showMentions && (
                <CitationMention
                  citations={savedCitations}
                  coords={mentionCoords}
                  onSelect={insertCitation}
                  onClose={() => setShowMentions(false)}
                />
              )}
            </div>
          </div>

          {/* AI Panel */}
          {showAiPanel && (
            <div className="w-72 shrink-0 border-l border-white/5 bg-surface-900/50 flex flex-col overflow-hidden">
              <div className="p-4 border-b border-white/5">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-brand-400" />
                  <span className="text-sm font-semibold text-white">AI Assistant</span>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                <WritingGuide
                  generatedSections={generatedSections}
                  onGenerate={handleGuideGenerate}
                  isLoading={isLoading}
                  loadingSection={loadingSection}
                />

                <div className="border-t border-white/5 pt-4 space-y-3">
                  <div className="text-xs font-medium text-zinc-500 uppercase tracking-wider">Manual Tools</div>
                  <div className="grid grid-cols-3 gap-1">
                    {aiModes.filter(m => m.id !== 'write' && m.id !== 'assist').map((mode) => (
                      <button key={mode.id} onClick={() => setAiMode(mode.id)} title={mode.desc}
                        className={`flex flex-col items-center gap-0.5 px-1 py-1.5 rounded-lg text-[10px] transition-all ${
                          aiMode === mode.id ? "bg-brand-600/30 text-brand-300 border border-brand-500/30" : "glass text-zinc-500 hover:text-zinc-300 hover:bg-white/5"
                        }`}
                      >
                        <mode.icon className="w-3 h-3 shrink-0" /> {mode.label}
                      </button>
                    ))}
                  </div>

                  {aiMode !== 'write' && aiMode !== 'assist' && (
                    <p className="text-[10px] text-zinc-600">
                      {aiMode === 'improve' || aiMode === 'expand' ? '↑ Highlight text, then click Apply' : aiMode === 'tone' ? 'Highlight text or leave empty for whole doc' : 'Highlight text then click Apply'}
                    </p>
                  )}

                  <div>
                    <label className="block text-xs font-medium text-zinc-400 mb-1.5">Custom instruction</label>
                    <textarea value={aiPrompt} onChange={(e) => setAiPrompt(e.target.value)} rows={2}
                      placeholder={aiMode === 'tone' ? 'e.g., more formal and concise...' : aiMode === 'improve' || aiMode === 'expand' ? 'Optional extra instructions...' : 'e.g., Focus on recent 2024 studies...'}
                      className="w-full bg-surface-900 border border-white/8 rounded-xl py-2 px-3 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-brand-500 transition-all resize-none"
                    />
                  </div>

                  {aiMode !== 'write' && aiMode !== 'assist' && (
                    <button id="ai-apply-btn" onClick={handleGenerate} disabled={isLoading}
                      className="w-full flex items-center justify-center gap-2 bg-brand-600/80 hover:bg-brand-500 disabled:opacity-60 text-white text-xs font-semibold py-2.5 rounded-xl transition-all"
                    >
                      {isLoading ? (
                        <><div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Applying...</>
                      ) : (
                        <><Sparkles className="w-3 h-3" /> Apply to Selection</>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
