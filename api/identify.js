// POST { image: "<base64 jpeg, no prefix>" } -> { title, artist, year, description, confidence }
// Uses Claude vision to recognise the artwork in the camera frame.
// Set ANTHROPIC_API_KEY in Vercel > Project > Settings > Environment Variables.
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  if (!process.env.ANTHROPIC_API_KEY) return res.status(500).json({ error: 'The server has no ANTHROPIC_API_KEY yet. Add it in Vercel → Settings → Environment Variables, then redeploy.' });
  const { image } = req.body || {};
  if (!image) return res.status(400).json({ error: 'image missing' });

  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': process.env.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json'
    },
    body: JSON.stringify({
      model: 'claude-haiku-5-5',
      max_tokens: 500,
      messages: [{
        role: 'user',
        content: [
          { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: image } },
          { type: 'text', text:
            'You identify artworks and museum objects for a visitor. Reply ONLY with JSON: ' +
            '{"title":"","artist":"","year":"","description":"2-3 short sentences a visitor can listen to, plain language, no jargon","confidence":0-1}. ' +
            'If you cannot tell what it is, use an empty title and say so in description.' }
        ]
      }]
    })
  });
  const data = await r.json();
  if (!r.ok) return res.status(502).json({ error: 'Claude could not process this picture: ' + (data?.error?.message || r.status) });
  const text = (data.content || []).map(b => b.text || '').join('');
  try {
    return res.status(200).json(JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1)));
  } catch {
    return res.status(200).json({ title: '', artist: '', year: '', description: text, confidence: 0 });
  }
}
