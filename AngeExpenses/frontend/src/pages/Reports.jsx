import { useEffect, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, CircleDollarSign, Sparkles } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import MonthPicker from '../components/MonthPicker.jsx';
import { api } from '../api.js';
import { formatDate, formatMoney, formatMonth } from '../format.js';

const chartColors = ['#d9829d', '#a8c9ae', '#f2b9a5', '#b8a5c9', '#e7bf72', '#88aeb4', '#d2a4b9', '#b0b7d0', '#c8b49e', '#97b9a1', '#df9c88', '#aeb7bd'];

export default function Reports({ month, onMonthChange, currency }) {
  const [report, setReport] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    api.report(month)
      .then((data) => { if (active) setReport(data); })
      .catch((loadError) => { if (active) setError(loadError.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [month, attempt]);

  if (loading) return <div className="panel p-8 text-sm text-ink/50">Gathering your monthly picture…</div>;
  if (error) return <div className="panel p-8"><p className="text-sm text-rose-700">{error}</p><button className="button-outline mt-4" onClick={() => setAttempt((value) => value + 1)}>Try again</button></div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div><p className="eyebrow">YOUR MONEY, IN THE BIGGER PICTURE</p><h1 className="page-title">Reports &amp; insights</h1><p className="mt-1 text-sm text-ink/55">A calm little look at where your money is going.</p></div>
        <MonthPicker month={month} onChange={onMonthChange} />
      </div>
      <div className="flex items-center gap-2 rounded-xl border border-rose-100 bg-white/70 px-4 py-3 text-xs text-ink/55"><Sparkles size={14} className="text-rose-500" />Showing your financial story for <span className="font-semibold text-ink">{formatMonth(month)}</span></div>

      <section className="grid gap-4 sm:grid-cols-3">
        <ReportStat label="Income" value={report.income} currency={currency} icon={ArrowUpRight} tone="income" />
        <ReportStat label="Expenses" value={report.expenses} currency={currency} icon={ArrowDownRight} tone="expenses" />
        <ReportStat label="Savings this month" value={report.savings} currency={currency} icon={CircleDollarSign} tone="balance" />
      </section>

      <section className="grid gap-5 xl:grid-cols-2">
        <article className="panel p-5 sm:p-7">
          <div className="flex items-center justify-between gap-3"><div><p className="eyebrow">THE EVERYDAY</p><h2 className="mt-1 font-display text-xl text-ink">Daily spending</h2></div><span className="rounded-xl bg-rose-50 p-2 text-rose-600"><ArrowDownRight size={17} /></span></div>
          <div className="mt-5 h-[235px]">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={report.daily} margin={{ top: 8, right: 2, left: -20, bottom: 0 }}>
                <CartesianGrid stroke="#f3e7ea" strokeDasharray="3 5" vertical={false} />
                <XAxis dataKey="label" axisLine={false} tickLine={false} interval={Math.max(0, Math.ceil(report.daily.length / 10) - 1)} tick={{ fill: '#9a8990', fontSize: 10 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9a8990', fontSize: 10 }} tickFormatter={(value) => new Intl.NumberFormat(undefined, { notation: 'compact' }).format(value)} />
                <Tooltip labelFormatter={(label, payload) => payload?.[0]?.payload?.date ? formatDate(payload[0].payload.date) : label} formatter={(value) => [formatMoney(value, currency), 'Spent']} contentStyle={{ borderRadius: 12, border: '1px solid #f3e7ea' }} />
                <Bar dataKey="amount" fill="#e8a0b4" radius={[4, 4, 0, 0]} maxBarSize={16} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </article>
        <article className="panel p-5 sm:p-7">
          <div className="flex items-center justify-between gap-3"><div><p className="eyebrow">A LITTLE PERSPECTIVE</p><h2 className="mt-1 font-display text-xl text-ink">Income &amp; expenses</h2></div><span className="rounded-xl bg-[#f7f2fa] p-2 text-[#8b6f9d]"><CircleDollarSign size={17} /></span></div>
          <div className="mt-5 h-[235px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={report.monthly} margin={{ top: 8, right: 0, left: -20, bottom: 0 }} barGap={5}>
                <CartesianGrid stroke="#f3e7ea" strokeDasharray="3 5" vertical={false} />
                <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: '#9a8990', fontSize: 11 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9a8990', fontSize: 10 }} tickFormatter={(value) => new Intl.NumberFormat(undefined, { notation: 'compact' }).format(value)} />
                <Tooltip formatter={(value, key) => [formatMoney(value, currency), key === 'income' ? 'Income' : 'Expenses']} contentStyle={{ borderRadius: 12, border: '1px solid #f3e7ea' }} />
                <Bar dataKey="income" fill="#a8c9ae" radius={[4, 4, 0, 0]} maxBarSize={19} />
                <Bar dataKey="expenses" fill="#e8a0b4" radius={[4, 4, 0, 0]} maxBarSize={19} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-5 text-[11px] text-ink/55"><span><i className="mr-1.5 inline-block h-2 w-2 rounded-full bg-sage" />Income</span><span><i className="mr-1.5 inline-block h-2 w-2 rounded-full bg-rose-300" />Expenses</span></div>
        </article>
      </section>

      <section className="grid gap-5 xl:grid-cols-[.9fr_1.1fr]">
        <article className="panel p-5 sm:p-7">
          <div><p className="eyebrow">WHERE IT GOES</p><h2 className="mt-1 font-display text-xl text-ink">Spending by category</h2></div>
          {report.categories.length ? (
            <div className="mt-3 grid items-center gap-2 sm:grid-cols-[1fr_1fr]">
              <div className="h-[210px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart><Pie data={report.categories} dataKey="amount" nameKey="category" innerRadius={55} outerRadius={83} paddingAngle={3} stroke="white" strokeWidth={3}>
                    {report.categories.map((item, index) => <Cell key={item.category} fill={chartColors[index % chartColors.length]} />)}
                  </Pie><Tooltip formatter={(value) => formatMoney(value, currency)} contentStyle={{ borderRadius: 12, border: '1px solid #f3e7ea' }} /></PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-3">{report.categories.slice(0, 6).map((item, index) => (
                <div key={item.category} className="flex items-center justify-between gap-2 text-xs"><span className="flex min-w-0 items-center gap-2 text-ink/65"><i className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: chartColors[index % chartColors.length] }} /><span className="truncate">{item.category}</span></span><span className="font-semibold text-ink">{formatMoney(item.amount, currency)}</span></div>
              ))}</div>
            </div>
          ) : <div className="empty-state py-10"><p className="font-semibold text-ink">Nothing to chart just yet</p><p className="mt-1 text-sm text-ink/50">Your categories will bloom here as you add expenses.</p></div>}
        </article>

        <article className="panel overflow-hidden">
          <div className="flex items-center justify-between gap-3 border-b border-rose-100 px-5 py-4 sm:px-7"><div><p className="eyebrow">YOUR MONTH IN REVIEW</p><h2 className="mt-1 font-display text-xl text-ink">Expense history</h2></div><span className="text-xs text-ink/45">{report.history.length} entries</span></div>
          {report.history.length ? <div className="max-h-[320px] divide-y divide-rose-50 overflow-y-auto px-5 sm:px-7">{report.history.map((item) => <div key={item.id} className="flex items-center gap-3 py-3"><span className="recent-dot"><ArrowDownRight size={15} /></span><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-ink">{item.description}</p><p className="mt-0.5 text-xs text-ink/45">{formatDate(item.date)} · {item.category}</p></div><span className="text-sm font-semibold text-ink">{formatMoney(item.amount, currency)}</span></div>)}</div> : <div className="empty-state py-10"><p className="font-semibold text-ink">A fresh start</p><p className="mt-1 text-sm text-ink/50">Your expense history for this month will show up here.</p></div>}
        </article>
      </section>
      {report.highestCategory && <p className="text-center text-xs text-ink/45">Your highest spending category this month is <span className="font-semibold text-rose-700">{report.highestCategory}</span>.</p>}
    </div>
  );
}

function ReportStat({ label, value, currency, icon: Icon, tone }) {
  return <article className={`summary-card ${tone}`}><div className="flex items-center justify-between"><div><p className="text-sm font-medium text-ink/60">{label}</p><p className="mt-2 font-display text-2xl text-ink">{formatMoney(value, currency)}</p></div><span className="summary-icon"><Icon size={18} /></span></div></article>;
}
