import { useState } from 'react';
import { Heart, Plus, Trash2 } from 'lucide-react';
import MonthPicker from '../components/MonthPicker.jsx';
import { EXPENSE_CATEGORIES, formatMoney } from '../format.js';

export default function Budgets({ month, onMonthChange, budgets, currency, onSave, onDelete }) {
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [categoryAmount, setCategoryAmount] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const overall = budgets.find((budget) => budget.category === null);
  const categoryBudgets = budgets.filter((budget) => budget.category !== null);

  async function save(categoryValue, value, clear) {
    const amountValue = Number(value);
    if (!Number.isFinite(amountValue) || amountValue <= 0) {
      setError('Enter an amount greater than zero for your budget.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onSave({ month, category: categoryValue, amount: amountValue });
      clear();
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div><p className="eyebrow">A PLAN THAT FEELS LIKE YOURS</p><h1 className="page-title">Budgets</h1><p className="mt-1 text-sm text-ink/55">Gentle guide rails for the things that matter to you.</p></div>
        <MonthPicker month={month} onChange={onMonthChange} />
      </div>

      <section className="grid gap-5 lg:grid-cols-2">
        <article className="panel p-5 sm:p-7">
          <div className="flex items-start gap-3">
            <span className="rounded-xl bg-rose-50 p-2.5 text-rose-600"><Heart size={19} /></span>
            <div><p className="eyebrow">YOUR MONTHLY PLAN</p><h2 className="mt-1 font-display text-2xl text-ink">Overall spending</h2></div>
          </div>
          {overall ? (
            <BudgetProgress budget={overall} currency={currency} onDelete={onDelete} />
          ) : (
            <div className="mt-6 rounded-xl bg-rose-50/60 p-4 text-sm text-ink/55">A monthly plan helps you check in with your spending at a glance.</div>
          )}
          <form className="mt-5 flex flex-col gap-3 sm:flex-row" onSubmit={(event) => { event.preventDefault(); save(null, amount, () => setAmount('')); }}>
            <label className="field-label flex-1">Monthly budget
              <input className="field-input" type="number" min="0.01" step="0.01" placeholder={overall ? `Current: ${formatMoney(overall.amount, currency)}` : 'Enter a total'} value={amount} onChange={(event) => setAmount(event.target.value)} />
            </label>
            <button type="submit" className="button-primary self-end" disabled={saving}><Plus size={15} />{overall ? 'Update' : 'Set budget'}</button>
          </form>
        </article>

        <article className="panel p-5 sm:p-7">
          <div className="flex items-start gap-3">
            <span className="rounded-xl bg-[#fdf1ec] p-2.5 text-[#b77d6b]"><span className="text-lg leading-none">✿</span></span>
            <div><p className="eyebrow">THE LITTLE DETAILS</p><h2 className="mt-1 font-display text-2xl text-ink">Category budgets</h2></div>
          </div>
          <p className="mt-2 text-xs text-ink/50">Make room for the categories that are important to you.</p>
          <form className="mt-5 space-y-3" onSubmit={(event) => { event.preventDefault(); save(category, categoryAmount, () => setCategoryAmount('')); }}>
            <label className="field-label">Category
              <select className="field-input" value={category} onChange={(event) => setCategory(event.target.value)} required>
                <option value="">Choose a category</option>
                {EXPENSE_CATEGORIES.map((option) => <option key={option}>{option}</option>)}
              </select>
            </label>
            <div className="flex flex-col gap-3 sm:flex-row">
              <label className="field-label flex-1">Monthly limit
                <input className="field-input" type="number" min="0.01" step="0.01" placeholder="Enter an amount" value={categoryAmount} onChange={(event) => setCategoryAmount(event.target.value)} required />
              </label>
              <button className="button-outline self-end" type="submit" disabled={saving || !category}><Plus size={15} />Save category</button>
            </div>
          </form>
        </article>
      </section>
      {error && <p className="form-error" role="alert">{error}</p>}

      <section className="panel overflow-hidden">
        <div className="border-b border-rose-100 px-5 py-4 sm:px-7"><p className="eyebrow">{month}</p><h2 className="mt-1 font-display text-xl text-ink">Your spending progress</h2></div>
        {budgets.length ? (
          <div className="divide-y divide-rose-50 px-5 sm:px-7">
            {categoryBudgets.map((budget) => <BudgetProgress key={budget.id} budget={budget} currency={currency} onDelete={onDelete} />)}
            {!overall && categoryBudgets.length === 0 && <p className="py-6 text-sm text-ink/50">Set a budget to begin tracking your progress.</p>}
          </div>
        ) : <div className="empty-state"><p className="font-semibold text-ink">Your budget canvas is ready</p><p className="mt-1 text-sm text-ink/50">Start with a monthly plan or choose a category above.</p></div>}
      </section>
    </div>
  );
}

function BudgetProgress({ budget, currency, onDelete }) {
  const spent = Number(budget.spent || 0);
  const amount = Number(budget.amount);
  const ratio = amount > 0 ? spent / amount : 0;
  return (
    <div className="budget-row">
      <div className="flex items-center justify-between gap-3">
        <div><p className="text-sm font-semibold text-ink">{budget.category || 'Overall monthly budget'}</p><p className="mt-0.5 text-xs text-ink/50">{formatMoney(spent, currency)} spent <span className="px-1">·</span> {formatMoney(amount, currency)} planned</p></div>
        <div className="flex items-center gap-2">
          <span className={`text-xs font-semibold ${ratio >= .8 ? 'text-rose-700' : 'text-ink/50'}`}>{Math.round(ratio * 100)}%</span>
          {budget.id && <button className="table-action danger" onClick={() => onDelete(budget)} aria-label={`Delete ${budget.category || 'monthly'} budget`}><Trash2 size={15} /></button>}
        </div>
      </div>
      <div className="progress-track mt-3"><div className={`progress-fill ${ratio >= 1 ? 'over' : ratio >= .8 ? 'near' : ''}`} style={{ width: `${Math.min(ratio * 100, 100)}%` }} /></div>
      {ratio >= .8 && <p className="mt-2 text-[11px] text-rose-700">{ratio >= 1 ? 'This budget has been exceeded.' : 'You’re getting close to this budget.'}</p>}
    </div>
  );
}
