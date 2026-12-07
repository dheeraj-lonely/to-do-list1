// Reminder engine: checks every 15s for due reminders, fires a browser
// Notification (when permitted) and always shows an in-app toast.

import { useCallback, useEffect, useRef, useState } from 'react';
import { useStore } from '../store';
import type { Reminder, Task } from '../types';

export type PermissionState = 'default' | 'granted' | 'denied' | 'unsupported';

export function getPermission(): PermissionState {
  if (!('Notification' in window)) return 'unsupported';
  return Notification.permission as PermissionState;
}

export function useNotificationPermission() {
  const [permission, setPermission] = useState<PermissionState>(getPermission);

  const requestPermission = useCallback(async (): Promise<PermissionState> => {
    if (!('Notification' in window)) return 'unsupported';
    try {
      const result = await Notification.requestPermission();
      const state = result as PermissionState;
      setPermission(state);
      return state;
    } catch {
      return 'denied';
    }
  }, []);

  return { permission, requestPermission };
}

export function useReminderEngine(onDue: (task: Task | undefined, reminder: Reminder) => void) {
  const { tasks, reminders, updateReminder } = useStore();
  const firedRef = useRef<Set<string>>(new Set());
  const [permission, setPermission] = useState<PermissionState>(getPermission);

  const requestPermission = useCallback(async (): Promise<PermissionState> => {
    if (!('Notification' in window)) return 'unsupported';
    try {
      const result = await Notification.requestPermission();
      const state = result as PermissionState;
      setPermission(state);
      return state;
    } catch {
      return 'denied';
    }
  }, []);

  useEffect(() => {
    const tick = () => {
      const now = Date.now();
      for (const r of reminders) {
        if (r.notification_status !== 'scheduled') continue;
        if (firedRef.current.has(r.id)) continue;
        const due = new Date(r.reminder_time).getTime();
        if (due <= now) {
          firedRef.current.add(r.id);
          const task = tasks.find((t) => t.id === r.task_id);
          // Skip notifying for tasks already completed
          if (task && task.status === 'completed') {
            updateReminder(r.id, { notification_status: 'dismissed' });
            continue;
          }
          updateReminder(r.id, { notification_status: 'sent' });
          onDue(task, r);
          if ('Notification' in window && Notification.permission === 'granted') {
            try {
              new Notification(`⏰ ${task ? task.title : 'Reminder'}`, {
                body: task?.description || 'A task is due now.',
                tag: r.id, // dedupes notifications
              });
            } catch {
              /* some browsers restrict the constructor */
            }
          }
        }
      }
    };
    tick();
    const interval = setInterval(tick, 15000);
    return () => clearInterval(interval);
  }, [reminders, tasks, updateReminder, onDue]);

  return { permission, requestPermission };
}
