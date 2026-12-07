import { useEffect, useState } from 'react';

export type ThemeMode = 'light' | 'dark' | 'system';

function apply(mode: ThemeMode) {
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const dark = mode === 'dark' || (mode === 'system' && prefersDark);
  document.documentElement.classList.toggle('dark', dark);
}

export function useTheme(mode: ThemeMode) {
  useEffect(() => {
    apply(mode);
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => mode === 'system' && apply(mode);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [mode]);
}

/** Toast state helper used for in-app fallback notifications. */
export function useToasts() {
  const [toasts, setToasts] = useState<{ id: string; title: string; body: string; taskId?: string }[]>([]);

  const dismiss = (id: string) => setToasts((t) => t.filter((x) => x.id !== id));

  const push = (title: string, body: string, taskId?: string) => {
    const id = Math.random().toString(36).slice(2);
    setToasts((t) => [...t, { id, title, body, taskId }]);
    setTimeout(() => dismiss(id), 10000);
  };

  return { toasts, push, dismiss };
}
