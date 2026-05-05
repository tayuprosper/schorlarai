'use client';

import { CheckCircle, Circle, ChevronRight, RefreshCw, ArrowRight, Sparkles, BookOpen } from 'lucide-react';

// Section plans per chapter type (matched by keywords in chapter title)
const chapterPlans: Record<string, { title: string; prompt: string }[]> = {
  introduction: [
    { title: "Background & Context", prompt: "Write a background section introducing the research context and why the topic is relevant today." },
    { title: "Problem Statement", prompt: "Write a clear problem statement identifying the specific gap or issue being addressed." },
    { title: "Research Objectives", prompt: "List and explain the specific research objectives this paper aims to achieve." },
    { title: "Research Questions", prompt: "Formulate the key research questions that guide this study." },
    { title: "Scope & Limitations", prompt: "Define the scope of the research and acknowledge its limitations." },
    { title: "Significance", prompt: "Explain the academic and practical significance of this research." },
    { title: "Structure of the Paper", prompt: "Write a brief overview of how the rest of the paper is structured, chapter by chapter." },
  ],
  literature: [
    { title: "Introduction to Review", prompt: "Write an introductory paragraph for the literature review explaining the review strategy." },
    { title: "Theoretical Framework", prompt: "Identify and explain the key theories and models relevant to this research." },
    { title: "Thematic Review (Theme 1)", prompt: "Write a thematic section reviewing literature on the first major theme related to the topic." },
    { title: "Thematic Review (Theme 2)", prompt: "Write a thematic section reviewing literature on the second major theme." },
    { title: "Critical Analysis", prompt: "Critically analyse the existing literature, identifying agreements, contradictions, and weaknesses." },
    { title: "Research Gap Summary", prompt: "Summarise the key gaps in the literature that this research addresses." },
  ],
  methodology: [
    { title: "Research Design", prompt: "Describe the overall research design (qualitative, quantitative, or mixed methods) and justify the choice." },
    { title: "Data Collection", prompt: "Explain the data collection methods used (surveys, interviews, experiments, etc.) and why." },
    { title: "Sample & Participants", prompt: "Describe the sample size, selection criteria, and participant demographics." },
    { title: "Data Analysis", prompt: "Explain how the collected data will be analysed (thematic, statistical, etc.)." },
    { title: "Validity & Reliability", prompt: "Discuss the measures taken to ensure the validity and reliability of the research." },
    { title: "Ethical Considerations", prompt: "Address the ethical issues considered, including consent, confidentiality, and data handling." },
  ],
  results: [
    { title: "Overview of Findings", prompt: "Provide an overview of the key results and how the data is presented." },
    { title: "Key Results", prompt: "Present the main findings from the research data, with appropriate detail." },
    { title: "Statistical / Thematic Analysis", prompt: "Report on the detailed analysis of the data, including patterns or themes identified." },
  ],
  discussion: [
    { title: "Interpretation of Results", prompt: "Interpret the key findings in relation to the research objectives and questions." },
    { title: "Comparison with Literature", prompt: "Compare and contrast the findings with existing literature, noting similarities and differences." },
    { title: "Implications", prompt: "Discuss the theoretical and practical implications of the findings." },
    { title: "Limitations of Study", prompt: "Honestly discuss the limitations encountered during the study." },
  ],
  conclusion: [
    { title: "Summary of Findings", prompt: "Provide a concise summary of the main findings of the research." },
    { title: "Research Contributions", prompt: "Highlight the original contributions this research makes to the field." },
    { title: "Recommendations", prompt: "Offer concrete recommendations for practitioners or future researchers based on the findings." },
    { title: "Future Research", prompt: "Suggest areas for future research that emerge from this study's limitations and findings." },
    { title: "Closing Statement", prompt: "Write a final closing statement that ties the whole paper together." },
  ],
};

const defaultPlan = [
  { title: "Introduction", prompt: "Write an introductory paragraph for this section." },
  { title: "Main Content", prompt: "Write the main content for this section based on the chapter topic." },
  { title: "Summary", prompt: "Write a brief summary of the key points covered in this section." },
];

export function getChapterPlan(chapterTitle: string) {
  const title = chapterTitle.toLowerCase();
  for (const [key, plan] of Object.entries(chapterPlans)) {
    if (title.includes(key)) return plan;
  }
  return defaultPlan;
}

interface WritingGuideProps {
  chapterTitle: string;
  steps: { title: string; prompt: string }[];
  currentStep: number;
  completedSteps: number[];
  onGenerate: (prompt: string, sectionTitle: string) => void;
  onAccept: () => void;
  onSkip: () => void;
  onWriteOwn: () => void;
  onGoToNextChapter: () => void;
  isLastChapter: boolean;
  isPendingAccept: boolean;
  isLoading: boolean;
}

export default function WritingGuide({
  chapterTitle,
  steps,
  currentStep,
  completedSteps,
  onGenerate,
  onAccept,
  onSkip,
  onWriteOwn,
  onGoToNextChapter,
  isLastChapter,
  isPendingAccept,
  isLoading,
}: WritingGuideProps) {
  const isComplete = currentStep >= steps.length;
  const currentStepData = steps[currentStep];
  const progress = Math.round((completedSteps.length / steps.length) * 100);

  return (
    <div className="flex flex-col gap-3">
      {/* Header */}
      <div className="flex items-center gap-2 mb-1">
        <BookOpen className="w-4 h-4 text-brand-400" />
        <span className="text-xs font-semibold text-white">Writing Guide</span>
        <span className="ml-auto text-[10px] text-zinc-500">{completedSteps.length}/{steps.length} sections</span>
      </div>

      {/* Progress bar */}
      <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
        <div
          className="h-full bg-brand-500 rounded-full transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Steps list */}
      <div className="space-y-1 max-h-48 overflow-y-auto pr-1">
        {steps.map((step, idx) => {
          const isDone = completedSteps.includes(idx);
          const isCurrent = idx === currentStep;
          return (
            <div
              key={idx}
              className={`flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs transition-all ${
                isCurrent ? 'bg-brand-600/20 border border-brand-500/30' :
                isDone ? 'text-zinc-600' : 'text-zinc-500'
              }`}
            >
              {isDone ? (
                <CheckCircle className="w-3.5 h-3.5 text-green-500 shrink-0" />
              ) : isCurrent ? (
                <div className="w-3.5 h-3.5 rounded-full border-2 border-brand-400 shrink-0" />
              ) : (
                <Circle className="w-3.5 h-3.5 text-zinc-700 shrink-0" />
              )}
              <span className={isCurrent ? 'text-brand-200 font-medium' : isDone ? 'line-through text-zinc-600' : ''}>
                {step.title}
              </span>
            </div>
          );
        })}
      </div>

      {/* Chapter complete state */}
      {isComplete ? (
        <div className="glass rounded-xl p-4 border border-green-500/20 text-center">
          <CheckCircle className="w-8 h-8 text-green-400 mx-auto mb-2" />
          <p className="text-sm font-semibold text-white mb-1">Chapter Complete!</p>
          <p className="text-xs text-zinc-400 mb-3">You've finished all sections for this chapter.</p>
          {!isLastChapter && (
            <button
              onClick={onGoToNextChapter}
              className="flex items-center gap-1.5 mx-auto bg-brand-600 hover:bg-brand-500 text-white text-xs font-medium px-4 py-2 rounded-lg transition-all"
            >
              Next Chapter <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      ) : (
        /* Current step action */
        <div className="glass rounded-xl p-3 border border-white/5">
          <div className="text-[10px] text-zinc-500 uppercase tracking-wider mb-1">Next up</div>
          <div className="text-xs font-medium text-zinc-200 mb-3">{currentStepData?.title}</div>

          {isPendingAccept ? (
            /* Content was generated, waiting for accept */
            <div className="space-y-2">
              <p className="text-[10px] text-zinc-500">Review the generated content above, then:</p>
              <button
                onClick={onAccept}
                className="w-full flex items-center justify-center gap-1.5 bg-green-600/80 hover:bg-green-500 text-white text-xs font-medium py-2 rounded-lg transition-all"
              >
                <CheckCircle className="w-3.5 h-3.5" /> Accept & Continue
              </button>
              <div className="flex gap-1.5">
                <button
                  onClick={() => onGenerate(currentStepData?.prompt || '', currentStepData?.title || '')}
                  disabled={isLoading}
                  className="flex-1 flex items-center justify-center gap-1 glass text-zinc-400 hover:text-white text-[10px] py-1.5 rounded-lg transition-all"
                >
                  <RefreshCw className="w-3 h-3" /> Regenerate
                </button>
                <button
                  onClick={onSkip}
                  className="flex-1 text-[10px] text-zinc-600 hover:text-zinc-300 py-1.5 rounded-lg glass transition-all"
                >
                  Skip section
                </button>
              </div>
            </div>
          ) : (
            /* Actions before generation */
            <div className="space-y-1.5">
              <button
                onClick={() => onGenerate(currentStepData?.prompt || '', currentStepData?.title || '')}
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-1.5 bg-brand-600 hover:bg-brand-500 disabled:opacity-60 text-white text-xs font-medium py-2 rounded-lg transition-all"
              >
                {isLoading ? (
                  <><div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Generating...</>
                ) : (
                  <><Sparkles className="w-3.5 h-3.5" /> Generate for me</>
                )}
              </button>
              <div className="flex gap-1.5">
                <button
                  onClick={onWriteOwn}
                  className="flex-1 text-[10px] text-zinc-500 hover:text-zinc-300 py-1.5 rounded-lg glass transition-all"
                >
                  I'll write it <ChevronRight className="w-3 h-3 inline" />
                </button>
                <button
                  onClick={onSkip}
                  className="flex-1 text-[10px] text-zinc-600 hover:text-zinc-400 py-1.5 rounded-lg glass transition-all"
                >
                  Skip
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
