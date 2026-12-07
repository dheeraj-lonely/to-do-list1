import { useMemo, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import { useStore } from '../store';
import type { Task } from '../types';
import { Badge, Button, Card, EmptyState } from '../components/ui';
import { TaskCard } from '../components/TaskCard';
import { formatDate, isSameDay } from '../lib/dates';
import { TaskModal } from '../components/TaskModal';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function CalendarPage() {
  const { tasks, reminders } = useStore();
  const [cursor, setCursor] = useState(() => new Date());
  const [selected, setSelected] = useState(() => new Date());
  const [editing, setEditing] = useState<Task | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const year = cursor.getFullYear();
  const month = cursor.getMonth();

  const days = useMemo(() => {
    const first = new Date(year, month, 1);
    const start = new Date(first);
    start.setDate(1 - first.getDay());
    const cells: Date[] = [];
    for (let i = 0; i < 42; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      cells.push(d);
    }
    return cells;
  }, [year, month]);

  const tasksOn = (date: Date) =>
    tasks.filter((t) => t.due_date !== null && isSameDay(new Date(t.due_date), date));

  const remindersOn = (date: Date) =>
    reminders.filter((r) => isSameDay(new Date(r.reminder_time), date));

  const selectedTasks = tasksOn(selected);
  const selectedReminders = remindersOn(selected);

  const openTask = (t: Task) => {
    setEditing(t);
    setModalOpen(true);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Calendar</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Tasks and deadlines by date</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => setCursor(new Date(year, month - 1, 1))} aria-label="Previous month">
            <ChevronLeft size={16} />
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setCursor(new Date());
              setSelected(new Date());
            }}
          >
            Today
          </Button>
          <Button variant="secondary" size="sm" onClick={() => setCursor(new Date(year, month + 1, 1))} aria-label="Next month">
            <ChevronRight size={16} />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-5">
        <Card className="p-4 sm:p-5">
          <h2 className="font-bold text-lg mb-4">
            {cursor.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
          </h2>
          <div className="grid grid-cols-7 gap-1 mb-1">
            {WEEKDAYS.map((d) => (
              <div key={d} className="text-center text-[11px] font-bold text-slate-400 uppercase py-1">
                <span className="hidden sm:inline">{d}</span>
                <span className="sm:hidden">{d[0]}</span>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {days.map((d) => {
              const inMonth = d.getMonth() === month;
              const isToday = isSameDay(d, new Date());
              const isSelected = isSameDay(d, selected);
              const dayTasks = tasksOn(d);
              const dayReminders = remindersOn(d);
              const hasActivity = dayTasks.length + dayReminders.length > 0;
              return (
                <button
                  key={d.toISOString()}
                  onClick={() => setSelected(new Date(d))}
                  className={`relative aspect-square sm:rounded-xl rounded-lg flex flex-col items-center justify-center text-sm transition-all duration-150 cursor-pointer
                    ${inMonth ? 'text-slate-700 dark:text-slate-200' : 'text-slate-300 dark:text-slate-600'}
                    ${isSelected
                      ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30 font-bold'
                      : isToday
                        ? 'bg-indigo-50 dark:bg-indigo-950/60 font-bold text-indigo-600 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/50'
                        : 'hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                  aria-label={d.toDateString()}
                >
                  {d.getDate()}
                  {hasActivity && !isSelected && (
                    <span className="absolute bottom-1.5 flex gap-0.5">
                      {dayTasks.length > 0 && <span className="w-1 h-1 rounded-full bg-indigo-500" />}
                      {dayReminders.length > 0 && <span className="w-1 h-1 rounded-full bg-amber-500" />}
                    </span>
                  )}
                  {hasActivity && isSelected && (
                    <span className="absolute bottom-1.5 flex gap-0.5">
                      {dayTasks.length > 0 && <span className="w-1 h-1 rounded-full bg-white" />}
                      {dayReminders.length > 0 && <span className="w-1 h-1 rounded-full bg-amber-300" />}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <div className="flex gap-4 mt-4 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" /> task deadline
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500" /> reminder
            </span>
          </div>
        </Card>

        <div className="space-y-4">
          <Card className="p-4 sm:p-5">
            <h3 className="font-bold">
              {selected.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              {selectedTasks.length} task{selectedTasks.length === 1 ? '' : 's'} · {selectedReminders.length} reminder
              {selectedReminders.length === 1 ? '' : 's'}
            </p>
          </Card>

          {selectedTasks.length > 0 ? (
            <div className="space-y-3">
              {selectedTasks.map((t) => (
                <TaskCard key={t.id} task={t} onEdit={openTask} compact />
              ))}
            </div>
          ) : (
            <Card>
              <EmptyState
                icon={<CalendarDays size={24} />}
                title="Nothing scheduled"
                message={`No tasks are due on ${formatDate(selected.toISOString())}. Click a date with a dot to see its activities.`}
              />
            </Card>
          )}

          {selectedReminders.length > 0 && (
            <Card className="p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-400 mb-2">Reminders</p>
              <div className="space-y-2">
                {selectedReminders.map((r) => {
                  const task = tasks.find((t) => t.id === r.task_id);
                  return (
                    <div key={r.id} className="flex items-center gap-2 text-sm">
                      <Badge className="bg-amber-100 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300 border-amber-200 dark:border-amber-900">
                        {new Date(r.reminder_time).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}
                      </Badge>
                      <span className="truncate">{task?.title ?? 'Unknown task'}</span>
                    </div>
                  );
                })}
              </div>
            </Card>
          )}
        </div>
      </div>

      <TaskModal open={modalOpen} onClose={() => setModalOpen(false)} editing={editing} />
    </div>
  );
}
