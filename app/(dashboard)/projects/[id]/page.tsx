"use client";
import { useState, useRef, useEffect } from "react";
import { useParams } from "next/navigation";
import { useCompletion } from "@ai-sdk/react";
import { getChapters, createChapter, updateChapterContent } from "@/app/actions/chapters";
import {
  Sparkles, FileText, Quote, Bold, Italic, List, Heading2,
  Download, ChevronDown, Wand2, RefreshCw, BookOpen, MessageSquare,
  PenLine, Lightbulb, CheckSquare, AlignLeft, MoreHorizontal, Plus, Search,
} from "lucide-react";
import { getSavedCitations, Citation } from "@/app/actions/citations";
import CitationMention from "@/components/editor/CitationMention";
import TiptapEditor, { TiptapEditorHandle } from "@/components/editor/TiptapEditor";
import WritingGuide, { getChapterPlan } from "@/components/editor/WritingGuide";

const aiModes = [
  { id: "write", icon: Wand2, label: "Auto-Write", desc: "AI drafts the full section" },
  { id: "assist", icon: PenLine, label: "Assist Me", desc: "AI suggests as you type" },
  { id: "improve", icon: RefreshCw, label: "Improve", desc: "Polish selected text" },
  { id: "expand", icon: AlignLeft, label: "Expand", desc: "Make selected text longer" },
  { id: "tone", icon: MessageSquare, label: "Change Tone", desc: "Rewrite with a specific style" },
  { id: "gap", icon: Lightbulb, label: "Research Gaps", desc: "Find unexplored angles" },
];

export default function ProjectEditorPage() {
  const params = useParams();
  const projectId = params.id as string;

  const [project, setProject] = useState<any>(null);
  const [chapters, setChapters] = useState<any[]>([]);
  const [activeChapterId, setActiveChapterId] = useState<string | null>(null);
  
  const [aiMode, setAiMode] = useState("write");
  const [aiPrompt, setAiPrompt] = useState("");
  const [content, setContent] = useState("");
  const [showAiPanel, setShowAiPanel] = useState(true);
  const [isInitializing, setIsInitializing] = useState(true);
  
  // Mention state
  const [savedCitations, setSavedCitations] = useState<Citation[]>([]);
  const [showMentions, setShowMentions] = useState(false);
  const [mentionCoords, setMentionCoords] = useState({ top: 0, left: 0 });
  const selectionRangeRef = useRef<{ from: number, to: number } | null>(null);
  const editorRef = useRef<TiptapEditorHandle>(null);
  const guideModeRef = useRef(false);

  // Writing Guide state
  const [panelTab, setPanelTab] = useState<'guide' | 'manual'>('guide');
  const [guideStep, setGuideStep] = useState(0);
  const [guideCompletedSteps, setGuideCompletedSteps] = useState<number[]>([]);
  const [guidePendingAccept, setGuidePendingAccept] = useState(false);
  const [guideSteps, setGuideSteps] = useState<{ title: string; prompt: string }[]>([]);

  // Fetch chapters and project on mount
  useEffect(() => {
    if (!projectId) return;
    getChapters(projectId).then(({ chapters, project, error }) => {
      if (chapters && project) {
        setProject(project);
        setChapters(chapters);
        if (chapters.length > 0) {
          setActiveChapterId(chapters[0].id);
          setContent(chapters[0].content || "");
          // Init guide for the first chapter
          setGuideSteps(getChapterPlan(chapters[0].title));
        }
      }
      setIsInitializing(false);
    });

    // Fetch saved citations for this project
    getSavedCitations(projectId).then(({ citations }) => {
      if (citations) setSavedCitations(citations as any);
    });
  }, [projectId]);

  // Switch chapters
  const handleChapterSwitch = (chId: string) => {
    const newCh = chapters.find(c => c.id === chId);
    if (newCh) {
      setActiveChapterId(chId);
      setContent(newCh.content || "");
      // Reset guide for new chapter
      const plan = getChapterPlan(newCh.title);
      setGuideSteps(plan);
      setGuideStep(0);
      setGuideCompletedSteps([]);
      setGuidePendingAccept(false);
    }
  };

  // Add new chapter
  const handleAddChapter = async () => {
    const title = prompt("Enter chapter title:");
    if (!title) return;
    const { chapter } = await createChapter(projectId, title);
    if (chapter) {
      setChapters([...chapters, chapter]);
      handleChapterSwitch(chapter.id);
    }
  };

  // Autosave
  useEffect(() => {
    if (!activeChapterId || isInitializing) return;
    
    const timeoutId = setTimeout(() => {
      // Strip HTML tags for accurate word count
      const plainText = content.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      const wordCount = plainText ? plainText.split(' ').length : 0;
      updateChapterContent(activeChapterId, content, wordCount);
      
      setChapters(prev => prev.map(ch => 
        ch.id === activeChapterId 
          ? { ...ch, content, word_count: wordCount } 
          : ch
      ));
    }, 1000);

    return () => clearTimeout(timeoutId);
  }, [content, activeChapterId, isInitializing]);

  const { complete, completion, isLoading, setCompletion } = useCompletion({
    api: "/api/ai/generate",
    streamProtocol: "text",
    onFinish: (prompt, result) => {
      // Convert markdown/plain text output to clean HTML for Tiptap
      const processBlock = (block: string): string => {
        const trimmed = block.trim();
        if (!trimmed) return '';

        // Convert markdown headings: ### → h3, ## → h2, # → h1
        if (/^###\s+/.test(trimmed)) return `<h3>${trimmed.replace(/^###\s+/, '')}</h3>`;
        if (/^##\s+/.test(trimmed)) return `<h2>${trimmed.replace(/^##\s+/, '')}</h2>`;
        if (/^#\s+/.test(trimmed)) return `<h1>${trimmed.replace(/^#\s+/, '')}</h1>`;

        // Plain "References" or "References:" line → heading
        if (/^references:?$/i.test(trimmed)) return `<h3>References</h3>`;

        // Clustered citations [1] ref [2] ref... → split into separate paragraphs
        if (/\[\d+\].*\[\d+\]/.test(trimmed)) {
          return trimmed.split(/\s*(?=\[\d+\])/)
            .filter(s => s.trim())
            .map(s => `<p>${s.trim()}</p>`)
            .join('');
        }

        // Lines with single newlines (e.g. inside a block): keep [n] on same line as text
        if (trimmed.includes('\n')) {
          const merged = trimmed.replace(/(\[\d+\])\s*\n\s*/g, '$1 ');
          return merged.split('\n').filter(l => l.trim()).map(l => `<p>${l.trim()}</p>`).join('');
        }

        return `<p>${trimmed}</p>`;
      };

      const htmlResult = result
        .split('\n\n')
        .map(processBlock)
        .filter(Boolean)
        .join('');

      const editor = editorRef.current?.getEditor();
      const range = selectionRangeRef.current;

      if (editor) {
        if (aiMode === "improve" || aiMode === "expand" || aiMode === "tone") {
          if (range) {
            editor.chain().focus().deleteRange(range).insertContent(htmlResult).run();
          } else if (aiMode === "tone") {
            // full doc replacement only when no selection
            editor.commands.setContent(htmlResult);
          }
        } else if (aiMode === "write") {
          // Insert before References section if it exists, otherwise append
          let insertPos: number = editor.state.doc.content.size;
          editor.state.doc.descendants((node, pos) => {
            if (node.type.name === 'heading' && node.textContent.trim() === 'References') {
              insertPos = pos;
              return false;
            }
          });
          // Prepend section heading if guide generated this
          const sectionTitle = guideSectionTitleRef.current;
          const finalHTML = sectionTitle
            ? `<h3>${sectionTitle}</h3>${htmlResult}`
            : htmlResult;
          guideSectionTitleRef.current = '';
          editor.chain().focus().insertContentAt(insertPos, finalHTML).run();
        }
        // Always sync content state from the editor's actual HTML after any AI action
        setTimeout(() => {
          setContent(editor.getHTML());
          if (guideModeRef.current) {
            setGuidePendingAccept(true);
            guideModeRef.current = false;
          }
        }, 50);
      } else {
        setContent(prev => prev + htmlResult);
      }

      selectionRangeRef.current = null;
      setCompletion("");
    }
  });

  const handleGenerate = () => {
    const editor = editorRef.current?.getEditor();
    const selection = editor?.state.selection;
    const from = selection?.from || 0;
    const to = selection?.to || 0;
    const selectedText = editor?.state.doc.textBetween(from, to, ' ');

    if ((aiMode === "improve" || aiMode === "expand" || aiMode === "tone") && (!selectedText || selectedText.trim().length < 2)) {
      if (aiMode === "tone") {
        if (!confirm("No text selected. Do you want to apply this tone change to the whole document?")) return;
        selectionRangeRef.current = null;
      } else {
        alert("Please highlight some text first to use this feature.");
        return;
      }
    } else if (from !== to) {
      // Lock in range immediately (before async generation starts)
      selectionRangeRef.current = { from, to };
    } else {
      selectionRangeRef.current = null;
    }

    const activeChapter = chapters.find(c => c.id === activeChapterId);
    complete(aiPrompt, {
      body: {
        context: {
          topic: project?.topic,
          style: project?.style,
          chapterTitle: activeChapter?.title,
        },
        mode: aiMode,
        content: selectedText || content,
      }
    });
  };

  const handleTextUpdate = (newContent: string) => {
    setContent(newContent);
  };

  const guideSectionTitleRef = useRef<string>('');

  // Writing Guide handlers
  const handleGuideGenerate = (guidePrompt: string, sectionTitle?: string) => {
    const activeChapter = chapters.find(c => c.id === activeChapterId);
    guideModeRef.current = true;
    guideSectionTitleRef.current = sectionTitle || '';
    complete(guidePrompt, {
      body: {
        context: {
          topic: project?.topic,
          style: project?.style,
          chapterTitle: activeChapter?.title,
        },
        mode: 'write',
        content: content,
      }
    });
  };

  const handleGuideAccept = () => {
    setGuideCompletedSteps(prev => [...prev, guideStep]);
    setGuideStep(prev => prev + 1);
    setGuidePendingAccept(false);
  };

  const handleGuideSkip = () => {
    setGuideCompletedSteps(prev => [...prev, guideStep]);
    setGuideStep(prev => prev + 1);
    setGuidePendingAccept(false);
  };

  const handleGuideWriteOwn = () => {
    setGuideCompletedSteps(prev => [...prev, guideStep]);
    setGuideStep(prev => prev + 1);
    setGuidePendingAccept(false);
  };

  const handleGoToNextChapter = () => {
    const currentIdx = chapters.findIndex(c => c.id === activeChapterId);
    if (currentIdx < chapters.length - 1) {
      handleChapterSwitch(chapters[currentIdx + 1].id);
    }
  };

  const handleMentionTrigger = (coords: { top: number; left: number }) => {
    setMentionCoords({
      top: coords.top + 25,
      left: coords.left
    });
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
      // Count only citations that appear BEFORE the cursor insertion point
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
    
    // Use Tiptap commands to replace the '@' and insert the citation
    editor.chain()
      .focus()
      .deleteRange({ from: editor.state.selection.$from.pos - 1, to: editor.state.selection.$from.pos })
      .insertContent(citationText)
      .run();

    // Handle References section
    if (style === "IEEE" && referenceHTML) {
      const currentHTML = editor.getHTML();
      
      // Improved check for References section (case-insensitive and handles multiple header types)
      const refHeaderMatch = currentHTML.match(/<(h[1-6]|p)>References<\/(h[1-6]|p)>/i) || currentHTML.match(/<strong>References<\/strong>/i);
      const refHeaderText = refHeaderMatch ? refHeaderMatch[0] : "<h3>References</h3>";

      // Check if reference already exists to reuse number
      if (currentHTML.includes(citation.title)) {
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = currentHTML;
        const existingRef = Array.from(tempDiv.querySelectorAll('p, li')).find(el => el.textContent?.includes(citation.title));
        if (existingRef) {
          const match = existingRef.textContent?.match(/^\[(\d+)\]/);
          if (match) {
            // Re-insert with original number
            editor.chain().focus().deleteRange({ from: editor.state.selection.$from.pos - citationText.length, to: editor.state.selection.$from.pos }).insertContent(`[${match[1]}]`).run();
            referenceHTML = ""; // Don't add to footer again
          }
        }
      }

      if (referenceHTML) {
        if (!refHeaderMatch) {
          // Append new section if not found
          editor.chain()
            .focus()
            .insertContentAt(editor.state.doc.content.size, `<br/>${refHeaderText}${referenceHTML}`)
            .run();
        } else {
          // Section found, just append the new reference to the document end
          // (IEEE usually appends to the end of the ref list)
          editor.chain()
            .focus()
            .insertContentAt(editor.state.doc.content.size, referenceHTML)
            .run();
        }
      }
    }
    
    setShowMentions(false);
  };

  const activeChapter = chapters.find(c => c.id === activeChapterId);
  const displayContent = content + (isLoading ? (content && !content.endsWith("\n\n") ? "\n\n" : "") + completion : "");
  const totalWords = chapters.reduce((acc, ch) => acc + (ch.word_count || 0), 0);

  if (isInitializing) {
    return <div className="flex h-full items-center justify-center text-zinc-500">Loading editor...</div>;
  }

  return (
    <div className="flex h-full">
      {/* Chapter list sidebar */}
      <div className="hidden lg:flex flex-col w-52 border-r border-white/5 bg-surface-900/50 shrink-0">
        <div className="p-4 border-b border-white/5">
          <div className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1">Chapters</div>
          <div className="text-[10px] text-zinc-600 line-clamp-2">{project?.topic || "Untitled Project"}</div>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-0.5">
          {chapters.map((ch) => (
            <button
              key={ch.id}
              onClick={() => handleChapterSwitch(ch.id)}
              className={`w-full text-left px-3 py-2.5 rounded-lg transition-all group ${
                activeChapterId === ch.id
                  ? "bg-brand-600/20 border border-brand-500/20"
                  : "hover:bg-white/5"
              }`}
            >
              <div className={`text-xs font-medium ${activeChapterId === ch.id ? "text-brand-300" : "text-zinc-400"}`}>
                {ch.title}
              </div>
              <div className="text-[10px] text-zinc-600 mt-0.5">
                {ch.word_count > 0 ? `${ch.word_count.toLocaleString()} words` : "Not started"}
              </div>
            </button>
          ))}
          <button onClick={handleAddChapter} className="w-full text-left px-3 py-2.5 rounded-lg hover:bg-white/5 transition-all flex items-center gap-2 text-zinc-600 hover:text-zinc-400">
            <Plus className="w-3 h-3" />
            <span className="text-xs">Add chapter</span>
          </button>
        </div>
      </div>

      {/* Main editor area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Toolbar */}
        <div className="h-14 border-b border-white/5 flex items-center gap-1 px-4 bg-surface-900/30 shrink-0 flex-wrap">
          <div className="flex items-center gap-1 border-r border-white/8 pr-3 mr-2">
            <button 
              onClick={() => editorRef.current?.getEditor()?.chain().focus().toggleBold().run()}
              title="Bold" 
              className={`p-1.5 rounded-md transition-all ${editorRef.current?.getEditor()?.isActive('bold') ? 'bg-brand-600 text-white' : 'text-zinc-500 hover:text-zinc-200 hover:bg-white/5'}`}
            >
              <Bold className="w-3.5 h-3.5" />
            </button>
            <button 
              onClick={() => editorRef.current?.getEditor()?.chain().focus().toggleItalic().run()}
              title="Italic" 
              className={`p-1.5 rounded-md transition-all ${editorRef.current?.getEditor()?.isActive('italic') ? 'bg-brand-600 text-white' : 'text-zinc-500 hover:text-zinc-200 hover:bg-white/5'}`}
            >
              <Italic className="w-3.5 h-3.5" />
            </button>
            <button 
              onClick={() => editorRef.current?.getEditor()?.chain().focus().toggleHeading({ level: 2 }).run()}
              title="Heading" 
              className={`p-1.5 rounded-md transition-all ${editorRef.current?.getEditor()?.isActive('heading', { level: 2 }) ? 'bg-brand-600 text-white' : 'text-zinc-500 hover:text-zinc-200 hover:bg-white/5'}`}
            >
              <Heading2 className="w-3.5 h-3.5" />
            </button>
            <button 
              onClick={() => editorRef.current?.getEditor()?.chain().focus().toggleBulletList().run()}
              title="List" 
              className={`p-1.5 rounded-md transition-all ${editorRef.current?.getEditor()?.isActive('bulletList') ? 'bg-brand-600 text-white' : 'text-zinc-500 hover:text-zinc-200 hover:bg-white/5'}`}
            >
              <List className="w-3.5 h-3.5" />
            </button>
            <button 
              onClick={() => editorRef.current?.getEditor()?.chain().focus().toggleBlockquote().run()}
              title="Quote" 
              className={`p-1.5 rounded-md transition-all ${editorRef.current?.getEditor()?.isActive('blockquote') ? 'bg-brand-600 text-white' : 'text-zinc-500 hover:text-zinc-200 hover:bg-white/5'}`}
            >
              <Quote className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-1 border-r border-white/8 pr-3 mr-2">
            <button className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs text-zinc-400 hover:text-zinc-200 hover:bg-white/5 transition-all">
              <FileText className="w-3.5 h-3.5" /> {project?.style || "APA 7th"}
              <ChevronDown className="w-3 h-3" />
            </button>
          </div>

          <div className="ml-auto flex items-center gap-2">
            <span className="text-xs text-zinc-600">{totalWords.toLocaleString()} words total</span>
            <button
              onClick={() => setShowAiPanel(!showAiPanel)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${showAiPanel ? "bg-brand-600 text-white" : "glass text-zinc-300 hover:text-white"}`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              AI Panel
            </button>
            <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs glass text-zinc-400 hover:text-white transition-all">
              <Download className="w-3.5 h-3.5" /> Export
            </button>
          </div>
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* Editor */}
          <div className="flex-1 overflow-y-auto p-6 md:p-10">
            <div className="max-w-2xl mx-auto">
              <h2 className="text-xl font-bold text-white mb-1">{activeChapter?.title || "Select a Chapter"}</h2>
              <div className="flex items-center gap-2 text-xs text-zinc-500 mb-8">
                <BookOpen className="w-3.5 h-3.5" />
                Topic: {project?.topic || "Loading..."}
              </div>

              {isLoading && (
                <div className="flex items-center gap-2 text-xs text-brand-400 mb-4 animate-pulse">
                  <div className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-bounce" />
                  AI is writing...
                </div>
              )}

              <TiptapEditor
                ref={editorRef}
                content={content}
                chapterId={activeChapterId}
                onChange={handleTextUpdate}
                onMention={handleMentionTrigger}
                readOnly={isLoading}
              />

              {isLoading && completion && (
                <div className="mt-4 p-4 glass rounded-xl border border-brand-500/20 text-zinc-400 font-serif leading-8 italic animate-in fade-in slide-in-from-bottom-2 duration-300">
                  {completion}
                </div>
              )}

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

          {/* AI Panel — unified */}
          {showAiPanel && (
            <div className="w-72 shrink-0 border-l border-white/5 bg-surface-900/50 flex flex-col overflow-hidden">
              <div className="p-4 border-b border-white/5">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-brand-400" />
                  <span className="text-sm font-semibold text-white">AI Assistant</span>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-4">

                {/* Writing Guide — compact step tracker */}
                <WritingGuide
                  chapterTitle={activeChapter?.title || ''}
                  steps={guideSteps}
                  currentStep={guideStep}
                  completedSteps={guideCompletedSteps}
                  onGenerate={handleGuideGenerate}
                  onAccept={handleGuideAccept}
                  onSkip={handleGuideSkip}
                  onWriteOwn={handleGuideWriteOwn}
                  onGoToNextChapter={handleGoToNextChapter}
                  isLastChapter={chapters.findIndex(c => c.id === activeChapterId) === chapters.length - 1}
                  isPendingAccept={guidePendingAccept}
                  isLoading={isLoading}
                />

                <div className="border-t border-white/5 pt-4 space-y-3">
                  <div className="text-xs font-medium text-zinc-500 uppercase tracking-wider">Manual Tools</div>

                  {/* Mode selector — compact for selection-based tools */}
                  <div className="grid grid-cols-3 gap-1">
                    {aiModes.filter(m => m.id !== 'write' && m.id !== 'assist').map((mode) => (
                      <button
                        key={mode.id}
                        onClick={() => setAiMode(mode.id)}
                        title={mode.desc}
                        className={`flex flex-col items-center gap-0.5 px-1 py-1.5 rounded-lg text-[10px] transition-all ${
                          aiMode === mode.id
                            ? "bg-brand-600/30 text-brand-300 border border-brand-500/30"
                            : "glass text-zinc-500 hover:text-zinc-300 hover:bg-white/5"
                        }`}
                      >
                        <mode.icon className="w-3 h-3 shrink-0" />
                        {mode.label}
                      </button>
                    ))}
                  </div>

                  {aiMode !== 'write' && aiMode !== 'assist' && (
                    <p className="text-[10px] text-zinc-600">
                      {aiMode === 'improve' || aiMode === 'expand' ? '↑ Highlight text in the editor, then click Apply' : aiMode === 'tone' ? 'Highlight text to change, or leave empty for whole doc' : 'Highlight text then click Apply'}
                    </p>
                  )}

                  {/* Shared prompt input */}
                  <div>
                    <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                      {guideStep < guideSteps.length ? 'Custom instruction for this section' : 'What should this section cover?'}
                    </label>
                    <textarea
                      value={aiPrompt}
                      onChange={(e) => setAiPrompt(e.target.value)}
                      rows={2}
                      placeholder={
                        aiMode === 'tone' ? 'e.g., more formal and concise...' :
                        aiMode === 'improve' || aiMode === 'expand' ? 'Optional extra instructions...' :
                        'e.g., Focus on recent 2024 studies...'
                      }
                      className="w-full bg-surface-900 border border-white/8 rounded-xl py-2 px-3 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-brand-500 transition-all resize-none"
                    />
                  </div>

                  {/* Apply button for selection-based modes */}
                  {aiMode !== 'write' && aiMode !== 'assist' && (
                    <button
                      id="ai-apply-btn"
                      onClick={handleGenerate}
                      disabled={isLoading || !activeChapterId}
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
