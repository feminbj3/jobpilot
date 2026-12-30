const $ = id => document.getElementById(id);
chrome.storage.local.get(['p', 'auto']).then(s => { $('p').value = s.p || ''; $('auto').checked = !!s.auto; });
$('go').onclick = async () => {
  try {
    const profile = JSON.parse($('p').value), auto = $('auto').checked;
    const day = new Date().toDateString();
    const s = await chrome.storage.local.get(['day', 'n']);
    const n = s.day === day ? s.n : 0;
    await chrome.storage.local.set({ p: $('p').value, auto });
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const [{ result }] = await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: fill, args: [profile, auto && n < 10] });
    if (result.sent) await chrome.storage.local.set({ day, n: n + 1 });
    $('out').textContent = `Filled ${result.filled}. ${result.sent ? 'Clicked Submit: check the confirmation.' : result.why}`;
  } catch (e) { $('out').textContent = 'Could not fill: ' + e.message; }
};
function fill(p, auto) {
  const names = (p.name || '').trim().split(/\s+/);
  const rules = [[/first name|given name/, names[0]], [/last name|family name|surname/, names.slice(1).join(' ')], [/^(full |legal )?name\b/, p.name], [/e-?mail/, p.email], [/phone number|mobile|^phone$/, p.phone], [/linkedin/, p.linkedin], [/^city|current location/, p.location], [/notice period/, p.notice]];
  const label = el => ([...(el.labels || [])].map(l => l.textContent).join(' ') || el.getAttribute('aria-label') || el.placeholder || el.name || '').replace(/\*/g, '').trim().toLowerCase();
  const fields = [...document.querySelectorAll('input,textarea,select')].filter(el => el.offsetParent || el.type === 'file');
  let filled = 0;
  for (const el of fields) {
    if (el.value || ['file', 'radio', 'checkbox', 'password', 'hidden', 'submit'].includes(el.type) || el.tagName === 'SELECT') continue;
    const hit = rules.find(([re]) => re.test(label(el)));
    if (!hit || !hit[1]) continue;
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set.call(el, hit[1]);
    for (const t of ['input', 'change', 'blur']) el.dispatchEvent(new Event(t, { bubbles: true }));
    filled++;
  }
  const required = fields.filter(el => el.required || el.getAttribute('aria-required') === 'true');
  const empty = required.some(el => el.type === 'radio' ? !document.querySelector(`input[name="${CSS.escape(el.name)}"]:checked`) : el.type === 'checkbox' ? !el.checked : !el.value);
  const unsure = empty || document.querySelector('iframe[src*="captcha"],input[type=password],[aria-invalid="true"]') || [...document.querySelectorAll('button[aria-haspopup]')].some(b => /select one/i.test(b.textContent));
  const submit = [...document.querySelectorAll('button,input[type=submit]')].find(b => /^submit( application)?$/i.test((b.textContent || b.value).trim()));
  if (!auto) return { filled, sent: false, why: 'Review, then submit yourself.' };
  if (unsure || !submit || submit.disabled || !filled && !required.length) return { filled, sent: false, why: 'Not submitted: finish the remaining questions or click Next.' };
  submit.click();
  return { filled, sent: true };
}
