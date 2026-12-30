import { useState } from 'react';
import { profile } from './lib';
import type { Submit } from './App';
export default function Extras({ uid }: { uid: string }) {
  const [msg, setMsg] = useState('');
  const save = (e: Submit) => {
    e.preventDefault();
    const v = Object.fromEntries(new FormData(e.currentTarget));
    if (v.key) localStorage.setItem('paid', JSON.stringify(v)); else localStorage.removeItem('paid');
    setMsg(v.key ? 'Paid model on.' : 'Using free models.');
  };
  return (<>
    <button onClick={async () => { await navigator.clipboard.writeText(JSON.stringify(await profile(uid))); setMsg('Copied. Paste into the extension.'); }}>Copy saved profile for extension</button>
    <form onSubmit={save}>
      <label>Paid provider (optional)<select name="provider"><option>openai</option><option>openrouter</option><option>groq</option></select></label>
      <label>Model ID<input name="model" /></label>
      <label>API key (stays in this browser; empty = free)<input name="key" type="password" autoComplete="off" /></label>
      <button>Save model choice</button>
    </form>
    <p role="status">{msg}</p>
  </>);
}
