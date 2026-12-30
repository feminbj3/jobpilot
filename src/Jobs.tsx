import { useState } from 'react';
import { profile } from './lib';
import type { Submit } from './App';
type Hit = { company: string; role: string; url: string; jd: string; place: string };
const text = (h: string) => { const d = new DOMParser(); const once = d.parseFromString(h, 'text/html').body.textContent ?? ''; return d.parseFromString(once, 'text/html').body.textContent ?? ''; };

export default function Jobs({ uid, pick }: { uid: string; pick: (h: Hit) => void }) {
  const [hits, setHits] = useState<Hit[]>([]);
  const [msg, setMsg] = useState('');
  async function search(e: Submit) {
    e.preventDefault();
    const f = new FormData(e.currentTarget), slug = String(f.get('slug')).trim();
    setMsg('Searching…');
    try {
      const gh = f.get('board') === 'greenhouse';
      const r = await fetch(gh ? `https://boards-api.greenhouse.io/v1/boards/${encodeURIComponent(slug)}/jobs?content=true` : `https://api.lever.co/v0/postings/${encodeURIComponent(slug)}?mode=json`);
      if (!r.ok) throw new Error();
      const d = await r.json();
      const all: Hit[] = gh ? d.jobs.map((j: any) => ({ company: slug, role: j.title, url: j.absolute_url, place: j.location?.name ?? '', jd: text(j.content) }))
        : d.map((j: any) => ({ company: slug, role: j.text, url: j.hostedUrl, place: j.categories?.location ?? '', jd: `${j.descriptionPlain}\n${(j.lists ?? []).map((l: any) => text(l.content)).join('\n')}` }));
      const p = await profile(uid);
      const words = (s: string) => s.toLowerCase().split(',').map(x => x.trim()).filter(Boolean);
      const roles = words(p.roles || 'DevOps, SRE, Site Reliability'), cities = words(p.cities || 'Chennai, Bangalore, Trivandrum, Kochi').concat('bengaluru', 'remote');
      const found = all.filter(h => roles.some(x => h.role.toLowerCase().includes(x.replace(' engineer', ''))) && cities.some(c => h.place.toLowerCase().includes(c)));
      setHits(found); setMsg(`${found.length} matching jobs out of ${all.length}.`);
    } catch { setHits([]); setMsg('Board not found. Check the company slug in its careers page URL.'); }
  }
  return (<section>
    <form onSubmit={search}>
      <label>Job board<select name="board"><option value="greenhouse">Greenhouse</option><option value="lever">Lever</option></select></label>
      <label>Company slug<input name="slug" required /></label>
      <button>Find jobs</button>
    </form>
    <p role="status">{msg}</p>
    <ul>{hits.map(h => <li key={h.url}><a href={h.url} target="_blank" rel="noreferrer">{h.role}</a> ({h.place}) <button onClick={() => pick(h)}>Tailor resume</button></li>)}</ul>
  </section>);
}
