import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import api from '../../services/api';
import { htmlToPlainText } from '../../utils/sanitize';
import { getImageSrc } from '../../utils/imageHelper';
import {
  AdminConfirmModal,
  AdminDrawer,
  AdminDropzone,
  AdminLayout,
  AdminMediaCell,
  AdminMediaPreviewModal,
  AdminPageShell,
  resolveAdminMediaUrl,
  useAdminToast,
} from './components/AdminUI';
import { SCALE, SPRING } from './adminMotion';

const PPID_PROFIL_PAGES = [
  { id: 'ppid_profil', label: 'Profil PPID' },
  { id: 'ppid_struktur', label: 'Struktur Organisasi PPID' },
  { id: 'ppid_visi_misi', label: 'Visi & Misi PPID' },
  { id: 'ppid_maklumat', label: 'Maklumat Pelayanan' },
  { id: 'ppid_tugas', label: 'Tugas PPID & Pelaksana' },
  { id: 'ppid_standar', label: 'Standar Pelayanan Publik' },
];

const DIRECT_INFO_TABS = {
  'setiap-saat': 'ppid_setiap_saat',
  'serta-merta': 'ppid_serta_merta',
  dikecualikan: 'ppid_dikecualikan',
  'prosedur-pengaduan': 'ppid_pengaduan',
};

const TAB_META = {
  items: {
    title: 'Dokumen Berkala & Informasi Publik',
    sub: 'Kelola seluruh dokumen Daftar Informasi Publik & Informasi Secara Berkala lintas kategori',
    addLabel: 'Tambah Dokumen',
    unit: 'dokumen informasi publik',
  },
  'laporan-tahunan': {
    title: 'Laporan Tahunan PPID',
    sub: 'Kelola dokumentasi Laporan Tahunan Pelaksanaan Keterbukaan Informasi Publik pada halaman publik /ppid/laporan-tahunan',
    addLabel: 'Tambah Laporan Tahunan',
    unit: 'laporan tahunan PPID',
  },
  'setiap-saat': {
    title: 'Informasi Setiap Saat',
    sub: 'Kelola SK, dokumen, dan informasi publik yang wajib tersedia setiap saat pada halaman publik /ppid/informasi-setiap-saat',
    addLabel: 'Tambah Informasi Setiap Saat',
    unit: 'dokumen informasi setiap saat',
  },
  'serta-merta': {
    title: 'Informasi Serta Merta',
    sub: 'Kelola pengumuman darurat & informasi serta merta (/ppid/informasi-serta-merta). Jika kosong, halaman publik menampilkan status Kondisi Aman.',
    addLabel: 'Tambah Informasi Serta Merta',
    unit: 'pengumuman serta merta',
  },
  dikecualikan: {
    title: 'Informasi Dikecualikan',
    sub: 'Kelola SK penetapan & daftar klasifikasi informasi yang dikecualikan pada halaman publik /ppid/informasi-dikecualikan',
    addLabel: 'Tambah Informasi Dikecualikan',
    unit: 'dokumen informasi dikecualikan',
  },
  regulasi: {
    title: 'Regulasi Layanan Publik',
    sub: 'Kelola peraturan perundang-undangan dan regulasi kepariwisataan pada halaman publik /ppid/layanan-publik/regulasi',
    addLabel: 'Tambah Regulasi',
    unit: 'regulasi',
  },
  sk: {
    title: 'Surat Keputusan (SK) PPID',
    sub: 'Kelola Surat Keputusan resmi PPID Dinas Pariwisata Provinsi Sulawesi Tengah',
    addLabel: 'Tambah SK',
    unit: 'SK',
  },
  'prosedur-pengaduan': {
    title: 'Prosedur Pengaduan',
    sub: 'Kelola dokumen SOP, alur, kontak resmi, dan pembaruan layanan pada halaman publik /ppid/layanan-publik/prosedur-pengaduan',
    addLabel: 'Tambah Konten Pengaduan',
    unit: 'konten prosedur pengaduan',
  },
  kategori: {
    title: 'Kategori Informasi Publik',
    sub: 'Atur kategori pengelompokan dokumen pada halaman Daftar Informasi Publik & Berkala',
    addLabel: 'Tambah Kategori',
    unit: 'kategori PPID',
  },
  halaman: {
    title: 'Profil & Standar PPID',
    sub: 'Perbarui konten, gambar, dan lampiran PDF pada halaman Profil PPID, Struktur, Visi Misi, Maklumat, Tugas & Standar Pelayanan',
    addLabel: 'Tambah Konten Halaman',
    unit: 'konten profil & standar PPID',
  },
};

const VALID_TABS = Object.keys(TAB_META);

const AdminPPID = () => {
  const { showToast } = useAdminToast();
  const reduce = useReducedMotion();
  const [searchParams] = useSearchParams();
  const urlTab = searchParams.get('tab');

  const [activeTab, setActiveTab] = useState(
    VALID_TABS.includes(urlTab) ? urlTab : 'items'
  );
  const [kategoriList, setKategoriList] = useState([]);
  const [itemsList, setItemsList] = useState([]);
  const [regulasiList, setRegulasiList] = useState([]);
  const [skList, setSkList] = useState([]);
  const [profilRows, setProfilRows] = useState([]);
  const [selectedPageKey, setSelectedPageKey] = useState('');

  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedKat, setSelectedKat] = useState('');

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [drawerType, setDrawerType] = useState('items');
  const [form, setForm] = useState({
    kategori_id: '',
    subkategori: '',
    judul: '',
    link: '',
    tahun: String(new Date().getFullYear()),
    kategori: 'umum',
    nama: '',
    slug: '',
    urutan: 1,
    konten: '',
    halaman_kategori: 'ppid_profil',
    file_pdf: '',
  });
  const [file, setFile] = useState(null);
  const [pdfFile, setPdfFile] = useState(null);
  const [previewImg, setPreviewImg] = useState(null);
  const [previewMedia, setPreviewMedia] = useState(null);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const nextTab = VALID_TABS.includes(urlTab) ? urlTab : 'items';
    setActiveTab(nextTab);
    setSearch('');
  }, [urlTab]);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [katRes, itemRes, regRes, skRes, profilRes] = await Promise.all([
        api.get('/ppid/kategori').catch(() => ({ data: [] })),
        api.get('/ppid/items').catch(() => ({ data: [] })),
        api.get('/ppid/regulasi').catch(() => ({ data: [] })),
        api.get('/ppid/sk').catch(() => ({ data: [] })),
        api.get('/profil/all').catch(() => ({ data: [] })),
      ]);
      setKategoriList(Array.isArray(katRes.data) ? katRes.data : []);
      setItemsList(Array.isArray(itemRes.data) ? itemRes.data : []);
      setRegulasiList(Array.isArray(regRes.data) ? regRes.data : []);
      setSkList(Array.isArray(skRes.data) ? skRes.data : []);
      setProfilRows(Array.isArray(profilRes.data) ? profilRes.data : []);
    } catch {
      showToast('Gagal memuat data PPID', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const isProfilBasedTab = (tab) =>
    tab === 'halaman' || Boolean(DIRECT_INFO_TABS[tab]);

  const laporanKategoriId = useMemo(() => {
    const found = kategoriList.find(
      (k) => k.slug === 'laporan-tahunan' || /laporan tahunan/i.test(k.nama || '')
    );
    return found ? String(found.id) : '8';
  }, [kategoriList]);

  const laporanTahunanList = useMemo(
    () => itemsList.filter((r) => String(r.kategori_id) === String(laporanKategoriId)),
    [itemsList, laporanKategoriId]
  );

  const directInfoList = useMemo(() => {
    const targetKat = DIRECT_INFO_TABS[activeTab];
    if (!targetKat) return [];
    return profilRows.filter((r) => r.kategori === targetKat);
  }, [activeTab, profilRows]);

  const halamanList = useMemo(() => {
    const pageKeys = new Set(PPID_PROFIL_PAGES.map((p) => p.id));
    return profilRows.filter((r) => pageKeys.has(r.kategori));
  }, [profilRows]);

  const openAdd = () => {
    setEditItem(null);
    setDrawerType(activeTab);
    setFile(null);
    setPdfFile(null);
    setPreviewImg(null);
    setForm({
      kategori_id:
        activeTab === 'laporan-tahunan'
          ? laporanKategoriId
          : selectedKat || (kategoriList[0]?.id ? String(kategoriList[0].id) : ''),
      subkategori: '',
      judul: '',
      link: '',
      tahun: String(new Date().getFullYear()),
      kategori: 'umum',
      nama: '',
      slug: '',
      urutan: kategoriList.length + 1,
      konten: '',
      halaman_kategori: DIRECT_INFO_TABS[activeTab] || selectedPageKey || 'ppid_profil',
      file_pdf: '',
    });
    setDrawerOpen(true);
  };

  const openEdit = (row) => {
    setEditItem(row);
    setDrawerType(activeTab);
    setFile(null);
    setPdfFile(null);
    const isImg = row.gambar && !/\.pdf(\?.*)?$/i.test(row.gambar);
    setPreviewImg(isImg ? getImageSrc(row.gambar, '') : null);
    setForm({
      kategori_id: String(
        activeTab === 'laporan-tahunan'
          ? laporanKategoriId
          : row.kategori_id || selectedKat || (kategoriList[0]?.id ?? '')
      ),
      subkategori: row.subkategori || '',
      judul: row.judul || '',
      link: row.link || '',
      tahun: row.tahun ? String(row.tahun) : String(new Date().getFullYear()),
      kategori: row.kategori || 'umum',
      nama: row.nama || '',
      slug: row.slug || '',
      urutan: row.urutan ?? 1,
      konten: htmlToPlainText(row.konten || ''),
      halaman_kategori: row.kategori || DIRECT_INFO_TABS[activeTab] || selectedPageKey || 'ppid_profil',
      file_pdf: row.file_pdf || '',
    });
    setDrawerOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (drawerType === 'kategori') {
      if (!form.nama.trim()) {
        showToast('Nama kategori wajib diisi', 'error');
        return;
      }
    } else if (!form.judul.trim()) {
      showToast('Judul wajib diisi', 'error');
      return;
    }

    setSubmitting(true);
    try {
      if (drawerType === 'kategori') {
        const payload = {
          nama: form.nama.trim(),
          slug: form.slug.trim(),
          urutan: Number(form.urutan) || 0,
        };
        if (editItem) {
          await api.put(`/ppid/kategori/${editItem.id}`, payload);
          showToast('Kategori PPID berhasil diperbarui');
        } else {
          await api.post('/ppid/kategori', payload);
          showToast('Kategori PPID berhasil ditambahkan');
        }
      } else if (isProfilBasedTab(drawerType)) {
        const targetKat = DIRECT_INFO_TABS[drawerType] || form.halaman_kategori;
        const fd = new FormData();
        fd.append('kategori', targetKat);
        fd.append('judul', form.judul.trim());
        fd.append('konten', htmlToPlainText(form.konten || ''));
        if (file) fd.append('gambar', file);
        else if (editItem?.gambar) fd.append('gambar_lama', editItem.gambar);
        if (pdfFile) fd.append('file_pdf', pdfFile);
        else if (form.file_pdf?.trim()) fd.append('file_pdf', form.file_pdf.trim());
        else if (editItem?.file_pdf) fd.append('file_pdf_lama', editItem.file_pdf);

        if (editItem) {
          await api.put(`/profil/${editItem.id}`, fd, {
            headers: { 'Content-Type': 'multipart/form-data' },
          });
          showToast(`${TAB_META[drawerType]?.title || 'Data'} berhasil diperbarui`);
        } else {
          await api.post('/profil', fd, {
            headers: { 'Content-Type': 'multipart/form-data' },
          });
          showToast(`${TAB_META[drawerType]?.title || 'Data'} berhasil ditambahkan`);
        }
      } else {
        const fd = new FormData();
        if (file) fd.append('file', file);
        else if (editItem?.file) fd.append('file_lama', editItem.file);

        if (drawerType === 'items' || drawerType === 'laporan-tahunan') {
          fd.append(
            'kategori_id',
            drawerType === 'laporan-tahunan' ? laporanKategoriId : form.kategori_id
          );
          fd.append('subkategori', drawerType === 'laporan-tahunan' ? '' : form.subkategori || '');
          fd.append('judul', form.judul);
          fd.append('link', form.link);
          fd.append('tahun', form.tahun);
          const itemLabel =
            drawerType === 'laporan-tahunan' ? 'Laporan Tahunan PPID' : 'Dokumen PPID';
          if (editItem) {
            await api.put(`/ppid/items/${editItem.id}`, fd, {
              headers: { 'Content-Type': 'multipart/form-data' },
            });
            showToast(`${itemLabel} berhasil diperbarui`);
          } else {
            await api.post('/ppid/items', fd, {
              headers: { 'Content-Type': 'multipart/form-data' },
            });
            showToast(`${itemLabel} berhasil ditambahkan`);
          }
        } else if (drawerType === 'regulasi') {
          fd.append('judul', form.judul);
          fd.append('kategori', form.kategori);
          if (editItem) {
            await api.put(`/ppid/regulasi/${editItem.id}`, fd, {
              headers: { 'Content-Type': 'multipart/form-data' },
            });
            showToast('Regulasi berhasil diperbarui');
          } else {
            await api.post('/ppid/regulasi', fd, {
              headers: { 'Content-Type': 'multipart/form-data' },
            });
            showToast('Regulasi berhasil ditambahkan');
          }
        } else {
          fd.append('judul', form.judul);
          fd.append('tahun', form.tahun);
          if (editItem) {
            await api.put(`/ppid/sk/${editItem.id}`, fd, {
              headers: { 'Content-Type': 'multipart/form-data' },
            });
            showToast('SK PPID berhasil diperbarui');
          } else {
            await api.post('/ppid/sk', fd, {
              headers: { 'Content-Type': 'multipart/form-data' },
            });
            showToast('SK PPID berhasil ditambahkan');
          }
        }
      }

      setDrawerOpen(false);
      loadAll();
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal menyimpan data PPID', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const endpoint =
        activeTab === 'items' || activeTab === 'laporan-tahunan'
          ? `/ppid/items/${deleteTarget.id}`
          : activeTab === 'regulasi'
            ? `/ppid/regulasi/${deleteTarget.id}`
            : activeTab === 'sk'
              ? `/ppid/sk/${deleteTarget.id}`
              : activeTab === 'kategori'
                ? `/ppid/kategori/${deleteTarget.id}`
                : `/profil/${deleteTarget.id}`;
      await api.delete(endpoint);
      showToast('Data berhasil dihapus');
      setDeleteTarget(null);
      loadAll();
    } catch {
      showToast('Gagal menghapus data', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (activeTab === 'items') {
      return itemsList.filter((r) => {
        const matchKat = !selectedKat || String(r.kategori_id) === String(selectedKat);
        const matchQ =
          !q ||
          (r.judul || '').toLowerCase().includes(q) ||
          (r.kategori_nama || '').toLowerCase().includes(q) ||
          (r.subkategori || '').toLowerCase().includes(q);
        return matchKat && matchQ;
      });
    }
    if (activeTab === 'laporan-tahunan') {
      return laporanTahunanList.filter(
        (r) =>
          !q ||
          (r.judul || '').toLowerCase().includes(q) ||
          String(r.tahun || '').includes(q)
      );
    }
    if (activeTab === 'regulasi') {
      return regulasiList.filter(
        (r) =>
          !q ||
          (r.judul || '').toLowerCase().includes(q) ||
          (r.kategori || '').toLowerCase().includes(q)
      );
    }
    if (activeTab === 'sk') {
      return skList.filter(
        (r) =>
          !q ||
          (r.judul || '').toLowerCase().includes(q) ||
          String(r.tahun || '').includes(q)
      );
    }
    if (activeTab === 'kategori') {
      return kategoriList.filter(
        (r) =>
          !q ||
          (r.nama || '').toLowerCase().includes(q) ||
          (r.slug || '').toLowerCase().includes(q)
      );
    }
    if (DIRECT_INFO_TABS[activeTab]) {
      return directInfoList.filter(
        (r) =>
          !q ||
          (r.judul || '').toLowerCase().includes(q) ||
          (r.konten || '').toLowerCase().includes(q)
      );
    }
    return halamanList.filter((r) => {
      const matchPage = !selectedPageKey || r.kategori === selectedPageKey;
      const matchQ =
        !q ||
        (r.judul || '').toLowerCase().includes(q) ||
        (r.konten || '').toLowerCase().includes(q);
      return matchPage && matchQ;
    });
  }, [
    activeTab,
    itemsList,
    laporanTahunanList,
    regulasiList,
    skList,
    kategoriList,
    directInfoList,
    halamanList,
    search,
    selectedKat,
    selectedPageKey,
  ]);

  const totalTabCount =
    activeTab === 'items'
      ? itemsList.length
      : activeTab === 'laporan-tahunan'
        ? laporanTahunanList.length
        : activeTab === 'regulasi'
          ? regulasiList.length
          : activeTab === 'sk'
            ? skList.length
            : activeTab === 'kategori'
              ? kategoriList.length
              : DIRECT_INFO_TABS[activeTab]
                ? directInfoList.length
                : halamanList.length;

  const resolveFileHref = (row) => {
    if (row.file) return getImageSrc(row.file, '');
    if (row.link) return row.link;
    if (row.file_pdf) return resolveAdminMediaUrl(row.file_pdf);
    if (row.gambar) return resolveAdminMediaUrl(row.gambar);
    return '';
  };

  const getPageLabel = (key) =>
    PPID_PROFIL_PAGES.find((p) => p.id === key)?.label || key;

  const currentMeta = TAB_META[activeTab] || TAB_META.items;

  return (
    <AdminLayout drawerOpen={drawerOpen}>
      <AdminPageShell>
        <div className="admin-panel glass">
          <div className="admin-panel-head">
            <div>
              <h1 className="admin-panel-title">{currentMeta.title}</h1>
              <p className="admin-panel-sub">
                {currentMeta.sub} — <strong>{totalTabCount}</strong> {currentMeta.unit}.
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
              <span>{currentMeta.addLabel}</span>
            </motion.button>
          </div>

          <div className="admin-toolbar" style={{ marginTop: 4 }}>
            <div className="admin-search-box" style={{ maxWidth: 340 }}>
              <Search className="ic" />
              <input
                type="text"
                placeholder={
                  activeTab === 'kategori'
                    ? 'Cari kategori PPID...'
                    : `Cari ${currentMeta.title.toLowerCase()}...`
                }
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            {activeTab === 'items' && (
              <select
                className="admin-select-inline"
                aria-label="Filter kategori informasi publik"
                value={selectedKat}
                onChange={(e) => setSelectedKat(e.target.value)}
              >
                <option value="">Semua Kategori PPID</option>
                {kategoriList.map((k) => (
                  <option key={k.id} value={k.id}>
                    {k.nama}
                  </option>
                ))}
              </select>
            )}

            {activeTab === 'halaman' && (
              <select
                className="admin-select-inline"
                aria-label="Filter halaman profil PPID"
                value={selectedPageKey}
                onChange={(e) => setSelectedPageKey(e.target.value)}
              >
                <option value="">Semua Halaman Profil &amp; Standar PPID</option>
                {PPID_PROFIL_PAGES.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="admin-table-wrap">
            {loading ? (
              <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="admin-skeleton" style={{ height: 48 }} />
                ))}
              </div>
            ) : filteredRows.length === 0 ? (
              <div className="admin-empty-note">
                {activeTab === 'serta-merta'
                  ? 'Saat ini tidak ada Informasi Serta Merta aktif (web publik menampilkan status Kondisi Aman & Terkendali). Klik "Tambah Informasi Serta Merta" jika ada pengumuman darurat.'
                  : activeTab === 'prosedur-pengaduan'
                    ? 'Belum ada dokumen SOP atau pembaruan tambahan untuk Prosedur Pengaduan (web publik menampilkan alur & kanal pengaduan standar). Klik "Tambah Konten Pengaduan" untuk menambahkan SOP PDF, infografis, atau pengumuman.'
                    : activeTab === 'halaman'
                      ? 'Belum ada pembaruan kustom untuk halaman ini (web publik memakai tampilan standar bawaan). Klik "Tambah Konten Halaman" untuk menambahkan pembaruan.'
                      : `Belum ada data ${currentMeta.title} yang cocok.`}
              </div>
            ) : (
              <table className="admin-table">
                <thead>
                  {activeTab === 'items' && (
                    <tr>
                      <th>No</th>
                      <th>Nama Dokumen</th>
                      <th>Kategori</th>
                      <th>Tahun</th>
                      <th>Aksi</th>
                    </tr>
                  )}
                  {activeTab === 'laporan-tahunan' && (
                    <tr>
                      <th>No</th>
                      <th>Judul Laporan Tahunan</th>
                      <th>Tahun</th>
                      <th>Berkas / Tautan</th>
                      <th>Aksi</th>
                    </tr>
                  )}
                  {activeTab === 'regulasi' && (
                    <tr>
                      <th>No</th>
                      <th>Nama Regulasi</th>
                      <th>Jenis</th>
                      <th>Berkas</th>
                      <th>Aksi</th>
                    </tr>
                  )}
                  {activeTab === 'sk' && (
                    <tr>
                      <th>No</th>
                      <th>Nama SK</th>
                      <th>Tahun</th>
                      <th>Berkas</th>
                      <th>Aksi</th>
                    </tr>
                  )}
                  {activeTab === 'kategori' && (
                    <tr>
                      <th>Urutan</th>
                      <th>Nama Kategori</th>
                      <th>Slug</th>
                      <th>Aksi</th>
                    </tr>
                  )}
                  {DIRECT_INFO_TABS[activeTab] && (
                    <tr>
                      <th>No</th>
                      <th>Judul &amp; Keterangan</th>
                      <th>Berkas PDF / Gambar</th>
                      <th>Aksi</th>
                    </tr>
                  )}
                  {activeTab === 'halaman' && (
                    <tr>
                      <th>Halaman Target</th>
                      <th>Judul &amp; Ringkasan</th>
                      <th>Media / PDF</th>
                      <th>Aksi</th>
                    </tr>
                  )}
                </thead>
                <tbody>
                  {filteredRows.map((row, idx) => {
                    const href = resolveFileHref(row);
                    if (activeTab === 'kategori') {
                      return (
                        <tr key={row.id}>
                          <td>{row.urutan ?? idx + 1}</td>
                          <td className="admin-doc-name">{row.nama}</td>
                          <td>
                            <span className="admin-badge blue">{row.slug}</span>
                          </td>
                          <td>
                            <div className="admin-row-actions">
                              <button
                                type="button"
                                onClick={() => openEdit(row)}
                                className="admin-btn admin-btn-sm admin-btn-edit"
                              >
                                <Pencil className="ic-sm" />
                                <span>Edit</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(row)}
                                className="admin-btn admin-btn-sm admin-btn-del"
                              >
                                <Trash2 className="ic-sm" />
                                <span>Hapus</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    }

                    if (DIRECT_INFO_TABS[activeTab]) {
                      return (
                        <tr key={row.id}>
                          <td>{idx + 1}</td>
                          <td>
                            <div className="admin-doc-name">{row.judul}</div>
                            <div style={{ fontSize: 12, color: 'var(--ink-soft)', marginTop: 2 }}>
                              {(row.konten || '').replace(/<[^>]+>/g, '').slice(0, 120) || '—'}
                            </div>
                          </td>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                              {row.file_pdf && (
                                <AdminMediaCell
                                  file={row.file_pdf}
                                  title={row.judul}
                                  label="Preview PDF"
                                  onPreview={setPreviewMedia}
                                />
                              )}
                              {row.gambar && (
                                <AdminMediaCell
                                  file={row.gambar}
                                  title={row.judul}
                                  onPreview={setPreviewMedia}
                                />
                              )}
                              {!row.file_pdf && !row.gambar && (
                                <span style={{ fontSize: 12, color: 'var(--ink-soft)' }}>—</span>
                              )}
                            </div>
                          </td>
                          <td>
                            <div className="admin-row-actions">
                              <button
                                type="button"
                                onClick={() => openEdit(row)}
                                className="admin-btn admin-btn-sm admin-btn-edit"
                              >
                                <Pencil className="ic-sm" />
                                <span>Edit</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(row)}
                                className="admin-btn admin-btn-sm admin-btn-del"
                              >
                                <Trash2 className="ic-sm" />
                                <span>Hapus</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    }

                    if (activeTab === 'halaman') {
                      return (
                        <tr key={row.id}>
                          <td>
                            <span className="admin-badge purple">{getPageLabel(row.kategori)}</span>
                          </td>
                          <td>
                            <div className="admin-doc-name">{row.judul}</div>
                            <div style={{ fontSize: 12, color: 'var(--ink-soft)', marginTop: 2 }}>
                              {(row.konten || '').replace(/<[^>]+>/g, '').slice(0, 90) || '—'}
                            </div>
                          </td>
                          <td>
                            <AdminMediaCell
                              file={row.file_pdf || row.gambar}
                              title={row.judul}
                              onPreview={setPreviewMedia}
                            />
                          </td>
                          <td>
                            <div className="admin-row-actions">
                              <button
                                type="button"
                                onClick={() => openEdit(row)}
                                className="admin-btn admin-btn-sm admin-btn-edit"
                              >
                                <Pencil className="ic-sm" />
                                <span>Edit</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(row)}
                                className="admin-btn admin-btn-sm admin-btn-del"
                              >
                                <Trash2 className="ic-sm" />
                                <span>Hapus</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    }

                    return (
                      <tr key={row.id}>
                        <td>{idx + 1}</td>
                        <td className="admin-doc-name">
                          {row.judul}
                          {activeTab === 'items' && row.subkategori && (
                            <div style={{ fontSize: 11.5, color: 'var(--ink-soft)', marginTop: 2 }}>
                              Sub: {row.subkategori}
                            </div>
                          )}
                        </td>
                        <td>
                          {activeTab === 'items' && (
                            <span className="admin-badge blue">
                              {row.kategori_nama || `Kategori #${row.kategori_id}`}
                            </span>
                          )}
                          {activeTab === 'regulasi' && (
                            <span className="admin-badge purple">{row.kategori || 'umum'}</span>
                          )}
                          {(activeTab === 'sk' || activeTab === 'laporan-tahunan') && (
                            <span className="admin-badge amber">{row.tahun || '—'}</span>
                          )}
                        </td>
                        <td>
                          {activeTab === 'items' ? (
                            row.tahun || '—'
                          ) : (
                            <AdminMediaCell
                              file={href}
                              title={row.judul}
                              onPreview={setPreviewMedia}
                            />
                          )}
                        </td>
                        <td>
                          <div className="admin-row-actions">
                            {activeTab === 'items' && href && (
                              <AdminMediaCell
                                file={href}
                                title={row.judul}
                                label="Preview"
                                onPreview={setPreviewMedia}
                              />
                            )}
                            <motion.button
                              type="button"
                              onClick={() => openEdit(row)}
                              className="admin-btn admin-btn-sm admin-btn-edit"
                              whileTap={reduce ? undefined : { scale: SCALE.press }}
                              transition={SPRING.press}
                            >
                              <Pencil className="ic-sm" />
                              <span>Edit</span>
                            </motion.button>
                            <motion.button
                              type="button"
                              onClick={() => setDeleteTarget(row)}
                              className="admin-btn admin-btn-sm admin-btn-del"
                              whileTap={reduce ? undefined : { scale: SCALE.press }}
                              transition={SPRING.press}
                            >
                              <Trash2 className="ic-sm" />
                              <span>Hapus</span>
                            </motion.button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>

          <p className="admin-count-note" style={{ marginTop: 12 }}>
            Menampilkan {filteredRows.length} dari {totalTabCount} {currentMeta.unit}
          </p>
        </div>
      </AdminPageShell>

      <AdminDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={editItem ? `Edit ${currentMeta.title}` : currentMeta.addLabel}
        submitting={submitting}
        onSubmit={handleSubmit}
      >
        {drawerType === 'kategori' ? (
          <>
            <div className="admin-d-field">
              <label htmlFor="katNama">Nama Kategori</label>
              <input
                id="katNama"
                type="text"
                placeholder="cth: Dokumen SAKIP"
                value={form.nama}
                onChange={(e) => setForm((f) => ({ ...f, nama: e.target.value }))}
                required
              />
            </div>
            <div className="admin-d-field">
              <label htmlFor="katSlug">Slug URL (Opsional — otomatis dari nama)</label>
              <input
                id="katSlug"
                type="text"
                placeholder="cth: dokumen-sakip"
                value={form.slug}
                onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
              />
            </div>
            <div className="admin-d-field">
              <label htmlFor="katUrutan">Urutan Tampil</label>
              <input
                id="katUrutan"
                type="number"
                min="0"
                value={form.urutan}
                onChange={(e) => setForm((f) => ({ ...f, urutan: e.target.value }))}
              />
            </div>
          </>
        ) : isProfilBasedTab(drawerType) ? (
          <>
            {drawerType === 'halaman' && (
              <div className="admin-d-field">
                <label htmlFor="ppidHalamanTarget">Halaman PPID Tujuan</label>
                <select
                  id="ppidHalamanTarget"
                  value={form.halaman_kategori}
                  onChange={(e) => setForm((f) => ({ ...f, halaman_kategori: e.target.value }))}
                  disabled={Boolean(editItem)}
                >
                  {PPID_PROFIL_PAGES.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div className="admin-d-field">
              <label htmlFor="ppidHalamanJudul">
                {drawerType === 'serta-merta'
                  ? 'Judul Pengumuman Darurat / Serta Merta'
                  : 'Judul Dokumen / Informasi'}
              </label>
              <input
                id="ppidHalamanJudul"
                type="text"
                placeholder={
                  drawerType === 'setiap-saat'
                    ? 'cth: SK Penetapan Daftar Informasi Publik 2026'
                    : drawerType === 'serta-merta'
                      ? 'cth: Peringatan Dini Cuaca Ekstrem Kawasan Wisata Bahari'
                      : drawerType === 'dikecualikan'
                        ? 'cth: SK Klasifikasi Informasi Dikecualikan 2026'
                        : drawerType === 'prosedur-pengaduan'
                          ? 'cth: SOP Penanganan Pengaduan Masyarakat 2026'
                          : 'cth: Pembaruan Standar Pelayanan 2026'
                }
                value={form.judul}
                onChange={(e) => setForm((f) => ({ ...f, judul: e.target.value }))}
                required
              />
            </div>
            <div className="admin-d-field">
              <label htmlFor="ppidHalamanKonten">Keterangan / Isi Informasi</label>
              <textarea
                id="ppidHalamanKonten"
                rows={5}
                placeholder="Tulis rincian informasi, keterangan dokumen, atau arahan resmi..."
                value={form.konten}
                onChange={(e) => setForm((f) => ({ ...f, konten: e.target.value }))}
              />
            </div>
            <div className="admin-d-field">
              <label>Unggah Berkas PDF Dokumen (Opsional)</label>
              <AdminDropzone
                accept=".pdf,.doc,.docx"
                fileName={pdfFile?.name || (!/^https?:\/\//i.test(editItem?.file_pdf || '') ? editItem?.file_pdf : '')}
                fileUrl={resolveAdminMediaUrl(editItem?.file_pdf)}
                onPreviewFile={setPreviewMedia}
                hint="Klik untuk unggah PDF (SK, SOP, Surat Edaran, Pengumuman)"
                onFileSelect={(f) => setPdfFile(f)}
              />
            </div>
            <div className="admin-d-field">
              <label htmlFor="ppidHalamanLink">Atau Tautan Eksternal / URL Dokumen (Opsional)</label>
              <input
                id="ppidHalamanLink"
                type="text"
                placeholder="https://... atau /images/..."
                value={form.file_pdf}
                onChange={(e) => setForm((f) => ({ ...f, file_pdf: e.target.value }))}
              />
            </div>
            <div className="admin-d-field">
              <label>Gambar / Infografis Pendukung (Opsional)</label>
              <AdminDropzone
                accept="image/*"
                previewUrl={previewImg}
                fileName={file?.name || editItem?.gambar}
                fileUrl={resolveAdminMediaUrl(editItem?.gambar)}
                onPreviewFile={setPreviewMedia}
                onFileSelect={(f) => {
                  setFile(f);
                  if (f.type.startsWith('image/')) setPreviewImg(URL.createObjectURL(f));
                  else setPreviewImg(null);
                }}
              />
            </div>
          </>
        ) : (
          <>
            <div className="admin-d-field">
              <label htmlFor="ppidJudul">Nama / Judul Dokumen</label>
              <input
                id="ppidJudul"
                type="text"
                placeholder="Masukkan nama dokumen"
                value={form.judul}
                onChange={(e) => setForm((f) => ({ ...f, judul: e.target.value }))}
                required
              />
            </div>

            {drawerType === 'items' && (
              <>
                <div className="admin-d-field">
                  <label htmlFor="ppidKategori">Kategori Informasi</label>
                  <select
                    id="ppidKategori"
                    value={form.kategori_id}
                    onChange={(e) => setForm((f) => ({ ...f, kategori_id: e.target.value }))}
                  >
                    {kategoriList.map((k) => (
                      <option key={k.id} value={k.id}>
                        {k.nama}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="admin-d-field">
                  <label htmlFor="ppidSubkategori">Subkategori Berkala (Opsional)</label>
                  <input
                    id="ppidSubkategori"
                    type="text"
                    placeholder="cth: renja, lakip, duk, lhkpn, laporan-realisasi-anggaran"
                    value={form.subkategori || ''}
                    onChange={(e) => setForm((f) => ({ ...f, subkategori: e.target.value }))}
                  />
                </div>
                <div className="admin-d-field">
                  <label htmlFor="ppidLink">Tautan Eksternal (Opsional)</label>
                  <input
                    id="ppidLink"
                    type="text"
                    placeholder="https://..."
                    value={form.link}
                    onChange={(e) => setForm((f) => ({ ...f, link: e.target.value }))}
                  />
                </div>
              </>
            )}

            {drawerType === 'laporan-tahunan' && (
              <div className="admin-d-field">
                <label htmlFor="ppidLaporanLink">Tautan Eksternal / Google Drive (Opsional jika upload PDF)</label>
                <input
                  id="ppidLaporanLink"
                  type="text"
                  placeholder="https://drive.google.com/... atau kosongkan jika upload berkas"
                  value={form.link}
                  onChange={(e) => setForm((f) => ({ ...f, link: e.target.value }))}
                />
              </div>
            )}

            {drawerType === 'regulasi' && (
              <div className="admin-d-field">
                <label htmlFor="ppidRegKat">Jenis Regulasi</label>
                <input
                  id="ppidRegKat"
                  type="text"
                  placeholder="cth: Perda, Pergub, umum"
                  value={form.kategori}
                  onChange={(e) => setForm((f) => ({ ...f, kategori: e.target.value }))}
                />
              </div>
            )}

            {(drawerType === 'items' || drawerType === 'sk' || drawerType === 'laporan-tahunan') && (
              <div className="admin-d-field">
                <label htmlFor="ppidTahun">Tahun</label>
                <input
                  id="ppidTahun"
                  type="text"
                  placeholder="cth: 2025"
                  value={form.tahun}
                  onChange={(e) => setForm((f) => ({ ...f, tahun: e.target.value }))}
                />
              </div>
            )}

            <div className="admin-d-field">
              <label>Berkas Dokumen (PDF / Gambar)</label>
              <AdminDropzone
                accept=".pdf,.doc,.docx,image/*"
                fileName={file?.name || editItem?.file}
                fileUrl={editItem ? resolveFileHref(editItem) : ''}
                onPreviewFile={setPreviewMedia}
                hint="Klik untuk memilih berkas PDF/dokumen, atau seret ke sini"
                onFileSelect={(f) => setFile(f)}
              />
            </div>
          </>
        )}
      </AdminDrawer>

      <AdminMediaPreviewModal media={previewMedia} onClose={() => setPreviewMedia(null)} />

      <AdminConfirmModal
        open={Boolean(deleteTarget)}
        title={`Hapus ${currentMeta.title}`}
        message={`Yakin ingin menghapus "${deleteTarget?.judul || deleteTarget?.nama}"?`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </AdminLayout>
  );
};

export default AdminPPID;
