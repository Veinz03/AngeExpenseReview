import { useMemo, useState } from 'react';
import { ArrowDownWideNarrow, ArrowUpWideNarrow, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { EXPENSE_CATEGORIES, INCOME_SOURCES, formatDate, formatMoney } from '../format.js';

export default function RecordsPage({ type, records, currency, onAdd, onEdit, onDelete }) {
  const isExpense = type === 'expenses';
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [sort, setSort] = useState('newest');
  const options = isExpense ? EXPENSE_CATEGORIES : INCOME_SOURCES;
  const filtered = useMemo(() => records
    .filter((record) => {
      const searchable = isExpense
        ? `${record.description} ${record.category}`
        : `${record.source} ${record.description}`;
      const tag = isExpense ? record.category : record.source;
      return (!search || searchable.toLowerCase().includes(search.toLowerCase()))
        && (!category || tag === category)
        && (!from || record.date >= from)
        && (!to || record.date <= to);
    })
    .sort((a, b) => sort === 'newest'
      ? b.date.localeCompare(a.date) || b.id - a.id
      : a.date.localeCompare(b.date) || a.id - b.id), [records, search, category, from, to, sort, isExpense]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow">{isExpense ? 'YOUR SPENDING, IN ONE PLACE' : 'A RECORD OF WHAT COMES IN'}</p>
          <h1 className="page-title">{isExpense ? 'Expenses' : 'Income'}</h1>
          <p className="mt-1 text-sm text-ink/55">{isExpense ? 'Every little detail, gently organized.' : 'Keep track of all the good things coming your way.'}</p>
        </div>
        <button className="button-primary self-start sm:self-auto" onClick={onAdd}><Plus size={17} />{isExpense ? 'Add expense' : 'Add income'}</button>
      </div>

      <div className="filter-card">
        <label className="search-field">
          <Search size={16} className="text-ink/40" />
          <input aria-label="Search records" placeholder={isExpense ? 'Search expenses…' : 'Search income…'} value={search} onChange={(event) => setSearch(event.target.value)} />
        </label>
        <select aria-label={isExpense ? 'Filter by category' : 'Filter by income source'} className="filter-select" value={category} onChange={(event) => setCategory(event.target.value)}>
          <option value="">{isExpense ? 'All categories' : 'All sources'}</option>
          {options.map((option) => <option key={option}>{option}</option>)}
        </select>
        <label className="filter-date"><span>From</span><input aria-label="From date" type="date" value={from} onChange={(event) => setFrom(event.target.value)} /></label>
        <label className="filter-date"><span>To</span><input aria-label="To date" type="date" value={to} onChange={(event) => setTo(event.target.value)} /></label>
        <button className="sort-button" onClick={() => setSort((value) => value === 'newest' ? 'oldest' : 'newest')}>
          {sort === 'newest' ? <ArrowDownWideNarrow size={16} /> : <ArrowUpWideNarrow size={16} />}
          {sort === 'newest' ? 'Newest' : 'Oldest'}
        </button>
      </div>

      <section className="panel overflow-hidden">
        <div className="flex items-center justify-between border-b border-rose-100 px-5 py-4 sm:px-7">
          <div>
            <h2 className="text-base font-semibold text-ink">{isExpense ? 'All expenses' : 'All income'}</h2>
            <p className="mt-0.5 text-xs text-ink/50">{filtered.length} {filtered.length === 1 ? 'record' : 'records'}</p>
          </div>
          <div className="rounded-full bg-rose-50 px-3 py-1 text-xs font-medium text-rose-700">{formatMoney(filtered.reduce((sum, item) => sum + Number(item.amount), 0), currency)} total</div>
        </div>
        {filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon"><Search size={20} /></div>
            <p className="font-semibold text-ink">{records.length ? 'No matching records' : `No ${isExpense ? 'expenses' : 'income'} yet`}</p>
            <p className="mt-1 text-sm text-ink/50">{records.length ? 'Try adjusting your filters.' : 'Add your first record and it will appear here.'}</p>
          </div>
        ) : (
          <div className="table-scroll">
            <table className="record-table">
              <thead><tr><th>Date</th><th>{isExpense ? 'Description' : 'Source'}</th><th>{isExpense ? 'Category' : 'Note'}</th><th className="text-right">Amount</th><th aria-label="Actions" /></tr></thead>
              <tbody>{filtered.map((record) => (
                <tr key={record.id}>
                  <td className="whitespace-nowrap text-ink/55">{formatDate(record.date)}</td>
                  <td className="font-semibold text-ink">{isExpense ? record.description : record.source}</td>
                  <td><span className="category-chip">{isExpense ? record.category : record.description || '—'}</span></td>
                  <td className="whitespace-nowrap text-right font-semibold text-ink">{formatMoney(record.amount, currency)}</td>
                  <td><div className="flex justify-end gap-1">
                    <button className="table-action" onClick={() => onEdit(record)} aria-label={`Edit ${isExpense ? 'expense' : 'income'}`}><Pencil size={15} /></button>
                    <button className="table-action danger record-delete" onClick={() => onDelete(record)} aria-label={`Delete ${isExpense ? 'expense' : 'income'}`}><Trash2 size={15} /><span>Delete</span></button>
                  </div></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
