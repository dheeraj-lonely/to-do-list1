import React, { useEffect, useState } from 'react';
import { Bell } from 'lucide-react';
import { useStore } from '../store';
import type { Priority, Task } from '../types';
import { Button, Input, Label, Modal, Select, Textarea } from './ui';
import { toLocalInputValue } from '../lib/dates';

export interface TaskFormState {
  title: string;
  description: string;
  priority: Priority;
  category: string;
  due_date: string; // datetime-local value or ''
  reminder_time: string; // datetime-local value or ''
}

const emptyForm: TaskFormState = {
  title: '',
  description: '',
  priority: 'medium',
  category: 'Personal',
  due_date: '',
  reminder_time: '',
};

export function TaskModal({
  open,
  onClose,
  editing,
}: {
  open: boolean;
  onClose: () => void;
  editing: Task | null;
}) {
  const { categories, addTask, updateTask, addReminder, deleteReminder, reminders } = useStore();
  const [form, setForm] = useState<TaskFormState>(emptyForm);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setError('');
      if (editing) {
        const existingReminder = reminders.find((r) => r.task_id === editing.id && r.notification_status === 'scheduled');
        setForm({
          title: editing.title,
          description: editing.description,
          priority: editing.priority,
          category: editing.category,
          due_date: toLocalInputValue(editing.due_date),
          reminder_time: existingReminder ? toLocalInputValue(existingReminder.reminder_time) : '',
        });
      } else {
        setForm(emptyForm);
      }
    }
  }, [open, editing, reminders]);

  const set = (patch: Partial<TaskFormState>) => setForm((f) => ({ ...f, ...patch }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setError('Task title is required.');
      return;
    }
    const due = form.due_date ? new Date(form.due_date).toISOString() : null;
    const reminder = form.reminder_time ? new Date(form.reminder_time).toISOString() : null;

    if (editing) {
      updateTask(editing.id, {
        title: form.title,
        description: form.description,
        priority: form.priority,
        category: form.category,
        due_date: due,
      });
      // Reconcile reminder for existing task
      const existing = reminders.filter((r) => r.task_id === editing.id && r.notification_status === 'scheduled');
      if (reminder) {
        const duplicate = existing.some((r) => r.reminder_time === reminder);
        if (!duplicate) {
          existing.forEach((r) => deleteReminder(r.id));
          addReminder(editing.id, reminder);
        }
      } else {
        existing.forEach((r) => deleteReminder(r.id));
      }
    } else {
      addTask({
        title: form.title,
        description: form.description,
        priority: form.priority,
        category: form.category,
        due_date: due,
        reminder_time: reminder,
      });
    }
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title={editing ? 'Edit Task' : 'New Task'}>
      <form onSubmit={submit} className="space-y-4">
        {error && <p className="text-sm text-red-500 font-medium">{error}</p>}
        <div>
          <Label>Title</Label>
          <Input
            value={form.title}
            onChange={(e) => set({ title: e.target.value })}
            placeholder="What needs to be done?"
            autoFocus
          />
        </div>
        <div>
          <Label>Description (optional)</Label>
          <Textarea
            rows={3}
            value={form.description}
            onChange={(e) => set({ description: e.target.value })}
            placeholder="Add details…"
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label>Priority</Label>
            <Select value={form.priority} onChange={(e) => set({ priority: e.target.value as Priority })}>
              <option value="high">🔴 High</option>
              <option value="medium">🟡 Medium</option>
              <option value="low">🟢 Low</option>
            </Select>
          </div>
          <div>
            <Label>Category</Label>
            <Select value={form.category} onChange={(e) => set({ category: e.target.value })}>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Label>Due date &amp; time</Label>
            <Input type="datetime-local" value={form.due_date} onChange={(e) => set({ due_date: e.target.value })} />
          </div>
          <div>
            <Label>
              <span className="inline-flex items-center gap-1">
                <Bell size={12} /> Reminder
              </span>
            </Label>
            <Input
              type="datetime-local"
              value={form.reminder_time}
              onChange={(e) => set({ reminder_time: e.target.value })}
            />
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">{editing ? 'Save Changes' : 'Create Task'}</Button>
        </div>
      </form>
    </Modal>
  );
}
