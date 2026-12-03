import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { AlertCircle, Menu, X } from 'lucide-react';
import Sidebar from './components/Sidebar.jsx';
import RecordForm from './components/RecordForm.jsx';
import RecordsPage from './components/RecordsPage.jsx';
import { api } from './api.js';
import { currentMonth, formatMonth } from './format.js';

const Dashboard = lazy(() => import('./pages/Dashboard.jsx'));
const BulkAdd = lazy(() => import('./pages/BulkAdd.jsx'));
const Budgets = lazy(() => import('./pages/Budgets.jsx'));
const Reports = lazy(() => import('./pages/Reports.jsx'));
const Settings = lazy(() => import('./pages/Settings.jsx'));

function loadCurrency() {
  try {
    const saved = window.localStorage.getItem('ange-expenses-currency');
    return ['USD', 'PHP', 'MYR', 'AUD', 'CAD', 'GBP', 'EUR', 'SGD'].includes(saved) ? saved : 'USD';
  } catch {
    return 'USD';
  }
}

export default function App() {
  const [page, setPage] = useState('dashboard');
  const [month, setMonth] = useState(currentMonth);
  const [currency, setCurrency] = useState(loadCurrency);
  const [dashboard, setDashboard] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [incomes, setIncomes] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [recordForm, setRecordForm] = useState(null);
  const [toast, setToast] = useState(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const refresh = useCallback(async () => {
    setLoadError('');
    try {
      const [dashboardData, expenseData, incomeData, budgetData] = await Promise.all([
        api.dashboard(month),
        api.expenses({ order: 'newest' }),
        api.incomes({ order: 'newest' }),
        api.budgets(month),
      ]);
      setDashboard(dashboardData);
      setExpenses(expenseData);
      setIncomes(incomeData);
      setBudgets(budgetData);
    } catch (error) {
      setLoadError(error.message);
    } finally {
      setLoading(false);
    }
  }, [month]);

  useEffect(() => {
    refresh().catch(() => {});
  }, [refresh]);

  useEffect(() => {
    try {
      window.localStorage.setItem('ange-expenses-currency', currency);
    } catch {
      setToast({ message: 'Your currency preference could not be saved on this device.', kind: 'error' });
    }
  }, [currency]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(null), 4200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const notify = useCallback((message, kind = 'success') => setToast({ message, kind }), []);

  function navigate(nextPage) {
    setPage(nextPage);
    setMobileNavOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function saveRecord(record) {
    const editing = recordForm.record;
    const type = recordForm.type;
    if (type === 'expenses') {
      if (editing) await api.updateExpense(editing.id, record);
      else await api.createExpense(record);
    } else if (editing) {
      await api.updateIncome(editing.id, record);
    } else {
      await api.createIncome(record);
    }
    setRecordForm(null);
    notify(editing ? 'Your record has been updated.' : 'Your record has been saved.');
    await refresh();
  }

  async function deleteRecord(type, record) {
    const label = type === 'expenses' ? record.description : record.source;
    if (!window.confirm(`Delete “${label}”? This can’t be undone.`)) return;
    try {
      if (type === 'expenses') await api.deleteExpense(record.id);
      else await api.deleteIncome(record.id);
      notify('The record has been removed.');
      await refresh();
    } catch (error) {
      notify(error.message, 'error');
    }
  }

  async function saveBulk(records) {
    const result = await api.createExpensesBulk(records);
    notify(`${result.count} expenses saved together.`);
    await refresh();
  }

  async function saveBudget(budget) {
    await api.saveBudget(budget);
    notify('Your budget has been saved.');
    await refresh();
  }

  async function deleteBudget(budget) {
    const name = budget.category || 'monthly';
    if (!window.confirm(`Remove this ${name} budget?`)) return;
    try {
      await api.deleteBudget(budget.id);
      notify('Your budget has been removed.');
      await refresh();
    } catch (error) {
      notify(error.message, 'error');
    }
  }

  if (loading && !dashboard) {
    return <main className="status-screen"><div className="loading-mark">✿</div><p className="mt-4 font-display text-2xl text-ink">Getting your space ready…</p><p className="mt-1 text-sm text-ink/50">A little moment while your records load.</p></main>;
  }

  if (loadError && !dashboard) {
    return (
      <main className="status-screen">
        <div className="error-mark"><AlertCircle size={23} /></div>
        <p className="mt-4 font-display text-2xl text-ink">We couldn’t reach your finance records</p>
        <p className="mt-2 max-w-md text-center text-sm leading-relaxed text-ink/55">{loadError}</p>
        <p className="mt-3 max-w-md text-center text-xs leading-relaxed text-ink/45">Check that VITE_API_URL points to the Express API. For local use, start the API and make sure DATABASE_URL is set for PostgreSQL.</p>
        <button className="button-primary mt-6" onClick={() => { setLoading(true); refresh().catch(() => {}); }}>Try again</button>
      </main>
    );
  }

  let content;
  switch (page) {
    case 'expenses':
      content = <RecordsPage type="expenses" records={expenses} currency={currency} onAdd={() => setRecordForm({ type: 'expenses', record: null })} onEdit={(record) => setRecordForm({ type: 'expenses', record })} onDelete={(record) => deleteRecord('expenses', record)} />;
      break;
    case 'bulk':
      content = <BulkAdd currency={currency} onSave={saveBulk} />;
      break;
    case 'income':
      content = <RecordsPage type="incomes" records={incomes} currency={currency} onAdd={() => setRecordForm({ type: 'incomes', record: null })} onEdit={(record) => setRecordForm({ type: 'incomes', record })} onDelete={(record) => deleteRecord('incomes', record)} />;
      break;
    case 'budgets':
      content = <Budgets month={month} onMonthChange={setMonth} budgets={budgets} currency={currency} onSave={saveBudget} onDelete={deleteBudget} />;
      break;
    case 'reports':
      content = <Reports month={month} onMonthChange={setMonth} currency={currency} />;
      break;
    case 'settings':
      content = <Settings currency={currency} onCurrencyChange={setCurrency} />;
      break;
    default:
      content = <Dashboard month={month} onMonthChange={setMonth} dashboard={dashboard} expenses={expenses} currency={currency} onNavigate={navigate} onAddExpense={() => setRecordForm({ type: 'expenses', record: null })} />;
  }

  return (
    <div className="app-shell">
      <div className={`mobile-scrim ${mobileNavOpen ? 'visible' : ''}`} onClick={() => setMobileNavOpen(false)} />
      <div className={`sidebar-wrap ${mobileNavOpen ? 'open' : ''}`}><Sidebar page={page} onNavigate={navigate} /></div>
      <main className="main-shell">
        <header className="mobile-header">
          <button className="icon-button" onClick={() => setMobileNavOpen((open) => !open)} aria-label={mobileNavOpen ? 'Close navigation' : 'Open navigation'}>{mobileNavOpen ? <X size={20} /> : <Menu size={20} />}</button>
          <div className="font-display text-lg text-ink">Poinky and Luna</div>
          <span className="rounded-full bg-rose-50 px-2.5 py-1 text-[10px] font-semibold text-rose-700">{formatMonth(month).split(' ')[0]}</span>
        </header>
        {loadError && <div className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"><span>{loadError} Some data may be out of date.</span><button className="text-xs font-semibold underline" onClick={() => refresh().catch(() => {})}>Retry</button></div>}
        <div className="page-content"><Suspense fallback={<div className="panel p-8 text-sm text-ink/50">Opening your finance space…</div>}>{content}</Suspense></div>
        <footer className="app-footer"><span>Made with a little tenderness</span><span className="footer-dot">✿</span><span>Your money, your pace</span></footer>
      </main>
      {recordForm && <RecordForm type={recordForm.type} record={recordForm.record} onClose={() => setRecordForm(null)} onSave={saveRecord} />}
      {toast && <div role="status" className={`toast ${toast.kind === 'error' ? 'toast-error' : ''}`}><span className="toast-mark">{toast.kind === 'error' ? '!' : '✓'}</span>{toast.message}</div>}
    </div>
  );
}
