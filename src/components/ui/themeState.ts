import { useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';

type Theme = 'dark' | 'light';
type ViewTransitionHandle = { finished: Promise<void>; skipTransition: () => void };
type TransitionDocument = Document & {
  startViewTransition?: (update: () => void) => ViewTransitionHandle;
};

const savedTheme = localStorage.getItem('cyber_theme');
let theme: Theme = savedTheme === 'light' ? 'light' : 'dark';
let requestedTheme: Theme = theme;
let requestVersion = 0;
let activeTransition: ViewTransitionHandle | null = null;
const listeners = new Set<() => void>();

document.documentElement.classList.toggle('dark', theme === 'dark');
document.documentElement.classList.toggle('light', theme === 'light');

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
};

export const useTheme = () => useSyncExternalStore(subscribe, () => theme);

export const toggleTheme = (origin?: { x: number; y: number }) => {
  const nextTheme: Theme = requestedTheme === 'dark' ? 'light' : 'dark';
  requestedTheme = nextTheme;
  const version = ++requestVersion;
  activeTransition?.skipTransition();
  const root = document.documentElement;
  const updateTheme = () => {
    if (version !== requestVersion) return;
    flushSync(() => {
    theme = nextTheme;
    root.classList.toggle('dark', nextTheme === 'dark');
    root.classList.toggle('light', nextTheme === 'light');
    localStorage.setItem('cyber_theme', nextTheme);
    listeners.forEach((listener) => listener());
    });
  };

  const transitionDocument = document as TransitionDocument;
  if (origin && !window.matchMedia('(prefers-reduced-motion: reduce)').matches && transitionDocument.startViewTransition) {
    root.style.setProperty('--theme-ripple-x', `${origin.x}px`);
    root.style.setProperty('--theme-ripple-y', `${origin.y}px`);
    const transition = transitionDocument.startViewTransition(updateTheme);
    activeTransition = transition;
    void transition.finished.finally(() => {
      if (activeTransition === transition) activeTransition = null;
    });
  } else {
    activeTransition = null;
    updateTheme();
  }
};

document.addEventListener('pointerdown', (event) => {
  if (!activeTransition || event.button !== 0 || !event.isPrimary) return;
  const toggle = Array.from(document.querySelectorAll<HTMLElement>('[data-theme-toggle]'))
    .find((element) => {
      const rect = element.getBoundingClientRect();
      return event.clientX >= rect.left && event.clientX <= rect.right
        && event.clientY >= rect.top && event.clientY <= rect.bottom;
    });
  if (!toggle) return;
  event.preventDefault();
  event.stopPropagation();
  toggleTheme({ x: event.clientX, y: event.clientY });
}, true);
