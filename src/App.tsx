import { useEffect, useState, type FormEvent } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { auth, google, missing } from './firebase';
import Tracker from './Tracker';
import Profile from './Profile';
import Jobs from './Jobs';
import Resume from './Resume';
import Sync from './Sync';
import Extras from './Extras';
import Health from './Health';

const PAGES: Record<string, [string, string]> = {
  Tracker: ['📊', 'Every application and where it stands'], Jobs: ['🔎', 'Find openings on company job boards'],
  Resume: ['📄', 'Tailor your resume to a job description'], Sync: ['📅', 'Pull interview invites into your calendar'],
  Profile: ['👤', 'The facts your resume and autofill use'],
};
const HELP: Record<string, string> = {
  'auth/unauthorized-domain': 'Add this site’s domain in Firebase > Authentication > Settings > Authorized domains.',
  'auth/operation-not-allowed': 'Enable Google in Firebase > Authentication > Sign-in method.',
  'auth/popup-blocked': 'Allow pop-ups for this site.',
  'auth/api-key-not-valid.-please-pass-a-valid-api-key.': 'The Firebase API key is wrong. Copy it again and redeploy.',
};

export default function App() {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [tab, setTab] = useState('Tracker');
  const [seed, setSeed] = useState({ company: '', role: '', url: '', jd: '' });
  const [error, setError] = useState('');
  useEffect(() => onAuthStateChanged(auth, setUser), []);
  if (missing.length) return <div className="hero"><div className="card"><h1>Almost there</h1><p>Add these environment variables (Vercel, Settings, Environment Variables, or <code>.env.local</code>), then redeploy or restart:</p><ul>{missing.map(m => <li key={m}><code>{m}</code></li>)}</ul></div></div>;
  if (user === undefined) return <div className="hero"><p role="status">Loading…</p></div>;
  if (!user) return (
    <div className="hero"><div className="card"><span className="logo">🚀</span><h1>JobPilot</h1>
      <p>Tailor resumes, track applications and never miss an interview.</p>
      <button className="primary" onClick={() => signInWithPopup(auth, google).catch(e => setError(HELP[e.code] ?? `Sign-in failed: ${e.code}`))}>Continue with Google</button>
      <p role="alert">{error}</p></div></div>
  );
  return (
    <div className="shell">
      <aside>
        <strong className="brand">🚀 JobPilot</strong>
        <nav>{Object.entries(PAGES).map(([t, [icon]]) => <button key={t} aria-current={tab === t ? 'page' : undefined} onClick={() => setTab(t)}><span aria-hidden="true">{icon}</span>{t}</button>)}</nav>
        <button className="out" onClick={() => signOut(auth)}>Sign out</button>
      </aside>
      <main>
        <header><h1>{tab}</h1><p>{PAGES[tab][1]}</p></header>
        {tab === 'Tracker' && <Tracker uid={user.uid} />}
        {tab === 'Jobs' && <Jobs uid={user.uid} pick={h => { setSeed(h); setTab('Resume'); }} />}
        {tab === 'Resume' && <Resume uid={user.uid} seed={seed} />}
        {tab === 'Sync' && <Sync uid={user.uid} />}
        {tab === 'Profile' && <><Health uid={user.uid} /><Profile uid={user.uid} /><Extras uid={user.uid} /></>}
      </main>
    </div>
  );
}
export type Submit = FormEvent<HTMLFormElement>;
