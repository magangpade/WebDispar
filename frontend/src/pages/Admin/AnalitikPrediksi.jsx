import { useCallback, useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ComposedChart,
  Line,
  Legend,
} from 'recharts';
import {
  BarChart3,
  MapPin,
  MessageSquare,
  TrendingUp,
  Lightbulb,
  Send,
  CheckCircle2,
  AlertTriangle,
  Info,
  RefreshCw,
} from 'lucide-react';
import api from '../../services/api';
import { AdminLayout, AdminPageShell } from './components/AdminUI';

const TIER_COLORS = {
  unggulan: '#10b981',
  berkembang: '#3b82f6',
  prioritas: '#f59e0b',
};

const TIER_BADGE = {
  unggulan: { bg: 'rgba(16, 185, 129, 0.14)', color: '#047857', label: 'Wilayah Unggulan' },
  berkembang: { bg: 'rgba(59, 130, 246, 0.14)', color: '#1d4ed8', label: 'Wilayah Berkembang' },
  prioritas: { bg: 'rgba(245, 158, 11, 0.16)', color: '#b45309', label: 'Perlu Dorongan Promosi' },
};

const SENTIMENT_STYLE = {
  Positif: { bg: 'rgba(16, 185, 129, 0.14)', color: '#047857', label: 'Apresiasi / Positif', icon: CheckCircle2 },
  Netral: { bg: 'rgba(37, 99, 235, 0.12)', color: '#1d4ed8', label: 'Pertanyaan / Umum', icon: Info },
  'Keluhan Prioritas': { bg: 'rgba(220, 38, 38, 0.13)', color: '#b91c1c', label: 'Keluhan Prioritas', icon: AlertTriangle },
};

const fmtNum = (n) => Number(n || 0).toLocaleString('id-ID');

export default function AdminAnalitikPrediksi() {
  const [activeTab, setActiveTab] = useState('wilayah');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Uji Analisis Pesan Masyarakat
  const [sampleText, setSampleText] = useState(
    'Informasi wisata Kepulauan Togean sangat lengkap dan membantu rencana liburan keluarga kami.'
  );
  const [sentResult, setSentResult] = useState(null);
  const [sentLoading, setSentLoading] = useState(false);

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/ai/analytics-summary');
      setData(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal memuat data analitik pariwisata.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  const runLiveSentiment = async (e) => {
    e.preventDefault();
    if (!sampleText.trim()) return;
    setSentLoading(true);
    try {
      const res = await api.post('/ai/sentimen', { text: sampleText });
      setSentResult(res.data);
    } catch (err) {
      setSentResult({ error: err.response?.data?.message || 'Gagal menganalisis pesan.' });
    } finally {
      setSentLoading(false);
    }
  };

  const dm = data?.data_mining;
  const minYear = dm?.forecasting?.min_year || 2022;
  const baseYear = dm?.forecasting?.base_year || 2025;
  const forecastYear = dm?.forecasting?.forecast_year || baseYear + 1;
  const hunianYear = dm?.korelasi_hunian?.tahun || baseYear;

  const kabSorted = [...(dm?.clustering?.kabupaten || [])].sort(
    (a, b) => b.skor_komposit - a.skor_komposit
  );

  const countUnggulan = kabSorted.filter((k) => k.klaster_tier === 'unggulan').length;
  const countPrioritas = kabSorted.filter((k) => k.klaster_tier === 'prioritas').length;

  const histRows = dm?.forecasting?.historical_base_year || dm?.forecasting?.historical_2025 || [];
  const fcRows = dm?.forecasting?.forecast_next_year || dm?.forecasting?.forecast_2026 || [];

  const forecastCompare = fcRows.map((f, idx) => {
    const hBase = histRows[idx];
    return {
      bulan: f.bulan.slice(0, 3),
      wisnus_base: hBase?.domestik || 0,
      wisnus_next: f.domestik_pred,
      wisman_base: hBase?.mancanegara || 0,
      wisman_next: f.mancanegara_pred,
    };
  });

  const totalBase = dm?.forecasting?.yearly_summary?.find((y) => y.tahun === baseYear);
  const totalForecast = dm?.forecasting?.yearly_summary?.find((y) => y.tahun === forecastYear);
  const growthPct = totalBase?.total_domestik
    ? (((totalForecast?.total_domestik - totalBase.total_domestik) / totalBase.total_domestik) * 100).toFixed(1)
    : '0.0';

  return (
    <AdminLayout>
      <AdminPageShell
        title="Analitik & Proyeksi Pariwisata"
        subtitle={`Dihitung otomatis dari data terbaru — pemetaan 13 kabupaten/kota, perkiraan kunjungan tahun ${forecastYear}, serta penyaringan pesan masyarakat.`}
        action={
          <button
            type="button"
            onClick={loadAnalytics}
            disabled={loading}
            className="admin-btn admin-btn-ghost admin-btn-sm"
          >
            <RefreshCw className={`ic-sm ${loading ? 'animate-spin' : ''}`} />
            <span>Perbarui Hitungan</span>
          </button>
        }
      >
        {/* Sub-tab navigasi dinamis mengikuti tahun terbaru di database */}
        <div className="flex flex-wrap gap-2 mb-5">
          {[
            { id: 'wilayah', label: 'Pemetaan 13 Kabupaten/Kota', icon: MapPin },
            { id: 'proyeksi', label: `Proyeksi Wisatawan ${forecastYear}`, icon: TrendingUp },
            { id: 'pesan', label: 'Analisis Pesan Masyarakat', icon: MessageSquare },
          ].map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition cursor-pointer ${
                  active
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                <Icon className="w-4 h-4" />
                {t.label}
              </button>
            );
          })}
        </div>

        {loading && (
          <div className="admin-card p-8 text-center text-sm text-slate-500">
            Menghitung analitik & proyeksi terbaru dari data pariwisata...
          </div>
        )}

        {error && !loading && (
          <div className="admin-card p-5 text-sm text-red-600 bg-red-50 border border-red-200">
            {error}
          </div>
        )}

        {!loading && dm && (
          <>
            {/* KPI Summary Row — Otomatis berubah mengikuti data & tahun terbaru */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <div className="admin-card p-4">
                <div className="text-xs font-semibold text-slate-500 mb-1">Pemetaan Wilayah Wisata</div>
                <div className="text-2xl font-extrabold text-emerald-600">
                  {countUnggulan} Unggulan
                </div>
                <div className="text-[11px] text-slate-500 mt-1">
                  Dari 13 Kab/Kota • {countPrioritas} wilayah prioritas promosi
                </div>
              </div>

              <div className="admin-card p-4">
                <div className="text-xs font-semibold text-slate-500 mb-1">Perkiraan Wisnus {forecastYear}</div>
                <div className="text-2xl font-extrabold text-indigo-700">
                  {fmtNum(totalForecast?.total_domestik)}
                </div>
                <div className="text-[11px] text-slate-500 mt-1">
                  Estimasi {Number(growthPct) >= 0 ? `+${growthPct}%` : `${growthPct}%`} dibanding {baseYear}
                </div>
              </div>

              <div className="admin-card p-4">
                <div className="text-xs font-semibold text-slate-500 mb-1">Perkiraan Wisman {forecastYear}</div>
                <div className="text-2xl font-extrabold text-purple-700">
                  {fmtNum(totalForecast?.total_mancanegara)}
                </div>
                <div className="text-[11px] text-slate-500 mt-1">
                  Realisasi {baseYear}: {fmtNum(totalBase?.total_mancanegara)} kunjungan
                </div>
              </div>

              <div className="admin-card p-4">
                <div className="text-xs font-semibold text-slate-500 mb-1">Bulan Puncak Kunjungan</div>
                <div className="text-lg font-extrabold text-amber-600 leading-snug mt-0.5">
                  {(dm.forecasting?.peak_season_months || []).join(', ')}
                </div>
                <div className="text-[11px] text-slate-500 mt-1">
                  Rata-rata TPK Hotel {hunianYear}: {dm.korelasi_hunian?.avg_tpk_bintang ?? 0}%
                </div>
              </div>
            </div>

            {/* TAB 1: PEMETAAN 13 KABUPATEN/KOTA */}
            {activeTab === 'wilayah' && (
              <div className="space-y-6">
                <div className="admin-card p-5">
                  <h3 className="text-base font-bold text-slate-900 mb-1">
                    Peringkat Kesiapan & Kelengkapan Data Pariwisata per Wilayah
                  </h3>
                  <p className="text-xs text-slate-500 mb-4">
                    Dihitung otomatis secara langsung dari data terbaru: Daya Tarik Wisata, Desa Wisata, Paket Wisata, Agenda Event, publikasi berita, dan ragam daya tarik tiap daerah.
                  </p>
                  <div className="h-80 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={kabSorted.map((k) => ({
                          ...k,
                          short: k.kabupaten.replace('Kabupaten ', 'Kab. '),
                        }))}
                        margin={{ top: 10, right: 20, left: 0, bottom: 55 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis dataKey="short" angle={-28} textAnchor="end" interval={0} tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip
                          formatter={(v) => [v, 'Indeks Kesiapan']}
                          labelFormatter={(lbl) => `Wilayah: ${lbl}`}
                        />
                        <Bar dataKey="skor_komposit" radius={[6, 6, 0, 0]}>
                          {kabSorted.map((entry) => (
                            <Cell key={entry.kabupaten} fill={TIER_COLORS[entry.klaster_tier] || '#64748b'} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Tabel Detail 13 Kabupaten */}
                <div className="admin-card p-5 overflow-x-auto">
                  <h3 className="text-base font-bold text-slate-900 mb-3">
                    Rekapitulasi Potensi & Kategori 13 Kabupaten/Kota
                  </h3>
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Kabupaten / Kota</th>
                        <th>DTW</th>
                        <th>Desa Wisata</th>
                        <th>Paket</th>
                        <th>Event</th>
                        <th>Berita</th>
                        <th>Ragam Wisata</th>
                        <th>Indeks</th>
                        <th>Kategori Wilayah</th>
                      </tr>
                    </thead>
                    <tbody>
                      {kabSorted.map((r) => {
                        const badge = TIER_BADGE[r.klaster_tier] || TIER_BADGE.berkembang;
                        return (
                          <tr key={r.kabupaten}>
                            <td className="font-semibold text-slate-800">{r.kabupaten}</td>
                            <td>{r.jumlah_dtw}</td>
                            <td>{r.jumlah_desa_wisata}</td>
                            <td>{r.jumlah_paket}</td>
                            <td>{r.jumlah_event}</td>
                            <td>{r.eksposur_berita}</td>
                            <td>{r.keragaman_atraksi}/5</td>
                            <td className="font-bold">{r.skor_komposit}</td>
                            <td>
                              <span
                                className="px-2.5 py-1 rounded-full text-xs font-bold inline-block"
                                style={{ background: badge.bg, color: badge.color }}
                              >
                                {badge.label}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Rekomendasi Kebijakan */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {(dm.operational_insights || []).map((ins) => (
                    <div key={ins.judul} className="admin-card p-4 border-l-4 border-indigo-600">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-700 mb-1">
                        <Lightbulb className="w-4 h-4" />
                        {ins.kategori}
                      </div>
                      <h4 className="text-sm font-bold text-slate-900 mb-1.5">{ins.judul}</h4>
                      <p className="text-xs text-slate-600 leading-relaxed">{ins.deskripsi}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 2: PROYEKSI WISATAWAN TAHUN BERIKUTNYA */}
            {activeTab === 'proyeksi' && (
              <div className="space-y-6">
                <div className="admin-card p-5">
                  <div className="mb-4">
                    <h3 className="text-base font-bold text-slate-900">
                      Perbandingan Kunjungan {baseYear} vs Perkiraan {forecastYear} (Wisatawan Nusantara)
                    </h3>
                    <p className="text-xs text-slate-500">
                      Otomatis menyesuaikan setiap kali data Statistik Kunjungan tahun baru ditambahkan (basis data {minYear}–{baseYear}) • Bulan teramai:{' '}
                      <strong>{(dm.forecasting?.peak_season_months || []).join(', ')}</strong> • Bulan perlu stimulasi event:{' '}
                      <strong>{(dm.forecasting?.low_season_months || []).join(', ')}</strong>
                    </p>
                  </div>
                  <div className="h-80 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <ComposedChart data={forecastCompare} margin={{ top: 10, right: 20, left: 10, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis dataKey="bulan" tick={{ fontSize: 11 }} />
                        <YAxis tickFormatter={(v) => `${(v / 1e6).toFixed(1)}Jt`} tick={{ fontSize: 11 }} />
                        <Tooltip formatter={(v) => fmtNum(v)} />
                        <Legend />
                        <Bar dataKey="wisnus_base" name={`Realisasi ${baseYear}`} fill="#94a3b8" radius={[5, 5, 0, 0]} />
                        <Line
                          type="monotone"
                          dataKey="wisnus_next"
                          name={`Perkiraan ${forecastYear}`}
                          stroke="#4f46e5"
                          strokeWidth={3}
                          dot={{ r: 4 }}
                        />
                      </ComposedChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Tabel Perkiraan Bulanan Dinamis */}
                <div className="admin-card p-5 overflow-x-auto">
                  <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-indigo-600" />
                    Tabel Estimasi Kunjungan Wisatawan Bulanan Tahun {forecastYear}
                  </h3>
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Bulan</th>
                        <th>Realisasi Wisnus {baseYear}</th>
                        <th>Perkiraan Wisnus {forecastYear}</th>
                        <th>Realisasi Wisman {baseYear}</th>
                        <th>Perkiraan Wisman {forecastYear}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {fcRows.map((f, idx) => {
                        const hBase = histRows[idx];
                        return (
                          <tr key={f.bulan}>
                            <td className="font-semibold">{f.bulan}</td>
                            <td>{fmtNum(hBase?.domestik)}</td>
                            <td className="font-bold text-indigo-700">{fmtNum(f.domestik_pred)}</td>
                            <td>{fmtNum(hBase?.mancanegara)}</td>
                            <td className="font-bold text-emerald-700">{fmtNum(f.mancanegara_pred)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB 3: ANALISIS PESAN MASYARAKAT */}
            {activeTab === 'pesan' && (
              <div className="space-y-6">
                <div className="admin-card p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <MessageSquare className="w-5 h-5 text-indigo-600" />
                    <div>
                      <h3 className="text-base font-bold text-slate-900">
                        Simulasi Penyaringan Otomatis Pesan & Masukan Masyarakat
                      </h3>
                      <p className="text-xs text-slate-500">
                        Ketik contoh pesan, pertanyaan, atau keluhan untuk melihat bagaimana sistem otomatis mengelompokkan prioritas tindak lanjut bagi admin.
                      </p>
                    </div>
                  </div>
                  <form onSubmit={runLiveSentiment} className="space-y-3">
                    <textarea
                      rows={3}
                      value={sampleText}
                      onChange={(e) => setSampleText(e.target.value)}
                      className="w-full p-3 rounded-xl border border-slate-200 text-sm focus:border-indigo-500 outline-none"
                      placeholder="Masukkan contoh pesan, pertanyaan, atau keluhan masyarakat..."
                    />
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="submit"
                        disabled={sentLoading}
                        className="admin-btn admin-btn-primary"
                      >
                        <Send className="ic-sm" />
                        <span>{sentLoading ? 'Memproses...' : 'Cek Kategori Pesan'}</span>
                      </button>
                      {[
                        'Link PDF data hunian rusak dan permohonan saya belum dibalas dua minggu.',
                        `Mohon informasi jadwal Festival Danau Poso ${forecastYear} dan prosedur permohonan data.`,
                        'Website pariwisata Sulteng sangat bagus, info destinasi lengkap dan membantu!',
                      ].map((ex, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => setSampleText(ex)}
                          className="text-xs px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-indigo-50 text-slate-600 hover:text-indigo-700 cursor-pointer"
                        >
                          Contoh {i + 1}
                        </button>
                      ))}
                    </div>
                  </form>

                  {sentResult && !sentResult.error && (
                    <div className="mt-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
                      {(() => {
                        const st = SENTIMENT_STYLE[sentResult.label] || SENTIMENT_STYLE.Netral;
                        const Icon = st.icon;
                        return (
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-2.5">
                              <span
                                className="px-3 py-1.5 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5"
                                style={{ background: st.bg, color: st.color }}
                              >
                                <Icon className="w-4 h-4" />
                                {st.label} (Keyakinan {sentResult.confidence}%)
                              </span>
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </AdminPageShell>
    </AdminLayout>
  );
}
