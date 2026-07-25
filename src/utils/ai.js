const Groq = require('groq-sdk');

async function callAI(apiKey, prompt) {
  if (!apiKey || apiKey === 'your_groq_api_key_here') {
    throw new Error('No API key provided - using knowledge base fallback');
  }

  const groq = new Groq({ apiKey });

  const completion = await groq.chat.completions.create({
    messages: [
      {
        role: 'system',
        content: 'You are a precise B2B sales intelligence agent. Always return valid JSON arrays or objects. Never include markdown, code blocks, or explanatory text. Return ONLY raw JSON.'
      },
      { role: 'user', content: prompt }
    ],
    model: 'llama-3.3-70b-versatile',
    temperature: 0.3,
    max_tokens: 4096
  });

  let content = completion.choices[0]?.message?.content || '[]';
  // Strip markdown code blocks if present
  content = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
  // Extract JSON if wrapped in text
  const jsonMatch = content.match(/(\[[\s\S]*\]|\{[\s\S]*\})/);
  if (jsonMatch) content = jsonMatch[1];
  return content;
}

module.exports = { callAI };
