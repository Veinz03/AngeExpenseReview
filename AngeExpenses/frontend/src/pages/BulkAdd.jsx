import { useMemo, useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import { EXPENSE_CATEGORIES, formatMoney, today } from '../format.js';

function newRow() {
  return { key: `${Date.now()}-${Math.random()}`, date: today(), description: '', category: EXPENSE_CATEGORIES[0], amount: '' };
}

export default function BulkAdd({ currency, onSave }) {
  const [rows, setRows] = useState([newRow(), newRow(), newRow()]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const total = useMemo(() => rows.reduce((sum, row) => sum + (Number(row.amount) || 0), 0), [rows]);

  function updateRow(key, field, value) {
    setRows((current) => current.map((row) => row.key === key ? { ...row, [field]: value } : row));
  }

  async function saveAll() {
    const invalidRow = rows.findIndex((row) =>
      !row.date || !row.description.trim() || !Number.isFinite(Number(row.amount)) || Number(row.amount) <= 0);
    if (invalidRow !== -1) {
      setError(`Please complete the date, description and a positive amount in row ${invalidRow + 1}.`);
      return;
    }
    if (rows.length > 200) {
      setError('You can add up to 200 expenses in one batch.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onSave(rows.map(({ key, ...row }) => ({ ...row, description: row.description.trim(), amount: Number(row.amount) })));
      setRows([newRow(), newRow(), newRow()]);
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">ONE LITTLE LIST, ALL AT ONCE</p>
        <h1 className="page-title">Bulk add expenses</h1>
        <p className="mt-1 text-sm text-ink/55">A few purchases to jot down? Add them together in one easy save.</p>
      </div>
      <section className="panel overflow-hidden">
        <div className="flex flex-col justify-between gap-3 border-b border-rose-100 px-5 py-5 sm:flex-row sm:items-center sm:px-7">
          <div><h2 className="font-display text-xl text-ink">Your expense list</h2><p className="mt-1 text-xs text-ink/50">{rows.length} {rows.length === 1 ? 'expense' : 'expenses'} ready to add</p></div>
          <button className="button-outline self-start sm:self-auto" onClick={() => setRows((current) => [...current, newRow()])} disabled={rows.length >= 200}><Plus size={15} />Add another row</button>
        </div>
        <div className="bulk-desktop-head hidden md:grid">
          <span>Date</span><span>Description</span><span>Category</span><span>Amount</span><span />
        </div>
        <div className="divide-y divide-rose-50">
          {rows.map((row, index) => (
            <div className="bulk-row" key={row.key}>
              <span className="bulk-row-number">{String(index + 1).padStart(2, '0')}</span>
              <label className="bulk-field"><span>Date</span><input aria-label={`Expense ${index + 1} date`} type="date" value={row.date} onChange={(event) => updateRow(row.key, 'date', event.target.value)} /></label>
              <label className="bulk-field"><span>Description</span><input aria-label={`Expense ${index + 1} description`} maxLength="140" placeholder="e.g. Morning coffee" value={row.description} onChange={(event) => updateRow(row.key, 'description', event.target.value)} /></label>
              <label className="bulk-field"><span>Category</span><select aria-label={`Expense ${index + 1} category`} value={row.category} onChange={(event) => updateRow(row.key, 'category', event.target.value)}>{EXPENSE_CATEGORIES.map((category) => <option key={category}>{category}</option>)}</select></label>
              <label className="bulk-field"><span>Amount</span><input aria-label={`Expense ${index + 1} amount`} type="number" min="0.01" step="0.01" placeholder="0.00" value={row.amount} onChange={(event) => updateRow(row.key, 'amount', event.target.value)} /></label>
              <button className="table-action danger bulk-delete" onClick={() => setRows((current) => current.length > 1 ? current.filter((item) => item.key !== row.key) : current)} aria-label={`Delete row ${index + 1}`} title={rows.length > 1 ? 'Remove row' : 'Keep at least one row'}><Trash2 size={16} /></button>
            </div>
          ))}
        </div>
        <div className="flex flex-col justify-between gap-4 border-t border-rose-100 bg-[#fffdfd] px-5 py-5 sm:flex-row sm:items-center sm:px-7">
          <div><p className="text-xs text-ink/50">TOTAL FOR THIS BATCH</p><p className="mt-1 font-display text-2xl text-ink">{formatMoney(total, currency)}</p></div>
          <button className="button-primary" onClick={saveAll} disabled={saving}><Save size={16} />{saving ? 'Saving your expenses…' : `Save all ${rows.length} expenses`}</button>
        </div>
        {error && <p className="px-5 pb-5 text-sm text-rose-700 sm:px-7" role="alert">{error}</p>}
      </section>
      <div className="flex items-start gap-3 rounded-xl border border-rose-100 bg-rose-50/50 px-4 py-3.5">
        <span className="mt-0.5 text-rose-600">✦</span>
        <p className="text-xs leading-relaxed text-ink/60">Everything is checked before it’s saved. Your batch is recorded together, so no partial lists if something needs fixing.</p>
      </div>
    </div>
  );
}
