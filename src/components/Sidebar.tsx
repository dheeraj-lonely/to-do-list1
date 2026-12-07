import { NavLink } from 'react-router-dom';
import {
  CalendarDays,
  LayoutDashboard,
  ListChecks,
  NotebookPen,
  Settings as SettingsIcon,
  StickyNote,
  X,
  Bell,
  CheckSquare,
} from 'lucide-react';
import { useStore } from '../store';

const links = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/tasks', label: 'My Tasks', icon: ListChecks, end: false },
  { to: '/notes', label: 'My Notes', icon: NotebookPen, end: false },
  { to: '/calendar', label: 'Calendar', icon: CalendarDays, end: false },
  { to: '/reminders', label: 'Reminders', icon: Bell, end: false },
  { to: '/settings', label: 'Settings', icon: SettingsIcon, end: false },
];

export function Sidebar({ mobileOpen, onCloseMobile }: { mobileOpen: boolean; onCloseMobile: () => void }) {
  const { tasks, reminders } = useStore();

  const pendingCount = tasks.filter((t) => t.status === 'pending').length;
  const upcomingReminders = reminders.filter(
    (r) => r.notification_status === 'scheduled' && new Date(r.reminder_time).getTime() > Date.now()
  ).length;

  const counts: Record<string, number> = {
    '/tasks': pendingCount,
    '/reminders': upcomingReminders,
  };

  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 lg:hidden"
          onClick={onCloseMobile}
          aria-hidden
        />
      )}

      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-64 shrink-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col transition-transform duration-300
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        <div className="flex items-center justify-between px-5 h-16 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-md shadow-indigo-500/30">
              <CheckSquare size={18} className="text-white" />
            </div>
            <div>
              <p className="font-extrabold text-[15px] leading-tight">Smart To-Do</p>
              <p className="text-[11px] text-slate-400">Tasks &amp; Notes</p>
            </div>
          </div>
          <button
            className="lg:hidden p-2 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            onClick={onCloseMobile}
            aria-label="Close menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {links.map(({ to, label, icon: Icon, end }) => {
            const badge = counts[to];
            return (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={onCloseMobile}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 cursor-pointer
                  ${isActive
                    ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/25'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'}`
                }
              >
                <Icon size={18} />
                <span className="flex-1">{label}</span>
                {badge > 0 && (
                  <span className="text-[11px] font-bold px-1.5 py-0.5 min-w-5 text-center rounded-full bg-white/25 text-white">
                    {badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="px-5 py-4 border-t border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2.5 text-xs text-slate-400">
            <StickyNote size={14} />
            <span>Local-first · your data stays on this device</span>
          </div>
        </div>
      </aside>
    </>
  );
}
