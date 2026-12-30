import { useEffect, useState } from 'react';
import { collection, deleteDoc, doc, onSnapshot, runTransaction, updateDoc } from 'firebase/firestore';
import { db } from './firebase';
import type { Submit } from './App';

const STATUSES = ['Saved', 'Applied', 'Assessment', 'Interview', 'Offer', 'Rejected'] as const;
type Job = { id: string; company: string; role: string; url: string; status: (typeof STATUSES)[number]; appliedAt: number | null; score?: number; resume?: string };

function outlook(j: Job) {
  if (j.status === 'Saved') return 'Not applied yet';
  if (j.status === 'Assessment') return 'Prepare and finish the test';
  if (j.status === 'Interview') return 'Good sign: prepare now';
  if (j.status === 'Offer') return 'Review the offer';
  if (j.status === 'Rejected') return 'Closed';
  const days = j.appliedAt ? Math.floor((Date.now() - j.appliedAt) / 864e5) : 0;
  return days < 7 ? 'Too early to tell' : days < 21 ? 'Follow up with recruiter' : 'Likely no response';
}

export default function Tracker({ uid }: { uid: string }) {
  const [jobs, setJobs] = useState<Job[] | null>(null);
  const [msg, setMsg] = useState('');
  const [find, setFind] = useState('');
  const path = `users/${uid}/applications`;
  useEffect(() => onSnapshot(collection(db, path),
    s => setJobs(s.docs.map(d => ({ id: d.id, ...d.data() }) as Job)),
    () => setMsg('Could not load applications. Check the Firestore rules.')), [path]);
  const fail = () => setMsg('Could not save. Check your connection and retry.');

  async function add(e: Submit) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = Object.fromEntries(new FormData(form)) as Record<string, string>;
    const id = encodeURIComponent(`${f.company.trim()}|${f.role.trim()}`.toLowerCase()).replace(/\./g, '%2E');
    const ref = doc(db, path, id);
    try {
      await runTransaction(db, async t => {
        if ((await t.get(ref)).exists()) throw new Error('dup');
        t.set(ref, { company: f.company.trim(), role: f.role.trim(), url: f.url, status: f.status, appliedAt: f.status === 'Saved' ? null : Date.now() });
      });
      form.reset(); setMsg('Added.');
    } catch (err) {
      if ((err as Error).message === 'dup') setMsg('You already track this role at this company.'); else fail();
    }
  }
  const setStatus = (j: Job, status: string) =>
    updateDoc(doc(db, path, j.id), { status, appliedAt: j.appliedAt ?? (status === 'Saved' ? null : Date.now()) }).catch(fail);

  return (
    <section>
      <form onSubmit={add}>
        <label>Company<input name="company" required pattern=".*\S.*" /></label>
        <label>Role<input name="role" required pattern=".*\S.*" /></label>
        <label>Job link<input name="url" type="url" /></label>
        <label>Status<select name="status" defaultValue="Applied">{STATUSES.map(s => <option key={s}>{s}</option>)}</select></label>
        <button>Add job</button>
      </form>
      <p role="status">{msg}</p>
      {jobs === null ? <p>Loading applications…</p> : jobs.length === 0 ? <p>No jobs yet. Add your first one above.</p> : <>
        <div className="stats">{STATUSES.map(s => <div key={s} data-s={s}><b>{jobs.filter(j => j.status === s).length}</b>{s}</div>)}</div>
        <input type="search" aria-label="Search applications" placeholder="Search company or role" value={find} onChange={e => setFind(e.target.value)} />
        <div className="scroll"><table>
          <thead><tr><th>Company</th><th>Role</th><th>Status</th><th>Applied</th><th>Likely scenario</th><th>ATS</th><th>Action</th></tr></thead>
          <tbody>{jobs.filter(j => `${j.company} ${j.role}`.toLowerCase().includes(find.toLowerCase())).map(j => <tr key={j.id}>
            <td>{j.url.startsWith('http') ? <a href={j.url} target="_blank" rel="noreferrer">{j.company}</a> : j.company}</td>
            <td>{j.role}</td>
            <td><select className="pill" data-s={j.status} aria-label={`Status for ${j.role} at ${j.company}`} value={j.status} onChange={e => setStatus(j, e.target.value)}>{STATUSES.map(s => <option key={s}>{s}</option>)}</select></td>
            <td>{j.appliedAt ? new Intl.DateTimeFormat().format(j.appliedAt) : '-'}</td>
            <td>{outlook(j)}</td>
            <td>{j.score ?? '-'}{j.resume && <details><summary>Resume</summary><pre>{j.resume}</pre></details>}</td>
            <td><button onClick={() => deleteDoc(doc(db, path, j.id)).catch(fail)}>Delete</button></td>
          </tr>)}</tbody>
        </table></div></>}
    </section>
  );
}
