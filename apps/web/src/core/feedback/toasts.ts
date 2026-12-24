import { useSyncExternalStore } from 'react';

export interface Toast {
  id: number;
  message: string;
}

const NONE: readonly Toast[] = [];
const VISIBLE_MS = 6000;
const listeners = new Set<() => void>();
let toasts: readonly Toast[] = NONE;
let nextId = 1;

function update(next: readonly Toast[]): void {
  toasts = next;
  listeners.forEach((listener) => listener());
}

export function dismissToast(id: number): void {
  update(toasts.filter((toast) => toast.id !== id));
}

export function showToast(message: string): void {
  const id = nextId++;
  update([...toasts, { id, message }].slice(-3));
  setTimeout(() => dismissToast(id), VISIBLE_MS);
}

export function useToasts(): readonly Toast[] {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => toasts,
    () => NONE,
  );
}
