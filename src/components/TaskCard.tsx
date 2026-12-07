import { Calendar, CheckCircle2, Circle, Pencil, Trash2 } from 'lucide-react';
import type { Task } from '../types';
import { Badge, PRIORITY_STYLES } from './ui';
import { formatDate, isOverdue, isToday } from '../lib/dates';
import { useStore } from '../store';

export function TaskCard({
  task,
  onEdit,
  compact = false,
}: {
  task: Task;
  onEdit: (t: Task) => void;
  compact?: boolean;
}) {
  const { toggleTask, deleteTask } = useStore();
  const pending = task.status === 'pending';
  const overdue = pending && task.due_date !== null && isOverdue(task.due_date) && !isToday(task.due_date);

  return (
    <div
      className={`group flex items-start gap-3 rounded-xl border p-3.5 transition-all duration-200 hover:shadow-md animate-fade-in
        ${pending ? 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800' : 'bg-slate-50 dark:bg-slate-900/40 border-slate-200/60 dark:border-slate-800/60'}`}
    >
      <button
        onClick={() => toggleTask(task.id)}
        aria-label={pending ? 'Mark complete' : 'Mark pending'}
        className="mt-0.5 text-slate-300 dark:text-slate-600 hover:text-indigo-500 transition shrink-0 cursor-pointer"
      >
        {pending ? <Circle size={20} /> : <CheckCircle2 size={20} className="text-emerald-500" />}
      </button>

      <div className="min-w-0 flex-1">
        <p
          className={`font-medium text-sm leading-snug break-words ${pending ? '' : 'line-through text-slate-400 dark:text-slate-500'}`}
        >
          {task.title}
        </p>
        {task.description && !compact && (
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">{task.description}</p>
        )}
        <div className="flex flex-wrap items-center gap-1.5 mt-2">
          <Badge className={PRIORITY_STYLES[task.priority]}>
            {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
          </Badge>
          <Badge className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700">
            {task.category}
          </Badge>
          {task.due_date && (
            <Badge
              className={
                overdue
                  ? 'bg-red-100 text-red-600 dark:bg-red-950/70 dark:text-red-300 border-red-200 dark:border-red-900'
                  : 'bg-blue-50 text-blue-600 dark:bg-blue-950/70 dark:text-blue-300 border-blue-200 dark:border-blue-900'
              }
            >
              <Calendar size={11} /> {isToday(task.due_date) ? 'Today' : formatDate(task.due_date)}
            </Badge>
          )}
          {overdue && (
            <Badge className="bg-red-600 text-white border-red-600">Overdue</Badge>
          )}
        </div>
      </div>

      <div className="flex gap-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition shrink-0">
        <button
          onClick={() => onEdit(task)}
          aria-label="Edit task"
          className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
        >
          <Pencil size={15} />
        </button>
        <button
          onClick={() => deleteTask(task.id)}
          aria-label="Delete task"
          className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/60 transition cursor-pointer"
        >
          <Trash2 size={15} />
        </button>
      </div>
    </div>
  );
}
