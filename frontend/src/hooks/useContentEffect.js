import { useEffect, useEffectEvent } from 'react';
import { CONTENT_UPDATED, CONTENT_STORAGE_KEY } from '../services/contentUpdates';

// Like useEffect, but re-read public content after a CMS save or returning to a tab.
// Callers may return a cleanup function to cancel an older request.
export default function useContentEffect(effect, dependencies) {
  const readContent = useEffectEvent(effect);
  useEffect(() => {
    let cleanup;
    let timer;
    const run = () => {
      cleanup?.();
      cleanup = readContent();
    };
    const refresh = () => {
      if (document.visibilityState === 'hidden') return;
      clearTimeout(timer);
      timer = setTimeout(run, 100);
    };
    const onStorage = (event) => {
      if (event.key === CONTENT_STORAGE_KEY) refresh();
    };
    run();
    window.addEventListener(CONTENT_UPDATED, refresh);
    window.addEventListener('storage', onStorage);
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      clearTimeout(timer);
      cleanup?.();
      window.removeEventListener(CONTENT_UPDATED, refresh);
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, dependencies); // The caller supplies the dependencies of its data effect.
}
