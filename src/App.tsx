import { useState } from 'react';
import { HashRouter, Outlet, Route, Routes } from 'react-router-dom';
import { Menu } from 'lucide-react';
import { StoreProvider, useStore } from './store';
import { Sidebar } from './components/Sidebar';
import { Toasts } from './components/Toasts';
import { useTheme, useToasts } from './hooks/useTheme';
import { useReminderEngine } from './hooks/useReminders';
import { Dashboard } from './pages/Dashboard';
import { Tasks } from './pages/Tasks';
import { Notes } from './pages/Notes';
import { CalendarPage } from './pages/CalendarPage';
import { RemindersPage } from './pages/RemindersPage';
import { SettingsPage } from './pages/SettingsPage';

function Shell() {
  const { settings } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  useTheme(settings.theme);

  const { toasts, push, dismiss } = useToasts();

  const { permission } = useReminderEngine((task, reminder) => {
    const title = task ? `Task due: ${task.title}` : 'Reminder';
    const body = task?.description || 'A task is due now.';
    push(title, body, reminder.task_id);
  });

  return (
    <div className="flex min-h-screen">
      <Sidebar mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-14 bg-white/80 dark:bg-slate-900/80 backdrop-blur border-b border-slate-200 dark:border-slate-800 flex items-center gap-3 px-4 lg:px-8">
          <button
            className="lg:hidden p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
          >
            <Menu size={20} />
          </button>
          <span className="font-semibold text-sm text-slate-500 dark:text-slate-400 truncate">
            {permission === 'denied' && 'Notifications are blocked — enable them in your browser settings.'}
          </span>
        </header>
        <main className="flex-1 px-4 lg:px-8 py-6 max-w-6xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
      <Toasts toasts={toasts} dismiss={dismiss} />
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <HashRouter>
        <Routes>
          <Route element={<Shell />}>
            <Route index element={<Dashboard />} />
            <Route path="/tasks" element={<Tasks />} />
            <Route path="/notes" element={<Notes />} />
            <Route path="/calendar" element={<CalendarPage />} />
            <Route path="/reminders" element={<RemindersPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<Dashboard />} />
          </Route>
        </Routes>
      </HashRouter>
    </StoreProvider>
  );
}
