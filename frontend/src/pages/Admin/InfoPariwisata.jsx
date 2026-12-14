import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Award,
  BarChart3,
  Briefcase,
  Building,
  Calendar,
  ExternalLink,
  FileText,
  Palette,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  Users,
} from 'lucide-react';
import api from '../../services/api';
import { htmlToPlainText } from '../../utils/sanitize';
import { formatDateId } from './adminConstants';
import {
  AdminConfirmModal,
  AdminDrawer,
  AdminDropzone,
  AdminLayout,
  AdminMediaCell,
  AdminMediaPreviewModal,
  AdminPageShell,
  isImageFile,
  resolveAdminMediaUrl,
  useAdminToast,
} from './components/AdminUI';
import { SCALE, SPRING } from './adminMotion';

const BULAN_LIST = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

const TABS = [
  { id: 'paket', label: 'Paket Wisata', endpoint: '/info-pariwisata/paket-wisata', icon: Briefcase },
  { id: 'event', label: 'Kalender Event', endpoint: '/info-pariwisata/kalender-event', icon: Calendar },
  { id: 'hunian', label: 'Data Hunian', endpoint: '/info-pariwisata/data-hunian', icon: Building },
  { id: 'statistik', label: 'Statistik Kunjungan', endpoint: '/info-pariwisata/statistik-kunjungan', icon: BarChart3 },
  { id: 'ekraf', label: 'Ekonomi Kreatif', endpoint: '/info-pariwisata/ekonomi-kreatif', icon: Palette },
  { id: 'sdm', label: 'Sumber Daya', endpoint: '/info-pariwisata/sumber-daya', icon: Users },
  { id: 'rencana', label: 'Rencana Terbit', endpoint: '/rencana-terbit', icon: FileText },
  { id: 'ikm', label: 'Nilai IKM', endpoint: '/statistik/ikm', icon: Award },
];

const AdminInfoPariwisata = () => {
  const { showToast } = useAdminToast();
  const reduce = useReducedMotion();
  const [searchParams, setSearchParams] = useSearchParams();
  const urlTab = searchParams.get('tab');
  const validTab = TABS.some((t) => t.id === urlTab) ? urlTab : 'paket';

  const [activeTab, setActiveTab] = useState(validTab);
  // Sub-mode khusus tab 'hunian' & 'statistik': 'data' (angka bulanan) | 'pdf' (dokumen PDF)
  const [subMode, setSubMode] = useState('data');

  useEffect(() => {
    if (urlTab && TABS.some((t) => t.id === urlTab)) {
      setActiveTab(urlTab);
    }
  }, [urlTab]);

  useEffect(() => {
    setSubMode('data');
  }, [activeTab]);

  const selectTab = (tabId) => {
    setActiveTab(tabId);
    setSearchParams({ tab: tabId }, { replace: true });
  };
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // IKM state (otomatis by system dari tabel skm_responden, read-only)
  const [ikm, setIkm] = useState({
    nilai: 0,
    predikat: 'BELUM ADA RESPONDEN',
    nilaiIpak: 0,
    kepercayaanPusat: 0,
    kepercayaanDaerah: 0,
    totalResponden: 0,
    tahun: new Date().getFullYear(),
    unsur: [],
    perLayanan: [],
    recentResponden: [],
  });

  // Drawer CRUD state
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({});
  const [filePrimary, setFilePrimary] = useState(null);
  const [filePrimaryPreview, setFilePrimaryPreview] = useState(null);
  const [fileSecondary, setFileSecondary] = useState(null);
  const [previewMedia, setPreviewMedia] = useState(null);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const currentTab = TABS.find((t) => t.id === activeTab) || TABS[0];

  const isHunianMonthly = activeTab === 'hunian' && subMode === 'data';
  const isHunianPdf = activeTab === 'hunian' && subMode === 'pdf';
  const isStatMonthly = activeTab === 'statistik' && subMode === 'data';
  const isStatPdf = activeTab === 'statistik' && subMode === 'pdf';

  const activeEndpoint = isHunianMonthly
    ? '/info-pariwisata/statistik-hunian'
    : isStatPdf
      ? '/info-pariwisata/statistik-kunjungan/dokumen'
      : currentTab.endpoint;

  const activeModeLabel = isHunianMonthly
    ? 'Data Hunian Bulanan'
    : isHunianPdf
      ? 'Dokumen PDF Data Hunian'
      : isStatMonthly
        ? 'Statistik Kunjungan Bulanan'
        : isStatPdf
          ? 'Dokumen PDF Statistik Kunjungan'
          : currentTab.label;

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get(activeEndpoint);
      if (activeTab === 'ikm') {
        setIkm({
          nilai: Number(res.data?.nilai ?? 0),
          predikat: res.data?.predikat || 'BELUM ADA RESPONDEN',
          nilaiIpak: Number(res.data?.nilaiIpak ?? 0),
          kepercayaanPusat: Number(res.data?.kepercayaanPusat ?? 0),
          kepercayaanDaerah: Number(res.data?.kepercayaanDaerah ?? 0),
          totalResponden: Number(res.data?.totalResponden ?? 0),
          tahun: res.data?.tahun || new Date().getFullYear(),
          unsur: Array.isArray(res.data?.unsur) ? res.data.unsur : [],
          perLayanan: Array.isArray(res.data?.perLayanan) ? res.data.perLayanan : [],
          recentResponden: Array.isArray(res.data?.recentResponden) ? res.data.recentResponden : [],
        });
        setRows([]);
      } else {
        setRows(Array.isArray(res.data) ? res.data : []);
      }
    } catch {
      showToast(`Gagal memuat ${activeModeLabel}`, 'error');
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [activeTab, activeEndpoint, activeModeLabel, showToast]);

  useEffect(() => {
    setSearch('');
    loadData();
  }, [loadData]);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) =>
      [r.judul, r.lokasi, r.deskripsi, r.tahun, r.bulan, r.status]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }, [rows, search]);

  const openAdd = () => {
    setEditItem(null);
    setFilePrimary(null);
    setFilePrimaryPreview(null);
    setFileSecondary(null);
    const today = new Date().toISOString().split('T')[0];
    if (activeTab === 'event') {
      setForm({ judul: '', tanggal: today, lokasi: '', deskripsi: '' });
    } else if (isHunianMonthly) {
      setForm({
        tahun: String(new Date().getFullYear()),
        bulan: 'Januari',
        tpk_bintang: '0',
        tpk_non_bintang: '0',
        rata_lama_menginap: '1.5',
        jumlah_tamu: '0',
      });
    } else if (isStatMonthly) {
      setForm({ tahun: String(new Date().getFullYear()), bulan: 'Januari', domestik: '0', mancanegara: '0' });
    } else if (isStatPdf) {
      setForm({ tahun: String(new Date().getFullYear()), judul: '', deskripsi: '' });
    } else if (activeTab === 'rencana') {
      setForm({ judul: '', jadwal_rilis: today, status: 'Belum Rilis' });
    } else {
      setForm({ judul: '', deskripsi: '' });
    }
    setDrawerOpen(true);
  };

  const openEdit = (item) => {
    setEditItem(item);
    setFilePrimary(null);
    const existingPrimary = item.gambar || item.file || '';
    const existingUrl = resolveAdminMediaUrl(existingPrimary);
    setFilePrimaryPreview(existingUrl && isImageFile(existingUrl) ? existingUrl : null);
    setFileSecondary(null);
    if (activeTab === 'event') {
      setForm({
        judul: item.judul || '',
        tanggal: item.tanggal ? String(item.tanggal).split('T')[0] : '',
        lokasi: item.lokasi || '',
        deskripsi: htmlToPlainText(item.deskripsi || ''),
      });
    } else if (isHunianMonthly) {
      setForm({
        tahun: String(item.tahun || new Date().getFullYear()),
        bulan: item.bulan || 'Januari',
        tpk_bintang: String(item.tpk_bintang ?? 0),
        tpk_non_bintang: String(item.tpk_non_bintang ?? 0),
        rata_lama_menginap: String(item.rata_lama_menginap ?? 0),
        jumlah_tamu: String(item.jumlah_tamu ?? 0),
      });
    } else if (isStatMonthly) {
      setForm({
        tahun: String(item.tahun || new Date().getFullYear()),
        bulan: item.bulan || 'Januari',
        domestik: String(item.domestik ?? 0),
        mancanegara: String(item.mancanegara ?? 0),
      });
    } else if (isStatPdf) {
      setForm({
        tahun: String(item.tahun || new Date().getFullYear()),
        judul: item.judul || '',
        deskripsi: htmlToPlainText(item.deskripsi || ''),
      });
    } else if (activeTab === 'rencana') {
      setForm({
        judul: item.judul || '',
        jadwal_rilis: item.jadwal_rilis ? String(item.jadwal_rilis).split('T')[0] : '',
        status: item.status || 'Belum Rilis',
      });
    } else {
      setForm({ judul: item.judul || '', deskripsi: htmlToPlainText(item.deskripsi || '') });
    }
    setDrawerOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const isJsonTab = isStatMonthly || isHunianMonthly || activeTab === 'rencana';
      if (isJsonTab) {
        if (editItem) {
          await api.put(`${activeEndpoint}/${editItem.id}`, form);
          showToast(`${activeModeLabel} berhasil diperbarui`);
        } else {
          await api.post(activeEndpoint, form);
          showToast(`${activeModeLabel} berhasil ditambahkan`);
        }
      } else {
        const fd = new FormData();
        Object.entries(form).forEach(([k, v]) =>
          fd.append(k, k === 'deskripsi' ? htmlToPlainText(v ?? '') : (v ?? ''))
        );
        if (activeTab === 'paket') {
          if (filePrimary) fd.append('gambar', filePrimary);
          else if (editItem?.gambar) fd.append('gambar_lama', editItem.gambar);
          if (fileSecondary) fd.append('file_pdf', fileSecondary);
          else if (editItem?.file_pdf) fd.append('file_pdf_lama', editItem.file_pdf);
        } else if (activeTab === 'event') {
          if (filePrimary) fd.append('gambar', filePrimary);
          else if (editItem?.gambar) fd.append('gambar_lama', editItem.gambar);
        } else {
          if (filePrimary) fd.append('file', filePrimary);
          else if (editItem?.file) fd.append('file_lama', editItem.file);
        }
        const cfg = { headers: { 'Content-Type': 'multipart/form-data' } };
        if (editItem) {
          await api.put(`${activeEndpoint}/${editItem.id}`, fd, cfg);
          showToast(`${activeModeLabel} berhasil diperbarui`);
        } else {
          await api.post(activeEndpoint, fd, cfg);
          showToast(`${activeModeLabel} berhasil ditambahkan`);
        }
      }
      setDrawerOpen(false);
      loadData();
    } catch (err) {
      showToast(err.response?.data?.message || `Gagal menyimpan ${activeModeLabel}`, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`${activeEndpoint}/${deleteTarget.id}`);
      showToast(`${activeModeLabel} berhasil dihapus`);
      setDeleteTarget(null);
      loadData();
    } catch (err) {
      showToast(err.response?.data?.message || `Gagal menghapus ${activeModeLabel}`, 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AdminLayout drawerOpen={drawerOpen}>
      <AdminPageShell>
        <div className="admin-panel glass">
          <div className="admin-panel-head">
            <div>
              <h1 className="admin-panel-title">{currentTab.label}</h1>
              <p className="admin-panel-sub">
                Kelola data {currentTab.label} yang ditampilkan pada portal resmi Dinas Pariwisata Provinsi Sulawesi Tengah
              </p>
            </div>
            {activeTab !== 'ikm' && (
              <motion.button
                type="button"
                onClick={openAdd}
                className="admin-btn admin-btn-amber"
                whileTap={reduce ? undefined : { scale: SCALE.press }}
                transition={SPRING.press}
              >
                <Plus className="ic-sm" strokeWidth={2.4} />
                <span>Tambah {activeModeLabel}</span>
              </motion.button>
            )}
          </div>

          {(activeTab === 'hunian' || activeTab === 'statistik') && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 18 }}>
              <button
                type="button"
                onClick={() => setSubMode('data')}
                className={`admin-section-subnav-link ${subMode === 'data' ? 'active' : ''}`}
                style={{ cursor: 'pointer' }}
              >
                <BarChart3 size={14} />
                <span>{activeTab === 'hunian' ? 'Data Hunian Bulanan (TPK)' : 'Data Kunjungan Bulanan'}</span>
              </button>
              <button
                type="button"
                onClick={() => setSubMode('pdf')}
                className={`admin-section-subnav-link ${subMode === 'pdf' ? 'active' : ''}`}
                style={{ cursor: 'pointer' }}
              >
                <FileText size={14} />
                <span>{activeTab === 'hunian' ? 'Dokumen PDF Data Hunian' : 'Dokumen PDF Laporan'}</span>
              </button>
            </div>
          )}

          {activeTab === 'ikm' ? (
            <div className="glass" style={{ padding: 20, borderRadius: 18 }}>
              {/* Banner Penjelasan By System */}
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  padding: '14px 16px',
                  borderRadius: 14,
                  background: 'rgba(16, 185, 129, 0.10)',
                  border: '1px solid rgba(16, 185, 129, 0.28)',
                  marginBottom: 20,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <ShieldCheck size={20} style={{ color: '#059669', flexShrink: 0 }} />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 13, color: '#065F46' }}>
                      Dihitung Otomatis By System (Mode Read-Only)
                    </div>
                    <div style={{ fontSize: 12, color: '#047857' }}>
                      Nilai IKM dihitung langsung dari pengisian Survei Kepuasan Masyarakat (SKM) publik sesuai PermenPAN-RB No. 14/2017 dan tidak dapat diubah manual oleh admin.
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <a
                    href="/skm"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="admin-btn admin-btn-ghost"
                    style={{ textDecoration: 'none' }}
                  >
                    <ExternalLink className="ic-sm" />
                    <span>Buka Form SKM</span>
                  </a>
                  <button
                    type="button"
                    onClick={loadData}
                    disabled={loading}
                    className="admin-btn admin-btn-amber"
                  >
                    <RefreshCw className="ic-sm" />
                    <span>{loading ? 'Memuat...' : 'Muat Ulang Data'}</span>
                  </button>
                </div>
              </div>

              {/* Ringkasan Utama */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14, marginBottom: 22 }}>
                <div style={{ padding: 16, borderRadius: 14, background: 'rgba(255,255,255,0.75)', border: '1px solid rgba(15,23,42,0.08)' }}>
                  <div style={{ fontSize: 12, color: '#64748B', fontWeight: 600 }}>Nilai IKM Otomatis (0 - 100)</div>
                  <div style={{ fontSize: 28, fontWeight: 800, color: '#0F172A', marginTop: 4 }}>
                    {ikm.totalResponden > 0 ? Number(ikm.nilai).toFixed(2) : '0.00'}
                  </div>
                </div>
                <div style={{ padding: 16, borderRadius: 14, background: 'rgba(255,255,255,0.75)', border: '1px solid rgba(15,23,42,0.08)' }}>
                  <div style={{ fontSize: 12, color: '#64748B', fontWeight: 600 }}>Predikat Mutu Pelayanan</div>
                  <div style={{ fontSize: 18, fontWeight: 800, color: '#059669', marginTop: 8 }}>
                    {ikm.predikat}
                  </div>
                </div>
                <div style={{ padding: 16, borderRadius: 14, background: 'rgba(255,255,255,0.75)', border: '1px solid rgba(15,23,42,0.08)' }}>
                  <div style={{ fontSize: 12, color: '#64748B', fontWeight: 600 }}>Total Responden Masyarakat</div>
                  <div style={{ fontSize: 28, fontWeight: 800, color: '#0F172A', marginTop: 4 }}>
                    {ikm.totalResponden}
                  </div>
                </div>
                <div style={{ padding: 16, borderRadius: 14, background: 'rgba(255,255,255,0.75)', border: '1px solid rgba(15,23,42,0.08)' }}>
                  <div style={{ fontSize: 12, color: '#64748B', fontWeight: 600 }}>Indeks Anti-Korupsi (IPAK)</div>
                  <div style={{ fontSize: 28, fontWeight: 800, color: '#0284C7', marginTop: 4 }}>
                    {ikm.totalResponden > 0 ? Number(ikm.nilaiIpak).toFixed(2) : '0.00'}
                  </div>
                  {ikm.totalResponden > 0 && (
                    <div style={{ fontSize: 11, color: '#64748B', marginTop: 2 }}>
                      Kepercayaan Pusat: <strong>{ikm.kepercayaanPusat}/10</strong> · Daerah: <strong>{ikm.kepercayaanDaerah}/10</strong>
                    </div>
                  )}
                </div>
              </div>

              {/* Rekap per 4 Layanan Resmi */}
              <h3 style={{ fontSize: 14, fontWeight: 700, color: '#0F172A', marginBottom: 10 }}>
                Rekapitulasi per Jenis Layanan (4 Survei Resmi)
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12, marginBottom: 22 }}>
                {(ikm.perLayanan || []).map((lay) => (
                  <div
                    key={lay.slug}
                    style={{
                      padding: 14,
                      borderRadius: 14,
                      background: 'rgba(255,255,255,0.75)',
                      border: '1px solid rgba(15,23,42,0.08)',
                    }}
                  >
                    <div style={{ fontSize: 13, fontWeight: 700, color: '#0F172A' }}>{lay.judul}</div>
                    <div style={{ fontSize: 11, color: '#64748B', marginTop: 2 }}>{lay.subjudul}</div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10, paddingTop: 8, borderTop: '1px solid rgba(15,23,42,0.06)' }}>
                      <span style={{ fontSize: 12, color: '#475569', fontWeight: 600 }}>{lay.responden} responden</span>
                      <span style={{ fontSize: 13, fontWeight: 800, color: lay.responden > 0 ? '#059669' : '#94A3B8' }}>
                        {lay.responden > 0 ? `${Number(lay.nilai).toFixed(2)} (${lay.predikat})` : 'Belum ada data'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Rincian 9 Unsur Pelayanan */}
              <h3 style={{ fontSize: 14, fontWeight: 700, color: '#0F172A', marginBottom: 10 }}>
                Rincian 9 Unsur Pelayanan (U1 - U9)
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10, marginBottom: 22 }}>
                {(ikm.unsur || []).map((u, idx) => (
                  <div
                    key={u.kode || idx}
                    style={{
                      padding: 12,
                      borderRadius: 12,
                      background: 'rgba(248,250,252,0.9)',
                      border: '1px solid rgba(15,23,42,0.08)',
                    }}
                  >
                    <div style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>
                      {u.kode} — {u.nama}
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, fontSize: 12 }}>
                      <span style={{ color: '#64748B' }}>NRR: <strong>{ikm.totalResponden > 0 ? Number(u.nrr).toFixed(3) : '-'}</strong></span>
                      <span style={{ color: '#059669', fontWeight: 800 }}>
                        {ikm.totalResponden > 0 ? `${Number(u.nilai).toFixed(2)}` : '-'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Responden Terbaru */}
              <h3 style={{ fontSize: 14, fontWeight: 700, color: '#0F172A', marginBottom: 10 }}>
                Responden Terbaru ({(ikm.recentResponden || []).length})
              </h3>
              {(ikm.recentResponden || []).length === 0 ? (
                <div style={{ padding: 20, borderRadius: 12, background: 'rgba(248,250,252,0.9)', textAlign: 'center', fontSize: 13, color: '#64748B' }}>
                  Belum ada masyarakat yang mengisi Survei SKM. Silakan klik tombol <strong>Buka Form SKM</strong> atau scan QR Code di Beranda untuk mencoba mengisi survei.
                </div>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table className="admin-table" style={{ width: '100%' }}>
                    <thead>
                      <tr>
                        <th>Tanggal</th>
                        <th>Layanan</th>
                        <th>Profil Responden</th>
                        <th>Skor IKM</th>
                        <th>Saran / Masukan</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ikm.recentResponden.map((r) => (
                        <tr key={r.id}>
                          <td style={{ whiteSpace: 'nowrap' }}>{formatDateId(r.created_at)}</td>
                          <td style={{ fontWeight: 600 }}>{r.nama_layanan}</td>
                          <td style={{ fontSize: 12, color: '#475569' }}>
                            {r.pendidikan}, {r.usia} thn ({r.pekerjaan})
                          </td>
                          <td style={{ fontWeight: 800, color: '#059669' }}>{Number(r.nilai_ikm).toFixed(2)}</td>
                          <td style={{ fontSize: 12, color: '#334155', maxWidth: 260 }}>
                            {r.saran || <span style={{ color: '#94A3B8' }}>-</span>}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ) : (
            <>
              <div className="admin-toolbar" style={{ marginBottom: 16 }}>
                <div className="admin-search-box" style={{ maxWidth: 360 }}>
                  <Search className="ic" />
                  <input
                    type="text"
                    placeholder={`Cari ${currentTab.label.toLowerCase()}...`}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
                <span className="admin-count-note">
                  {filteredRows.length} data
                </span>
              </div>

              <div className="admin-table-wrap">
                {loading ? (
                  <div style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {[...Array(5)].map((_, i) => (
                      <div key={i} className="admin-skeleton" style={{ height: 48 }} />
                    ))}
                  </div>
                ) : filteredRows.length === 0 ? (
                  <div className="admin-empty-note">Belum ada data {currentTab.label.toLowerCase()}.</div>
                ) : (
                  <table className="admin-table">
                    <thead>
                      <tr>
                        {isHunianMonthly ? (
                          <>
                            <th>Tahun</th>
                            <th>Bulan</th>
                            <th>TPK Bintang (%)</th>
                            <th>TPK Non-Bintang (%)</th>
                            <th>Lama Menginap</th>
                            <th>Jumlah Tamu</th>
                          </>
                        ) : isStatMonthly ? (
                          <>
                            <th>Tahun</th>
                            <th>Bulan</th>
                            <th>Wisatawan Domestik</th>
                            <th>Mancanegara</th>
                          </>
                        ) : isStatPdf ? (
                          <>
                            <th>Preview</th>
                            <th>Tahun</th>
                            <th>Judul Laporan PDF</th>
                            <th>Deskripsi</th>
                          </>
                        ) : activeTab === 'event' ? (
                          <>
                            <th>Preview</th>
                            <th>Nama Event</th>
                            <th>Tanggal</th>
                            <th>Lokasi</th>
                          </>
                        ) : activeTab === 'rencana' ? (
                          <>
                            <th>Judul Publikasi</th>
                            <th>Jadwal Rilis</th>
                            <th>Status</th>
                          </>
                        ) : (
                          <>
                            <th>Preview</th>
                            <th>Judul</th>
                            <th>Deskripsi</th>
                            {activeTab === 'paket' && <th>Brosur PDF</th>}
                          </>
                        )}
                        <th style={{ width: 160 }}>Aksi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredRows.map((item) => (
                        <tr key={item.id}>
                          {isHunianMonthly ? (
                            <>
                              <td><strong>{item.tahun}</strong></td>
                              <td>{item.bulan}</td>
                              <td>{Number(item.tpk_bintang || 0).toFixed(2).replace('.', ',')}%</td>
                              <td>{Number(item.tpk_non_bintang || 0).toFixed(2).replace('.', ',')}%</td>
                              <td>{Number(item.rata_lama_menginap || 0).toFixed(2).replace('.', ',')} Hari</td>
                              <td>{Number(item.jumlah_tamu || 0).toLocaleString('id-ID')}</td>
                            </>
                          ) : isStatMonthly ? (
                            <>
                              <td><strong>{item.tahun}</strong></td>
                              <td>{item.bulan}</td>
                              <td>{Number(item.domestik || 0).toLocaleString('id-ID')}</td>
                              <td>{Number(item.mancanegara || 0).toLocaleString('id-ID')}</td>
                            </>
                          ) : isStatPdf ? (
                            <>
                              <td>
                                <AdminMediaCell
                                  file={item.file}
                                  title={item.judul}
                                  label="Preview PDF"
                                  onPreview={setPreviewMedia}
                                />
                              </td>
                              <td><strong>{item.tahun}</strong></td>
                              <td><strong>{item.judul}</strong></td>
                              <td style={{ maxWidth: 280, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {item.deskripsi || '—'}
                              </td>
                            </>
                          ) : activeTab === 'event' ? (
                            <>
                              <td>
                                <AdminMediaCell file={item.gambar} title={item.judul} onPreview={setPreviewMedia} />
                              </td>
                              <td><strong>{item.judul}</strong></td>
                              <td>{formatDateId(item.tanggal)}</td>
                              <td>{item.lokasi || '—'}</td>
                            </>
                          ) : activeTab === 'rencana' ? (
                            <>
                              <td><strong>{item.judul}</strong></td>
                              <td>{formatDateId(item.jadwal_rilis)}</td>
                              <td>
                                <span className={`admin-badge ${item.status === 'Rilis' ? 'emerald' : 'amber'}`}>
                                  {item.status || 'Belum Rilis'}
                                </span>
                              </td>
                            </>
                          ) : (
                            <>
                              <td>
                                <AdminMediaCell
                                  file={activeTab === 'paket' ? item.gambar : (item.file || item.gambar)}
                                  title={item.judul}
                                  onPreview={setPreviewMedia}
                                />
                              </td>
                              <td><strong>{item.judul}</strong></td>
                              <td style={{ maxWidth: 300, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {item.deskripsi || '—'}
                              </td>
                              {activeTab === 'paket' && (
                                <td>
                                  <AdminMediaCell file={item.file_pdf} title={`Brosur: ${item.judul}`} label="Preview PDF" onPreview={setPreviewMedia} />
                                </td>
                              )}
                            </>
                          )}
                          <td>
                            <div className="admin-row-actions">
                              <button
                                type="button"
                                onClick={() => openEdit(item)}
                                className="admin-btn admin-btn-sm admin-btn-edit"
                              >
                                <Pencil className="ic-sm" />
                                <span>Edit</span>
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
            </>
          )}
        </div>
      </AdminPageShell>

      <AdminDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={`${editItem ? 'Edit' : 'Tambah'} ${activeModeLabel}`}
        submitting={submitting}
        onSubmit={handleSubmit}
      >
        {isHunianMonthly ? (
          <>
            <div className="admin-d-field">
              <label>Tahun</label>
              <input
                type="number"
                value={form.tahun || ''}
                onChange={(e) => setForm((f) => ({ ...f, tahun: e.target.value }))}
                required
              />
            </div>
            <div className="admin-d-field">
              <label>Bulan</label>
              <select
                value={form.bulan || 'Januari'}
                onChange={(e) => setForm((f) => ({ ...f, bulan: e.target.value }))}
              >
                {BULAN_LIST.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>
            <div className="admin-d-field">
              <label>TPK Hotel Berbintang (%)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="100"
                value={form.tpk_bintang ?? 0}
                onChange={(e) => setForm((f) => ({ ...f, tpk_bintang: e.target.value }))}
                required
              />
            </div>
            <div className="admin-d-field">
              <label>TPK Hotel Non-Bintang (%)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="100"
                value={form.tpk_non_bintang ?? 0}
                onChange={(e) => setForm((f) => ({ ...f, tpk_non_bintang: e.target.value }))}
                required
              />
            </div>
            <div className="admin-d-field">
              <label>Rata-Rata Lama Menginap (Hari)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={form.rata_lama_menginap ?? 0}
                onChange={(e) => setForm((f) => ({ ...f, rata_lama_menginap: e.target.value }))}
                required
              />
            </div>
            <div className="admin-d-field">
              <label>Jumlah Tamu Menginap</label>
              <input
                type="number"
                min="0"
                value={form.jumlah_tamu ?? 0}
                onChange={(e) => setForm((f) => ({ ...f, jumlah_tamu: e.target.value }))}
                required
              />
            </div>
          </>
        ) : isStatMonthly ? (
          <>
            <div className="admin-d-field">
              <label>Tahun</label>
              <input
                type="number"
                value={form.tahun || ''}
                onChange={(e) => setForm((f) => ({ ...f, tahun: e.target.value }))}
                required
              />
            </div>
            <div className="admin-d-field">
              <label>Bulan</label>
              <select
                value={form.bulan || 'Januari'}
                onChange={(e) => setForm((f) => ({ ...f, bulan: e.target.value }))}
              >
                {BULAN_LIST.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>
            <div className="admin-d-field">
              <label>Jumlah Wisatawan Domestik (Nusantara)</label>
              <input
                type="number"
                min="0"
                value={form.domestik ?? 0}
                onChange={(e) => setForm((f) => ({ ...f, domestik: e.target.value }))}
                required
              />
            </div>
            <div className="admin-d-field">
              <label>Jumlah Wisatawan Mancanegara</label>
              <input
                type="number"
                min="0"
                value={form.mancanegara ?? 0}
                onChange={(e) => setForm((f) => ({ ...f, mancanegara: e.target.value }))}
                required
              />
            </div>
          </>
        ) : activeTab === 'rencana' ? (
          <>
            <div className="admin-d-field">
              <label>Judul Rencana Publikasi</label>
              <input
                type="text"
                value={form.judul || ''}
                onChange={(e) => setForm((f) => ({ ...f, judul: e.target.value }))}
                required
              />
            </div>
            <div className="admin-d-field">
              <label>Jadwal Rilis</label>
              <input
                type="date"
                value={form.jadwal_rilis || ''}
                onChange={(e) => setForm((f) => ({ ...f, jadwal_rilis: e.target.value }))}
                required
              />
            </div>
            <div className="admin-d-field">
              <label>Status</label>
              <select
                value={form.status || 'Belum Rilis'}
                onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
              >
                <option value="Belum Rilis">Belum Rilis</option>
                <option value="Rilis">Rilis</option>
              </select>
            </div>
          </>
        ) : (
          <>
            {isStatPdf && (
              <div className="admin-d-field">
                <label>Tahun Laporan</label>
                <input
                  type="number"
                  value={form.tahun || ''}
                  onChange={(e) => setForm((f) => ({ ...f, tahun: e.target.value }))}
                  required
                />
              </div>
            )}
            <div className="admin-d-field">
              <label>Judul</label>
              <input
                type="text"
                value={form.judul || ''}
                onChange={(e) => setForm((f) => ({ ...f, judul: e.target.value }))}
                required
              />
            </div>
            {activeTab === 'event' && (
              <>
                <div className="admin-d-field">
                  <label>Tanggal Event</label>
                  <input
                    type="date"
                    value={form.tanggal || ''}
                    onChange={(e) => setForm((f) => ({ ...f, tanggal: e.target.value }))}
                    required
                  />
                </div>
                <div className="admin-d-field">
                  <label>Lokasi</label>
                  <input
                    type="text"
                    placeholder="cth: Kabupaten Poso / Kota Palu"
                    value={form.lokasi || ''}
                    onChange={(e) => setForm((f) => ({ ...f, lokasi: e.target.value }))}
                  />
                </div>
              </>
            )}
            <div className="admin-d-field">
              <label>Deskripsi</label>
              <textarea
                rows={4}
                value={form.deskripsi || ''}
                onChange={(e) => setForm((f) => ({ ...f, deskripsi: e.target.value }))}
              />
            </div>
            {activeTab === 'paket' ? (
              <>
                <div className="admin-d-field">
                  <label>Gambar Cover (JPG / PNG / WEBP)</label>
                  <AdminDropzone
                    accept="image/*"
                    previewUrl={filePrimaryPreview}
                    fileName={filePrimary?.name || editItem?.gambar}
                    fileUrl={resolveAdminMediaUrl(editItem?.gambar)}
                    onPreviewFile={setPreviewMedia}
                    hint="Pilih gambar paket wisata"
                    onFileSelect={(f) => {
                      setFilePrimary(f);
                      setFilePrimaryPreview(URL.createObjectURL(f));
                    }}
                  />
                </div>
                <div className="admin-d-field">
                  <label>Brosur PDF (Opsional)</label>
                  <AdminDropzone
                    accept=".pdf"
                    fileName={fileSecondary?.name || editItem?.file_pdf}
                    fileUrl={resolveAdminMediaUrl(editItem?.file_pdf)}
                    onPreviewFile={setPreviewMedia}
                    hint="Pilih dokumen brosur PDF"
                    onFileSelect={(f) => setFileSecondary(f)}
                  />
                </div>
              </>
            ) : (
              <div className="admin-d-field">
                <label>
                  {activeTab === 'event'
                    ? 'Poster / Gambar Event'
                    : (isStatPdf || isHunianPdf)
                      ? 'Berkas Dokumen PDF'
                      : 'Berkas Dokumen / Gambar'}
                </label>
                <AdminDropzone
                  accept={activeTab === 'event' ? 'image/*' : (isStatPdf || isHunianPdf) ? '.pdf' : '.pdf,.doc,.docx,image/*'}
                  previewUrl={filePrimaryPreview}
                  fileName={filePrimary?.name || editItem?.gambar || editItem?.file}
                  fileUrl={resolveAdminMediaUrl(editItem?.gambar || editItem?.file)}
                  onPreviewFile={setPreviewMedia}
                  hint={(isStatPdf || isHunianPdf) ? 'Klik untuk memilih berkas PDF laporan' : 'Klik untuk memilih berkas'}
                  onFileSelect={(f) => {
                    setFilePrimary(f);
                    setFilePrimaryPreview(f.type?.startsWith('image/') ? URL.createObjectURL(f) : null);
                  }}
                />
              </div>
            )}
          </>
        )}
      </AdminDrawer>

      <AdminMediaPreviewModal media={previewMedia} onClose={() => setPreviewMedia(null)} />

      <AdminConfirmModal
        open={Boolean(deleteTarget)}
        title={`Hapus ${currentTab.label}`}
        message={`Yakin ingin menghapus "${deleteTarget?.judul || `${deleteTarget?.bulan} ${deleteTarget?.tahun}`}"?`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </AdminLayout>
  );
};

export default AdminInfoPariwisata;
