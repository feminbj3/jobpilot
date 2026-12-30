import { useState } from 'react';
import { ai, json, profile, saveResume } from './lib';
import type { Submit } from './App';

const has = (text: string, k: string) => new RegExp(`(^|[^a-z0-9])${k.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^a-z0-9])`).test(text.toLowerCase());
function score(resume: string, keys: string[]) {
  const cover = keys.filter(k => has(resume, k)).length / keys.length;
  const sections = ['summary', 'skills', 'experience', 'education'].filter(s => has(resume, s)).length;
  const contact = [/\S+@\S+/, /\d{10}|\d{5} \d{5}/].filter(r => r.test(resume)).length;
  return Math.round(cover * 80 + sections * 3 + contact * 4);
}

export default function Resume({ uid, seed }: { uid: string; seed: { company: string; role: string; url: string; jd: string } }) {
  const [out, setOut] = useState('');
  const [log, setLog] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  async function run(e: Submit) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const say = (m: string) => setLog(l => [...l, m]);
    setBusy(true); setLog([]); setOut('');
    try {
      const p = await profile(uid);
      if (!p.experience || !p.skills) throw new Error('Fill in Skills and Work experience in Profile first.');
      const facts = ['name', 'email', 'phone', 'location', 'linkedin', 'skills', 'certs', 'experience', 'education'].map(k => `${k}: ${p[k] ?? ''}`).join('\n');
      const keys: string[] = json(await ai(`Return only a JSON array of up to 20 ATS keywords (skills, tools, certifications; short exact terms) from this job description:\n${f.jd.slice(0, 8000)}`));
      if (!keys.length) throw new Error('No keywords found in that job description.');
      const ok = keys.filter(k => has(facts, k)), gaps = keys.filter(k => !has(facts, k));
      const target = Number(p.atsTarget) || 90;
      const max = Math.round((ok.length / keys.length) * 80 + 20);
      say(`Gaps (not in your profile, so not added): ${gaps.join(', ') || 'none'}`);
      let best = '', top = 0, feedback = '';
      for (let i = 1; i <= 4 && top < Math.min(target, max); i++) {
        const draft = (await ai(`Write a one-page plain-text ATS resume with headings SUMMARY, SKILLS, EXPERIENCE, EDUCATION, CERTIFICATIONS. Use ONLY the facts below. Never invent employers, tools, duties, numbers or years. Include these supported keywords naturally: ${ok.join(', ')}. Do not mention: ${gaps.join(', ')}. ${feedback}\nFACTS:\n${facts}`)).replace(/\*\*|^#+ /gm, '');
        const fake = [...gaps.filter(k => has(draft, k)), ...(draft.match(/\d+(\.\d+)?%|\d+\+/g) ?? []).filter(n => !facts.includes(n))];
        if (fake.length) { feedback = `Your last draft had unsupported claims, remove them: ${fake.join(', ')}.`; say(`Try ${i}: rejected (${fake.join(', ')})`); continue; }
        const s = score(draft, keys); say(`Try ${i}: score ${s}`);
        if (s > top) { best = draft; top = s; }
        feedback = `Missing keywords: ${ok.filter(k => !has(draft, k)).join(', ')}.`;
      }
      if (!best) throw new Error('No truthful draft was produced. Try again.');
      setOut(best);
      say(top >= target ? `Passed: ${top} (target ${target})` : `Below target: ${top} of ${target}. Highest possible with your current profile is ${max}.`);
      await saveResume(uid, f.company, f.role, f.url, best, top);
      say('Saved to Tracker.');
    } catch (err) { say((err as Error).message); }
    setBusy(false);
  }
  return (<section>
    <form onSubmit={run} key={seed.url}>
      <label>Company<input name="company" required defaultValue={seed.company} /></label>
      <label>Role<input name="role" required defaultValue={seed.role} /></label>
      <label>Job link<input name="url" type="url" defaultValue={seed.url} /></label>
      <label>Job description<textarea name="jd" rows={8} required defaultValue={seed.jd} /></label>
      <button disabled={busy}>{busy ? 'Working…' : 'Tailor resume'}</button>
    </form>
    <ul role="status">{log.map((l, i) => <li key={i}>{l}</li>)}</ul>
    {out && <><textarea className="resume" aria-label="Tailored resume (editable)" value={out} onChange={e => setOut(e.target.value)} />
      <pre className="print">{out}</pre><button onClick={() => window.print()}>Save as PDF</button></>}
  </section>);
}
