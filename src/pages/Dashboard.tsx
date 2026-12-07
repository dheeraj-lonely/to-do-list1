import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlarmClock,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Circle,
  ListChecks,
  NotebookPen,
  Plus,
  Sun,
  TrendingUp,
} from 'lucide-react';
import { useStore } from '../store';
import type { Task } from '../types';
import { Badge, Card, PRIORITY_STYLES } from '../components/ui';
import { TaskModal } from '../components/TaskModal';
import { TaskCard } from '../components/TaskCard';
import { greeting, isToday, isOverdue, relativeTime, todayLong } from '../lib/dates';

export function Dashboard() {
  const { tasks, notes, reminders, settings } = useStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);

  const stats = useMemo(() => {
    const pending = tasks.filter((t) => t.status === 'pending');
    const completed = tasks.filter((t) => t.status === 'completed');
    const todayTasks = pending.filter((t) => t.due_date !== null && isToday(t.due_date));
    const overdue = pending.filter((t) => t.due_date !== null && isOverdue(t.due_date) && !isToday(t.due_date));
    const completedToday = completed.filter(
      (t) => t.updated_at && isToday(t.updated_at)
    );
    const upcomingReminders = reminders
      .filter((r) => r.notification_status === 'scheduled' && new Date(r.reminder_time).getTime() >= Date.now() - 60000)
      .sort((a, b) => a.reminder_time.localeCompare(b.reminder_time))
      .slice(0, 4);
    const recentNotes = [...notes].sort((a, b) => b.updated_at.localeCompare(a.updated_at)).slice(0, 3);
    const productivity = tasks.length > 0 ? Math.round((completed.length / tasks.length) * 100) : 0;
    return {
      pending,
      completed,
      todayTasks,
      overdue,
      completedToday,
      upcomingReminders,
      recentNotes,
      productivity,
    };
  }, [tasks, notes, reminders]);

  const openNew = () => {
    setEditing(null);
    setModalOpen(true);
  };
  const openEdit = (t: Task) => {
    setEditing(t);
    setModalOpen(true);
  };

  const taskById = useMemo(() => new Map(tasks.map((t) => [t.id, t])), [tasks]);

  const statCards = [
    {
      label: "Today's tasks",
      value: stats.todayTasks.length,
      sub: stats.overdue.length > 0 ? `${stats.overdue.length} overdue` : 'on track',
      icon: CalendarDays,
      accent: 'bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-300',
      to: '/tasks',
    },
    {
      label: 'Pending',
      value: stats.pending.length,
      sub: `${stats.completed.length} completed`,
      icon: ListChecks,
      accent: 'bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-300',
      to: '/tasks',
    },
    {
      label: 'Completed',
      value: stats.completed.length,
      sub: `${stats.completedToday.length} done today`,
      icon: CheckCircle2,
      accent: 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-300',
      to: '/tasks',
    },
    {
      label: 'Upcoming reminders',
      value: stats.upcomingReminders.length,
      sub: 'next few scheduled',
      icon: AlarmClock,
      accent: 'bg-violet-100 dark:bg-violet-950/60 text-violet-600 dark:text-violet-300',
      to: '/reminders',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="animate-fade-in">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            {greeting()}, {settings.userName} {greeting() === 'Good morning' ? '☀️' : ''}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1.5">
            <Sun size={14} className="text-amber-400" />
            {todayLong()}
          </p>
        </div>
        <button
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-500 shadow-sm shadow-indigo-600/20 active:scale-[0.97] transition cursor-pointer"
        >
          <Plus size={16} /> New Task
        </button>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((s) => (
          <Link key={s.label} to={s.to} className="group">
            <Card className="p-4 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${s.accent}`}>
                <s.icon size={17} />
              </div>
              <p className="text-2xl font-extrabold mt-3">{s.value}</p>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-0.5">{s.label}</p>
              <p className="text-[11px] text-slate-400 mt-1">{s.sub}</p>
            </Card>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Today's tasks */}
        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold flex items-center gap-2">
              <CalendarDays size={16} className="text-indigo-500" /> Today
            </h2>
            <Link to="/tasks" className="text-xs font-semibold text-indigo-500 hover:underline inline-flex items-center gap-1">
              All tasks <ArrowRight size={12} />
            </Link>
          </div>
          {stats.todayTasks.length === 0 ? (
            <p className="text-sm text-slate-400 py-8 text-center">
              Nothing due today. Enjoy or plan ahead! 🎯
            </p>
          ) : (
            <div className="space-y-3">
              {stats.todayTasks.map((t) => (
                <TaskCard key={t.id} task={t} onEdit={openEdit} compact />
              ))}
            </div>
          )}
        </Card>

        {/* Upcoming reminders */}
        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold flex items-center gap-2">
              <AlarmClock size={16} className="text-indigo-500" /> Upcoming reminders
            </h2>
            <Link to="/reminders" className="text-xs font-semibold text-indigo-500 hover:underline inline-flex items-center gap-1">
              Manage <ArrowRight size={12} />
            </Link>
          </div>
          {stats.upcomingReminders.length === 0 ? (
            <p className="text-sm text-slate-400 py-8 text-center">No reminders scheduled.</p>
          ) : (
            <div className="space-y-2.5">
              {stats.upcomingReminders.map((r) => {
                const task = taskById.get(r.task_id);
                return (
                  <div key={r.id} className="flex items-center gap-3 rounded-xl border border-slate-200 dark:border-slate-800 p-3">
                    <div className="w-8 h-8 rounded-lg bg-violet-100 dark:bg-violet-950/60 text-violet-600 dark:text-violet-300 flex items-center justify-center shrink-0">
                      <AlarmClock size={14} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium truncate">{task?.title ?? 'Deleted task'}</p>
                      <p className="text-[11px] text-slate-400">{relativeTime(r.reminder_time)}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        {/* Quick notes */}
        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold flex items-center gap-2">
              <NotebookPen size={16} className="text-indigo-500" /> Quick notes
            </h2>
            <Link to="/notes" className="text-xs font-semibold text-indigo-500 hover:underline inline-flex items-center gap-1">
              All notes <ArrowRight size={12} />
            </Link>
          </div>
          {stats.recentNotes.length === 0 ? (
            <Link
              to="/notes"
              className="block text-sm text-slate-400 py-8 text-center hover:text-indigo-400 transition"
            >
              No notes yet — write your first one ✍️
            </Link>
          ) : (
            <div className="space-y-2.5">
              {stats.recentNotes.map((n) => (
                <Link
                  key={n.id}
                  to="/notes"
                  className="block rounded-xl border border-slate-200 dark:border-slate-800 p-3 hover:border-indigo-300 dark:hover:border-indigo-800 hover:shadow-sm transition"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium truncate">{n.title}</p>
                    <Badge className="bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-300 border-indigo-100 dark:border-indigo-900 shrink-0">
                      {n.category}
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-1">{n.content || 'Empty note'}</p>
                </Link>
              ))}
            </div>
          )}
        </Card>

        {/* Productivity overview */}
        <Card className="p-5">
          <h2 className="font-bold flex items-center gap-2 mb-4">
            <TrendingUp size={16} className="text-indigo-500" /> Daily productivity
          </h2>
          <div className="flex items-center gap-4">
            <div className="relative w-24 h-24 shrink-0">
              <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                <circle cx="18" cy="18" r="15.5" fill="none" strokeWidth="4" className="stroke-slate-200 dark:stroke-slate-800" />
                <circle
                  cx="18"
                  cy="18"
                  r="15.5"
                  fill="none"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray={`${(stats.productivity / 100) * 97.4} 97.4`}
                  className="stroke-indigo-500 transition-all duration-700"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-xl font-extrabold">{stats.productivity}%</span>
              </div>
            </div>
            <div className="space-y-2 text-sm">
              <p className="flex items-center gap-2">
                <Circle size={13} className="text-amber-500" />
                <span className="text-slate-500 dark:text-slate-400">Pending:</span>
                <strong>{stats.pending.length}</strong>
              </p>
              <p className="flex items-center gap-2">
                <CheckCircle2 size={13} className="text-emerald-500" />
                <span className="text-slate-500 dark:text-slate-400">Completed:</span>
                <strong>{stats.completed.length}</strong>
              </p>
              <p className="flex items-center gap-2">
                <TrendingUp size={13} className="text-indigo-500" />
                <span className="text-slate-500 dark:text-slate-400">Done today:</span>
                <strong>{stats.completedToday.length}</strong>
              </p>
            </div>
          </div>

          {stats.pending.length > 0 && (
            <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-400 mb-2">Next up (by priority &amp; date)</p>
              <div className="space-y-1.5">
                {(() => {
                  const rank = { high: 0, medium: 1, low: 2 };
                  return [...stats.pending]
                    .sort((a, b) => {
                      const p = rank[a.priority] - rank[b.priority];
                      if (p !== 0) return p;
                      if (a.due_date && b.due_date) return a.due_date.localeCompare(b.due_date);
                      if (a.due_date) return -1;
                      if (b.due_date) return 1;
                      return 0;
                    })
                    .slice(0, 3)
                    .map((t) => (
                      <div key={t.id} className="flex items-center justify-between gap-2 text-sm">
                        <span className="truncate">{t.title}</span>
                        <Badge className={PRIORITY_STYLES[t.priority]}>{t.priority}</Badge>
                      </div>
                    ));
                })()}
              </div>
            </div>
          )}
        </Card>
      </div>

      <TaskModal open={modalOpen} onClose={() => setModalOpen(false)} editing={editing} />
    </div>
  );
}
