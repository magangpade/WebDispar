import useContentEffect from '../hooks/useContentEffect';
import { useEffect, useState } from 'react';
import { Calendar, MapPin, Clock, ChevronRight, X, ExternalLink } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import { getImageSrc } from '../utils/imageHelper';
import { useLanguage } from '../context/LanguageContext';
import { KABUPATEN_MAP } from '../utils/translations';
import { htmlToPlainText, plainTextToHtml } from '../utils/sanitize';

const formatEventDate = (date, isEn) => {
  if (!date) return '-';
  return new Date(date).toLocaleDateString(isEn ? 'en-US' : 'id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
};

const getLokasiDisplay = (lokasi, isEn) => {
  if (!lokasi) return isEn ? 'Central Sulawesi' : 'Sulawesi Tengah';
  if (!isEn) return lokasi;
  const kabObj = KABUPATEN_MAP.find((k) => k.id.toLowerCase() === lokasi.toLowerCase());
  return kabObj ? kabObj.en : lokasi;
};

const EventDetailModal = ({ item, isEn, onClose }) => {
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  if (!item) return null;

  const imageSrc = getImageSrc(item.gambar, '');
  const lokasiDisplay = getLokasiDisplay(item.lokasi, isEn);
  const cleanText = htmlToPlainText(item.deskripsi);
  const formattedHtml = plainTextToHtml(cleanText);

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm"
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 18 }}
          transition={{ type: 'spring', damping: 26, stiffness: 320 }}
          className="relative z-10 w-full max-w-3xl bg-white rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col border border-slate-100"
        >
          {/* Foto Utama Event */}
          <div className="relative h-64 sm:h-80 bg-slate-900 shrink-0 overflow-hidden">
            {imageSrc && !imageFailed ? (
              <img
                loading="lazy"
                decoding="async"
                src={imageSrc}
                alt={item.judul || (isEn ? 'Tourism event' : 'Kegiatan pariwisata')}
                onError={() => setImageFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-slate-400">
                <Calendar size={40} />
                <span className="text-sm">{isEn ? 'Photo not available' : 'Foto belum tersedia'}</span>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent pointer-events-none" />
            <div className="absolute top-4 left-4 flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400 px-3.5 py-1 text-xs font-bold text-slate-950 shadow">
                <MapPin size={12} />
                {lokasiDisplay}
              </span>
            </div>
            <div className="absolute top-4 right-4 flex items-center gap-2">
              {imageSrc && !imageFailed && (
                <a
                  href={imageSrc}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/45 hover:bg-black/65 text-white text-xs font-semibold backdrop-blur-sm transition-colors"
                  title={isEn ? 'Open full image' : 'Buka gambar penuh'}
                >
                  <ExternalLink size={13} />
                  <span className="hidden sm:inline">{isEn ? 'Full Image' : 'Gambar Penuh'}</span>
                </a>
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label={isEn ? 'Close' : 'Tutup'}
                className="w-9 h-9 rounded-full bg-black/45 hover:bg-black/70 text-white flex items-center justify-center backdrop-blur-sm transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <div className="absolute bottom-4 left-5 right-5 text-white">
              <h2 className="text-xl sm:text-2xl font-extrabold leading-snug drop-shadow">
                {item.judul}
              </h2>
              <div className="mt-1.5 flex flex-wrap items-center gap-4 text-xs text-white/85">
                <span className="inline-flex items-center gap-1.5">
                  <Clock size={13} /> {formatEventDate(item.tanggal, isEn)}
                </span>
              </div>
            </div>
          </div>

          {/* Deskripsi Detail */}
          <div className="p-6 sm:p-7 overflow-y-auto flex-1">
            {formattedHtml ? (
              <div
                className="prose prose-sm sm:prose-base max-w-none text-slate-700 leading-relaxed space-y-3"
                dangerouslySetInnerHTML={{ __html: formattedHtml }}
              />
            ) : (
              <p className="text-sm text-slate-500">
                {isEn ? 'Detailed description is not available yet.' : 'Deskripsi lengkap kegiatan ini belum tersedia.'}
              </p>
            )}
          </div>

          <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer"
            >
              {isEn ? 'Close' : 'Tutup'}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

const KalenderEvent = ({ limit = 6, showTitle = true }) => {
  const { language } = useLanguage();
  const isEn = language === 'EN';
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [loading, setLoading] = useState(true);

  useContentEffect(() => {
    api.get('/info-pariwisata/kalender-event')
      .then((res) => setEvents((res.data || []).slice(0, limit)))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [limit]);

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="skeleton h-40 rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <div>
      {showTitle && (
        <div className="mb-6">
          <h2 className="section-title">{isEn ? 'Event Calendar' : 'Kalender Event'}</h2>
          <p className="section-subtitle">
            {isEn ? 'Tourism agenda of Central Sulawesi' : 'Agenda pariwisata Sulawesi Tengah'}
          </p>
        </div>
      )}
      {events.length === 0 ? (
        <div className="text-center py-12 text-gray-400 card">
          <Calendar size={48} className="mx-auto mb-4 opacity-30" />
          <p>{isEn ? 'No scheduled events yet' : 'Belum ada event terjadwal'}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {events.map((ev, idx) => {
            const preview = htmlToPlainText(ev.deskripsi).replace(/\s+/g, ' ').trim();
            const lokasiDisplay = getLokasiDisplay(ev.lokasi, isEn);

            return (
              <motion.div
                key={ev.id}
                role="button"
                tabIndex={0}
                onClick={() => setSelectedEvent(ev)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedEvent(ev);
                  }
                }}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="card p-5 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group flex flex-col justify-between cursor-pointer text-left"
              >
                <div>
                  {ev.gambar && (
                    <div className="relative w-full h-44 mb-4 rounded-xl overflow-hidden bg-slate-100">
                      <img
                        loading="lazy"
                        decoding="async"
                        src={getImageSrc(ev.gambar, '')}
                        alt={ev.judul}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        onError={(e) => { e.currentTarget.style.display = 'none'; }}
                      />
                    </div>
                  )}
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 w-16 h-16 bg-gradient-to-br from-primary-600 to-navy-800 rounded-xl flex flex-col items-center justify-center text-white shadow-md">
                      <Calendar size={14} />
                      <span className="text-lg font-bold mt-0.5">{new Date(ev.tanggal).getDate()}</span>
                      <span className="text-[10px] uppercase font-semibold">
                        {new Date(ev.tanggal).toLocaleDateString(isEn ? 'en-US' : 'id-ID', { month: 'short' })}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-navy-900 group-hover:text-primary-600 transition-colors line-clamp-2 mb-2">
                        {ev.judul}
                      </h3>
                      <p className="text-xs text-gray-500 flex items-center gap-1 mb-1">
                        <Clock size={12} className="text-amber-500 shrink-0" /> {formatEventDate(ev.tanggal, isEn)}
                      </p>
                      <p className="text-xs text-gray-500 flex items-center gap-1">
                        <MapPin size={12} className="text-red-500 shrink-0" /> {lokasiDisplay}
                      </p>
                    </div>
                  </div>
                  {preview && (
                    <p className="text-sm text-gray-600 mt-3 line-clamp-3 leading-relaxed">{preview}</p>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 text-xs text-gray-400">
                    <MapPin size={13} /> {lokasiDisplay}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-primary-600 group-hover:gap-1.5 transition-all">
                    <span>{isEn ? 'View Details' : 'Lihat Detail'}</span>
                    <ChevronRight size={14} />
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {selectedEvent && (
        <EventDetailModal
          item={selectedEvent}
          isEn={isEn}
          onClose={() => setSelectedEvent(null)}
        />
      )}
    </div>
  );
};

export default KalenderEvent;