export const CONTENT_UPDATED = 'dispar:content-updated';
export const CONTENT_STORAGE_KEY = 'dispar:content-revision';

export function notifyContentUpdated() {
  window.dispatchEvent(new Event(CONTENT_UPDATED));
  // Notify public pages already open in another tab on the same origin.
  try {
    localStorage.setItem(CONTENT_STORAGE_KEY, `${Date.now()}-${Math.random()}`);
  } catch { /* Saving content must still succeed when storage is unavailable. */ }
}
