import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ExternalLink, Image as ImageIcon, Lock, Pencil, Plus, Sparkles, Trash2 } from 'lucide-react';
import api from '../../services/api';
import { getImageSrc } from '../../utils/imageHelper';
import {
  AdminConfirmModal,
  AdminDrawer,
  AdminDropzone,
  AdminLayout,
  AdminMediaPreviewModal,
  AdminPageShell,
  useAdminToast,
} from './components/AdminUI';
import { SCALE, SPRING, getStaggerContainer, getStaggerItem } from './adminMotion';

const HERO_ANIMATED_SLIDE = {
  title: 'Slider Utama Beranimasi — Destinasi Wisata Unggulan Sulawesi Tengah',
  subtitle: 'Animasi dual-scene & tipografi resmi Dinas Pariwisata Sulteng (Megalit, Bukit Selena, Paisupok, Lore Lindu, Saluopa & Togian) — Selalu tampil pertama',
  scenes: [
    '/images/slider/hero-banner-destinasi-2.jpg?v=4kultra',
    '/images/slider/hero-banner-destinasi-1.jpg?v=4kultra',
  ],
};

const SliderContent = () => {
  const { showToast } = useAdminToast();
  const reduce = useReducedMotion();

  const [sliders, setSliders] = useState([]);
  const [heroSceneIdx, setHeroSceneIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({ judul: '', urutan: 1, aktif: '1', link_url: '' });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [previewMedia, setPreviewMedia] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchSliders = async () => {
    setLoading(true);
    try {
      const res = await api.get('/slider/all');
      setSliders(Array.isArray(res.data) ? res.data : []);
    } catch {
      showToast('Gagal memuat data slider', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSliders();
  }, []);

  useEffect(() => {
    if (reduce) return;
    const timer = setInterval(() => {
      setHeroSceneIdx((prev) => (prev === 0 ? 1 : 0));
    }, 3500);
    return () => clearInterval(timer);
  }, [reduce]);

  const openAdd = () => {
    setEditItem(null);
    setForm({ judul: '', urutan: sliders.length + 1, aktif: '1', link_url: '' });
    setFile(null);
    setPreview(null);
    setDrawerOpen(true);
  };

  const openEdit = (item) => {
    setEditItem(item);
    setForm({
      judul: item.judul || '',
      urutan: item.urutan || 1,
      aktif: item.aktif === 1 ? '1' : '0',
      link_url: item.link_url || '',
    });
    setFile(null);
    setPreview(item.gambar ? getImageSrc(item.gambar, '/slider/Slider.jpg') : null);
    setDrawerOpen(true);
  };

  const handleFileSelect = (f) => {
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!editItem && !file) {
      showToast('Pilih gambar slider terlebih dahulu', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('judul', form.judul);
      fd.append('urutan', String(form.urutan || 1));
      fd.append('link_url', (form.link_url || '').trim());
      if (editItem) {
        fd.append('aktif', form.aktif);
        if (file) fd.append('gambar', file);
        else if (editItem.gambar) fd.append('gambar_lama', editItem.gambar);
        await api.put(`/slider/${editItem.id}`, fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        showToast('Slider berhasil diperbarui');
      } else {
        fd.append('gambar', file);
        await api.post('/slider', fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        showToast('Slider baru berhasil ditambahkan');
      }
      setDrawerOpen(false);
      fetchSliders();
    } catch {
      showToast('Gagal menyimpan slider', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggle = async (item) => {
    const next = item.aktif === 1 ? 0 : 1;
    setSliders((prev) => prev.map((s) => (s.id === item.id ? { ...s, aktif: next } : s)));
    try {
      await api.patch(`/slider/${item.id}/toggle`, { aktif: next });
      showToast(next === 1 ? 'Slider diaktifkan' : 'Slider dinonaktifkan');
    } catch {
      setSliders((prev) => prev.map((s) => (s.id === item.id ? { ...s, aktif: item.aktif } : s)));
      showToast('Gagal mengubah status slider', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/slider/${deleteTarget.id}`);
      showToast('Slider berhasil dihapus');
      setDeleteTarget(null);
      fetchSliders();
    } catch {
      showToast('Gagal menghapus slider', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const activeCount = sliders.filter((s) => s.aktif === 1).length;
  const staggerParent = getStaggerContainer(reduce);
  const staggerItem = getStaggerItem(reduce);

  return (
    <AdminLayout drawerOpen={drawerOpen}>
      <AdminPageShell>
        <div className="admin-panel glass">
          <div className="admin-panel-head">
            <div>
              <h1 className="admin-panel-title">Slider</h1>
              <p className="admin-panel-sub">
                Kelola banner slider pada halaman utama website — 1 slider utama beranimasi (terkunci) + {sliders.length} slider tambahan ({activeCount} aktif).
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
              <span>Tambah Slider</span>
            </motion.button>
          </div>

          {loading ? (
            <div className="admin-slider-list">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="admin-skeleton" style={{ height: 98 }} />
              ))}
            </div>
          ) : (
            <motion.div
              className="admin-slider-list"
              variants={staggerParent}
              initial="hidden"
              animate="show"
            >
              {/* Slide 0: Slider Utama Beranimasi (Bawaan Sistem — Terkunci / Read-only) */}
              <motion.div
                variants={staggerItem}
                className="admin-slider-row glass"
                style={{
                  border: '1.5px solid color-mix(in srgb, var(--amber) 45%, transparent)',
                  background: 'linear-gradient(135deg, rgba(255, 251, 235, 0.72), rgba(255, 255, 255, 0.88))',
                }}
              >
                <div
                  className="admin-slider-img"
                  role="button"
                  style={{ cursor: 'pointer', position: 'relative' }}
                  title="Klik untuk preview gambar slider utama beranimasi"
                  onClick={() =>
                    setPreviewMedia({
                      url: HERO_ANIMATED_SLIDE.scenes[heroSceneIdx],
                      title: HERO_ANIMATED_SLIDE.title,
                      type: 'image',
                    })
                  }
                >
                  {HERO_ANIMATED_SLIDE.scenes.map((sceneUrl, idx) => (
                    <img loading="lazy" decoding="async"
                      key={sceneUrl}
                      src={sceneUrl}
                      alt={`Slider Utama Beranimasi Adegan ${idx + 1}`}
                      style={{
                        position: idx === 0 ? 'relative' : 'absolute',
                        inset: 0,
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        opacity: heroSceneIdx === idx ? 1 : 0,
                        transition: 'opacity 0.9s ease-in-out',
                      }}
                    />
                  ))}
                  <span
                    style={{
                      position: 'absolute',
                      bottom: 4,
                      left: 4,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 3,
                      padding: '2px 6px',
                      borderRadius: 999,
                      background: 'rgba(15, 23, 42, 0.82)',
                      color: '#fcd34d',
                      fontSize: 9.5,
                      fontWeight: 700,
                      letterSpacing: '0.02em',
                      backdropFilter: 'blur(4px)',
                    }}
                  >
                    <Sparkles size={10} />
                    <span>Animasi</span>
                  </span>
                </div>

                <div className="admin-slider-info">
                  <div className="admin-slider-name" style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span>{HERO_ANIMATED_SLIDE.title}</span>
                    <span
                      className="admin-badge"
                      style={{
                        background: 'color-mix(in srgb, var(--amber) 18%, transparent)',
                        color: 'var(--amber-dark)',
                        fontSize: 10.5,
                        fontWeight: 800,
                      }}
                    >
                      Slide #1 · Bawaan Sistem
                    </span>
                  </div>
                  <div className="admin-slider-sub">{HERO_ANIMATED_SLIDE.subtitle}</div>
                </div>

                <span
                  className="admin-badge"
                  style={{
                    background: 'rgba(5, 150, 105, 0.12)',
                    color: '#047857',
                    fontWeight: 700,
                    whiteSpace: 'nowrap',
                  }}
                >
                  Selalu Aktif
                </span>

                <div className="admin-row-actions">
                  <span
                    title="Slider utama beranimasi dikunci oleh sistem agar animasi dan tata letak hero tetap terjaga"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      padding: '7px 12px',
                      borderRadius: 999,
                      background: 'rgba(100, 116, 139, 0.12)',
                      border: '1px solid rgba(100, 116, 139, 0.22)',
                      color: 'var(--ink-soft)',
                      fontSize: 12,
                      fontWeight: 700,
                      whiteSpace: 'nowrap',
                      userSelect: 'none',
                    }}
                  >
                    <Lock size={13} />
                    <span>Terkunci</span>
                  </span>
                </div>
              </motion.div>

              {sliders.length === 0 && (
                <div className="admin-empty-note">Belum ada slider tambahan. Klik Tambah Slider untuk membuat banner baru.</div>
              )}

              {sliders.map((s) => {
                const imgSrc = getImageSrc(s.gambar, '/slider/Slider.jpg');
                const isActive = s.aktif === 1;
                return (
                  <motion.div
                    key={s.id}
                    variants={staggerItem}
                    className="admin-slider-row glass"
                  >
                    <div
                      className="admin-slider-img"
                      role={s.gambar ? 'button' : undefined}
                      style={{ cursor: s.gambar ? 'pointer' : 'default' }}
                      title={s.gambar ? 'Klik untuk preview gambar penuh' : undefined}
                      onClick={() => {
                        if (s.gambar) {
                          setPreviewMedia({ url: imgSrc, title: s.judul || `Slider #${s.urutan}`, type: 'image' });
                        }
                      }}
                    >
                      {s.gambar ? (
                        <img loading="lazy" decoding="async"
                          src={imgSrc}
                          alt={s.judul || 'Slider'}
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                        />
                      ) : (
                        <ImageIcon className="ic" />
                      )}
                    </div>

                    <div className="admin-slider-info">
                      <div className="admin-slider-name">{s.judul || '(Tanpa judul)'}</div>
                      <div className="admin-slider-sub">Banner halaman depan — Urutan {s.urutan}</div>
                      {s.link_url ? (
                        <div
                          style={{
                            marginTop: 4,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 5,
                            fontSize: 11.5,
                            color: '#1d4ed8',
                            fontWeight: 600,
                            wordBreak: 'break-all',
                          }}
                        >
                          <ExternalLink size={12} style={{ flexShrink: 0 }} />
                          <span>{s.link_url}</span>
                        </div>
                      ) : (
                        <div style={{ marginTop: 4, fontSize: 11, color: 'var(--ink-soft)', opacity: 0.75 }}>
                          Tanpa tautan eksternal (Opsional)
                        </div>
                      )}
                    </div>

                    <span className="admin-toggle-label">{isActive ? 'Aktif' : 'Nonaktif'}</span>
                    <label className="admin-switch">
                      <input
                        type="checkbox"
                        checked={isActive}
                        onChange={() => handleToggle(s)}
                        aria-label={`Aktifkan slider ${s.judul || s.id}`}
                      />
                      <span className="admin-switch-track" />
                    </label>

                    <div className="admin-row-actions">
                      <motion.button
                        type="button"
                        onClick={() => openEdit(s)}
                        className="admin-btn admin-btn-sm admin-btn-edit"
                        whileTap={reduce ? undefined : { scale: SCALE.press }}
                        transition={SPRING.press}
                      >
                        <Pencil className="ic-sm" />
                        <span>Edit</span>
                      </motion.button>
                      <motion.button
                        type="button"
                        onClick={() => setDeleteTarget(s)}
                        className="admin-btn admin-btn-sm admin-btn-del"
                        whileTap={reduce ? undefined : { scale: SCALE.press }}
                        transition={SPRING.press}
                      >
                        <Trash2 className="ic-sm" />
                        <span>Hapus</span>
                      </motion.button>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          )}
        </div>
      </AdminPageShell>

      <AdminDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={editItem ? 'Edit Slider' : 'Tambah Slider'}
        submitting={submitting}
        onSubmit={handleSubmit}
      >
        <div className="admin-d-field">
          <label htmlFor="sliderJudul">Judul Slider</label>
          <input
            id="sliderJudul"
            type="text"
            placeholder="cth: Danau Poso — Tentena"
            value={form.judul}
            onChange={(e) => setForm((f) => ({ ...f, judul: e.target.value }))}
          />
        </div>
        <div className="admin-d-field">
          <label htmlFor="sliderLinkUrl">
            Link Akses / URL Tujuan <span style={{ fontWeight: 500, opacity: 0.7 }}>(Opsional)</span>
          </label>
          <input
            id="sliderLinkUrl"
            type="text"
            placeholder="Opsional — cth: https://cekidot.dispar.my.id/kirim-surat"
            value={form.link_url}
            onChange={(e) => setForm((f) => ({ ...f, link_url: e.target.value }))}
          />
          <small style={{ display: 'block', marginTop: 6, fontSize: 11.5, color: 'var(--ink-soft)', lineHeight: 1.45 }}>
            Opsional. Isi jika banner memiliki tombol/QR atau link akses layanan (misal CEKIDOT, SP4N-LAPOR, Command Center). Kosongkan jika banner hanya bersifat informasi.
          </small>
        </div>
        <div className="admin-d-field">
          <label htmlFor="sliderUrutan">Urutan Tampil</label>
          <input
            id="sliderUrutan"
            type="number"
            min="1"
            value={form.urutan}
            onChange={(e) => setForm((f) => ({ ...f, urutan: e.target.value }))}
          />
        </div>
        {editItem && (
          <div className="admin-d-field">
            <label htmlFor="sliderStatus">Status</label>
            <select
              id="sliderStatus"
              value={form.aktif}
              onChange={(e) => setForm((f) => ({ ...f, aktif: e.target.value }))}
            >
              <option value="1">Aktif</option>
              <option value="0">Nonaktif</option>
            </select>
          </div>
        )}
        <div className="admin-d-field">
          <label>Gambar Banner</label>
          <AdminDropzone
            accept="image/jpeg,image/png,image/webp,image/jpg"
            previewUrl={preview}
            fileName={file?.name}
            hint="Klik untuk memilih gambar (JPG/PNG/WEBP), atau seret ke sini"
            onFileSelect={handleFileSelect}
          />
        </div>
      </AdminDrawer>

      <AdminMediaPreviewModal media={previewMedia} onClose={() => setPreviewMedia(null)} />

      <AdminConfirmModal
        open={Boolean(deleteTarget)}
        title="Hapus Slider"
        message={`Yakin ingin menghapus slider "${deleteTarget?.judul || '(Tanpa judul)'}"?`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </AdminLayout>
  );
};

export default SliderContent;
