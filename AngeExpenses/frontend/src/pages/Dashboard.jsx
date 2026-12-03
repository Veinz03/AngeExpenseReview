import {
  ArrowUpRight,
  Heart,
  Plus,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import MonthPicker from '../components/MonthPicker.jsx';
import ToothMark from '../components/ToothMark.jsx';
import { formatDate, formatMoney, formatMonth } from '../format.js';

function SummaryCard({ label, value, note, icon: Icon, tone }) {
  return (
    <article className={`summary-card ${tone}`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-ink/60">{label}</p>
          <p className="mt-3 font-display text-[27px] leading-none tracking-tight text-ink">{value}</p>
          <p className="mt-3 text-xs text-ink/50">{note}</p>
        </div>
        <span className="summary-icon"><Icon size={19} strokeWidth={1.8} /></span>
      </div>
    </article>
  );
}

export default function Dashboard({ month, onMonthChange, dashboard, expenses, currency, onNavigate, onAddExpense }) {
  const recent = expenses.slice(0, 5);
  const monthBudget = dashboard.budget > 0;
  const spentRatio = monthBudget ? dashboard.expenses / dashboard.budget : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow flex items-center gap-2">YOUR GENTLE MONEY CHECK-IN <Heart size={12} className="fill-rose-300 text-rose-300" /></p>
          <h1 className="page-title">Hello, beautiful<span className="text-rose-400">.</span></h1>
          <p className="mt-1 text-sm text-ink/55">A little clarity for your day. Here’s your financial picture.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <MonthPicker month={month} onChange={onMonthChange} />
          <button className="button-primary" onClick={onAddExpense}><Plus size={16} />Add expense</button>
        </div>
      </div>

      <section className="welcome-strip">
        <div className="relative z-10 max-w-xl">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/70 px-3 py-1 text-[11px] font-semibold uppercase tracking-[.12em] text-rose-700">
            <Sparkles size={13} /> Your {formatMonth(month)} overview
          </div>
          <h2 className="font-display text-2xl leading-tight text-ink sm:text-[30px]">You’re doing lovely.<br className="hidden sm:block" /> Let’s see how things are blooming.</h2>
          <p className="mt-2 text-sm text-ink/60">Small steps today make room for what matters tomorrow.</p>
        </div>
        <div className="welcome-art" aria-hidden="true">
          <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
          <ToothMark className="relative z-10 h-[92px] w-[78px] text-rose-500" />
          <span className="art-sparkle sparkle-one">✦</span><span className="art-sparkle sparkle-two">✧</span>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard label="Total balance" value={formatMoney(dashboard.balance, currency)} note="Your all-time money flow" icon={Wallet} tone="balance" />
        <SummaryCard label="Income this month" value={formatMoney(dashboard.income, currency)} note="Money coming your way" icon={TrendingUp} tone="income" />
        <SummaryCard label="Expenses this month" value={formatMoney(dashboard.expenses, currency)} note={`${dashboard.expenseCount} thoughtful ${dashboard.expenseCount === 1 ? 'purchase' : 'purchases'}`} icon={TrendingDown} tone="expenses" />
        <SummaryCard
          label="Budget remaining"
          value={monthBudget ? formatMoney(dashboard.remaining, currency) : 'Not set'}
          note={monthBudget ? (dashboard.remaining < 0 ? 'A little over your monthly plan' : 'Room for the rest of the month') : 'Set a monthly budget to begin'}
          icon={Heart}
          tone="remaining"
        />
      </section>

      <section className="grid gap-5 xl:grid-cols-[1.65fr_1fr]">
        <article className="panel p-5 sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="eyebrow">YOUR SPENDING RHYTHM</p>
              <h2 className="mt-1 font-display text-2xl text-ink">A look back at the months</h2>
              <p className="mt-1 text-xs text-ink/50">Your last six months, gently mapped out</p>
            </div>
            <span className="rounded-xl bg-rose-50 p-2.5 text-rose-600"><TrendingDown size={18} /></span>
          </div>
          <div className="mt-6 h-[230px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dashboard.trend} margin={{ top: 8, right: 3, left: -18, bottom: 0 }}>
                <defs><linearGradient id="spendFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#d9829d" stopOpacity=".24" /><stop offset="95%" stopColor="#d9829d" stopOpacity="0" /></linearGradient></defs>
                <CartesianGrid stroke="#f3e7ea" strokeDasharray="3 5" vertical={false} />
                <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: '#9a8990', fontSize: 11 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9a8990', fontSize: 10 }} tickFormatter={(value) => new Intl.NumberFormat(undefined, { notation: 'compact' }).format(value)} />
                <Tooltip formatter={(value) => [formatMoney(value, currency), 'Spent']} contentStyle={{ borderRadius: 12, border: '1px solid #f3e7ea', boxShadow: '0 8px 24px #40343a12' }} />
                <Area type="monotone" dataKey="expenses" stroke="#c97891" strokeWidth={2.5} fill="url(#spendFill)" activeDot={{ r: 5, fill: '#c97891', stroke: '#fff', strokeWidth: 3 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="panel p-5 sm:p-7">
          <div className="flex items-start justify-between gap-3">
            <div><p className="eyebrow">A GENTLE REMINDER</p><h2 className="mt-1 font-display text-2xl text-ink">Monthly budget</h2></div>
            <button className="text-link" onClick={() => onNavigate('budgets')}>Manage <ArrowUpRight size={14} /></button>
          </div>
          {monthBudget ? (
            <div className="mt-8">
              <div className="flex items-end justify-between gap-3">
                <div><p className="text-xs text-ink/50">You’ve spent</p><p className="mt-1 font-display text-3xl text-ink">{formatMoney(dashboard.expenses, currency)}</p></div>
                <p className="text-right text-xs text-ink/45">of {formatMoney(dashboard.budget, currency)}</p>
              </div>
              <div className="progress-track mt-4"><div className={`progress-fill ${spentRatio >= 1 ? 'over' : spentRatio >= .8 ? 'near' : ''}`} style={{ width: `${Math.min(spentRatio * 100, 100)}%` }} /></div>
              <div className="mt-3 flex justify-between text-xs">
                <span className={spentRatio >= .8 ? 'font-medium text-rose-700' : 'text-ink/50'}>{Math.round(spentRatio * 100)}% of your plan</span>
                <span className="font-medium text-ink">{formatMoney(dashboard.remaining, currency)} left</span>
              </div>
              <div className="mt-8 rounded-xl bg-rose-50/80 p-4">
                <p className="text-sm font-semibold text-ink">{spentRatio >= .8 ? 'You’re nearing your budget' : 'You’re keeping a lovely balance'}</p>
                <p className="mt-1 text-xs leading-relaxed text-ink/55">{spentRatio >= .8 ? 'Take a moment to check in before your next purchase.' : 'Your monthly plan is here whenever you need a gentle guide.'}</p>
              </div>
            </div>
          ) : (
            <div className="empty-budget mt-7">
              <span className="rounded-full bg-rose-50 p-3 text-rose-500"><Heart size={19} /></span>
              <p className="mt-3 text-sm font-semibold text-ink">Make a plan that feels good</p>
              <p className="mt-1 text-center text-xs text-ink/50">Set a monthly budget to see your spending progress.</p>
              <button className="button-outline mt-4" onClick={() => onNavigate('budgets')}>Set a budget</button>
            </div>
          )}
        </article>
      </section>

      <section className="panel overflow-hidden">
        <div className="flex items-center justify-between border-b border-rose-100 px-5 py-4 sm:px-7">
          <div><p className="eyebrow">LITTLE THINGS ADD UP</p><h2 className="mt-1 font-display text-xl text-ink">Recent expenses</h2></div>
          <button className="text-link" onClick={() => onNavigate('expenses')}>See all <ArrowUpRight size={14} /></button>
        </div>
        {recent.length ? (
          <div className="divide-y divide-rose-50 px-5 sm:px-7">{recent.map((expense) => (
            <div key={expense.id} className="flex items-center gap-3 py-3.5">
              <span className="recent-dot"><ToothMark className="h-4 w-4" /></span>
              <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-ink">{expense.description}</p><p className="mt-0.5 text-xs text-ink/45">{expense.category} · {formatDate(expense.date)}</p></div>
              <p className="text-sm font-semibold text-ink">{formatMoney(expense.amount, currency)}</p>
            </div>
          ))}</div>
        ) : (
          <div className="empty-state py-9"><p className="font-semibold text-ink">Your first little note is waiting</p><p className="mt-1 text-sm text-ink/50">When you add an expense, it will find a home here.</p><button className="button-outline mt-4" onClick={onAddExpense}><Plus size={15} />Add expense</button></div>
        )}
      </section>
    </div>
  );
}
