const PAID = { openai: 'https://api.openai.com/v1', openrouter: 'https://openrouter.ai/api/v1', groq: 'https://api.groq.com/openai/v1' };
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const who = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${process.env.VITE_FB_API_KEY}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ idToken: (req.headers.authorization || '').slice(7) }) }).then(r => r.json());
  const u = who.users?.[0];
  if (!u?.emailVerified || u.email !== process.env.ALLOWED_EMAIL) return res.status(403).json({ error: 'Not allowed. Check ALLOWED_EMAIL.' });
  const { prompt, paid } = req.body;
  if (typeof prompt !== 'string' || prompt.length > 24000) return res.status(400).json({ error: 'Input too long. Shorten the JD or profile.' });
  const e = process.env;
  const list = paid?.key && PAID[paid.provider] ? [[PAID[paid.provider], paid.key, paid.model]] : [
    [PAID.groq, e.GROQ_API_KEY, e.GROQ_MODEL || 'openai/gpt-oss-120b'],
    ['https://api.cerebras.ai/v1', e.CEREBRAS_API_KEY, e.CEREBRAS_MODEL || 'gpt-oss-120b'],
    [PAID.openrouter, e.OPENROUTER_API_KEY, e.OPENROUTER_MODEL]];
  const errors = [];
  for (const [base, key, model] of list) {
    if (!key || !model) continue;
    try {
      const r = await fetch(`${base}/chat/completions`, { method: 'POST', headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' }, body: JSON.stringify({ model, messages: [{ role: 'user', content: prompt }] }), signal: AbortSignal.timeout(50000) });
      const d = await r.json();
      const text = d.choices?.[0]?.message?.content;
      if (r.ok && text) return res.json({ text });
      errors.push(`${model}: ${r.status}`);
    } catch (err) { errors.push(`${model}: ${err.name}`); }
  }
  console.error('ai failed', errors);
  res.status(502).json({ error: `All AI providers failed (${errors.join(', ') || 'no keys set'})` });
}
