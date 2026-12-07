// Domain types mirroring the Supabase/PostgreSQL schema.
// When a Supabase backend is connected, these map 1:1 to the
// users, tasks, notes, and reminders tables.

export type Priority = 'high' | 'medium' | 'low';
export type TaskStatus = 'pending' | 'completed';

export interface User {
  id: string;
  name: string;
  email: string;
  created_at: string;
}

export interface Task {
  id: string;
  user_id: string;
  title: string;
  description: string;
  priority: Priority;
  category: string;
  due_date: string | null; // ISO datetime or null
  status: TaskStatus;
  created_at: string;
  updated_at: string;
}

export interface Note {
  id: string;
  user_id: string;
  title: string;
  content: string;
  category: string;
  tags: string[];
  created_at: string;
  updated_at: string;
}

export type ReminderNotificationStatus = 'scheduled' | 'sent' | 'dismissed';

export interface Reminder {
  id: string;
  user_id: string;
  task_id: string;
  reminder_time: string; // ISO datetime
  notification_status: ReminderNotificationStatus;
  created_at: string;
}

export interface AppSettings {
  userName: string;
  userEmail: string;
  theme: 'light' | 'dark' | 'system';
  defaultCategories: string[];
}
