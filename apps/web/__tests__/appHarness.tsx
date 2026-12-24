import React, { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeAll, beforeEach, vi } from 'vitest';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
window.scrollTo = () => undefined;

let root: Root | undefined;

export async function openPage(path: string): Promise<void> {
  await act(async () => root?.unmount());
  vi.resetModules();
  window.history.replaceState({}, '', path);
  document.body.innerHTML = '<div id="root"></div>';
  const { AppWeb } = await import('../src/App.web');
  root = createRoot(document.getElementById('root')!);
  await act(async () => root?.render(<AppWeb initialPath={path} />));
}

export const text = (): string => document.body.textContent ?? '';

export async function press(label: string): Promise<void> {
  const button = Array.from(
    document.querySelectorAll<HTMLElement>('[role="button"], button, a'),
  ).find((el) => el.textContent === label);
  if (!button) throw new Error(`No button "${label}"`);
  await act(async () => button.click());
}

export async function fill(label: string, value: string): Promise<void> {
  const element = Array.from(document.querySelectorAll('label')).find(
    (l) => l.textContent?.replace(' *', '') === label,
  );
  const control = document.getElementById(element?.htmlFor ?? '');
  if (!control) throw new Error(`No field "${label}"`);
  await act(async () => {
    // React listens to the native setter, so the value has to go through it.
    const prototype = Object.getPrototypeOf(control);
    Object.getOwnPropertyDescriptor(prototype, 'value')?.set?.call(control, value);
    control.dispatchEvent(
      new Event(control.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }),
    );
  });
}

/** Call once at the top of a test file. */
export function setUpApp(): void {
  // The first import compiles the whole app, which should not count against the first test.
  beforeAll(async () => {
    await import('../src/App.web');
  }, 60_000);
  beforeEach(() => window.localStorage.clear());
  afterEach(async () => {
    await act(async () => root?.unmount());
    root = undefined;
  });
}
