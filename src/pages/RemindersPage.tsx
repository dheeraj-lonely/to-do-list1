import { useMemo, useState } from 'react';
import { AlarmClock, Bell, BellOff, Check, Clock, Trash2, X } from 'lucide-react';
import { useStore } from '../store';
import { Badge, Button, Card, EmptyState, Input, Label, Select } from '../components/ui';
import { useNotificationPermission, type PermissionState } from '../hooks/useReminders';
import { formatDateTime, relativeTime } from '../lib/dates';

export function RemindersPage() {
  const { tasks, reminders, addReminder, updateReminder, deleteReminder, toggleTask } = useStore();
  const [taskId, setTaskId] = useState('');
  const [time, setTime] = useState('');
  const [error, setError] = useState('');

  const { permission, requestPermission } = useNotificationPermission();

  const pendingTasks = useMemo(() => tasks.filter((t) => t.status === 'pending'), [tasks]);

  const taskById = useMemo(() => new Map(tasks.map((t) => [t.id, t])), [tasks]);

  const sorted = useMemo(
    () =>
      [...reminders].sort((a, b) => {
        const aDone = a.notification_status !== 'scheduled';
        const bDone = b.notification_status !== 'scheduled';
        if (aDone !== bDone) return aDone ? 1 : -1;
        return a.reminder_time.localeCompare(b.reminder_time);
      }),
    [reminders]
  );

  const upcoming = sorted.filter((r) => r.notification_status === 'scheduled');
  const fired = sorted.filter((r) => r.notification_status !== 'scheduled');

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!taskId) return setError('Select a task for the reminder.');
    if (!time) return setError('Pick a date and time.');
    const iso = new Date(time).toISOString();
    const created = addReminder(taskId, iso);
    if (!created) setError('An identical reminder already exists for this task.');
    else {
      setTaskId('');
      setTime('');
    }
  };

  const permissionBanner = (state: PermissionState) => {
    switch (state) {
      case 'granted':
        return { text: 'Browser notifications are enabled.', tone: 'text-emerald-500' };
      case 'denied':
        return { text: 'Notifications are blocked. In-app reminders still work.', tone: 'text-amber-500' };
      case 'unsupported':
        return { text: 'This browser does not support notifications. In-app reminders still work.', tone: 'text-amber-500' };
      default:
        return { text: 'Enable browser notifications to get reminders outside this app.', tone: 'text-slate-500' };
    }
  };

  const banner = permissionBanner(permission);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Reminders</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          {upcoming.length} upcoming · {fired.length} past
        </p>
      </div>

      {/* Permission card */}
      <Card className="p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-300 flex items-center justify-center">
            {permission === 'granted' ? <Bell size={18} /> : <BellOff size={18} />}
          </div>
          <div>
            <p className="font-semibold text-sm">Notification permission</p>
            <p className={`text-xs ${banner.tone}`}>{banner.text}</p>
          </div>
        </div>
        {permission === 'default' && <Button onClick={() => requestPermission()}>Enable notifications</Button>}
        {permission === 'granted' && <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300 border-emerald-200 dark:border-emerald-900">Active</Badge>}
      </Card>

      {/* Add reminder */}
      <Card className="p-5">
        <h3 className="font-bold mb-4 flex items-center gap-2">
          <Clock size={16} className="text-indigo-500" /> Add a reminder
        </h3>
        <form onSubmit={submit} className="space-y-4">
          {error && <p className="text-sm text-red-500 font-medium">{error}</p>}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label>Task</Label>
              <Select value={taskId} onChange={(e) => setTaskId(e.target.value)}>
                <option value="">Select a pending task…</option>
                {pendingTasks.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label>Date &amp; time</Label>
              <Input type="datetime-local" value={time} onChange={(e) => setTime(e.target.value)} />
            </div>
          </div>
          <div className="flex justify-end">
            <Button type="submit" disabled={pendingTasks.length === 0}>
              <AlarmClock size={15} /> Set Reminder
            </Button>
          </div>
          {pendingTasks.length === 0 && (
            <p className="text-xs text-slate-400">Create a pending task first to attach a reminder to it.</p>
          )}
        </form>
      </Card>

      {/* Upcoming */}
      {upcoming.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Bell size={24} />}
            title="No upcoming reminders"
            message="Set a reminder on any pending task and we'll notify you when it's time."
          />
        </Card>
      ) : (
        <div className="space-y-3">
          <h2 className="text-sm font-bold uppercase tracking-wide text-slate-400">Upcoming</h2>
          {upcoming.map((r) => {
            const task = taskById.get(r.task_id);
            const past = new Date(r.reminder_time).getTime() < Date.now();
            return (
              <Card key={r.id} className="p-4 flex flex-wrap items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-300 flex items-center justify-center shrink-0">
                  <AlarmClock size={17} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-sm truncate">{task?.title ?? 'Deleted task'}</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {formatDateTime(r.reminder_time)} · {past ? 'due now' : relativeTime(r.reminder_time)}
                  </p>
                </div>
                <div className="flex gap-1.5">
                  {task && (
                    <Button variant="secondary" size="sm" onClick={() => toggleTask(task.id)} title="Mark the task done">
                      <Check size={14} />
                    </Button>
                  )}
                  <Button variant="ghost" size="sm" onClick={() => updateReminder(r.id, { notification_status: 'dismissed' })} title="Dismiss">
                    <X size={14} />
                  </Button>
                  <Button variant="danger" size="sm" onClick={() => deleteReminder(r.id)} title="Delete reminder">
                    <Trash2 size={14} />
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Past / fired */}
      {fired.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-sm font-bold uppercase tracking-wide text-slate-400">Past &amp; dismissed</h2>
          {fired.map((r) => {
            const task = taskById.get(r.task_id);
            return (
              <Card key={r.id} className="p-3.5 flex items-center gap-3 opacity-70">
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-sm truncate line-through">{task?.title ?? 'Deleted task'}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{formatDateTime(r.reminder_time)}</p>
                </div>
                <Badge className="bg-slate-100 dark:bg-slate-800 text-slate-500 border-slate-200 dark:border-slate-700">
                  {r.notification_status}
                </Badge>
                <Button variant="ghost" size="sm" onClick={() => deleteReminder(r.id)} aria-label="Delete">
                  <Trash2 size={14} />
                </Button>
              </Card>
            );
          })}
        </div>
      )}

    </div>
  );
}
