import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import type { AppSettings, Note, Reminder, Task, Priority } from './types';
import * as storage from './lib/storage';

export interface NewTaskInput {
  title: string;
  description: string;
  priority: Priority;
  category: string;
  due_date: string | null;
  reminder_time?: string | null;
}

export interface NewNoteInput {
  title: string;
  content: string;
  category: string;
  tags: string[];
}

interface Store {
  tasks: Task[];
  notes: Note[];
  reminders: Reminder[];
  settings: AppSettings;
  categories: string[];
  // Tasks
  addTask: (input: NewTaskInput) => Task;
  updateTask: (id: string, patch: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  toggleTask: (id: string) => void;
  // Notes
  addNote: (input: NewNoteInput) => Note;
  updateNote: (id: string, patch: Partial<Note>) => void;
  deleteNote: (id: string) => void;
  // Reminders
  addReminder: (taskId: string, reminder_time: string) => Reminder | null;
  updateReminder: (id: string, patch: Partial<Reminder>) => void;
  deleteReminder: (id: string) => void;
  // Settings
  updateSettings: (patch: Partial<AppSettings>) => void;
}

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>(storage.getTasks);
  const [notes, setNotes] = useState<Note[]>(storage.getNotes);
  const [reminders, setReminders] = useState<Reminder[]>(storage.getReminders);
  const [settings, setSettings] = useState<AppSettings>(storage.getSettings);

  // Persist on every change
  useEffect(() => storage.saveTasks(tasks), [tasks]);
  useEffect(() => storage.saveNotes(notes), [notes]);
  useEffect(() => storage.saveReminders(reminders), [reminders]);
  useEffect(() => storage.saveSettings(settings), [settings]);

  // Keep settings name in sync with stored user record
  useEffect(() => {
    const user = storage.getUser();
    if (user.name !== settings.userName || user.email !== settings.userEmail) {
      storage.setUser({ ...user, name: settings.userName, email: settings.userEmail });
    }
  }, [settings]);

  const addTask = useCallback((input: NewTaskInput): Task => {
    const now = new Date().toISOString();
    const task: Task = {
      id: storage.uid(),
      user_id: storage.getUser().id,
      title: input.title.trim(),
      description: input.description.trim(),
      priority: input.priority,
      category: input.category || 'Uncategorized',
      due_date: input.due_date,
      status: 'pending',
      created_at: now,
      updated_at: now,
    };
    setTasks((prev) => [task, ...prev]);
    if (input.reminder_time) {
      const reminder: Reminder = {
        id: storage.uid(),
        user_id: task.user_id,
        task_id: task.id,
        reminder_time: input.reminder_time,
        notification_status: 'scheduled',
        created_at: now,
      };
      setReminders((prev) => [reminder, ...prev]);
    }
    return task;
  }, []);

  const updateTask = useCallback((id: string, patch: Partial<Task>) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...patch, updated_at: new Date().toISOString() } : t))
    );
    // If the task is being deleted from pending (completed), no reminder change needed.
  }, []);

  const deleteTask = useCallback((id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    // Cascade delete reminders (and their notifications) for the removed task
    setReminders((prev) => prev.filter((r) => r.task_id !== id));
  }, []);

  const toggleTask = useCallback((id: string) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const now = new Date().toISOString();
        if (t.status === 'pending') {
          return { ...t, status: 'completed', updated_at: now };
        }
        return { ...t, status: 'pending', updated_at: now };
      })
    );
  }, []);

  const addNote = useCallback((input: NewNoteInput): Note => {
    const now = new Date().toISOString();
    const note: Note = {
      id: storage.uid(),
      user_id: storage.getUser().id,
      title: input.title.trim() || 'Untitled note',
      content: input.content,
      category: input.category || 'Personal',
      tags: input.tags,
      created_at: now,
      updated_at: now,
    };
    setNotes((prev) => [note, ...prev]);
    return note;
  }, []);

  const updateNote = useCallback((id: string, patch: Partial<Note>) => {
    setNotes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, ...patch, updated_at: new Date().toISOString() } : n))
    );
  }, []);

  const deleteNote = useCallback((id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const addReminder = useCallback((taskId: string, reminder_time: string): Reminder | null => {
    let result: Reminder | null = null;
    setReminders((prev) => {
      // Prevent duplicate reminders: same task + same time
      if (prev.some((r) => r.task_id === taskId && r.reminder_time === reminder_time)) {
        return prev;
      }
      const reminder: Reminder = {
        id: storage.uid(),
        user_id: storage.getUser().id,
        task_id: taskId,
        reminder_time,
        notification_status: 'scheduled',
        created_at: new Date().toISOString(),
      };
      result = reminder;
      return [reminder, ...prev];
    });
    return result;
  }, []);

  const updateReminder = useCallback((id: string, patch: Partial<Reminder>) => {
    setReminders((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  }, []);

  const deleteReminder = useCallback((id: string) => {
    setReminders((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const categories = useMemo(() => {
    const set = new Set<string>(settings.defaultCategories);
    tasks.forEach((t) => set.add(t.category));
    notes.forEach((n) => set.add(n.category));
    set.delete('');
    return Array.from(set);
  }, [settings.defaultCategories, tasks, notes]);

  const value: Store = {
    tasks,
    notes,
    reminders,
    settings,
    categories,
    addTask,
    updateTask,
    deleteTask,
    toggleTask,
    addNote,
    updateNote,
    deleteNote,
    addReminder,
    updateReminder,
    deleteReminder,
    updateSettings,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
