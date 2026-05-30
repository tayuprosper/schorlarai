'use client';

import { useState } from 'react';
import { CheckCircle, Circle, ChevronDown, ChevronRight, Sparkles, BookOpen, RefreshCw, Loader2 } from 'lucide-react';

export interface DocumentSection {
  chapter: string;
  title: string;
  prompt: string;
}

// Full document plan — all sections for a complete research paper
const fullDocumentPlan: DocumentSection[] = [
  // Introduction
  { chapter: "Introduction", title: "Background & Context", prompt: "Write a background section introducing the research context and why the topic is relevant today." },
  { chapter: "Introduction", title: "Problem Statement", prompt: "Write a clear problem statement identifying the specific gap or issue being addressed." },
  { chapter: "Introduction", title: "Research Objectives", prompt: "List and explain the specific research objectives this paper aims to achieve." },
  { chapter: "Introduction", title: "Research Questions", prompt: "Formulate the key research questions that guide this study." },
  { chapter: "Introduction", title: "Scope & Limitations", prompt: "Define the scope of the research and acknowledge its limitations." },
  { chapter: "Introduction", title: "Significance", prompt: "Explain the academic and practical significance of this research." },
  { chapter: "Introduction", title: "Structure of the Paper", prompt: "Write a brief overview of how the rest of the paper is structured." },

  // Literature Review
  { chapter: "Literature Review", title: "Introduction to Review", prompt: "Write an introductory paragraph for the literature review explaining the review strategy." },
  { chapter: "Literature Review", title: "Theoretical Framework", prompt: "Identify and explain the key theories and models relevant to this research." },
  { chapter: "Literature Review", title: "Thematic Review (Theme 1)", prompt: "Write a thematic section reviewing literature on the first major theme related to the topic." },
  { chapter: "Literature Review", title: "Thematic Review (Theme 2)", prompt: "Write a thematic section reviewing literature on the second major theme." },
  { chapter: "Literature Review", title: "Critical Analysis", prompt: "Critically analyse the existing literature, identifying agreements, contradictions, and weaknesses." },
  { chapter: "Literature Review", title: "Research Gap Summary", prompt: "Summarise the key gaps in the literature that this research addresses." },

  // Methodology
  { chapter: "Methodology", title: "Research Design", prompt: "Describe the overall research design (qualitative, quantitative, or mixed methods) and justify the choice." },
  { chapter: "Methodology", title: "Data Collection", prompt: "Explain the data collection methods used (surveys, interviews, experiments, etc.) and why." },
  { chapter: "Methodology", title: "Sample & Participants", prompt: "Describe the sample size, selection criteria, and participant demographics." },
  { chapter: "Methodology", title: "Data Analysis", prompt: "Explain how the collected data will be analysed (thematic, statistical, etc.)." },
  { chapter: "Methodology", title: "Validity & Reliability", prompt: "Discuss the measures taken to ensure the validity and reliability of the research." },
  { chapter: "Methodology", title: "Ethical Considerations", prompt: "Address the ethical issues considered, including consent, confidentiality, and data handling." },

  // Data Analysis & Results
  { chapter: "Data Analysis & Results", title: "Overview of Findings", prompt: "Provide an overview of the key results and how the data is presented." },
  { chapter: "Data Analysis & Results", title: "Key Results", prompt: "Present the main findings from the research data, with appropriate detail." },
  { chapter: "Data Analysis & Results", title: "Statistical / Thematic Analysis", prompt: "Report on the detailed analysis of the data, including patterns or themes identified." },

  // Discussion
  { chapter: "Discussion", title: "Interpretation of Results", prompt: "Interpret the key findings in relation to the research objectives and questions." },
  { chapter: "Discussion", title: "Comparison with Literature", prompt: "Compare and contrast the findings with existing literature, noting similarities and differences." },
  { chapter: "Discussion", title: "Implications", prompt: "Discuss the theoretical and practical implications of the findings." },
  { chapter: "Discussion", title: "Limitations of Study", prompt: "Honestly discuss the limitations encountered during the study." },

  // Conclusion
  { chapter: "Conclusion", title: "Summary of Findings", prompt: "Provide a concise summary of the main findings of the research." },
  { chapter: "Conclusion", title: "Research Contributions", prompt: "Highlight the original contributions this research makes to the field." },
  { chapter: "Conclusion", title: "Recommendations", prompt: "Offer concrete recommendations for practitioners or future researchers based on the findings." },
  { chapter: "Conclusion", title: "Future Research", prompt: "Suggest areas for future research that emerge from this study's limitations and findings." },
  { chapter: "Conclusion", title: "Closing Statement", prompt: "Write a final closing statement that ties the whole paper together." },
];

export function getDocumentPlan(): DocumentSection[] {
  return fullDocumentPlan;
}

// Group sections by chapter
function groupByChapter(sections: DocumentSection[]): Map<string, DocumentSection[]> {
  const map = new Map<string, DocumentSection[]>();
  for (const s of sections) {
    if (!map.has(s.chapter)) map.set(s.chapter, []);
    map.get(s.chapter)!.push(s);
  }
  return map;
}

interface WritingGuideProps {
  generatedSections: Set<string>;
  onGenerate: (prompt: string, sectionTitle: string, chapterName: string, customInstructions: string) => void;
  isLoading: boolean;
  loadingSection: string | null;
}

export default function WritingGuide({
  generatedSections,
  onGenerate,
  isLoading,
  loadingSection,
}: WritingGuideProps) {
  const sections = fullDocumentPlan;
  const grouped = groupByChapter(sections);
  const chapters = Array.from(grouped.keys());
  const [expandedChapters, setExpandedChapters] = useState<Set<string>>(new Set(chapters));
  const [customInstructions, setCustomInstructions] = useState('');

  const toggleChapter = (chapter: string) => {
    setExpandedChapters(prev => {
      const next = new Set(prev);
      if (next.has(chapter)) next.delete(chapter);
      else next.add(chapter);
      return next;
    });
  };

  const totalSections = sections.length;
  const completedCount = generatedSections.size;
  const progress = totalSections > 0 ? Math.round((completedCount / totalSections) * 100) : 0;

  return (
    <div className="flex flex-col gap-3">
      {/* Header */}
      <div className="flex items-center gap-2 mb-1">
        <BookOpen className="w-4 h-4 text-brand-400" />
        <span className="text-xs font-semibold text-white">Section Picker</span>
        <span className="ml-auto text-[10px] text-zinc-500">{completedCount}/{totalSections}</span>
      </div>

      {/* Progress bar */}
      <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-brand-600 to-brand-400 rounded-full transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Completion state */}
      {completedCount === totalSections && (
        <div className="glass rounded-xl p-3 border border-green-500/20 text-center">
          <CheckCircle className="w-6 h-6 text-green-400 mx-auto mb-1.5" />
          <p className="text-xs font-semibold text-white mb-0.5">All Sections Generated!</p>
          <p className="text-[10px] text-zinc-500">You can still regenerate any section by clicking it.</p>
        </div>
      )}

      {/* Chapter groups */}
      <div className="space-y-1 max-h-[420px] overflow-y-auto pr-1 custom-scrollbar">
        {chapters.map(chapter => {
          const chapterSections = grouped.get(chapter) || [];
          const isExpanded = expandedChapters.has(chapter);
          const chapterCompleted = chapterSections.filter(s => generatedSections.has(s.title)).length;

          return (
            <div key={chapter} className="rounded-lg overflow-hidden">
              {/* Chapter header */}
              <button
                onClick={() => toggleChapter(chapter)}
                className="w-full flex items-center gap-2 px-2.5 py-2 text-left hover:bg-white/5 transition-all rounded-lg group"
              >
                {isExpanded ? (
                  <ChevronDown className="w-3 h-3 text-zinc-500 shrink-0" />
                ) : (
                  <ChevronRight className="w-3 h-3 text-zinc-500 shrink-0" />
                )}
                <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest flex-1">
                  {chapter}
                </span>
                <span className={`text-[9px] px-1.5 py-0.5 rounded-full ${
                  chapterCompleted === chapterSections.length
                    ? 'bg-green-500/20 text-green-400'
                    : 'bg-white/5 text-zinc-600'
                }`}>
                  {chapterCompleted}/{chapterSections.length}
                </span>
              </button>

              {/* Section list */}
              {isExpanded && (
                <div className="space-y-0.5 pl-2 pb-1">
                  {chapterSections.map(section => {
                    const isDone = generatedSections.has(section.title);
                    const isCurrentlyLoading = loadingSection === section.title;

                    return (
                      <button
                        key={section.title}
                        onClick={() => {
                          if (!isLoading) {
                            onGenerate(section.prompt, section.title, section.chapter, customInstructions);
                          }
                        }}
                        disabled={isLoading}
                        className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs transition-all group ${
                          isCurrentlyLoading
                            ? 'bg-brand-600/20 border border-brand-500/30'
                            : isDone
                            ? 'hover:bg-white/5'
                            : 'hover:bg-white/5'
                        } ${isLoading && !isCurrentlyLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                      >
                        {/* Status icon */}
                        {isCurrentlyLoading ? (
                          <Loader2 className="w-3.5 h-3.5 text-brand-400 shrink-0 animate-spin" />
                        ) : isDone ? (
                          <CheckCircle className="w-3.5 h-3.5 text-green-500 shrink-0" />
                        ) : (
                          <Circle className="w-3.5 h-3.5 text-zinc-700 shrink-0 group-hover:text-zinc-500 transition-colors" />
                        )}

                        {/* Title */}
                        <span className={`flex-1 text-left ${
                          isCurrentlyLoading
                            ? 'text-brand-200 font-medium'
                            : isDone
                            ? 'text-zinc-500'
                            : 'text-zinc-400 group-hover:text-zinc-200'
                        }`}>
                          {section.title}
                        </span>

                        {/* Action hint */}
                        {!isLoading && (
                          <span className={`text-[9px] opacity-0 group-hover:opacity-100 transition-opacity ${
                            isDone ? 'text-zinc-600' : 'text-brand-400'
                          }`}>
                            {isDone ? (
                              <RefreshCw className="w-3 h-3" />
                            ) : (
                              <Sparkles className="w-3 h-3" />
                            )}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Custom Instructions */}
      <div className="mt-2 space-y-1.5 px-1">
        <label className="text-[10px] font-medium text-zinc-400 uppercase tracking-wider block">
          Custom Instructions
        </label>
        <textarea
          value={customInstructions}
          onChange={(e) => setCustomInstructions(e.target.value)}
          placeholder="e.g. Use a formal tone, focus on qualitative data..."
          className="w-full bg-surface-900 border border-white/8 rounded-lg py-2 px-3 text-xs text-zinc-300 placeholder-zinc-600 focus:outline-none focus:border-brand-500 transition-all resize-none min-h-[60px]"
        />
      </div>

      {/* Helper text */}
      <p className="text-[10px] text-zinc-600 px-1 mt-1">
        Click any section to generate it. Click a generated section to regenerate.
      </p>
    </div>
  );
}
