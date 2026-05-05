import { groq } from '@ai-sdk/groq';
import { streamText } from 'ai';

// Allow streaming responses up to 30 seconds
export const maxDuration = 30;

export async function POST(req: Request) {
  const { prompt, context, content, mode } = await req.json();

  let systemPrompt = `You are an expert academic writing assistant helping a university student write their research paper.
Project Topic: ${context.topic}
Citation Style: ${context.style}
Chapter Title: ${context.chapterTitle}

Write in an academic, objective, and formal tone suitable for peer-reviewed publication.
Avoid colloquialisms and first-person pronouns unless explicitly instructed.
Cite your sources appropriately using the specified citation style. 

CRITICAL RULES:
- OUTPUT THE ACADEMIC CONTENT ONLY. 
- Do NOT include any conversational filler, introductory remarks, or explanations.
- If you cannot perform the task, return an empty string.
- Use Markdown headings (## for sub-sections, ### for sub-sub-sections) to structure content within the generated text.
- If you include a "References" section write it as: References (on its own line, no markdown, not bolded).
- Each reference on its own line separated by a blank line, starting with [1], [2] etc.
- Do NOT cluster references together; always use a blank line between them.
`;

  let userPrompt = prompt || "Please generate the next logical section for this chapter.";

  if (mode === 'write') {
    userPrompt = `Write academic content for the chapter "${context.chapterTitle}" on the topic: ${context.topic}.\n\nUser instructions: ${prompt || 'Continue the chapter naturally.'}\n\nExisting content in this chapter (do not repeat it):\n${content || '(empty)'}\n\nRules:\n- Do NOT restate the section title (it will be added automatically).\n- Do NOT repeat content already written above.\n- Use ## headings only if you are writing multiple distinct sub-sections.\n- Write in ${context.style || 'APA'} citation style.`;
  } else if (mode === 'improve') {
    userPrompt = `Improve the academic tone, grammar, and flow of the following text, preserving its meaning:\n\n${content || prompt}`;
  } else if (mode === 'expand') {
    userPrompt = `Expand on the following text by adding more detail, academic context, and depth:\n\n${content || prompt}`;
  } else if (mode === 'tone') {
    if (prompt && prompt.trim()) {
      userPrompt = `Rewrite the following text to match this tone: "${prompt}"\n\nText:\n${content}\n\nIMPORTANT: Do NOT generate any new citations. Preserve existing ones exactly.`;
    } else {
      userPrompt = `Improve the academic tone, grammar, and clarity of the following text while preserving its meaning:\n\n${content}\n\nIMPORTANT: Do NOT generate any new citations. Preserve existing ones exactly.`;
    }
  }

  const result = await streamText({
    model: groq('llama-3.3-70b-versatile'),
    system: systemPrompt,
    prompt: userPrompt,
  });

  return result.toTextStreamResponse();
}
