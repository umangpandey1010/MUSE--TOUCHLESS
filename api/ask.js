// POST { image?: "<base64 jpeg>", question: "...", artwork?: "title - artist" } -> { answer }
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const { image, question, artwork } = req.body || {};
  if (!question) return res.status(400).json({ error: 'question missing' });

  const content = [];
  if (image) content.push({ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: image } });
  content.push({ type: 'text', text:
    `You are MUSE, a calm museum guide speaking aloud to a visitor. ` +
    (artwork ? `The artwork is: ${artwork}. ` : '') +
    `Answer in at most 3 short sentences, friendly and simple, suitable for listening. Question: ${question}` });

  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': process.env.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json'
    },
    body: JSON.stringify({ model: 'claude-haiku-5-5', max_tokens: 300, messages: [{ role: 'user', content }] })
  });
  const data = await r.json();
  if (!r.ok) return res.status(502).json({ error: 'ask failed', detail: data });
  return res.status(200).json({ answer: (data.content || []).map(b => b.text || '').join('').trim() });
}
