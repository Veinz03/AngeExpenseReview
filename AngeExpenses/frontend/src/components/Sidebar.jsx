import {
  BarChart3,
  ChartNoAxesCombined,
  CircleDollarSign,
  LayoutDashboard,
  ListPlus,
  Settings,
  WalletCards,
} from 'lucide-react';
import ToothMark from './ToothMark.jsx';

const links = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'expenses', label: 'Expenses', icon: WalletCards },
  { id: 'bulk', label: 'Bulk add', icon: ListPlus },
  { id: 'income', label: 'Income', icon: CircleDollarSign },
  { id: 'budgets', label: 'Budgets', icon: BarChart3 },
  { id: 'reports', label: 'Reports', icon: ChartNoAxesCombined },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ page, onNavigate }) {
  return (
    <aside className="sidebar">
      <button className="brand" onClick={() => onNavigate('dashboard')} aria-label="Go to dashboard">
        <span className="brand-mark"><ToothMark className="h-7 w-7" /></span>
        <span className="text-left">
          <span className="block font-display text-[22px] leading-none text-ink">Poinky and Luna</span>
          <span className="mt-1 block text-[10px] font-semibold uppercase tracking-[.2em] text-rose-700/70">Your money, gently</span>
        </span>
      </button>

      <div className="sidebar-label">YOUR SPACE</div>
      <nav className="sidebar-nav" aria-label="Main navigation">
        {links.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            className={`nav-link ${page === id ? 'active' : ''}`}
            onClick={() => onNavigate(id)}
            aria-current={page === id ? 'page' : undefined}
          >
            <Icon size={18} strokeWidth={1.8} />
            <span>{label}</span>
            {id === 'bulk' && page !== 'bulk' && <span className="nav-new">NEW</span>}
          </button>
        ))}
      </nav>

      <div className="sidebar-note">
        <div className="flex items-start gap-3">
          <ToothMark className="mt-0.5 h-8 w-7 shrink-0 text-rose-500" />
          <div>
            <p className="text-sm font-semibold text-ink">A little care goes a long way</p>
            <p className="mt-1 text-xs leading-relaxed text-ink/60">Small, mindful steps make a lovely financial picture.</p>
          </div>
        </div>
        <div className="mt-3 flex gap-1">
          <span className="h-1 w-9 rounded-full bg-rose-300" />
          <span className="h-1 w-4 rounded-full bg-rose-200" />
          <span className="h-1 w-2 rounded-full bg-rose-100" />
        </div>
      </div>

      <div className="sidebar-profile">
        <div className="avatar">A</div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-ink">Your personal space</p>
          <p className="text-xs text-ink/50">Just for you</p>
        </div>
        <span className="ml-auto h-2 w-2 rounded-full bg-sage" title="Private device" />
      </div>
    </aside>
  );
}
