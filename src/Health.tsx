import { useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from './firebase';
export default function Health({ uid }: { uid: string }) {
  const [rows, setRows] = useState<[string, boolean][]>([]);
  async function check() {
    const database = await getDoc(doc(db, 'users', uid)).then(() => true, () => false);
    const server: Record<string, boolean> = await fetch('/api/health').then(r => r.json()).catch(() => ({ 'Server API reachable (use Vercel or vercel dev)': false }));
    setRows([['Database and rules', database], ...Object.entries(server)]);
  }
  return <div className="card"><h3>System check</h3><button onClick={check}>Run check</button>
    <ul role="status">{rows.map(([n, ok]) => <li key={n}>{ok ? '✅' : '❌'} {n}</li>)}</ul></div>;
}
