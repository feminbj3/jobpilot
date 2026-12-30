import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from './firebase';
export async function ai(prompt: string): Promise<string> {
  const paid = JSON.parse(localStorage.getItem('paid') || 'null');
  const r = await fetch('/api/ai', { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${await auth.currentUser!.getIdToken()}` }, body: JSON.stringify({ prompt, paid }) });
  const d = await r.json();
  if (!r.ok) throw new Error(d.error);
  return d.text;
}
export const json = (t: string) => JSON.parse(t.slice(t.search(/[[{]/), Math.max(t.lastIndexOf('}'), t.lastIndexOf(']')) + 1));
export const profile = async (uid: string) => (await getDoc(doc(db, 'users', uid))).data() ?? {};
export const jobId = (c: string, r: string) => encodeURIComponent(`${c.trim()}|${r.trim()}`.toLowerCase()).replace(/\./g, '%2E');
export async function saveResume(uid: string, company: string, role: string, url: string, resume: string, score: number) {
  const ref = doc(db, `users/${uid}/applications`, jobId(company, role));
  const old = (await getDoc(ref)).data();
  await setDoc(ref, { company, role, url: url || old?.url || '', status: old?.status ?? 'Saved', appliedAt: old?.appliedAt ?? null, resume, score });
}
