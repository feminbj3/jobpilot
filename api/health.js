export default function handler(_req, res) {
  const e = process.env;
  res.json({ 'Allowed email set': !!e.ALLOWED_EMAIL, 'Firebase key on server': !!e.VITE_FB_API_KEY, 'At least one AI key': !!(e.GROQ_API_KEY || e.CEREBRAS_API_KEY || (e.OPENROUTER_API_KEY && e.OPENROUTER_MODEL)) });
}
