import { groq } from '@ai-sdk/groq';
import { streamText } from 'ai';

// Allow streaming responses up to 30 seconds
export const maxDuration = 30;

export async function POST(req: Request) {
  const { prompt, context, content, mode, beforeContext, afterContext } = await req.json();

  let systemPrompt = `You are an expert academic writing assistant helping a university student write their research paper.
Project Topic: ${context.topic}
Citation Style: ${context.style}
Current Section: ${context.sectionTitle || 'General'}
Chapter: ${context.chapterName || 'General'}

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

  let userPrompt = prompt || "Please generate the next logical section for this paper.";

  if (mode === 'write') {
    userPrompt = `Write academic content for the section "${context.sectionTitle || 'next section'}" under the chapter "${context.chapterName || 'current chapter'}".
Topic: ${context.topic}

CONTEXT:
Text immediately before where you are writing:
"""
${beforeContext || '(Start of document)'}
"""

${afterContext ? `Text immediately after where you are writing:
"""
${afterContext}
"""` : ''}

USER INSTRUCTIONS: ${prompt || 'Continue the paper naturally.'}

RULES:
- Do NOT repeat the content from the "Text immediately before" section.
- Continue the flow and logic naturally from that text.
- Use ${context.style || 'APA'} citation style.
- CRITICAL: Do NOT start your response with the section title ("${context.sectionTitle}") as a heading. The heading is added automatically — begin directly with the first paragraph of content.
- Output ONLY the new content.`;
  } else if (mode === 'improve') {
    userPrompt = `Improve the academic tone, grammar, and flow of the following text, preserving its meaning and citations:
"""
${content}
"""

CONTEXT AROUND THIS TEXT:
Before: ${beforeContext || '(None)'}
After: ${afterContext || '(None)'}`;
  } else if (mode === 'expand') {
    userPrompt = `Expand on the following text by adding more detail, academic context, and depth:
"""
${content}
"""

CONTEXT AROUND THIS TEXT:
Before: ${beforeContext || '(None)'}
After: ${afterContext || '(None)'}`;
  } else if (mode === 'tone') {
    userPrompt = `Rewrite the following text to match this tone: "${prompt || 'more academic and formal'}"
"""
${content}
"""

IMPORTANT: Do NOT generate any new citations. Preserve existing ones exactly.`;
  }

  const result = streamText({
    model: groq('llama-3.3-70b-versatile'),
    system: systemPrompt,
    prompt: userPrompt,
  });

  return result.toTextStreamResponse();
}
