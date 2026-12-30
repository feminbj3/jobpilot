import { useEffect, useState, type FormEvent } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { auth, google } from './firebase';
import Tracker from './Tracker';
import Profile from './Profile';
import Jobs from './Jobs';
import Resume from './Resume';
import Sync from './Sync';
import Extras from './Extras';

export default function App() {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [tab, setTab] = useState('Tracker');
  const [seed, setSeed] = useState({ company: '', role: '', url: '', jd: '' });
  const [error, setError] = useState('');
  useEffect(() => onAuthStateChanged(auth, setUser), []);
  if (user === undefined) return <main><p role="status">Loading…</p></main>;
  if (!user) return (
    <main><h1>JobPilot</h1><p>Your job hunt in one place.</p>
      <button onClick={() => signInWithPopup(auth, google).catch(() => setError('Sign-in failed. Allow pop-ups and try again.'))}>Sign in with Google</button>
      <p role="alert">{error}</p></main>
  );
  return (
    <main>
      <header><h1>JobPilot</h1>
        <nav>
          {['Tracker', 'Jobs', 'Resume', 'Sync', 'Profile'].map(t => <button key={t} aria-current={tab === t} onClick={() => setTab(t)}>{t}</button>)}
          <button onClick={() => signOut(auth)}>Sign out</button>
        </nav></header>
      {tab === 'Tracker' && <Tracker uid={user.uid} />}
      {tab === 'Jobs' && <Jobs uid={user.uid} pick={h => { setSeed(h); setTab('Resume'); }} />}
      {tab === 'Resume' && <Resume uid={user.uid} seed={seed} />}
      {tab === 'Sync' && <Sync uid={user.uid} />}
      {tab === 'Profile' && <><Profile uid={user.uid} /><Extras uid={user.uid} /></>}
    </main>
  );
}
export type Submit = FormEvent<HTMLFormElement>;
