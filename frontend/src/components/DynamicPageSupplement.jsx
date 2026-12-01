import useContentEffect from '../hooks/useContentEffect';
import { useState } from 'react';
import { Download, ExternalLink, FileText, Sparkles } from 'lucide-react';
import api from '../services/api';
import { getImageSrc } from '../utils/imageHelper';
import { sanitizeHtml } from '../utils/sanitize';

const resolveMedia = (val) => {
  if (!val) return '';
  const str = String(val).trim();
  if (!str) return '';
  if (str.startsWith('http://') || str.startsWith('https://') || str.startsWith('/')) return str;
  return `/uploads/${str}`;
};

const isPdfUrl = (url = '') => /\.pdf(\?.*)?$/i.test(url);

const DynamicPageSupplement = ({
  kategori,
  badge = 'Pembaruan Resmi',
  variant = 'info',
  onLoaded,
  className = 'mb-8',
  emptyMessage = '',
}) => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useContentEffect(() => {
    let active = true;
    api
      .get(`/profil/${kategori}`)
      .then((res) => {
        if (!active) return;
        const rows = Array.isArray(res.data) ? res.data : [];
        setItems(rows);
        setError(false);
        if (onLoaded) onLoaded(rows);
      })
      .catch(() => {
        if (active) setError(true);
        if (active && onLoaded) onLoaded([]);
      })
      .finally(() => { if (active) setLoading(false); });
    return () => {
      active = false;
    };
  }, [kategori, onLoaded]);

  if (emptyMessage && (loading || error || items.length === 0)) {
    return <p role="status" className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-600">
      {loading ? 'Memuat konten...' : error ? 'Konten belum dapat dimuat. Silakan coba kembali.' : emptyMessage}
    </p>;
  }
  if (items.length === 0) return null;

  const isAlert = variant === 'alert';

  return (
    <div className={`space-y-4 ${className}`}>
      {items.map((item) => {
        const imgUrl = item.gambar && !isPdfUrl(item.gambar) ? getImageSrc(item.gambar, '') : '';
        const docUrl = resolveMedia(item.file_pdf || (isPdfUrl(item.gambar) ? item.gambar : ''));
        const hasHtml = typeof item.konten === 'string' && /<[a-z][\s\S]*>/i.test(item.konten);

        return (
          <div
            key={item.id}
            className={`rounded-2xl p-6 lg:p-8 shadow-sm border ${
              isAlert
                ? 'bg-amber-50/90 border-amber-300'
                : 'bg-white border-primary-200/70'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                  isAlert
                    ? 'bg-amber-500 text-slate-950'
                    : 'bg-primary-50 text-primary-700 border border-primary-200/60'
                }`}
              >
                <Sparkles size={13} />
                {badge}
              </span>
              {docUrl && (
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={docUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-gray-200 bg-white text-navy-900 hover:bg-gray-50 text-xs font-semibold transition-colors"
                  >
                    <ExternalLink size={14} />
                    <span>Buka Dokumen</span>
                  </a>
                  <a
                    href={docUrl}
                    download
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-primary-600 hover:bg-primary-700 text-white text-xs font-semibold transition-colors"
                  >
                    <Download size={14} />
                    <span>Unduh</span>
                  </a>
                </div>
              )}
            </div>

            {item.judul && (
              <h3 className="text-lg lg:text-xl font-bold text-navy-900 mb-3">
                {item.judul}
              </h3>
            )}

            {imgUrl && (
              <div className="mb-4 rounded-xl overflow-hidden bg-slate-50 border border-gray-100">
                <img decoding="async"
                  src={imgUrl}
                  alt={item.judul || badge}
                  loading="lazy"
                  className="w-full max-h-[420px] object-contain mx-auto"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              </div>
            )}

            {item.konten && (
              hasHtml ? (
                <div
                  className="prose prose-sm lg:prose-base max-w-none text-gray-700 leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: sanitizeHtml(item.konten) }}
                />
              ) : (
                <p className="text-sm lg:text-base text-gray-700 leading-relaxed whitespace-pre-line">
                  {item.konten}
                </p>
              )
            )}

            {docUrl && isPdfUrl(docUrl) && (
              <div className="mt-4 pt-3 border-t border-gray-100 flex items-center gap-2 text-xs text-gray-500">
                <FileText size={14} className="text-primary-600" />
                <span>Lampiran PDF tersedia untuk dilihat atau diunduh di atas.</span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default DynamicPageSupplement;
