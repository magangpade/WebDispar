import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  ClipboardCheck,
  FileText,
  Mail,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import api from '../../services/api';
import { formatDateId } from './adminConstants';
import {
  AdminConfirmModal,
  AdminDrawer,
  AdminLayout,
  AdminPageShell,
  notifyAdminBadgesRefresh,
  useAdminToast,
} from './components/AdminUI';
import { SCALE, SPRING } from './adminMotion';

const TABS = [
  {
    id: 'pesan',
    label: 'Form Hubungi Kami',
    addLabel: 'Tambah Pesan / Catatan',
    endpoint: '/profil/pesan',
    icon: Mail,
    hasStatus: true,
    desc: 'Pantau, tanggapi, ubah status tindak lanjut, atau catat pesan masyarakat dari halaman /profil/hubungi-kami',
  },
  {
    id: 'permohonan',
    label: 'Form Permohonan Informasi',
    addLabel: 'Tambah Permohonan',
    endpoint: '/ppid/permohonan',
    icon: FileText,
    hasStatus: true,
    desc: 'Kelola permohonan informasi publik online & tatap muka (walk-in) dari halaman /ppid/layanan-publik/form-permohonan',
  },
  {
    id: 'keberatan',
    label: 'Form Pengajuan Keberatan',
    addLabel: 'Tambah Keberatan',
    endpoint: '/ppid/keberatan',
    icon: AlertCircle,
    hasStatus: true,
    desc: 'Proses pengajuan keberatan informasi publik, nomor registrasi & tindak lanjut dari /ppid/layanan-publik/form-keberatan',
  },
  {
    id: 'survey',
    label: 'Survey Penilaian Layanan',
    addLabel: 'Tambah Responden Survey',
    endpoint: '/ppid/survey',
    icon: ClipboardCheck,
    hasStatus: false,
    desc: 'Kelola & rekap hasil Survey Penilaian Layanan Informasi Publik dari halaman /ppid/layanan-publik/survey-kepuasan',
  },
];

const STATUS_OPTIONS = ['Baru', 'Diproses', 'Selesai', 'Ditolak'];

const STATUS_BADGE_STYLE = {
  Baru: { background: 'rgba(37, 99, 235, 0.12)', color: '#1d4ed8' },
  Diproses: { background: 'rgba(217, 119, 6, 0.14)', color: '#b45309' },
  Selesai: { background: 'rgba(5, 150, 105, 0.13)', color: '#047857' },
  Ditolak: { background: 'rgba(220, 38, 38, 0.12)', color: '#b91c1c' },
};

const CARA_MENDAPATKAN_OPTIONS = [
  'Melihat/Membaca/Mendengarkan/Mencatat',
  'Mendapatkan Salinan Informasi (Hardcopy)',
  'Mendapatkan Salinan Informasi (Softcopy / Email)',
  'Mengambil Langsung di Kantor PPID',
];

const ALASAN_KEBERATAN_OPTIONS = [
  'Penolakan atas permintaan informasi berdasarkan alasan pengecualian',
  'Tidak disediakannya informasi berkala',
  'Tidak ditanggapinya permintaan informasi',
  'Permintaan informasi ditanggapi tidak sebagaimana yang diminta',
  'Tidak dipenuhinya permintaan informasi',
  'Pengenaan biaya yang tidak wajar',
  'Penyampaian informasi yang melebihi waktu yang diatur dalam UU',
];

const SURVEY_QUESTIONS = [
  'SOP layanan informasi publik jelas dan mudah diperoleh',
  'Prosedur layanan informasi publik sudah dijalankan oleh badan publik',
  'Persyaratan dalam permintaan informasi sesuai ketentuan (UU 14/2008)',
  'Informasi yang diminta diterima sesuai batas waktu yang ditetapkan',
  'Permintaan informasi publik tidak dibebankan biaya',
  'Petugas layanan informasi bersikap sopan/ramah',
  'Petugas layanan informasi disiplin dan tepat waktu',
  'Petugas menguasai tata cara permohonan/keberatan informasi publik',
  'Tempat layanan informasi publik nyaman dan bersih',
  'Mudah menyampaikan permohonan/keberatan (tersedia formulir)',
];

const RATING_LABELS = {
  1: 'Sangat Kurang',
  2: 'Kurang',
  3: 'Cukup',
  4: 'Baik',
  5: 'Sangat Baik',
};

const parseSurveyAnswers = (val) => {
  try {
    const parsed = typeof val === 'string' ? JSON.parse(val) : val;
    if (Array.isArray(parsed)) return parsed.map((n) => Number(n) || 0);
  } catch {
    return null;
  }
  return null;
};

const todayIso = () => new Date().toISOString().slice(0, 10);

const buildInitialForm = (tabId, item = null) => {
  if (tabId === 'pesan') {
    return {
      nama: item?.nama || '',
      email: item?.email || '',
      subjek: item?.subjek || '',
      pesan: item?.pesan || '',
      status: item?.status || 'Baru',
      catatan_admin: item?.catatan_admin || '',
    };
  }
  if (tabId === 'permohonan') {
    return {
      nama: item?.nama || '',
      alamat: item?.alamat || '',
      email: item?.email || '',
      no_telp: item?.no_telp || '',
      rincian: item?.rincian || '',
      cara_mendapatkan: item?.cara_mendapatkan || CARA_MENDAPATKAN_OPTIONS[2],
      status: item?.status || 'Baru',
      catatan_admin: item?.catatan_admin || '',
    };
  }
  if (tabId === 'keberatan') {
    const rawDate = item?.tanggal ? String(item.tanggal).slice(0, 10) : todayIso();
    return {
      tanggal: rawDate,
      nomor_registrasi: item?.nomor_registrasi || '',
      nomor_permohonan: item?.nomor_permohonan || '',
      tujuan: item?.tujuan || '',
      nama: item?.nama || '',
      alamat: item?.alamat || '',
      no_telp: item?.no_telp || '',
      alasan: item?.alasan || ALASAN_KEBERATAN_OPTIONS[0],
      kasus_posisi: item?.kasus_posisi || '',
      status: item?.status || 'Baru',
      catatan_admin: item?.catatan_admin || '',
    };
  }
  const existingScores = item ? parseSurveyAnswers(item.jawaban) : null;
  const scores =
    existingScores && existingScores.length === SURVEY_QUESTIONS.length
      ? existingScores
      : SURVEY_QUESTIONS.map((_, i) => existingScores?.[i] || 5);
  return {
    nama: item?.nama || '',
    nik: item?.nik || '',
    jawaban: scores,
  };
};

const AdminLayananMasuk = () => {
  const { showToast } = useAdminToast();
  const reduce = useReducedMotion();
  const [searchParams] = useSearchParams();
  const urlTab = searchParams.get('tab');
  const validTab = TABS.some((t) => t.id === urlTab) ? urlTab : 'pesan';
  const [activeTab, setActiveTab] = useState(validTab);

  useEffect(() => {
    if (urlTab && TABS.some((t) => t.id === urlTab)) {
      setActiveTab(urlTab);
    }
  }, [urlTab]);

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState(() => buildInitialForm(validTab));
  const [submitting, setSubmitting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [sentimentMap, setSentimentMap] = useState({});
  const [sentimentFilter, setSentimentFilter] = useState('');

  const currentTab = TABS.find((t) => t.id === activeTab) || TABS[0];

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get(currentTab.endpoint);
      const list = Array.isArray(res.data) ? res.data : [];
      setRows(list);

      // Klasifikasi Sentimen & Prioritas Otomatis (AI Naive Bayes)
      if (list.length > 0) {
        try {
          const payloadItems = list.map((item) => ({
            id: item.id,
            text: [
              item.subjek,
              item.pesan,
              item.rincian_informasi,
              item.tujuan_penggunaan,
              item.alasan_keberatan,
              item.keterangan,
              item.saran,
            ]
              .filter(Boolean)
              .join(' '),
          }));
          const sRes = await api.post('/ai/sentimen', { items: payloadItems });
          const nextMap = {};
          (sRes.data?.results || []).forEach((r) => {
            nextMap[r.id] = r;
          });
          setSentimentMap(nextMap);
        } catch {
          setSentimentMap({});
        }
      } else {
        setSentimentMap({});
      }
    } catch {
      showToast(`Gagal memuat ${currentTab.label}`, 'error');
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [currentTab.endpoint, currentTab.label, showToast]);

  useEffect(() => {
    setSearch('');
    setStatusFilter('');
    setDrawerOpen(false);
    setEditItem(null);
    loadData();
  }, [loadData]);

  // Tandai survey sudah dibaca setelah admin membuka tab Survey Penilaian Layanan
  useEffect(() => {
    if (activeTab !== 'survey' || loading) return;
    const hasUnread = rows.some((r) => !r.is_read);
    if (!hasUnread) return;
    const timer = setTimeout(async () => {
      try {
        await api.post('/ppid/survey/mark-read');
        notifyAdminBadgesRefresh();
      } catch {
        // Ignore silently
      }
    }, 1200);
    return () => clearTimeout(timer);
  }, [activeTab, loading, rows]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      const matchStatus =
        !currentTab.hasStatus ||
        !statusFilter ||
        (r.status || 'Baru') === statusFilter;
      const matchSent =
        !sentimentFilter ||
        sentimentMap[r.id]?.label === sentimentFilter;
      const matchQ =
        !q || Object.values(r).some((v) => String(v ?? '').toLowerCase().includes(q));
      return matchStatus && matchSent && matchQ;
    });
  }, [rows, search, statusFilter, sentimentFilter, sentimentMap, currentTab.hasStatus]);

  const surveyStats = useMemo(() => {
    if (activeTab !== 'survey') return null;
    let totalScore = 0;
    let validCount = 0;
    rows.forEach((r) => {
      const arr = parseSurveyAnswers(r.jawaban);
      if (arr && arr.length > 0) {
        totalScore += arr.reduce((a, b) => a + b, 0) / arr.length;
        validCount += 1;
      }
    });
    const avg = validCount > 0 ? totalScore / validCount : 0;
    return {
      total: rows.length,
      avg: avg.toFixed(2),
      ikm: (avg * 20).toFixed(1),
    };
  }, [activeTab, rows]);

  const openAdd = () => {
    setEditItem(null);
    setForm(buildInitialForm(activeTab, null));
    setDrawerOpen(true);
  };

  const openEdit = (item) => {
    setEditItem(item);
    setForm(buildInitialForm(activeTab, item));
    setDrawerOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.nama?.trim()) {
      showToast('Nama wajib diisi', 'error');
      return;
    }
    setSubmitting(true);
    try {
      if (editItem) {
        await api.put(`${currentTab.endpoint}/${editItem.id}`, form);
        showToast(`${currentTab.label} berhasil diperbarui`);
      } else {
        await api.post(currentTab.endpoint, form);
        showToast(`${currentTab.label} berhasil ditambahkan`);
      }
      setDrawerOpen(false);
      setEditItem(null);
      loadData();
      notifyAdminBadgesRefresh();
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal menyimpan data', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`${currentTab.endpoint}/${deleteTarget.id}`);
      showToast('Data berhasil dihapus');
      setDeleteTarget(null);
      if (editItem?.id === deleteTarget.id) {
        setDrawerOpen(false);
        setEditItem(null);
      }
      loadData();
      notifyAdminBadgesRefresh();
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal menghapus data', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const renderSummaryCell = (item) => {
    if (activeTab === 'survey') {
      const arr = parseSurveyAnswers(item.jawaban);
      if (arr && arr.length > 0) {
        const avg = (arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(2);
        return `Skor rata-rata: ${avg} / 5.00 (${arr.length} indikator)`;
      }
      return 'Respon Survey Penilaian Layanan';
    }
    return item.subjek || item.rincian || item.alasan || item.tujuan || item.pesan || '—';
  };

  const renderStatusBadge = (item) => {
    if (activeTab === 'survey') {
      const arr = parseSurveyAnswers(item.jawaban);
      const avg = arr && arr.length > 0 ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;
      const ikm = (avg * 20).toFixed(1);
      return (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          {!item.is_read && <span className="admin-notif-dot" title="Responden baru" />}
          <span className="admin-badge blue">IKM {ikm}</span>
        </span>
      );
    }
    const status = item.status || 'Baru';
    const st = STATUS_BADGE_STYLE[status] || STATUS_BADGE_STYLE.Baru;
    return (
      <span
        className="admin-badge"
        style={{ background: st.background, color: st.color, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 6 }}
      >
        {status === 'Baru' && <span className="admin-notif-dot" title="Kiriman baru belum diproses" />}
        <span>{status}</span>
      </span>
    );
  };

  return (
    <AdminLayout drawerOpen={drawerOpen}>
      <AdminPageShell>
        <div className="admin-panel glass">
          <div className="admin-panel-head">
            <div>
              <h1 className="admin-panel-title">{currentTab.label}</h1>
              <p className="admin-panel-sub">
                {currentTab.desc} — <strong>{rows.length}</strong> data.
              </p>
            </div>
            <motion.button
              type="button"
              onClick={openAdd}
              className="admin-btn admin-btn-amber"
              whileTap={reduce ? undefined : { scale: SCALE.press }}
              transition={SPRING.press}
            >
              <Plus className="ic-sm" strokeWidth={2.4} />
              <span>{currentTab.addLabel}</span>
            </motion.button>
          </div>

          {surveyStats && (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: 12,
                marginBottom: 16,
              }}
            >
              <div
                style={{
                  padding: '12px 16px',
                  borderRadius: 14,
                  background: 'var(--field)',
                  border: '1px solid var(--divider)',
                }}
              >
                <div style={{ fontSize: 11.5, color: 'var(--ink-soft)', fontWeight: 600 }}>
                  Total Responden
                </div>
                <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--ink)', marginTop: 2 }}>
                  {surveyStats.total}
                </div>
              </div>
              <div
                style={{
                  padding: '12px 16px',
                  borderRadius: 14,
                  background: 'var(--field)',
                  border: '1px solid var(--divider)',
                }}
              >
                <div style={{ fontSize: 11.5, color: 'var(--ink-soft)', fontWeight: 600 }}>
                  Rata-rata Skor Penilaian
                </div>
                <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--ink)', marginTop: 2 }}>
                  {surveyStats.avg} <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink-soft)' }}>/ 5.00</span>
                </div>
              </div>
              <div
                style={{
                  padding: '12px 16px',
                  borderRadius: 14,
                  background: 'var(--field)',
                  border: '1px solid var(--divider)',
                }}
              >
                <div style={{ fontSize: 11.5, color: 'var(--ink-soft)', fontWeight: 600 }}>
                  Konversi Nilai IKM
                </div>
                <div style={{ fontSize: 22, fontWeight: 800, color: '#047857', marginTop: 2 }}>
                  {surveyStats.ikm} <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink-soft)' }}>/ 100</span>
                </div>
              </div>
            </div>
          )}

          <div className="admin-toolbar" style={{ marginBottom: 16 }}>
            <div className="admin-search-box" style={{ maxWidth: 340 }}>
              <Search className="ic" />
              <input
                type="text"
                placeholder={`Cari ${currentTab.label.toLowerCase()}...`}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            {currentTab.hasStatus && (
              <select
                className="admin-select-inline"
                aria-label="Filter status tindak lanjut"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="">Semua Status</option>
                {STATUS_OPTIONS.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            )}

            <select
              className="admin-select-inline"
              aria-label="Filter kategori pesan"
              value={sentimentFilter}
              onChange={(e) => setSentimentFilter(e.target.value)}
            >
              <option value="">Semua Kategori Pesan</option>
              <option value="Keluhan Prioritas">Keluhan Prioritas</option>
              <option value="Netral">Pertanyaan / Umum</option>
              <option value="Positif">Apresiasi / Positif</option>
            </select>

            <span className="admin-count-note">{filtered.length} kiriman</span>
          </div>

          <div className="admin-table-wrap">
            {loading ? (
              <div style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="admin-skeleton" style={{ height: 48 }} />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="admin-empty-note">
                Belum ada data untuk {currentTab.label}. Klik &ldquo;{currentTab.addLabel}&rdquo; untuk mencatat pengajuan secara manual/tatap muka, atau tunggu kiriman dari web publik.
              </div>
            ) : (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Pengirim</th>
                    <th>Ringkasan</th>
                    <th>{activeTab === 'survey' ? 'Nilai IKM' : 'Status'}</th>
                    <th>Tanggal</th>
                    <th style={{ width: 200 }}>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <strong>{item.nama || 'Anonim'}</strong>
                        <div style={{ fontSize: 12, color: 'var(--ink-soft)' }}>
                          {item.email || item.no_telp || item.nik || '—'}
                        </div>
                      </td>
                      <td
                        style={{
                          maxWidth: 320,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        <div>{renderSummaryCell(item)}</div>
                        {sentimentMap[item.id] && (
                          <div style={{ marginTop: 4 }}>
                            <span
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 4,
                                fontSize: 11,
                                fontWeight: 700,
                                padding: '2px 8px',
                                borderRadius: 999,
                                background:
                                  sentimentMap[item.id].label === 'Keluhan Prioritas'
                                    ? 'rgba(220, 38, 38, 0.12)'
                                    : sentimentMap[item.id].label === 'Positif'
                                      ? 'rgba(5, 150, 105, 0.13)'
                                      : 'rgba(37, 99, 235, 0.12)',
                                color:
                                  sentimentMap[item.id].label === 'Keluhan Prioritas'
                                    ? '#b91c1c'
                                    : sentimentMap[item.id].label === 'Positif'
                                      ? '#047857'
                                      : '#1d4ed8',
                              }}
                              title={`Deteksi otomatis (${sentimentMap[item.id].confidence}%)`}
                            >
                              {sentimentMap[item.id].label === 'Keluhan Prioritas'
                                ? 'Keluhan Prioritas'
                                : sentimentMap[item.id].label === 'Positif'
                                  ? 'Apresiasi'
                                  : 'Pertanyaan / Umum'}
                            </span>
                          </div>
                        )}
                        {item.catatan_admin && (
                          <div style={{ fontSize: 11.5, color: 'var(--ink-soft)', marginTop: 2 }}>
                            Catatan: {item.catatan_admin}
                          </div>
                        )}
                      </td>
                      <td>{renderStatusBadge(item)}</td>
                      <td>{formatDateId(item.created_at || item.tanggal)}</td>
                      <td>
                        <div className="admin-row-actions">
                          <button
                            type="button"
                            onClick={() => openEdit(item)}
                            className="admin-btn admin-btn-sm admin-btn-edit"
                          >
                            <Pencil className="ic-sm" />
                            <span>{activeTab === 'survey' ? 'Edit' : 'Proses / Edit'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(item)}
                            className="admin-btn admin-btn-sm admin-btn-del"
                          >
                            <Trash2 className="ic-sm" />
                            <span>Hapus</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </AdminPageShell>

      <AdminDrawer
        open={drawerOpen}
        onClose={() => {
          setDrawerOpen(false);
          setEditItem(null);
        }}
        title={editItem ? `Edit & Proses ${currentTab.label}` : currentTab.addLabel}
        submitting={submitting}
        onSubmit={handleSubmit}
        submitLabel={editItem ? 'Simpan Perubahan' : 'Simpan Data'}
      >
        {activeTab === 'pesan' && (
          <>
            <div className="admin-d-field">
              <label htmlFor="pesanNama">Nama Pengirim</label>
              <input
                id="pesanNama"
                type="text"
                placeholder="Nama lengkap pengirim"
                value={form.nama || ''}
                onChange={(e) => setForm((f) => ({ ...f, nama: e.target.value }))}
                required
              />
            </div>
            <div className="admin-d-field">
              <label htmlFor="pesanEmail">Email</label>
              <input
                id="pesanEmail"
                type="email"
                placeholder="email@contoh.com"
                value={form.email || ''}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              />
            </div>
            <div className="admin-d-field">
              <label htmlFor="pesanSubjek">Subjek</label>
              <input
                id="pesanSubjek"
                type="text"
                placeholder="Perihal pesan"
                value={form.subjek || ''}
                onChange={(e) => setForm((f) => ({ ...f, subjek: e.target.value }))}
              />
            </div>
            <div className="admin-d-field">
              <label htmlFor="pesanIsi">Isi Pesan</label>
              <textarea
                id="pesanIsi"
                rows={4}
                placeholder="Isi pesan atau pertanyaan masyarakat..."
                value={form.pesan || ''}
                onChange={(e) => setForm((f) => ({ ...f, pesan: e.target.value }))}
                required
              />
            </div>
          </>
        )}

        {activeTab === 'permohonan' && (
          <>
            <div className="admin-d-field">
              <label htmlFor="permNama">Nama Pemohon</label>
              <input
                id="permNama"
                type="text"
                placeholder="Nama lengkap pemohon informasi"
                value={form.nama || ''}
                onChange={(e) => setForm((f) => ({ ...f, nama: e.target.value }))}
                required
              />
            </div>
            <div className="admin-d-field">
              <label htmlFor="permAlamat">Alamat</label>
              <input
                id="permAlamat"
                type="text"
                placeholder="Alamat domisili pemohon"
                value={form.alamat || ''}
                onChange={(e) => setForm((f) => ({ ...f, alamat: e.target.value }))}
              />
            </div>
            <div className="admin-d-field">
              <label htmlFor="permEmail">Email</label>
              <input
                id="permEmail"
                type="email"
                placeholder="email@contoh.com"
                value={form.email || ''}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              />
            </div>
            <div className="admin-d-field">
              <label htmlFor="permTelp">Nomor Telepon / WhatsApp</label>
              <input
                id="permTelp"
                type="text"
                placeholder="08xxxxxxxxxx"
                value={form.no_telp || ''}
                onChange={(e) => setForm((f) => ({ ...f, no_telp: e.target.value }))}
              />
            </div>
            <div className="admin-d-field">
              <label htmlFor="permRincian">Rincian Informasi yang Dimohonkan</label>
              <textarea
                id="permRincian"
                rows={4}
                placeholder="Jelaskan dokumen atau data yang dimohonkan..."
                value={form.rincian || ''}
                onChange={(e) => setForm((f) => ({ ...f, rincian: e.target.value }))}
                required
              />
            </div>
            <div className="admin-d-field">
              <label htmlFor="permCara">Cara Mendapatkan Informasi</label>
              <select
                id="permCara"
                value={form.cara_mendapatkan || CARA_MENDAPATKAN_OPTIONS[2]}
                onChange={(e) => setForm((f) => ({ ...f, cara_mendapatkan: e.target.value }))}
              >
                {CARA_MENDAPATKAN_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
                {form.cara_mendapatkan &&
                  !CARA_MENDAPATKAN_OPTIONS.includes(form.cara_mendapatkan) && (
                    <option value={form.cara_mendapatkan}>{form.cara_mendapatkan}</option>
                  )}
              </select>
            </div>
          </>
        )}

        {activeTab === 'keberatan' && (
          <>
            <div className="admin-d-field">
              <label htmlFor="kebTanggal">Tanggal Pengajuan</label>
              <input
                id="kebTanggal"
                type="date"
                value={form.tanggal || todayIso()}
                onChange={(e) => setForm((f) => ({ ...f, tanggal: e.target.value }))}
              />
            </div>
            <div className="admin-d-field">
              <label htmlFor="kebNoReg">Nomor Registrasi Keberatan</label>
              <input
                id="kebNoReg"
                type="text"
                placeholder="cth: REG-KEB/2026/001"
                value={form.nomor_registrasi || ''}
                onChange={(e) => setForm((f) => ({ ...f, nomor_registrasi: e.target.value }))}
              />
            </div>
            <div className="admin-d-field">
              <label htmlFor="kebNoPerm">Nomor Pendaftaran Permohonan Informasi</label>
              <input
                id="kebNoPerm"
                type="text"
                placeholder="cth: REG-PERM/2026/001"
                value={form.nomor_permohonan || ''}
                onChange={(e) => setForm((f) => ({ ...f, nomor_permohonan: e.target.value }))}
              />
            </div>
            <div className="admin-d-field">
              <label htmlFor="kebNama">Nama Pemohon Keberatan</label>
              <input
                id="kebNama"
                type="text"
                placeholder="Nama lengkap pemohon"
                value={form.nama || ''}
                onChange={(e) => setForm((f) => ({ ...f, nama: e.target.value }))}
                required
              />
            </div>
            <div className="admin-d-field">
              <label htmlFor="kebAlamat">Alamat</label>
              <input
                id="kebAlamat"
                type="text"
                placeholder="Alamat domisili"
                value={form.alamat || ''}
                onChange={(e) => setForm((f) => ({ ...f, alamat: e.target.value }))}
              />
            </div>
            <div className="admin-d-field">
              <label htmlFor="kebTelp">Nomor Telepon / WhatsApp</label>
              <input
                id="kebTelp"
                type="text"
                placeholder="08xxxxxxxxxx"
                value={form.no_telp || ''}
                onChange={(e) => setForm((f) => ({ ...f, no_telp: e.target.value }))}
              />
            </div>
            <div className="admin-d-field">
              <label htmlFor="kebTujuan">Tujuan Penggunaan Informasi</label>
              <input
                id="kebTujuan"
                type="text"
                placeholder="Tujuan permohonan informasi"
                value={form.tujuan || ''}
                onChange={(e) => setForm((f) => ({ ...f, tujuan: e.target.value }))}
              />
            </div>
            <div className="admin-d-field">
              <label htmlFor="kebAlasan">Alasan Pengajuan Keberatan</label>
              <select
                id="kebAlasan"
                value={form.alasan || ALASAN_KEBERATAN_OPTIONS[0]}
                onChange={(e) => setForm((f) => ({ ...f, alasan: e.target.value }))}
              >
                {ALASAN_KEBERATAN_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
                {form.alasan && !ALASAN_KEBERATAN_OPTIONS.includes(form.alasan) && (
                  <option value={form.alasan}>{form.alasan}</option>
                )}
              </select>
            </div>
            <div className="admin-d-field">
              <label htmlFor="kebKasus">Kasus Posisi / Keterangan Tambahan</label>
              <textarea
                id="kebKasus"
                rows={4}
                placeholder="Uraian kronologi atau kasus posisi keberatan..."
                value={form.kasus_posisi || ''}
                onChange={(e) => setForm((f) => ({ ...f, kasus_posisi: e.target.value }))}
              />
            </div>
          </>
        )}

        {currentTab.hasStatus && (
          <>
            <div
              style={{
                borderTop: '1px solid var(--divider)',
                paddingTop: 14,
                marginTop: 6,
              }}
            >
              <div className="admin-d-field">
                <label htmlFor="layananStatus">Status Tindak Lanjut Petugas</label>
                <select
                  id="layananStatus"
                  value={form.status || 'Baru'}
                  onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
                >
                  {STATUS_OPTIONS.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
              <div className="admin-d-field">
                <label htmlFor="layananCatatan">Catatan / Balasan Petugas PPID (Opsional)</label>
                <textarea
                  id="layananCatatan"
                  rows={3}
                  placeholder="Catat disposisi, nomor surat balasan, atau keterangan penyelesaian..."
                  value={form.catatan_admin || ''}
                  onChange={(e) => setForm((f) => ({ ...f, catatan_admin: e.target.value }))}
                />
              </div>
            </div>
          </>
        )}

        {activeTab === 'survey' && (
          <>
            <div className="admin-d-field">
              <label htmlFor="surveyNama">Nama Responden</label>
              <input
                id="surveyNama"
                type="text"
                placeholder="Nama lengkap responden"
                value={form.nama || ''}
                onChange={(e) => setForm((f) => ({ ...f, nama: e.target.value }))}
                required
              />
            </div>
            <div className="admin-d-field">
              <label htmlFor="surveyNik">NIK / Nomor Identitas</label>
              <input
                id="surveyNik"
                type="text"
                placeholder="16 digit NIK"
                value={form.nik || ''}
                onChange={(e) => setForm((f) => ({ ...f, nik: e.target.value }))}
              />
            </div>
            <div className="admin-d-field">
              <label>
                Penilaian 10 Indikator Layanan (Skala 1–5) — Rata-rata:{' '}
                {(
                  ((form.jawaban || []).reduce((a, b) => a + (Number(b) || 0), 0) || 0) /
                  SURVEY_QUESTIONS.length
                ).toFixed(2)}{' '}
                / 5.00
              </label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {SURVEY_QUESTIONS.map((q, idx) => {
                  const score = Number(form.jawaban?.[idx] || 5);
                  return (
                    <div
                      key={idx}
                      style={{
                        padding: '10px 12px',
                        borderRadius: 12,
                        background: 'var(--field)',
                        border: '1px solid var(--divider)',
                        fontSize: 12.5,
                      }}
                    >
                      <div style={{ fontWeight: 600, color: 'var(--ink)', marginBottom: 6 }}>
                        {idx + 1}. {q}
                      </div>
                      <select
                        aria-label={`Skor indikator ${idx + 1}`}
                        value={score}
                        onChange={(e) => {
                          const next = [...(form.jawaban || SURVEY_QUESTIONS.map(() => 5))];
                          next[idx] = Number(e.target.value);
                          setForm((f) => ({ ...f, jawaban: next }));
                        }}
                      >
                        {[1, 2, 3, 4, 5].map((n) => (
                          <option key={n} value={n}>
                            {n} — {RATING_LABELS[n]}
                          </option>
                        ))}
                      </select>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </AdminDrawer>

      <AdminConfirmModal
        open={Boolean(deleteTarget)}
        title={`Hapus ${currentTab.label}`}
        message={`Yakin ingin menghapus data dari "${deleteTarget?.nama || 'pengirim ini'}"?`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </AdminLayout>
  );
};

export default AdminLayananMasuk;
