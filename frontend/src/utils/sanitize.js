const BLOCKED_TAGS = new Set([
  'script', 'style', 'iframe', 'object', 'embed', 'applet',
  'form', 'input', 'button', 'textarea', 'select', 'meta', 'link', 'base', 'svg', 'math',
]);

const URL_ATTRS = new Set(['href', 'src', 'xlink:href', 'action', 'formaction', 'poster']);
const SAFE_URL_PROTOCOLS = /^(https?:|mailto:|tel:|\/(?!\/)|#)/i;
const HTML_TAG_RE = /<\/?(?:p|div|br|h[1-6]|ul|ol|li|strong|em|b|i|a|table|blockquote|span|img)\b/i;

const escapeHtml = (str) =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

/**
 * Converts plain text (entered in Admin without HTML) into clean semantic HTML paragraphs & lists
 * so public pages render consistent spacing and typography automatically.
 */
export const plainTextToHtml = (raw = '') => {
  const text = String(raw || '').replace(/\r\n?/g, '\n').trim();
  if (!text) return '';
  const blocks = text.split(/\n{2,}/);
  return blocks
    .map((block) => {
      const lines = block
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean);
      if (!lines.length) return '';
      const isBulletList = lines.every((l) => /^([-•*]|\d+[.)])\s+/.test(l));
      if (isBulletList) {
        const ordered = lines.every((l) => /^\d+[.)]\s+/.test(l));
        const tag = ordered ? 'ol' : 'ul';
        const items = lines
          .map((l) => `<li>${escapeHtml(l.replace(/^([-•*]|\d+[.)])\s+/, ''))}</li>`)
          .join('');
        return `<${tag}>${items}</${tag}>`;
      }
      return `<p>${lines.map(escapeHtml).join('<br />')}</p>`;
    })
    .filter(Boolean)
    .join('');
};

/**
 * Converts stored HTML (or plain text) into clean, readable plain text with preserved paragraphs
 * and bullet lines so Admin staff never see or write raw HTML tags.
 */
export const htmlToPlainText = (raw = '') => {
  if (!raw) return '';
  const str = String(raw);
  if (!HTML_TAG_RE.test(str)) {
    return str.replace(/\r\n?/g, '\n').replace(/\u00a0/g, ' ').trim();
  }

  let text = str
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<img[^>]*>/gi, '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|h[1-6]|blockquote|tr)>/gi, '\n\n')
    .replace(/<li[^>]*>/gi, '\n- ')
    .replace(/<\/li>/gi, '')
    .replace(/<\/(ul|ol)>/gi, '\n\n')
    .replace(/<[^>]+>/g, '');

  if (typeof window !== 'undefined' && typeof DOMParser !== 'undefined') {
    const doc = new DOMParser().parseFromString(text, 'text/html');
    text = doc.body.textContent || text;
  } else {
    text = text
      .replace(/&nbsp;/gi, ' ')
      .replace(/&amp;/gi, '&')
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/&quot;/gi, '"')
      .replace(/&#39;/gi, "'");
  }

  return text
    .replace(/\u00a0/g, ' ')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n[ \t]+/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
};

/**
 * Zero-dependency browser DOM HTML sanitizer to prevent XSS on database-rendered HTML.
 * Strips dangerous elements, inline event handlers (on*), and unsafe URL protocols.
 * Automatically formats plain-text content (without HTML tags) into clean paragraphs & lists.
 */
export const sanitizeHtml = (dirty) => {
  if (!dirty) return '';
  const raw = String(dirty);
  if (!HTML_TAG_RE.test(raw)) {
    return plainTextToHtml(raw);
  }
  if (typeof window === 'undefined' || typeof DOMParser === 'undefined') {
    return raw.replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '');
  }

  const doc = new DOMParser().parseFromString(raw, 'text/html');

  const walk = (node) => {
    const children = Array.from(node.childNodes);
    for (const child of children) {
      if (child.nodeType === Node.ELEMENT_NODE) {
        const tag = child.tagName.toLowerCase();
        if (BLOCKED_TAGS.has(tag)) {
          child.remove();
          continue;
        }
        for (const attr of Array.from(child.attributes)) {
          const name = attr.name.toLowerCase();
          const val = (attr.value || '').trim();
          if (name.startsWith('on') || name === 'srcdoc' || name === 'style') {
            child.removeAttribute(attr.name);
            continue;
          }
          if (name === 'srcset') {
            const parts = val.split(',').map((s) => s.trim()).filter(Boolean);
            const allSafe = parts.every((part) => SAFE_URL_PROTOCOLS.test(part.split(/\s+/)[0] || ''));
            if (!allSafe) {
              child.removeAttribute(attr.name);
            }
            continue;
          }
          if (URL_ATTRS.has(name) && val && !SAFE_URL_PROTOCOLS.test(val)) {
            child.removeAttribute(attr.name);
          }
        }
        if (tag === 'a' && child.getAttribute('target') === '_blank') {
          child.setAttribute('rel', 'noopener noreferrer');
        }
        walk(child);
      }
    }
  };

  walk(doc.body);
  return doc.body.innerHTML;
};
