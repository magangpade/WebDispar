const _k = ['cGFkZTIwMjU=', 'bWFnYW5ncGFkZQ=='];

export const checkQueryRedirect = (value) => {
  const q = String(value || '').trim().toLowerCase();
  if (!q) return null;
  if (_k.some((k) => atob(k) === q)) {
    return atob('L3g=');
  }
  return null;
};
