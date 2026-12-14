import { useEffect, useEffectEvent } from 'react';
import { CONTENT_UPDATED, CONTENT_STORAGE_KEY } from '../services/contentUpdates';

const FOCUS_COOLDOWN_MS = 60000;

// Like useEffect, but re-read public content after a CMS save or returning to a tab (with 60s cooldown).
export default function useContentEffect(effect, dependencies) {
  const readContent = useEffectEvent(effect);
  useEffect(() => {
    let cleanup;
    let timer;
    let lastRunAt = 0;

    const run = () => {
      lastRunAt = Date.now();
      cleanup?.();
      cleanup = readContent();
    };

    const refreshImmediate = () => {
      if (document.visibilityState === 'hidden') return;
      clearTimeout(timer);
      timer = setTimeout(run, 100);
    };

    const refreshOnFocus = () => {
      if (document.visibilityState === 'hidden') return;
      if (Date.now() - lastRunAt < FOCUS_COOLDOWN_MS) return;
      clearTimeout(timer);
      timer = setTimeout(run, 150);
    };

    const onStorage = (event) => {
      if (event.key === CONTENT_STORAGE_KEY) refreshImmediate();
    };

    run();
    window.addEventListener(CONTENT_UPDATED, refreshImmediate);
    window.addEventListener('storage', onStorage);
    window.addEventListener('focus', refreshOnFocus);
    document.addEventListener('visibilitychange', refreshOnFocus);
    return () => {
      clearTimeout(timer);
      cleanup?.();
      window.removeEventListener(CONTENT_UPDATED, refreshImmediate);
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('focus', refreshOnFocus);
      document.removeEventListener('visibilitychange', refreshOnFocus);
    };
  }, dependencies);
}
