import { useEffect, useState } from 'react';
import { CheckCircle2, CircleHelp, Heart, ShieldCheck } from 'lucide-react';
import { api } from '../api.js';

const currencies = [
  ['USD', 'US Dollar'],
  ['PHP', 'Philippine Peso'],
  ['MYR', 'Malaysian Ringgit'],
  ['AUD', 'Australian Dollar'],
  ['CAD', 'Canadian Dollar'],
  ['GBP', 'British Pound'],
  ['EUR', 'Euro'],
  ['SGD', 'Singapore Dollar'],
];

export default function Settings({ currency, onCurrencyChange }) {
  const [connection, setConnection] = useState('checking');
  useEffect(() => {
    let active = true;
    api.health()
      .then(() => { if (active) setConnection('connected'); })
      .catch(() => { if (active) setConnection('offline'); });
    return () => { active = false; };
  }, []);

  return (
    <div className="space-y-6">
      <div><p className="eyebrow">A SPACE THAT FEELS LIKE YOURS</p><h1 className="page-title">Settings</h1><p className="mt-1 text-sm text-ink/55">A few little preferences to make this feel like home.</p></div>
      <section className="panel max-w-3xl p-5 sm:p-7">
        <div className="flex items-start gap-3 border-b border-rose-100 pb-5">
          <span className="rounded-xl bg-rose-50 p-2.5 text-rose-600"><Heart size={18} /></span>
          <div><h2 className="font-display text-xl text-ink">Display preferences</h2><p className="mt-1 text-xs text-ink/50">These choices stay on this device.</p></div>
        </div>
        <label className="field-label mt-5 max-w-sm">Display currency
          <select className="field-input" value={currency} onChange={(event) => onCurrencyChange(event.target.value)}>{currencies.map(([code, name]) => <option key={code} value={code}>{code} — {name}</option>)}</select>
        </label>
      </section>
      <section className="panel max-w-3xl p-5 sm:p-7">
        <div className="flex items-start gap-3">
          <span className="rounded-xl bg-[#eff6f0] p-2.5 text-[#6e9a76]"><ShieldCheck size={19} /></span>
          <div className="flex-1"><h2 className="font-display text-xl text-ink">Your private space</h2><p className="mt-1 text-sm leading-relaxed text-ink/55">There’s no login or account. Your records are saved to the connected database for this personal tracker.</p></div>
        </div>
        <div className="mt-5 flex items-center justify-between gap-3 rounded-xl bg-[#f8faf8] px-4 py-3">
          <div><p className="text-sm font-medium text-ink">Finance service</p><p className="mt-0.5 text-xs text-ink/50">Connection to your records</p></div>
          <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${connection === 'connected' ? 'bg-[#eaf4ec] text-[#527d5a]' : connection === 'offline' ? 'bg-rose-50 text-rose-700' : 'bg-[#f5f2f3] text-ink/50'}`}>
            {connection === 'checking' ? <CircleHelp size={13} /> : <CheckCircle2 size={13} />}
            {connection === 'connected' ? 'Connected' : connection === 'offline' ? 'Unavailable' : 'Checking'}
          </span>
        </div>
      </section>
      <div className="flex items-center gap-2 text-xs text-ink/45"><span className="text-rose-400">✿</span>Made for little mindful moments.</div>
    </div>
  );
}
