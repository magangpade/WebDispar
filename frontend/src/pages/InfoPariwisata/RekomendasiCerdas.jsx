import { useEffect, useState } from 'react';
import { Search, MapPin, ChevronRight, X } from 'lucide-react';
import PageHeader from '../../components/PageHeader';
import api from '../../services/api';
import { getImageSrc } from '../../utils/imageHelper';
import { KABUPATEN_MAP } from '../../utils/translations';

const MINAT_OPTIONS = [
  'Bahari & Pantai',
  'Alam & Air Terjun',
  'Budaya & Megalitikum',
  'Desa Wisata & Ekraf',
  'Kuliner & Rekreasi Kota',
];

const QUICK_PROMPTS = [
  'Snorkeling, terumbu karang, dan pantai pulau jernih',
  'Air terjun sejuk dan danau pegunungan yang tenang',
  'Patung megalit prasejarah, budaya, dan monumen sejarah',
  'Desa wisata tenun, kerajinan lokal, dan homestay',
];

export default function RekomendasiCerdas({ language = 'ID' }) {
  const isEn = language === 'EN';
  const [query, setQuery] = useState('');
  const [selectedMinat, setSelectedMinat] = useState([]);
  const [kabupaten, setKabupaten] = useState('Semua');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [selectedDetail, setSelectedDetail] = useState(null);

  const fetchRecommendations = async (overrideParams = null) => {
    setLoading(true);
    setError('');
    try {
      const payload = overrideParams || {
        query,
        minat: selectedMinat,
        kabupaten,
        limit: 6,
      };
      const res = await api.post('/ai/rekomendasi', payload);
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal memuat rekomendasi destinasi.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecommendations({ query: '', minat: [], kabupaten: 'Semua', limit: 6 });
  }, []);

  const toggleMinat = (tag) => {
    setSelectedMinat((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    fetchRecommendations();
  };

  const handleQuickPrompt = (text) => {
    setQuery(text);
    fetchRecommendations({ query: text, minat: selectedMinat, kabupaten, limit: 6 });
  };

  const hasActiveQuery = Boolean(
    (result?.query && result.query.trim()) ||
    (result?.minat && result.minat.length > 0) ||
    (result?.kabupaten && result.kabupaten !== 'Semua')
  );

  return (
    <div className="min-h-screen bg-slate-50 pb-16">
      <PageHeader
        title={isEn ? 'Destination Recommendations' : 'Rekomendasi Destinasi Wisata'}
        subtitle={
          isEn
            ? 'Find Central Sulawesi destinations that best match your travel interests.'
            : 'Temukan destinasi Sulawesi Tengah yang paling sesuai dengan minat perjalanan Anda.'
        }
        breadcrumbs={[
          { label: 'Info Pariwisata' },
          { label: isEn ? 'Recommendations' : 'Rekomendasi Wisata' },
        ]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 relative z-10">
        {/* Form Pencarian & Preferensi — Bersih & Minimalis */}
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 sm:p-6 mb-8"
        >
          <div className="mb-4">
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              {isEn ? 'Find Your Ideal Destination' : 'Cari Destinasi Sesuai Minat Anda'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {isEn
                ? 'Type what kind of trip you want or choose interest categories below.'
                : 'Ketik suasana liburan yang diinginkan atau pilih kategori minat di bawah ini.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 mb-4">
            <div className="md:col-span-7 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  isEn
                    ? 'e.g. snorkeling beach, waterfall, megalith heritage...'
                    : 'Contoh: pantai jernih untuk snorkeling, air terjun sejuk, patung megalit...'
                }
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-slate-400 outline-none text-sm text-slate-800 transition"
              />
            </div>

            <div className="md:col-span-3 relative">
              <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={kabupaten}
                onChange={(e) => setKabupaten(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-slate-400 outline-none text-sm text-slate-800 transition"
              >
                <option value="Semua">{isEn ? 'All Regencies / Cities' : 'Semua Kabupaten / Kota'}</option>
                {KABUPATEN_MAP.map((k) => (
                  <option key={k.slug} value={k.id}>
                    {isEn ? k.en : k.id}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm transition disabled:opacity-60 cursor-pointer"
              >
                {loading ? 'Mencari...' : isEn ? 'Search' : 'Cari Wisata'}
              </button>
            </div>
          </div>

          {/* Minat Kategori — Netral & Rapi */}
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="text-xs font-semibold text-slate-500 mr-1">
              {isEn ? 'Categories:' : 'Minat:'}
            </span>
            {MINAT_OPTIONS.map((tag) => {
              const active = selectedMinat.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleMinat(tag)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition cursor-pointer ${
                    active
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400 hover:text-slate-900'
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>

          {/* Contoh Pencarian Cepat */}
          <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-semibold text-slate-400">
              {isEn ? 'Popular:' : 'Contoh:'}
            </span>
            {QUICK_PROMPTS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => handleQuickPrompt(p)}
                className="text-xs px-2.5 py-1 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200/70 transition cursor-pointer"
              >
                {p}
              </button>
            ))}
          </div>
        </form>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}

        {/* Heading Ringkas */}
        {result && (
          <div className="mb-5">
            <h3 className="text-lg font-bold text-slate-900">
              {hasActiveQuery
                ? `Rekomendasi Paling Sesuai (${result.rekomendasi?.length || 0} Destinasi)`
                : 'Destinasi Pilihan Sulawesi Tengah'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Klik kartu destinasi untuk melihat foto penuh, detail lengkap, dan alasan kesesuaiannya.
            </p>
          </div>
        )}

        {/* Grid Kartu Bersih (Tanpa Kotak Alasan & Tanpa Warna Ramai) */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="bg-white rounded-2xl border border-slate-200 overflow-hidden animate-pulse">
                <div className="h-52 bg-slate-200" />
                <div className="p-5 space-y-3">
                  <div className="h-4 bg-slate-200 rounded w-3/4" />
                  <div className="h-3 bg-slate-100 rounded w-full" />
                  <div className="h-3 bg-slate-100 rounded w-5/6" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {(result?.rekomendasi || []).map((item) => (
              <article
                key={`${item.tipe}-${item.id}`}
                onClick={() => setSelectedDetail(item)}
                className="group bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 overflow-hidden flex flex-col cursor-pointer"
              >
                <div className="relative h-52 bg-slate-100 overflow-hidden">
                  <img loading="lazy" decoding="async"
                    src={getImageSrc(item.gambar)}
                    alt={item.nama}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={(e) => {
                      e.currentTarget.src = '/images/admin/kepulauan-togian.jpg';
                    }}
                  />
                  <div className="absolute top-3.5 left-3.5 rounded-full bg-amber-400 px-3 py-1 text-xs font-bold text-slate-900 shadow-sm">
                    {item.kabupaten}
                  </div>
                  {hasActiveQuery && (
                    <div className="absolute top-3.5 right-3.5 rounded-full bg-slate-900/80 backdrop-blur-sm px-2.5 py-1 text-xs font-semibold text-white">
                      {item.skor_persen}% Cocok
                    </div>
                  )}
                </div>

                <div className="p-5 flex-1 flex flex-col">
                  <h4 className="text-base font-bold text-slate-900 group-hover:text-indigo-700 transition mb-2 line-clamp-2">
                    {item.nama}
                  </h4>

                  <p className="text-sm text-slate-600 line-clamp-3 mb-4 flex-1 leading-relaxed">
                    {item.deskripsi || 'Deskripsi destinasi pariwisata Sulawesi Tengah.'}
                  </p>

                  <div className="mt-auto flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
                    <span className="text-slate-400 font-medium">{item.tipe}</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-slate-800 group-hover:text-indigo-700 transition">
                      <span>{isEn ? 'View Details' : 'Lihat Detail'}</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Modal Detail Destinasi (Kategori & Alasan Rekomendasi hanya muncul di sini saat diklik) */}
      {selectedDetail && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedDetail(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-2xl w-full max-h-[88vh] overflow-y-auto shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-64 bg-slate-100">
              <img loading="lazy" decoding="async"
                src={getImageSrc(selectedDetail.gambar)}
                alt={selectedDetail.nama}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setSelectedDetail(null)}
                className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/95 hover:bg-white text-slate-800 flex items-center justify-center shadow cursor-pointer"
                aria-label="Tutup detail"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="absolute bottom-4 left-4 flex flex-wrap gap-2">
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-400 text-slate-900 shadow-sm">
                  {selectedDetail.kabupaten}
                </span>
                {hasActiveQuery && (
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-900/85 text-white">
                    {selectedDetail.skor_persen}% Cocok dengan Minat Anda
                  </span>
                )}
              </div>
            </div>
            <div className="p-6">
              <div className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
                {selectedDetail.tipe}
              </div>
              <h3 className="text-xl font-bold text-slate-900 mt-1 mb-3">
                {selectedDetail.nama}
              </h3>

              {selectedDetail.tags?.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {selectedDetail.tags.map((t) => (
                    <span
                      key={t}
                      className="text-xs font-medium px-2.5 py-1 rounded-full bg-slate-100 text-slate-700"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              )}

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-700 mb-4">
                <strong className="text-slate-900">Alasan Rekomendasi:</strong> {selectedDetail.alasan}
              </div>

              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                {selectedDetail.deskripsi || 'Deskripsi belum tersedia.'}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
