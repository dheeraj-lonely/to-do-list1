import { useMemo, useState } from 'react';
import { ArrowUpDown, ListChecks, Plus, Search } from 'lucide-react';
import { useStore } from '../store';
import type { Task } from '../types';
import { TaskCard } from '../components/TaskCard';
import { TaskModal } from '../components/TaskModal';
import { Button, Card, EmptyState, Input, Select } from '../components/ui';

type StatusFilter = 'all' | 'pending' | 'completed';
type SortKey = 'created-desc' | 'created-asc' | 'due-asc' | 'due-desc';

export function Tasks() {
  const { tasks } = useStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<StatusFilter>('pending');
  const [priority, setPriority] = useState<string>('all');
  const [category, setCategory] = useState<string>('all');
  const [sort, setSort] = useState<SortKey>('created-desc');

  const { categories, pending: pendingList, completed: completedList, counts } = useMemo(() => {
    const cats = Array.from(new Set(tasks.map((t) => t.category)));
    const pending = tasks.filter((t) => t.status === 'pending');
    const completed = tasks.filter((t) => t.status === 'completed');

    const filtered = tasks.filter((t) => {
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q || t.title.toLowerCase().includes(q) || t.description.toLowerCase().includes(q);
      const matchesStatus = status === 'all' || t.status === status;
      const matchesPriority = priority === 'all' || t.priority === priority;
      const matchesCategory = category === 'all' || t.category === category;
      return matchesSearch && matchesStatus && matchesPriority && matchesCategory;
    });

    const sorted = [...filtered].sort((a, b) => {
      switch (sort) {
        case 'created-asc':
          return a.created_at.localeCompare(b.created_at);
        case 'created-desc':
          return b.created_at.localeCompare(a.created_at);
        case 'due-asc': {
          if (!a.due_date) return 1;
          if (!b.due_date) return -1;
          return a.due_date.localeCompare(b.due_date);
        }
        case 'due-desc': {
          if (!a.due_date) return 1;
          if (!b.due_date) return -1;
          return b.due_date.localeCompare(a.due_date);
        }
      }
    });

    return {
      categories: cats,
      pending: sorted.filter((t) => t.status === 'pending'),
      completed: sorted.filter((t) => t.status === 'completed'),
      counts: { pending: pending.length, completed: completed.length },
    };
  }, [tasks, search, status, priority, category, sort]);

  const openNew = () => {
    setEditing(null);
    setModalOpen(true);
  };
  const openEdit = (t: Task) => {
    setEditing(t);
    setModalOpen(true);
  };

  const list = status === 'completed' ? completedList : status === 'pending' ? pendingList : [...pendingList, ...completedList];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">My Tasks</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {counts.pending} pending · {counts.completed} completed
          </p>
        </div>
        <Button onClick={openNew}>
          <Plus size={16} /> New Task
        </Button>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative lg:col-span-2">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <Input
              className="pl-9"
              placeholder="Search tasks…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search tasks"
            />
          </div>
          <Select value={status} onChange={(e) => setStatus(e.target.value as StatusFilter)} aria-label="Filter by status">
            <option value="pending">Pending</option>
            <option value="completed">Completed</option>
            <option value="all">All statuses</option>
          </Select>
          <Select value={priority} onChange={(e) => setPriority(e.target.value)} aria-label="Filter by priority">
            <option value="all">All priorities</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </Select>
          <Select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filter by category">
            <option value="all">All categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
        </div>
        <div className="flex items-center gap-2 mt-3 text-xs text-slate-400">
          <ArrowUpDown size={13} />
          <label className="font-semibold uppercase tracking-wide">Sort</label>
          <Select
            className="!w-auto !py-1.5 inline-block"
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            aria-label="Sort tasks"
          >
            <option value="created-desc">Newest first</option>
            <option value="created-asc">Oldest first</option>
            <option value="due-asc">Deadline ↑</option>
            <option value="due-desc">Deadline ↓</option>
          </Select>
        </div>
      </Card>

      {list.length === 0 ? (
        <Card>
          <EmptyState
            icon={<ListChecks size={26} />}
            title={tasks.length === 0 ? 'No tasks yet' : 'Nothing matches your filters'}
            message={
              tasks.length === 0
                ? 'Create your first task to get started.'
                : 'Try adjusting your search or filters.'
            }
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
          {list.map((t) => (
            <TaskCard key={t.id} task={t} onEdit={openEdit} />
          ))}
        </div>
      )}

      <TaskModal open={modalOpen} onClose={() => setModalOpen(false)} editing={editing} />
    </div>
  );
}
