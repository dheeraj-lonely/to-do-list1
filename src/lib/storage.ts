// Local persistence layer. Schema-compatible with the Supabase tables:
// each record carries user_id, id, created_at, etc. so swapping this
// adapter for a SupabaseClient later is a drop-in change.

import type { AppSettings, Note, Reminder, Task, User } from '../types';

const KEYS = {
  user: 'stn.user',
  tasks: 'stn.tasks',
  notes: 'stn.notes',
  reminders: 'stn.reminders',
  settings: 'stn.settings',
} as const;

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or unavailable: fail silently, app still works in-memory.
  }
}

export const uid = () =>
  (crypto.randomUUID?.() ?? Math.random().toString(36).slice(2) + Date.now().toString(36));

export interface LocalUser extends User {}

export function getUser(): LocalUser {
  return read<LocalUser>(KEYS.user, {
    id: 'local-user',
    name: 'Friend',
    email: 'you@example.com',
    created_at: new Date().toISOString(),
  });
}

export function setUser(user: LocalUser) {
  write(KEYS.user, user);
}

export function getTasks(): Task[] {
  return read<Task[]>(KEYS.tasks, []);
}
export function saveTasks(tasks: Task[]) {
  write(KEYS.tasks, tasks);
}

export function getNotes(): Note[] {
  return read<Note[]>(KEYS.notes, []);
}
export function saveNotes(notes: Note[]) {
  write(KEYS.notes, notes);
}

export function getReminders(): Reminder[] {
  return read<Reminder[]>(KEYS.reminders, []);
}
export function saveReminders(reminders: Reminder[]) {
  write(KEYS.reminders, reminders);
}

export function getSettings(): AppSettings {
  return read<AppSettings>(KEYS.settings, {
    userName: 'Friend',
    userEmail: 'you@example.com',
    theme: 'system',
    defaultCategories: ['Personal', 'Work', 'Shopping', 'Health'],
  });
}
export function saveSettings(settings: AppSettings) {
  write(KEYS.settings, settings);
}
