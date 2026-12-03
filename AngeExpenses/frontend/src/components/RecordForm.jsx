import { useState } from 'react';
import { X } from 'lucide-react';
import { EXPENSE_CATEGORIES, INCOME_SOURCES, today } from '../format.js';

export default function RecordForm({ type, record, onClose, onSave }) {
  const isExpense = type === 'expenses';
  const [values, setValues] = useState({
    date: record?.date || today(),
    description: record?.description || '',
    category: record?.category || EXPENSE_CATEGORIES[0],
    source: record?.source || INCOME_SOURCES[0],
    amount: record?.amount ?? '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const update = (key, value) => setValues((current) => ({ ...current, [key]: value }));
  async function submit(event) {
    event.preventDefault();
    const amount = Number(values.amount);
    if (!values.date || !Number.isFinite(amount) || amount <= 0) {
      setError('Choose a date and enter an amount greater than zero.');
      return;
    }
    if (isExpense && !values.description.trim()) {
      setError('Add a short description for this expense.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onSave({
        date: values.date,
        description: values.description.trim(),
        amount,
        ...(isExpense ? { category: values.category } : { source: values.source }),
      });
    } catch (saveError) {
      setError(saveError.message);
      setSaving(false);
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="record-modal-title">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="eyebrow">{record ? 'A SMALL UPDATE' : 'A NEW NOTE'}</p>
            <h2 id="record-modal-title" className="mt-1 font-display text-3xl text-ink">
              {record ? 'Edit record' : isExpense ? 'Add an expense' : 'Add income'}
            </h2>
          </div>
          <button className="icon-button" onClick={onClose} aria-label="Close form"><X size={19} /></button>
        </div>
        <form className="mt-6 space-y-4" onSubmit={submit}>
          <label className="field-label">Date
            <input className="field-input" type="date" value={values.date} onChange={(event) => update('date', event.target.value)} required />
          </label>
          {isExpense && <label className="field-label">Description
            <input className="field-input" maxLength="140" placeholder="What did you spend on?" value={values.description} onChange={(event) => update('description', event.target.value)} required />
          </label>}
          <label className="field-label">{isExpense ? 'Category' : 'Income source'}
            <select className="field-input" value={isExpense ? values.category : values.source} onChange={(event) => update(isExpense ? 'category' : 'source', event.target.value)}>
              {(isExpense ? EXPENSE_CATEGORIES : INCOME_SOURCES).map((option) => <option key={option}>{option}</option>)}
            </select>
          </label>
          {!isExpense && <label className="field-label">Description <span className="font-normal text-ink/40">(optional)</span>
            <input className="field-input" maxLength="140" placeholder="A little note, if you'd like" value={values.description} onChange={(event) => update('description', event.target.value)} />
          </label>}
          <label className="field-label">Amount
            <input className="field-input" type="number" min="0.01" step="0.01" placeholder="0.00" value={values.amount} onChange={(event) => update('amount', event.target.value)} required />
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" className="button-quiet" onClick={onClose}>Cancel</button>
            <button type="submit" className="button-primary" disabled={saving}>{saving ? 'Saving…' : record ? 'Save changes' : 'Save record'}</button>
          </div>
        </form>
      </section>
    </div>
  );
}
