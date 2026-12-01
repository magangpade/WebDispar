import useContentEffect from '../../../hooks/useContentEffect';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Eye, Home, ChevronLeft, ChevronRight, MapPin, X, ExternalLink, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../../services/api';
import PageHeader from '../../../components/PageHeader';
import { useLanguage } from '../../../context/LanguageContext';
import { KABUPATEN_MAP, slugify } from '../../../utils/translations';
import { htmlToPlainText, plainTextToHtml } from '../../../utils/sanitize';

const resolveDesaImage = (gambar) => {
  if (!gambar) return '/slider/Slider.jpg';
  return gambar.startsWith('http') || gambar.startsWith('/') ? gambar : `/uploads/${gambar}`;
};

const DesaDetailModal = ({ item, isEn, onClose }) => {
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

  const imgSrc = resolveDesaImage(item.gambar);
  const kabObj = KABUPATEN_MAP.find((k) => k.id === item.kabupaten);
  const kabDisplay = isEn && kabObj ? kabObj.en : item.kabupaten;
  const formattedHtml = plainTextToHtml(htmlToPlainText(item.deskripsi));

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
          <div className="relative h-64 sm:h-80 bg-slate-900 shrink-0 overflow-hidden">
            <img loading="lazy" decoding="async"
              src={imgSrc}
              alt={item.nama}
              onError={(e) => { e.currentTarget.src = '/slider/Slider.jpg'; }}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent pointer-events-none" />
            <div className="absolute top-4 left-4">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400 px-3.5 py-1 text-xs font-bold text-slate-950 shadow">
                <MapPin size={12} />
                {kabDisplay}
              </span>
            </div>
            <div className="absolute top-4 right-4 flex items-center gap-2">
              <a
                href={imgSrc}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/45 hover:bg-black/65 text-white text-xs font-semibold backdrop-blur-sm transition-colors"
              >
                <ExternalLink size={13} />
                <span className="hidden sm:inline">{isEn ? 'Full Image' : 'Gambar Penuh'}</span>
              </a>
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
              <h2 className="text-xl sm:text-2xl font-extrabold leading-snug drop-shadow">{item.nama}</h2>
              <div className="mt-1.5 flex items-center gap-4 text-xs text-white/80">
                <span className="inline-flex items-center gap-1">
                  <Eye size={13} /> {item.dilihat || 0} {isEn ? 'views' : 'dilihat'}
                </span>
              </div>
            </div>
          </div>

          <div className="p-6 sm:p-7 overflow-y-auto flex-1">
            {formattedHtml ? (
              <div
                className="prose prose-sm sm:prose-base max-w-none text-slate-700 leading-relaxed space-y-3"
                dangerouslySetInnerHTML={{ __html: formattedHtml }}
              />
            ) : (
              <p className="text-sm text-slate-500">
                {isEn ? 'Detailed description is not available yet.' : 'Deskripsi lengkap desa wisata ini belum tersedia.'}
              </p>
            )}
          </div>

          <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-3 shrink-0">
            <Link
              to={`/info-pariwisata/destinasi/desa-wisata/detail/${item.id}`}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-primary-600 hover:text-primary-700 hover:gap-2.5 transition-all"
            >
              {isEn ? 'Full Detail Page' : 'Lihat Halaman Detail'} <ArrowRight size={14} />
            </Link>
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

const DesaWisata = () => {
  const { language } = useLanguage();
  const isEn = language === 'EN';
  const { kabupaten: paramKabupaten } = useParams();

  const [data, setData] = useState([]);
  const [selected, setSelected] = useState('Semua');
  const [selectedItem, setSelectedItem] = useState(null);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const ITEMS_PER_PAGE = 9;

  // Sync selected with route parameter if available
  useEffect(() => {
    if (paramKabupaten) {
      const match = KABUPATEN_MAP.find(
        (k) => k.slug === paramKabupaten.toLowerCase() || slugify(k.id) === paramKabupaten.toLowerCase()
      );
      if (match) {
        setSelected(match.id);
      }
    }
  }, [paramKabupaten]);

  useContentEffect(() => {
    setLoading(true);
    setPage(1);
    const url = selected === 'Semua'
      ? '/info-pariwisata/desa-wisata'
      : `/info-pariwisata/desa-wisata?kabupaten=${encodeURIComponent(selected)}`;
    api.get(url)
      .then((res) => setData(res.data || []))
      .catch(() => setData([]))
      .finally(() => setLoading(false));
  }, [selected]);

  const totalPages = Math.max(1, Math.ceil(data.length / ITEMS_PER_PAGE));
  const pagedData = data.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

  const selectedObj = KABUPATEN_MAP.find((k) => k.id === selected);
  const selectedDisplay = isEn && selectedObj ? selectedObj.en : selected;

  return (
    <>
      <Helmet><title>{isEn ? 'Tourism Villages - Central Sulawesi Tourism Info' : 'Desa Wisata - Info Pariwisata Sulawesi Tengah'}</title></Helmet>

      <PageHeader
        badge="Pariwisata Berbasis Masyarakat"
        badgeIcon={Home}
        title="Desa Wisata"
        subtitle="Jelajahi potensi kearifan lokal, budaya otentik, dan pesona desa wisata Sulawesi Tengah"
        breadcrumbs={[
          { label: 'Info Pariwisata', path: '/info-pariwisata/destinasi/daya-tarik-wisata' },
          { label: 'Destinasi' },
          { label: 'Desa Wisata' }
        ]}
      />

      <section className="py-12 lg:py-16">
        <div className="container-custom">
          {/* Filter */}
          <div data-tour="desa-filter" className="flex flex-wrap gap-2 mb-10">
            <button
              onClick={() => setSelected('Semua')}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                selected === 'Semua' ? 'bg-primary-600 text-white shadow-lg' : 'bg-white text-navy-700 border border-gray-200 hover:border-primary-400'
              }`}
            >
              {isEn ? 'All Regions' : 'Semua Wilayah'}
            </button>
            {KABUPATEN_MAP.map((kab) => (
              <button
                key={kab.id}
                onClick={() => setSelected(kab.id)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  selected === kab.id ? 'bg-primary-600 text-white shadow-lg' : 'bg-white text-navy-700 border border-gray-200 hover:border-primary-400'
                }`}
              >
                {isEn ? kab.en : kab.id}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => <div key={i} className="skeleton h-72 rounded-xl" />)}
            </div>
          ) : data.length === 0 ? (
            <div className="text-center py-20 text-gray-400 card">
              <Home size={48} className="mx-auto mb-4 opacity-30" />
              <p>
                {isEn
                  ? `No tourism village data available for ${selectedDisplay}`
                  : `Belum ada data desa wisata untuk ${selectedDisplay}`}
              </p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {pagedData.map((item, idx) => {
                const kabObj = KABUPATEN_MAP.find((k) => k.id === item.kabupaten);
                const kabDisplay = isEn && kabObj ? kabObj.en : item.kabupaten;

                return (
                  <motion.div
                    key={item.id || idx}
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelectedItem(item)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedItem(item);
                      }
                    }}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: idx * 0.06 }}
                    className="card group flex flex-col cursor-pointer hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
                  >
                    <div className="relative overflow-hidden h-52 shrink-0">
                      <img
                        src={resolveDesaImage(item.gambar)}
                        alt={item.nama}
                        loading="lazy"
                        decoding="async"
                        onError={(e) => {
                          e.currentTarget.src = '/slider/Slider.jpg';
                        }}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                      />
                      <div className="absolute top-4 left-4 bg-amber-400 text-slate-900 text-xs font-bold px-3 py-1 rounded-full shadow">
                        {kabDisplay}
                      </div>
                    </div>
                    <div className="p-5 flex-1 flex flex-col">
                      <h3 className="font-bold text-navy-900 text-lg mb-2 line-clamp-2 group-hover:text-primary-600 transition-colors">{item.nama}</h3>
                      <p className="text-sm text-gray-600 line-clamp-3 mb-4">
                        {htmlToPlainText(item.deskripsi).replace(/\s+/g, ' ').trim() || (isEn ? 'Description not available.' : 'Deskripsi belum tersedia.')}
                      </p>
                      <div className="mt-auto flex items-center justify-between pt-2 border-t border-slate-100">
                        <span className="inline-flex items-center gap-1 text-xs text-gray-400">
                          <Eye size={14} /> {item.dilihat || 0} {isEn ? 'views' : 'dilihat'}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-primary-600 group-hover:gap-1.5 transition-all">
                          <span>{isEn ? 'View Details' : 'Lihat Detail'}</span>
                          <ChevronRight size={14} />
                        </span>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
              </div>
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-10">
                  <button
                    type="button"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="w-9 h-9 rounded-lg border border-gray-200 flex items-center justify-center hover:bg-amber-50 disabled:opacity-40 transition-colors cursor-pointer"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <span className="text-xs font-semibold text-gray-600 px-3">
                    {page} / {totalPages}
                  </span>
                  <button
                    type="button"
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="w-9 h-9 rounded-lg border border-gray-200 flex items-center justify-center hover:bg-amber-50 disabled:opacity-40 transition-colors cursor-pointer"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {selectedItem && (
        <DesaDetailModal
          item={selectedItem}
          isEn={isEn}
          onClose={() => setSelectedItem(null)}
        />
      )}
    </>
  );
};

export default DesaWisata;
