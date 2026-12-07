import { Bell, Check, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store';

export function Toasts({
  toasts,
  dismiss,
}: {
  toasts: { id: string; title: string; body: string; taskId?: string }[];
  dismiss: (id: string) => void;
}) {
  const navigate = useNavigate();
  const { tasks, toggleTask } = useStore();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 space-y-3 w-[calc(100vw-2rem)] max-w-sm">
      {toasts.map((t) => {
        const task = tasks.find((x) => x.id === t.taskId);
        return (
          <div
            key={t.id}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-xl p-4 animate-pop-in flex gap-3"
            role="alert"
          >
            <div className="w-9 h-9 rounded-xl bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-300 flex items-center justify-center shrink-0">
              <Bell size={16} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-sm">{t.title}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">{t.body}</p>
              <div className="flex gap-2 mt-2.5">
                <button
                  onClick={() => {
                    if (task) {
                      toggleTask(task.id);
                      dismiss(t.id);
                    } else {
                      navigate('/reminders');
                    }
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                >
                  <Check size={13} /> Mark done
                </button>
                <button
                  onClick={() => {
                    navigate('/reminders');
                    dismiss(t.id);
                  }}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 hover:underline cursor-pointer"
                >
                  View reminders
                </button>
              </div>
            </div>
            <button
              onClick={() => dismiss(t.id)}
              aria-label="Dismiss"
              className="p-1 rounded-md text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
            >
              <X size={15} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
