import { useEffect, useState } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from './firebase';
import type { Submit } from './App';

const FIELDS: [string, string, string?][] = [
  ['name', 'Full name'], ['email', 'Email'], ['phone', 'Phone'], ['location', 'Current location'],
  ['linkedin', 'LinkedIn URL'], ['roles', 'Target roles', 'DevOps Engineer, SRE'],
  ['cities', 'Target cities', 'Chennai, Bangalore, Trivandrum, Kochi'], ['atsTarget', 'ATS target score', '90'],
  ['notice', 'Notice period'], ['skills', 'Skills'], ['certs', 'Certifications'],
  ['experience', 'Work experience'], ['education', 'Education'],
];
const LONG = ['skills', 'certs', 'experience', 'education'];

export default function Profile({ uid }: { uid: string }) {
  const [data, setData] = useState<Record<string, string> | null>(null);
  const [msg, setMsg] = useState('');
  useEffect(() => {
    getDoc(doc(db, 'users', uid)).then(s => setData(s.data() ?? {}))
      .catch(() => setMsg('Could not load your profile. Reload the page.'));
  }, [uid]);
  if (!data) return <p role="status">{msg || 'Loading profile…'}</p>;
  async function save(e: Submit) {
    e.preventDefault();
    const values = Object.fromEntries(new FormData(e.currentTarget));
    setDoc(doc(db, 'users', uid), values).then(() => setMsg('Profile saved.'), () => setMsg('Save failed. Try again.'));
  }
  return (
    <form onSubmit={save}>
      {FIELDS.map(([key, label, fallback]) => <label key={key}>{label}
        {LONG.includes(key)
          ? <textarea name={key} rows={4} defaultValue={data[key] ?? ''} />
          : <input name={key} defaultValue={data[key] ?? fallback ?? ''} />}
      </label>)}
      <button>Save profile</button><p role="status">{msg}</p>
    </form>
  );
}
