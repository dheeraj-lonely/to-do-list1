import { useState } from 'react';
import { Bell, Database, Info, Monitor, Moon, Palette, Sun, User as UserIcon } from 'lucide-react';
import { useStore } from '../store';
import { Button, Card, Input, Label } from '../components/ui';
import { getPermission, type PermissionState } from '../hooks/useReminders';

export function SettingsPage() {
  const { settings, updateSettings, tasks, notes, reminders } = useStore();
  const [name, setName] = useState(settings.userName);
  const [email, setEmail] = useState(settings.userEmail);
  const [saved, setSaved] = useState(false);
  const [permission, setPermission] = useState<PermissionState>(getPermission());

  const saveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({ userName: name.trim() || 'Friend', userEmail: email.trim() });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const ThemeButton = ({ mode, icon: Icon, label }: { mode: 'light' | 'dark' | 'system'; icon: typeof Sun; label: string }) => (
    <button
      onClick={() => updateSettings({ theme: mode })}
      className={`flex-1 flex flex-col items-center gap-2 py-4 rounded-xl border-2 transition-all cursor-pointer
        ${settings.theme === mode
          ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/50'
          : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'}`}
      aria-pressed={settings.theme === mode}
    >
      <Icon size={22} className={settings.theme === mode ? 'text-indigo-500' : 'text-slate-400'} />
      <span className="text-xs font-semibold">{label}</span>
    </button>
  );

  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Settings</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Personalize your workspace</p>
      </div>

      <Card className="p-5 sm:p-6">
        <h2 className="font-bold flex items-center gap-2 mb-4">
          <UserIcon size={16} className="text-indigo-500" /> Profile
        </h2>
        <form onSubmit={saveProfile} className="space-y-4">
          <div>
            <Label>Display name</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
          </div>
          <div>
            <Label>Email</Label>
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          </div>
          <div className="flex items-center gap-3">
            <Button type="submit">Save profile</Button>
            {saved && <span className="text-sm text-emerald-500 font-medium">Saved ✓</span>}
          </div>
        </form>
      </Card>

      <Card className="p-5 sm:p-6">
        <h2 className="font-bold flex items-center gap-2 mb-4">
          <Palette size={16} className="text-indigo-500" /> Appearance
        </h2>
        <div className="flex gap-3">
          <ThemeButton mode="light" icon={Sun} label="Light" />
          <ThemeButton mode="system" icon={Monitor} label="System" />
          <ThemeButton mode="dark" icon={Moon} label="Dark" />
        </div>
      </Card>

      <Card className="p-5 sm:p-6">
        <h2 className="font-bold flex items-center gap-2 mb-4">
          <Bell size={16} className="text-indigo-500" /> Notifications
        </h2>
        {permission === 'granted' ? (
          <p className="text-sm text-emerald-500 font-medium">Browser notifications are enabled.</p>
        ) : permission === 'denied' ? (
          <p className="text-sm text-amber-500">
            Notifications are blocked for this site. Unblock them in your browser's site settings; in-app reminders continue to
            work meanwhile.
          </p>
        ) : (
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm text-slate-500 dark:text-slate-400">Enable browser notifications for due-task alerts.</p>
            <Button
              onClick={async () => {
                if ('Notification' in window) {
                  await Notification.requestPermission();
                  setPermission(getPermission());
                }
              }}
            >
              Enable
            </Button>
          </div>
        )}
      </Card>

      <Card className="p-5 sm:p-6">
        <h2 className="font-bold flex items-center gap-2 mb-4">
          <Database size={16} className="text-indigo-500" /> Data
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          You have {tasks.length} task{tasks.length === 1 ? '' : 's'}, {notes.length} note{notes.length === 1 ? '' : 's'}, and{' '}
          {reminders.length} reminder{reminders.length === 1 ? '' : 's'}. All data is stored locally in this browser and
          persists across refreshes.
        </p>
        <p className="text-xs text-slate-400 mt-3 flex items-start gap-1.5">
          <Info size={13} className="mt-0.5 shrink-0" />
          <span>
            This build uses a local storage adapter whose record shape matches the Supabase schema (users, tasks, notes,
            reminders tables). Connect a Supabase project and swap the adapter in src/lib/storage.ts to sync to the cloud.
          </span>
        </p>
      </Card>
    </div>
  );
}
