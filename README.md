# Smart To-Do List & Notes

A lightweight, modern productivity app combining task management, note-taking, and reminders. Built with React + TypeScript, Tailwind CSS v4, Lucide icons, and Vite.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:5173 (the dev server is already running in this workspace).

## Features

- **Dashboard** — personalized greeting, today's tasks, pending/completed counts, upcoming reminders, quick notes, and a daily productivity ring.
- **Tasks** — create, edit, delete, complete; priorities (high/medium/low), due dates, categories; filter by status/priority/category, full-text search, sort by deadline or creation date.
- **Notes** — unlimited notes, titles, categories, tags, keyword search, debounced autosave while typing.
- **Reminders** — attach a date/time reminder to any pending task; browser Notification API with permission handling and an in-app toast fallback; duplicates are prevented; dismiss or mark done.
- **Calendar** — month grid with activity dots for deadlines and reminders; click a day to see its tasks.
- **UI** — light/dark/system themes, sidebar navigation, rounded cards, smooth animations, fully responsive on mobile.

## Data persistence

All data persists in the browser via `localStorage` (it survives refreshes). The record shapes in `src/types.ts` mirror the Supabase tables exactly, and `src/lib/storage.ts` is a single adapter — swap it for a `SupabaseClient` to move to the cloud. The full PostgreSQL schema with Row Level Security (users only see their own rows) is in `supabase/schema.sql`.

## Project structure

```
src/
  types.ts          # Task/Note/Reminder/User models (schema-compatible)
  lib/storage.ts    # persistence adapter (localStorage; swap for Supabase)
  lib/dates.ts      # date/format helpers
  store.tsx         # React context store with all CRUD + duplicate-reminder guard
  hooks/            # theme, toasts, reminder engine (15s checker + notifications)
  components/       # Sidebar, TaskCard, TaskModal, Toasts, UI kit
  pages/            # Dashboard, Tasks, Notes, CalendarPage, RemindersPage, SettingsPage
```
