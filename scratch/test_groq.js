
const { groq } = require('@ai-sdk/groq');
const { generateText } = require('ai');

async function main() {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    console.error('GROQ_API_KEY is not set');
    return;
  }
  
  try {
    const { text } = await generateText({
      model: groq('llama-3.3-70b-versatile'),
      prompt: 'Say hello',
    });
    console.log('Response:', text);
  } catch (error) {
    console.error('Error details:', error);
  }
}

main();
