/* summarise-api.js – AI-powered page summarisation */

/**
 * Summarise text using an OpenAI-compatible chat completions API.
 * @param {string} text    Page text to summarise.
 * @param {string} apiKey  OpenAI API key.
 * @returns {Promise<string>} Summary text.
 */
export async function summariseText(text, apiKey) {
  if (!apiKey) {
    throw new Error('API key not configured. Open extension Options to add your OpenAI key.');
  }

  const trimmed = text.slice(0, 50_000); // stay within token limits

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content:
            'You are a concise news summariser. Return a 3-5 sentence summary of the provided article text. No preamble.',
        },
        { role: 'user', content: trimmed },
      ],
      max_tokens: 300,
      temperature: 0.3,
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Summarisation API error ${res.status}: ${body}`);
  }

  const json = await res.json();
  return json.choices?.[0]?.message?.content?.trim() || 'No summary returned.';
}
