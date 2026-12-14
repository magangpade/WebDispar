import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Home,
  RotateCcw,
  Search,
  Send,
  X,
} from 'lucide-react';
import api from '../../services/api';

const SKM_LAYANAN_LIST = [
  {
    slug: 'kepegawaian',
    judul: 'Layanan Kepegawaian dan Persuratan',
    subjudul: 'Penyediaan Akses Informasi Kepegawaian',
  },
  {
    slug: 'hki',
    judul: 'Survey Fasilitasi Pendaftaran Hak Kekayaan Intelektual',
    subjudul: 'Fasilitasi Pendaftaran Hak Kekayaan Intelektual',
  },
  {
    slug: 'pusat-informasi',
    judul: 'Survey Penyelenggaraan Pusat Informasi Pariwisata',
    subjudul: 'Penyelenggaraan Pusat Informasi Pariwisata',
  },
  {
    slug: 'jodjokodi',
    judul: 'survei penyewaan gedung Jodjokodi convention centre',
    subjudul: 'Penyewaan Gedung Kesenian',
  },
];

const PENDIDIKAN_OPTIONS = [
  'Tidak Sekolah',
  'SD/Sederajat',
  'SMP/Sederajat',
  'SMA/Sederajat',
  'D1/D2/D3',
  'D4/S1',
  'S2',
  'S3',
];

const PEKERJAAN_OPTIONS = [
  'ASN (PNS/PPPK)',
  'TNI/POLRI',
  'SWASTA',
  'WIRASWASTA',
  'Ibu Rumah Tangga',
  'Pelajar/Mahasiswa',
  'Petani/Nelayan',
  'Pekerja Lepas/Freelance',
  'Pensiunan',
  'Tidak Bekerja',
  'Lain-lain',
];

const DISABILITAS_TYPES = [
  'Disabilitas Fisik',
  'Disabilitas Intelektual',
  'Disabilitas Mental',
  'Disabilitas Sensory',
];

const LIKERT_OPTIONS = [
  { value: 1, label: 'Sangat tidak setuju' },
  { value: 2, label: 'Tidak Setuju' },
  { value: 3, label: 'Setuju' },
  { value: 4, label: 'Sangat setuju' },
];

// Bagian 3 sampai Bagian 16 (100% sesuai skm.go.id untuk keempat survei Dispar Sulteng)
const LIKERT_SECTIONS = [
  {
    step: 3,
    badge: 'Persyaratan',
    heading: 'Bagian Persyaratan',
    questions: [
      { key: 'u1_1', text: 'Informasi pelayanan tersedia melalui media elektronik maupun nonelektronik' },
      { key: 'u1_2', text: 'Persyaratan yang diminta sesuai dengan yang diinformasikan' },
    ],
  },
  {
    step: 4,
    badge: 'Sistem, Mekanisme, dan Prosedur',
    heading: 'Bagian Sistem, Mekanisme, dan Prosedur',
    questions: [
      { key: 'u2_1', text: 'Standar dan prosedur layanan diinformasikan dengan jelas' },
      { key: 'u2_2', text: 'Prosedur/Alur layanan mudah dipahami dan dilakukan' },
    ],
  },
  {
    step: 5,
    badge: 'Waktu Penyelesaian',
    heading: 'Bagian Waktu Penyelesaian',
    questions: [
      { key: 'u3_1', text: 'Jangka waktu layanan sesuai dengan yang diinformasikan' },
    ],
  },
  {
    step: 6,
    badge: 'Biaya/Tarif',
    heading: 'Bagian Biaya/Tarif',
    questions: [
      { key: 'u4_1', text: 'Biaya layanan sesuai dengan yang diinformasikan' },
    ],
  },
  {
    step: 7,
    badge: 'Produk Spesifikasi jenis pelayanan',
    heading: 'Bagian Produk Spesifikasi Jenis Pelayanan',
    questions: [
      { key: 'u5_1', text: 'Produk layanan yang diterima sesuai dengan yang dipublikasikan' },
    ],
  },
  {
    step: 8,
    badge: 'Kompetensi pelaksana',
    heading: 'Bagian Kompetensi Pelaksana',
    questions: [
      {
        key: 'u6_1',
        text: 'Aplikasi sistem pelayanan merespon kebutuhan dengan cepat (membuka halaman, konten, pencarian informasi, unduh/unggah)',
      },
      { key: 'u6_2', text: 'Petugas merespon kebutuhan dengan cepat' },
    ],
  },
  {
    step: 9,
    badge: 'Perilaku pelaksana',
    heading: 'Bagian Perilaku Pelaksana',
    questions: [
      { key: 'u7_1', text: 'Fitur pada aplikasi sistem layanan mudah digunakan' },
      { key: 'u7_2', text: 'Petugas melayani saya dengan ramah' },
    ],
  },
  {
    step: 10,
    badge: 'Penanganan Pengaduan, Saran dan Masukan',
    heading: 'Bagian Penanganan Pengaduan, Saran dan Masukan',
    questions: [
      { key: 'u8_1', text: 'Layanan konsultasi dan pengaduan mudah diakses' },
    ],
  },
  {
    step: 11,
    badge: 'Sarana dan Prasarana',
    heading: 'Bagian Sarana dan Prasarana',
    questions: [
      { key: 'u9_1', text: 'Sistem layanan online nyaman dan mudah digunakan' },
      { key: 'u9_2', text: 'Sarana prasarana nyaman dan mudah digunakan' },
    ],
  },
  {
    step: 12,
    badge: 'Diskriminasi Layanan',
    heading: 'Bagian Diskriminasi Layanan',
    questions: [
      { key: 'ipak_1', text: 'Saya dilayani secara adil tanpa diskriminasi' },
    ],
  },
  {
    step: 13,
    badge: 'Kecurangan Pelayanan',
    heading: 'Bagian Kecurangan Pelayanan',
    questions: [
      { key: 'ipak_2', text: 'Layanan diberikan sesuai prosedur tanpa adanya kecurangan' },
    ],
  },
  {
    step: 14,
    badge: 'Penerimaan Di Luar Ketentuan',
    heading: 'Bagian Penerimaan Di Luar Ketentuan',
    questions: [
      { key: 'ipak_3', text: 'Pelayanan diberikan tanpa imbalan uang, barang, atau fasilitas di luar aturan' },
    ],
  },
  {
    step: 15,
    badge: 'Pungutan Liar',
    heading: 'Bagian Pungutan Liar',
    questions: [
      { key: 'ipak_4', text: 'Tidak ada pungutan liar (pungli) dalam pelayanan' },
    ],
  },
  {
    step: 16,
    badge: 'Percaloan',
    heading: 'Bagian Percaloan',
    questions: [
      { key: 'ipak_5', text: 'Tidak ada percaloan/perantara tidak resmi dalam pelayanan' },
    ],
  },
];

const getBadgeLabel = (bagian) => {
  if (bagian === 1) return 'Judul Survei';
  if (bagian === 2) return 'Pembukaan Survei';
  if (bagian === 17) return 'Penutup';
  const found = LIKERT_SECTIONS.find((s) => s.step === bagian);
  return found ? found.badge : '';
};

const getTodayStr = () => new Date().toISOString().split('T')[0];

const createInitialForm = () => ({
  layanan_slug: '',
  tanggal_layanan: getTodayStr(),
  pendidikan: '',
  usia: '',
  pekerjaan: '',
  disabilitas: false,
  jenis_disabilitas: [],
  jawaban: {
    u1_1: 0, u1_2: 0,
    u2_1: 0, u2_2: 0,
    u3_1: 0,
    u4_1: 0,
    u5_1: 0,
    u6_1: 0, u6_2: 0,
    u7_1: 0, u7_2: 0,
    u8_1: 0,
    u9_1: 0, u9_2: 0,
    ipak_1: 0, ipak_2: 0, ipak_3: 0, ipak_4: 0, ipak_5: 0,
  },
  saran: '',
  kepercayaan_pusat: 0,
  kepercayaan_daerah: 0,
  setuju_data_pribadi: false,
  nama_responden: '',
  email_responden: '',
  telp_responden: '',
});

const SurveiSKM = () => {
  // bagian = 0 (pilih layanan dari 4 survei), 1..17 (Bagian 1 dari 17 .. Bagian 17 dari 17)
  const [bagian, setBagian] = useState(0);
  const [searchLayanan, setSearchLayanan] = useState('');
  const [form, setForm] = useState(createInitialForm);
  const [error, setError] = useState('');
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  const filteredLayanan = useMemo(() => {
    const q = searchLayanan.trim().toLowerCase();
    if (!q) return SKM_LAYANAN_LIST;
    return SKM_LAYANAN_LIST.filter(
      (item) => item.judul.toLowerCase().includes(q) || item.subjudul.toLowerCase().includes(q)
    );
  }, [searchLayanan]);

  const selectedLayanan = useMemo(
    () => SKM_LAYANAN_LIST.find((l) => l.slug === form.layanan_slug) || null,
    [form.layanan_slug]
  );

  const currentLikertSection = useMemo(
    () => LIKERT_SECTIONS.find((s) => s.step === bagian) || null,
    [bagian]
  );

  const handleReset = () => {
    setForm(createInitialForm());
    setSearchLayanan('');
    setBagian(0);
    setError('');
    setResult(null);
  };

  const handleSelectLayanan = (slug) => {
    setForm((prev) => ({ ...prev, layanan_slug: slug }));
    setError('');
    setBagian(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleDisabilitasType = (label) => {
    setForm((prev) => {
      const exists = prev.jenis_disabilitas.includes(label);
      return {
        ...prev,
        jenis_disabilitas: exists
          ? prev.jenis_disabilitas.filter((item) => item !== label)
          : [...prev.jenis_disabilitas, label],
      };
    });
  };

  const handleNext = () => {
    setError('');
    if (bagian === 2) {
      if (!form.tanggal_layanan) {
        setError('Tanggal wajib dipilih.');
        return;
      }
      if (!form.pendidikan) {
        setError('Pilih pendidikan terlebih dahulu.');
        return;
      }
      const usiaNum = Number(form.usia);
      if (!Number.isInteger(usiaNum) || usiaNum < 10 || usiaNum > 110) {
        setError('Usia wajib diisi dengan angka valid (10 - 110 tahun).');
        return;
      }
      if (!form.pekerjaan) {
        setError('Pilih pekerjaan terlebih dahulu.');
        return;
      }
    } else if (currentLikertSection) {
      const unanswered = currentLikertSection.questions.find((q) => !form.jawaban[q.key]);
      if (unanswered) {
        setError('Mohon pilih jawaban pada seluruh pertanyaan di bagian ini sebelum melanjutkan.');
        return;
      }
    }
    setBagian((prev) => Math.min(prev + 1, 17));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePrev = () => {
    setError('');
    setBagian((prev) => Math.max(prev - 1, 0));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleConsent = () => {
    if (form.setuju_data_pribadi) {
      setForm((p) => ({
        ...p,
        setuju_data_pribadi: false,
        nama_responden: '',
        email_responden: '',
        telp_responden: '',
      }));
    } else {
      setShowPrivacyModal(true);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.saran.trim()) {
      setError('Kritik dan Saran wajib diisi.');
      return;
    }
    if (!form.kepercayaan_pusat) {
      setError('Mohon pilih skala tingkat kepercayaan terhadap pemerintah pusat (1 - 10).');
      return;
    }
    if (!form.kepercayaan_daerah) {
      setError('Mohon pilih skala tingkat kepercayaan terhadap pemerintah daerah (1 - 10).');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/statistik/skm', {
        ...form,
        usia: Number(form.usia),
      });
      setResult(res.data);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal mengirim survei. Silakan coba lagi.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="min-h-screen bg-slate-50 pt-24 pb-16 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto">
        {/* Header Instansi (Sesuai tampilan resmi skm.go.id) */}
        <div className="text-center mb-6">
          <p className="text-sm font-semibold text-slate-600">Pemerintah Provinsi Sulawesi Tengah</p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-0.5">
            Dinas Pariwisata
          </h1>
          <p className="text-sm text-slate-500 mt-1">Daftar Survei Kepuasan Masyarakat</p>
        </div>

        {/* Layar Sukses */}
        {result ? (
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-10 text-center">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900">Terima Kasih atas Partisipasi Anda!</h2>
            <p className="text-sm text-slate-600 mt-2 max-w-lg mx-auto">
              {result.message ||
                'Penilaian Survei Kepuasan Masyarakat Anda berhasil disimpan dan langsung memperbarui Nilai IKM secara otomatis.'}
            </p>

            {selectedLayanan && (
              <div className="mt-6 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-left max-w-md mx-auto space-y-2.5">
                <div>
                  <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Layanan Dinilai</p>
                  <p className="text-sm font-bold text-slate-900 mt-0.5">{selectedLayanan.judul}</p>
                  <p className="text-xs text-slate-500">{selectedLayanan.subjudul}</p>
                </div>
                <div className="pt-2.5 border-t border-slate-200 flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-600">Skor IKM Anda</span>
                  <span className="inline-flex items-center gap-2">
                    <strong className="text-lg font-extrabold text-emerald-700">{result.nilaiResponden}</strong>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                      {result.predikatResponden}
                    </span>
                  </span>
                </div>
                {result.nilaiIpakResponden != null && (
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-600">Skor Integritas (IPAK / Anti-Korupsi)</span>
                    <strong className="font-extrabold text-sky-700">{result.nilaiIpakResponden}</strong>
                  </div>
                )}
              </div>
            )}

            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                to="/"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm transition-colors"
              >
                <Home className="w-4 h-4" />
                <span>Kembali ke Beranda & Lihat IKM Live</span>
              </Link>
              <button
                type="button"
                onClick={handleReset}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 font-semibold text-sm transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Isi Survei Layanan Lain</span>
              </button>
            </div>
          </div>
        ) : bagian === 0 ? (
          /* STEP 0: PEMILIHAN 4 SURVEI LAYANAN */
          <div className="bg-white rounded-2xl border-2 border-sky-500/80 shadow-sm overflow-hidden">
            <div className="px-6 py-5 border-b border-slate-200 bg-sky-50/40">
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
                Pilih Survei Kepuasan Masyarakat
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Pemerintah Provinsi Sulawesi Tengah memiliki <strong className="text-slate-900">4 survei</strong>. Pilih layanan yang ingin Anda nilai.
              </p>
              <p className="text-xs font-semibold text-slate-700 mt-2">
                Tidak menemukan layanan anda? gunakan kolom pencarian
              </p>
              <div className="relative mt-3">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchLayanan}
                  onChange={(e) => setSearchLayanan(e.target.value)}
                  placeholder="Silahkan ketikkan jenis layanan dan nama survei"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-sky-400 focus:border-sky-600 focus:ring-2 focus:ring-sky-100 outline-none text-sm bg-white"
                />
              </div>
            </div>

            <div className="divide-y divide-slate-100">
              {filteredLayanan.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-8">
                  Layanan tidak ditemukan. Coba kata kunci lain.
                </p>
              ) : (
                filteredLayanan.map((lay) => (
                  <button
                    key={lay.slug}
                    type="button"
                    onClick={() => handleSelectLayanan(lay.slug)}
                    className="w-full text-left px-6 py-4 hover:bg-sky-50/70 transition-colors flex items-center justify-between gap-4 cursor-pointer group"
                  >
                    <div>
                      <p className="text-sm sm:text-base font-bold text-slate-900 group-hover:text-sky-700">
                        {lay.judul}
                      </p>
                      <p className="text-xs sm:text-sm text-slate-500 mt-0.5">{lay.subjudul}</p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-sky-600 group-hover:translate-x-0.5 transition-all shrink-0" />
                  </button>
                ))
              )}
            </div>
          </div>
        ) : (
          /* BAGIAN 1 DARI 17 SAMPAI BAGIAN 17 DARI 17 */
          <div className="space-y-4">
            {/* Top Bar Reset */}
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  setBagian(0);
                  setError('');
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Daftar 4 Survei</span>
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-xs font-semibold text-slate-600 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Jawaban</span>
              </button>
            </div>

            {/* Banner Judul Survei (Tampil di Bagian 1..16 seperti skm.go.id) */}
            {bagian <= 16 && selectedLayanan && (
              <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 text-center">
                <h2 className="text-base sm:text-xl font-extrabold text-slate-900">
                  {selectedLayanan.judul} - {selectedLayanan.subjudul}
                </h2>
                {bagian === 1 && (
                  <p className="text-xs sm:text-sm font-bold text-slate-700 mt-1.5 uppercase tracking-wide">
                    SURVEY KEPUASAN MASYARAKAT
                  </p>
                )}
              </div>
            )}

            {/* Stepper 1 - 17 */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs px-5 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                  <Bookmark className="w-3.5 h-3.5" />
                  <span>Bagian {bagian} dari 17</span>
                </div>
                <span className="inline-block mt-1.5 px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-800 text-xs font-bold">
                  {getBadgeLabel(bagian)}
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5 max-w-md md:justify-end">
                {Array.from({ length: 17 }, (_, i) => i + 1).map((num) => {
                  const isCurrent = num === bagian;
                  const isDone = num < bagian;
                  return (
                    <span
                      key={num}
                      className={`w-7 h-7 rounded-full text-[11px] font-bold flex items-center justify-center transition-colors ${
                        isCurrent
                          ? 'bg-slate-900 text-white shadow-xs'
                          : isDone
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                            : 'bg-slate-100 text-slate-400 border border-slate-200'
                      }`}
                    >
                      {num}
                    </span>
                  );
                })}
              </div>
            </div>

            {error && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm font-medium">
                {error}
              </div>
            )}

            {/* KONTEN TIAP BAGIAN */}
            {bagian === 1 && (
              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-2 px-7 py-3 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-bold text-sm shadow-sm cursor-pointer"
                >
                  <span>Selanjutnya</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {bagian === 2 && (
              <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-7">
                <h3 className="text-lg font-extrabold text-slate-900 mb-5">Identitas Responden</h3>
                <div className="space-y-5">
                  <div>
                    <label htmlFor="skmTanggal" className="block text-sm font-semibold text-slate-800 mb-1.5">
                      Tanggal menerima Layanan <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="skmTanggal"
                      type="date"
                      value={form.tanggal_layanan}
                      max={getTodayStr()}
                      onChange={(e) => setForm((p) => ({ ...p, tanggal_layanan: e.target.value }))}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-sky-500 focus:ring-2 focus:ring-sky-100 outline-none text-sm"
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="skmPendidikan" className="block text-sm font-semibold text-slate-800 mb-1.5">
                      Pendidikan <span className="text-red-500">*</span>
                    </label>
                    <select
                      id="skmPendidikan"
                      value={form.pendidikan}
                      onChange={(e) => setForm((p) => ({ ...p, pendidikan: e.target.value }))}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-sky-500 focus:ring-2 focus:ring-sky-100 outline-none text-sm bg-white"
                      required
                    >
                      <option value="">Pilih Pendidikan</option>
                      {PENDIDIKAN_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="skmUsia" className="block text-sm font-semibold text-slate-800 mb-1.5">
                      Usia <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="skmUsia"
                      type="number"
                      min="10"
                      max="110"
                      placeholder="Masukkan usia (tahun)"
                      value={form.usia}
                      onChange={(e) => setForm((p) => ({ ...p, usia: e.target.value }))}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-sky-500 focus:ring-2 focus:ring-sky-100 outline-none text-sm"
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="skmPekerjaan" className="block text-sm font-semibold text-slate-800 mb-1.5">
                      Pekerjaan <span className="text-red-500">*</span>
                    </label>
                    <select
                      id="skmPekerjaan"
                      value={form.pekerjaan}
                      onChange={(e) => setForm((p) => ({ ...p, pekerjaan: e.target.value }))}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-sky-500 focus:ring-2 focus:ring-sky-100 outline-none text-sm bg-white"
                      required
                    >
                      <option value="">Pilih Pekerjaan</option>
                      {PEKERJAAN_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-slate-800 mb-2">
                      Apakah Anda merupakan penyandang disabilitas/pendamping penyandang disabilitas?
                    </p>
                    <div className="flex items-center gap-3">
                      {[
                        { val: false, label: 'Tidak' },
                        { val: true, label: 'Ya' },
                      ].map((opt) => (
                        <button
                          key={String(opt.val)}
                          type="button"
                          onClick={() =>
                            setForm((p) => ({
                              ...p,
                              disabilitas: opt.val,
                              jenis_disabilitas: opt.val ? p.jenis_disabilitas : [],
                            }))
                          }
                          className={`px-5 py-2 rounded-xl border text-sm font-semibold transition-colors cursor-pointer ${
                            form.disabilitas === opt.val
                              ? 'bg-sky-600 text-white border-sky-600'
                              : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>

                    {form.disabilitas && (
                      <div className="mt-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
                        <p className="text-xs font-semibold text-slate-700 mb-2.5">
                          Jika ya, jenis disabilitas apa yang Anda miliki/dampingi? (Jika tidak, lewati)
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {DISABILITAS_TYPES.map((dt) => {
                            const checked = form.jenis_disabilitas.includes(dt);
                            return (
                              <label
                                key={dt}
                                className="flex items-center gap-2.5 p-2.5 rounded-lg bg-white border border-slate-200 cursor-pointer text-sm text-slate-700"
                              >
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => toggleDisabilitasType(dt)}
                                  className="w-4 h-4 accent-sky-600"
                                />
                                <span>{dt}</span>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* BAGIAN 3 - 16: PERTANYAAN LIKERT 4 SKALA */}
            {currentLikertSection && (
              <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-7">
                <h3 className="text-lg font-extrabold text-slate-900 mb-5">
                  {currentLikertSection.heading}
                </h3>
                <div className="space-y-6">
                  {currentLikertSection.questions.map((q, qIdx) => {
                    const selectedVal = form.jawaban[q.key];
                    return (
                      <div key={q.key} className="p-4 sm:p-5 rounded-2xl bg-slate-50/80 border border-slate-200">
                        <p className="text-sm sm:text-base font-semibold text-slate-900 mb-4">
                          {qIdx + 1}. {q.text} <span className="text-red-500">*</span>
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                          {LIKERT_OPTIONS.map((opt) => {
                            const active = selectedVal === opt.value;
                            return (
                              <button
                                key={opt.value}
                                type="button"
                                onClick={() => {
                                  setForm((p) => ({
                                    ...p,
                                    jawaban: { ...p.jawaban, [q.key]: opt.value },
                                  }));
                                  setError('');
                                }}
                                className={`p-3 rounded-xl border text-center transition-all cursor-pointer ${
                                  active
                                    ? 'bg-sky-600 border-sky-600 text-white shadow-sm'
                                    : 'bg-white border-slate-200 text-slate-700 hover:border-sky-400 hover:bg-sky-50/50'
                                }`}
                              >
                                <div className="text-xs font-bold">{opt.label}</div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* BAGIAN 17: PENUTUP */}
            {bagian === 17 && (
              <form id="skm-final-form" onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-7 space-y-6">
                <div>
                  <label htmlFor="skmSaran" className="block text-sm font-semibold text-slate-900 mb-1.5">
                    Kritik dan Saran <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    id="skmSaran"
                    rows={4}
                    maxLength={1500}
                    required
                    value={form.saran}
                    onChange={(e) => setForm((p) => ({ ...p, saran: e.target.value }))}
                    placeholder="Kritik dan Saran"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-sky-500 focus:ring-2 focus:ring-sky-100 outline-none text-sm"
                  />
                </div>

                {/* Kepercayaan Pemerintah Pusat */}
                <div>
                  <p className="text-sm font-semibold text-slate-900 mb-2.5">
                    Pada skala 1 sampai 10, di mana 1 berarti tidak percaya sama sekali dan 10 berarti sangat percaya,
                    seberapa besar tingkat kepercayaan Anda terhadap pemerintah pusat? <span className="text-red-500">*</span>
                  </p>
                  <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
                    {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setForm((p) => ({ ...p, kepercayaan_pusat: n }))}
                        className={`py-2.5 rounded-xl border text-sm font-bold transition-colors cursor-pointer ${
                          form.kepercayaan_pusat === n
                            ? 'bg-sky-600 text-white border-sky-600'
                            : 'bg-white text-slate-700 border-slate-300 hover:bg-sky-50'
                        }`}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Kepercayaan Pemerintah Daerah */}
                <div>
                  <p className="text-sm font-semibold text-slate-900 mb-2.5">
                    Pada skala 1 sampai 10, di mana 1 berarti tidak percaya sama sekali dan 10 berarti sangat percaya,
                    seberapa besar tingkat kepercayaan Anda terhadap pemerintah daerah? <span className="text-red-500">*</span>
                  </p>
                  <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
                    {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setForm((p) => ({ ...p, kepercayaan_daerah: n }))}
                        className={`py-2.5 rounded-xl border text-sm font-bold transition-colors cursor-pointer ${
                          form.kepercayaan_daerah === n
                            ? 'bg-sky-600 text-white border-sky-600'
                            : 'bg-white text-slate-700 border-slate-300 hover:bg-sky-50'
                        }`}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Data Responden Opsional */}
                <div className="pt-4 border-t border-slate-200">
                  <h4 className="text-base font-extrabold text-slate-900 mb-2">Data Responden</h4>
                  <div className="flex items-center justify-between gap-4 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                    <span className="text-sm font-medium text-slate-700">
                      Apakah anda setuju membagikan data pribadi anda?
                    </span>
                    <button
                      type="button"
                      onClick={handleToggleConsent}
                      className={`px-4 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                        form.setuju_data_pribadi
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                      }`}
                    >
                      {form.setuju_data_pribadi ? 'Ya' : 'Tidak'}
                    </button>
                  </div>

                  {form.setuju_data_pribadi && (
                    <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label htmlFor="skmNama" className="block text-xs font-bold text-slate-700 mb-1">
                          Nama Responden
                        </label>
                        <input
                          id="skmNama"
                          type="text"
                          value={form.nama_responden}
                          onChange={(e) => setForm((p) => ({ ...p, nama_responden: e.target.value }))}
                          placeholder="Silahkan masukan nama lengkap anda"
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm outline-none focus:border-sky-500"
                        />
                      </div>
                      <div>
                        <label htmlFor="skmEmail" className="block text-xs font-bold text-slate-700 mb-1">
                          Email Responden
                        </label>
                        <input
                          id="skmEmail"
                          type="email"
                          value={form.email_responden}
                          onChange={(e) => setForm((p) => ({ ...p, email_responden: e.target.value }))}
                          placeholder="Silahkan masukan alamat email"
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm outline-none focus:border-sky-500"
                        />
                      </div>
                      <div>
                        <label htmlFor="skmTelp" className="block text-xs font-bold text-slate-700 mb-1">
                          No Telp Responden
                        </label>
                        <input
                          id="skmTelp"
                          type="tel"
                          value={form.telp_responden}
                          onChange={(e) => setForm((p) => ({ ...p, telp_responden: e.target.value }))}
                          placeholder="Silahkan masukan nomor telepon"
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm outline-none focus:border-sky-500"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </form>
            )}

            {/* Tombol Navigasi Bawah (Bagian 2..17) */}
            {bagian >= 2 && (
              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={handlePrev}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 font-semibold text-sm cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Sebelumnya</span>
                </button>

                {bagian < 17 ? (
                  <button
                    key="btn-skm-next"
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      handleNext();
                    }}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-bold text-sm shadow-sm cursor-pointer"
                  >
                    <span>Selanjutnya</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    key="btn-skm-submit"
                    type="submit"
                    form="skm-final-form"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 px-7 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-bold text-sm shadow-sm cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    <span>{submitting ? 'Mengirim...' : 'Kirim'}</span>
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modal Kebijakan Privasi (Saat toggle Data Responden diaktifkan) */}
      {showPrivacyModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-extrabold text-slate-900">Kebijakan Privasi Survei SKM</h3>
              <button
                type="button"
                onClick={() => setShowPrivacyModal(false)}
                className="p-1 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Data pribadi (Nama, Email, dan No. Telepon) bersifat sukarela dan hanya digunakan oleh Dinas Pariwisata
              Provinsi Sulawesi Tengah untuk keperluan tindak lanjut saran/pengaduan serta peningkatan mutu pelayanan
              publik sesuai ketentuan peraturan perundang-undangan.
            </p>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowPrivacyModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
              >
                Tidak Setuju
              </button>
              <button
                type="button"
                onClick={() => {
                  setForm((p) => ({ ...p, setuju_data_pribadi: true }));
                  setShowPrivacyModal(false);
                }}
                className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold cursor-pointer"
              >
                Setuju
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default SurveiSKM;
