import { useEffect, useMemo, useRef, useState } from 'react';
import { NotebookPen, Plus, Save, Search, Tag, Trash2, X } from 'lucide-react';
import { useStore } from '../store';
import type { Note } from '../types';
import { Badge, Button, Card, EmptyState, Input, Label, Modal, Select, Textarea } from '../components/ui';
import { relativeTime } from '../lib/dates';

export function Notes() {
  const { notes, categories, addNote, updateNote, deleteNote } = useStore();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  // Editor state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState({ title: '', content: '', category: 'Personal', tags: '' });
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const saveTimer = useRef<number | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return notes
      .filter((n) => {
        const matchesSearch =
          !q ||
          n.title.toLowerCase().includes(q) ||
          n.content.toLowerCase().includes(q) ||
          n.tags.some((t) => t.toLowerCase().includes(q));
        const matchesCategory = categoryFilter === 'all' || n.category === categoryFilter;
        return matchesSearch && matchesCategory;
      })
      .sort((a, b) => b.updated_at.localeCompare(a.updated_at));
  }, [notes, search, categoryFilter]);

  const allTags = useMemo(() => Array.from(new Set(notes.flatMap((n) => n.tags))), [notes]);

  const openNewNote = () => {
    setDraft({ title: '', content: '', category: 'Personal', tags: '' });
    const note = addNote({ title: 'Untitled note', content: '', category: 'Personal', tags: [] });
    setEditingId(note.id);
  };

  const openNote = (note: Note) => {
    setEditingId(note.id);
    setDraft({
      title: note.title,
      content: note.content,
      category: note.category,
      tags: note.tags.join(', '),
    });
    setSavedAt(null);
  };

  // Autosave while typing (debounced 600ms)
  useEffect(() => {
    if (!editingId) return;
    if (saveTimer.current) window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => {
      const tags = draft.tags
        .split(',')
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean);
      updateNote(editingId, {
        title: draft.title.trim() || 'Untitled note',
        content: draft.content,
        category: draft.category,
        tags,
      });
      setSavedAt(new Date().toLocaleTimeString());
    }, 600);
    return () => {
      if (saveTimer.current) window.clearTimeout(saveTimer.current);
    };
  }, [draft, editingId, updateNote]);

  const editingNote = notes.find((n) => n.id === editingId);

  if (editingNote) {
    return (
      <div className="space-y-4 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button variant="secondary" size="sm" onClick={() => setEditingId(null)}>
            <X size={14} /> Back to notes
          </Button>
          <div className="flex items-center gap-2">
            {savedAt && (
              <span className="inline-flex items-center gap-1 text-xs text-emerald-500 font-medium">
                <Save size={13} /> Saved at {savedAt}
              </span>
            )}
            <Button
              variant="danger"
              size="sm"
              onClick={() => {
                deleteNote(editingNote.id);
                setEditingId(null);
              }}
            >
              <Trash2 size={14} /> Delete
            </Button>
          </div>
        </div>

        <Card className="p-5 sm:p-6">
          <Input
            value={draft.title}
            onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))}
            placeholder="Note title"
            className="!text-lg !font-bold !border-0 !bg-transparent !px-0 !py-1 focus:!ring-0"
            aria-label="Note title"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
            <div>
              <Label>Category</Label>
              <Select
                value={draft.category}
                onChange={(e) => setDraft((d) => ({ ...d, category: e.target.value }))}
              >
                {Array.from(new Set([...categories, 'Personal'])).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label>Tags (comma separated)</Label>
              <Input
                value={draft.tags}
                onChange={(e) => setDraft((d) => ({ ...d, tags: e.target.value }))}
                placeholder="ideas, work, urgent"
              />
            </div>
          </div>
          <Textarea
            rows={14}
            value={draft.content}
            onChange={(e) => setDraft((d) => ({ ...d, content: e.target.value }))}
            placeholder="Start writing… (autosaves as you type)"
            className="mt-4 !text-base leading-relaxed"
          />
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">My Notes</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{notes.length} note{notes.length === 1 ? '' : 's'}</p>
        </div>
        <Button onClick={openNewNote}>
          <Plus size={16} /> New Note
        </Button>
      </div>

      <Card className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <Input
              className="pl-9"
              placeholder="Search notes by title, content, or tag…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search notes"
            />
          </div>
          <Select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} aria-label="Filter notes by category">
            <option value="all">All categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
        </div>
        {allTags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-3">
            {allTags.slice(0, 12).map((t) => (
              <button
                key={t}
                onClick={() => setSearch(t)}
                className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-indigo-100 dark:hover:bg-indigo-950 transition cursor-pointer"
              >
                <Tag size={10} /> {t}
              </button>
            ))}
          </div>
        )}
      </Card>

      {filtered.length === 0 ? (
        <Card>
          <EmptyState
            icon={<NotebookPen size={26} />}
            title={notes.length === 0 ? 'No notes yet' : 'No matching notes'}
            message={notes.length === 0 ? 'Create a note to capture your thoughts.' : 'Try a different search or category.'}
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((n) => (
            <button
              key={n.id}
              onClick={() => openNote(n)}
              className="text-left group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer animate-fade-in"
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-bold text-sm line-clamp-1">{n.title}</h3>
                <Badge className="bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-300 border-indigo-100 dark:border-indigo-900 shrink-0">
                  {n.category}
                </Badge>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 line-clamp-4 whitespace-pre-wrap">
                {n.content || 'Empty note…'}
              </p>
              {n.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-3">
                  {n.tags.slice(0, 4).map((t) => (
                    <span key={t} className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                      #{t}
                    </span>
                  ))}
                </div>
              )}
              <p className="text-[11px] text-slate-400 mt-3">Edited {relativeTime(n.updated_at)}</p>
            </button>
          ))}
        </div>
      )}

    </div>
  );
}
