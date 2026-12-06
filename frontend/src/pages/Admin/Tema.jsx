import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Building2,
  Compass,
  FileText,
  Images,
  LayoutDashboard,
  MapPin,
  Newspaper,
  RotateCcw,
  Save,
  Settings,
  User,
} from 'lucide-react';
import api from '../../services/api';
import { isOriginalTheme, useTheme } from '../../context/ThemeContext';
import { SeasonalIcon } from '../../components/SeasonalIcon';
import { AdminLayout, AdminPageShell, useAdminToast } from './components/AdminUI';
import { SCALE, SPRING } from './adminMotion';

const makeSvgPattern = (inner) =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40">${inner}</svg>`
  )}")`;

const RELIGIOUS_PATTERNS = {
  ramadhan: makeSvgPattern(
    '<path d="M20 4l3.2 8.8L32 16l-8.8 3.2L20 28l-3.2-8.8L8 16l8.8-3.2z" fill="none" stroke="rgba(255,255,255,0.18)" stroke-width="1.2"/><circle cx="20" cy="16" r="2.2" fill="rgba(255,255,255,0.16)"/>'
  ),
  iduladha: makeSvgPattern(
    '<path d="M20 5c6 5 10 10 10 16a10 10 0 01-20 0c0-6 4-11 10-16z" fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="1.2"/><circle cx="20" cy="22" r="3" fill="none" stroke="rgba(255,255,255,0.14)" stroke-width="1"/>'
  ),
  natal: makeSvgPattern(
    '<path d="M20 4v32M4 20h32M9 9l22 22M31 9L9 31" stroke="rgba(255,255,255,0.16)" stroke-width="1.1" stroke-linecap="round"/><circle cx="20" cy="20" r="3" fill="rgba(255,255,255,0.18)"/>'
  ),
  imlek: makeSvgPattern(
    '<rect x="8" y="8" width="24" height="24" rx="4" fill="none" stroke="rgba(255,255,255,0.15)" stroke-width="1.2"/><circle cx="20" cy="20" r="6" fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="1.2"/><path d="M20 8v6M20 26v6M8 20h6M26 20h6" stroke="rgba(255,255,255,0.15)" stroke-width="1.1"/>'
  ),
  nyepi: makeSvgPattern(
    '<circle cx="20" cy="20" r="11" fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="1.1"/><circle cx="20" cy="20" r="5" fill="none" stroke="rgba(255,255,255,0.18)" stroke-width="1.1"/><path d="M20 5v4M20 31v4M5 20h4M31 20h4" stroke="rgba(255,255,255,0.16)" stroke-width="1.2"/>'
  ),
  waisak: makeSvgPattern(
    '<path d="M20 8c3 5 3 11 0 16-3-5-3-11 0-16zm0 16c5-3 11-3 16 0-5 3-11 3-16 0zm0 0c-5-3-11-3-16 0 5 3 11 3 16 0z" fill="none" stroke="rgba(255,255,255,0.17)" stroke-width="1.1"/>'
  ),
  kemerdekaan: makeSvgPattern(
    '<path d="M20 5l2.4 7.4H30l-6.2 4.5 2.4 7.4L20 19.8l-6.2 4.5 2.4-7.4L10 12.4h7.6z" fill="none" stroke="rgba(255,255,255,0.18)" stroke-width="1.1"/><path d="M6 34h28" stroke="rgba(255,255,255,0.14)" stroke-width="1.4" stroke-dasharray="4 3"/>'
  ),
  kartini: makeSvgPattern(
    '<path d="M20 10c3 0 5 3 5 6s-2 4-5 4-5-1-5-4 2-6 5-6zm0 10c3 0 5 1 5 4s-2 6-5 6-5-3-5-6 2-4 5-4zm-10-5c0-3 3-5 6-5s4 2 4 5-1 5-4 5-6-2-6-5zm10 0c0-3 1-5 4-5s6 2 6 5-3 5-6 5-4-2-4-5z" fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="1"/>'
  ),
  pendidikan: makeSvgPattern(
    '<path d="M8 12c4-2 8-2 12 1 4-3 8-3 12-1v16c-4-2-8-2-12 1-4-3-8-3-12-1V12z" fill="none" stroke="rgba(255,255,255,0.17)" stroke-width="1.1"/><path d="M20 13v16" stroke="rgba(255,255,255,0.15)" stroke-width="1.1"/>'
  ),
  kebangkitan: makeSvgPattern(
    '<path d="M10 26a10 10 0 0120 0" fill="none" stroke="rgba(255,255,255,0.17)" stroke-width="1.2"/><path d="M20 8v5M10 13l3 3M30 13l-3 3M6 26h28" stroke="rgba(255,255,255,0.16)" stroke-width="1.1" stroke-linecap="round"/>'
  ),
  sumpahpemuda: makeSvgPattern(
    '<path d="M20 6l9 9-9 9-9-9z" fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="1.2"/><path d="M20 16l9 9-9 9-9-9z" fill="none" stroke="rgba(255,255,255,0.14)" stroke-width="1.2"/>'
  ),
  pahlawan: makeSvgPattern(
    '<path d="M10 30L30 10M30 30L10 10" stroke="rgba(255,255,255,0.16)" stroke-width="1.3" stroke-linecap="round"/><path d="M20 15l1.8 3.6 4 .6-2.9 2.8.7 4-3.6-1.9-3.6 1.9.7-4-2.9-2.8 4-.6z" fill="none" stroke="rgba(255,255,255,0.18)" stroke-width="1"/>'
  ),
  pancasila: makeSvgPattern(
    '<path d="M20 6l11 4v10c0 7-4.5 12-11 14-6.5-2-11-7-11-14V10l11-4z" fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="1.1"/><path d="M20 13l1.6 3.4 3.7.5-2.7 2.6.6 3.7-3.2-1.7-3.2 1.7.6-3.7-2.7-2.6 3.7-.5z" fill="none" stroke="rgba(255,255,255,0.18)" stroke-width="1"/>'
  ),
  batik: makeSvgPattern(
    '<ellipse cx="20" cy="11" rx="4" ry="7" fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="1.1"/><ellipse cx="20" cy="29" rx="4" ry="7" fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="1.1"/><ellipse cx="11" cy="20" rx="7" ry="4" fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="1.1"/><ellipse cx="29" cy="20" rx="7" ry="4" fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="1.1"/><circle cx="20" cy="20" r="2.2" fill="rgba(255,255,255,0.18)"/>'
  ),
};

const getReligiousPattern = (key) => {
  if (!key) return null;
  const k = String(key).toLowerCase();
  if (k.includes('ramadhan') || k.includes('crescent') || k.includes('moon')) return RELIGIOUS_PATTERNS.ramadhan;
  if (k.includes('iduladha') || k.includes('mosque')) return RELIGIOUS_PATTERNS.iduladha;
  if (k.includes('natal') || k.includes('tree') || k.includes('sparkle')) return RELIGIOUS_PATTERNS.natal;
  if (k.includes('imlek') || k.includes('lantern')) return RELIGIOUS_PATTERNS.imlek;
  if (k.includes('nyepi') || k.includes('om')) return RELIGIOUS_PATTERNS.nyepi;
  if (k.includes('waisak') || k.includes('lotus')) return RELIGIOUS_PATTERNS.waisak;
  if (k.includes('kartini')) return RELIGIOUS_PATTERNS.kartini;
  if (k.includes('pendidikan')) return RELIGIOUS_PATTERNS.pendidikan;
  if (k.includes('kebangkitan')) return RELIGIOUS_PATTERNS.kebangkitan;
  if (k.includes('sumpah pemuda')) return RELIGIOUS_PATTERNS.sumpahpemuda;
  if (k.includes('pahlawan')) return RELIGIOUS_PATTERNS.pahlawan;
  if (k.includes('pancasila')) return RELIGIOUS_PATTERNS.pancasila;
  if (k.includes('batik')) return RELIGIOUS_PATTERNS.batik;
  if (k.includes('kemerdekaan')) return RELIGIOUS_PATTERNS.kemerdekaan;
  return null;
};

const PRESET_CATEGORIES = [
  {
    id: 'default',
    label: 'Bawaan Portal',
    title: 'Tema Bawaan Portal',
    presets: [
      {
        nama: 'Sulteng Biru Ungu (Default)',
        desc: 'Gradasi biru–ungu khas Dinas Pariwisata.',
        primary: '#1F5BA6',
        secondary: '#383087',
        accent: '#5C2180',
        highlight: '#F59E0B',
        badge_icon: 'none',
        seasonal_badge: '',
      },
      {
        nama: 'Royal Deep Ocean',
        desc: 'Biru samudra dalam dan tenang.',
        primary: '#0369A1',
        secondary: '#1E40AF',
        accent: '#312E81',
        highlight: '#38BDF8',
        badge_icon: 'none',
        seasonal_badge: '',
      },
      {
        nama: 'WebDispar Original',
        desc: 'Navy malam solid (#0B192C), biru langit (#0284C7), emas (#F59E0B) + Navbar full glassy modern.',
        primary: '#0284C7',
        secondary: '#0B192C',
        accent: '#0B192C',
        highlight: '#F59E0B',
        badge_icon: 'none',
        seasonal_badge: '',
        isOriginal: true,
      },
      {
        nama: 'Teluk Tomini Emerald',
        desc: 'Toska zamrud pesisir dan laut tropis Sulawesi Tengah.',
        primary: '#0F766E',
        secondary: '#115E59',
        accent: '#134E4A',
        highlight: '#2DD4BF',
        badge_icon: 'none',
        seasonal_badge: '',
      },
    ],
  },
  {
    id: 'keagamaan',
    label: 'Keagamaan',
    title: '1. Preset Tema Keagamaan',
    presets: [
      {
        nama: 'Ramadhan & Idulfitri',
        desc: 'Hijau zamrud, emas, putih krem — Hangat, islami, elegan.',
        primary: '#059669',
        secondary: '#047857',
        accent: '#064E3B',
        highlight: '#FBBF24',
        badge_icon: 'ketupat',
        seasonal_badge: 'Ramadhan & Idulfitri',
      },
      {
        nama: 'Iduladha',
        desc: 'Hijau olive, krem, emas — Tenang dan religius.',
        primary: '#4D7C0F',
        secondary: '#3F6212',
        accent: '#365314',
        highlight: '#FDE68A',
        badge_icon: 'ketupat',
        seasonal_badge: 'Selamat Hari Raya Iduladha',
      },
      {
        nama: 'Natal & Tahun Baru',
        desc: 'Merah marun, hijau pinus, emas — Meriah dan hangat.',
        primary: '#7F1D1D',
        secondary: '#14532D',
        accent: '#064E3B',
        highlight: '#FACC15',
        badge_icon: 'natal',
        seasonal_badge: 'Natal & Tahun Baru',
      },
      {
        nama: 'Tahun Baru Imlek',
        desc: 'Merah, emas, kuning — Keberuntungan dan kemakmuran.',
        primary: '#B91C1C',
        secondary: '#991B1B',
        accent: '#7F1D1D',
        highlight: '#FDE047',
        badge_icon: 'imlek',
        seasonal_badge: 'Gong Xi Fa Cai',
      },
      {
        nama: 'Hari Raya Nyepi',
        desc: 'Ungu tua, emas, putih — Sakral dan menenangkan.',
        primary: '#4C1D95',
        secondary: '#5B21B6',
        accent: '#2E1065',
        highlight: '#FBBF24',
        badge_icon: 'none',
        seasonal_badge: '',
      },
      {
        nama: 'Hari Raya Waisak',
        desc: 'Oranye saffron, emas, putih — Damai dan spiritual.',
        primary: '#C2410C',
        secondary: '#D97706',
        accent: '#9A3412',
        highlight: '#FDE047',
        badge_icon: 'none',
        seasonal_badge: '',
      },
    ],
  },
  {
    id: 'nasional',
    label: 'Nasional',
    title: '2. Preset Tema Nasional',
    presets: [
      {
        nama: 'HUT Kemerdekaan RI',
        desc: 'Merah, putih, merah marun — Patriotik dan berani.',
        primary: '#B91C1C',
        secondary: '#DC2626',
        accent: '#7F1D1D',
        highlight: '#FFFFFF',
        badge_icon: 'kemerdekaan',
        seasonal_badge: 'Dirgahayu Republik Indonesia',
      },
      {
        nama: 'Hari Kartini',
        desc: 'Pink pastel, peach, krem — Anggun dan inspiratif.',
        primary: '#BE185D',
        secondary: '#DB2777',
        accent: '#9D174D',
        highlight: '#FED7AA',
        badge_icon: 'none',
        seasonal_badge: '',
      },
      {
        nama: 'Hari Pendidikan Nasional',
        desc: 'Biru navy, kuning, putih — Cerdas dan edukatif.',
        primary: '#1E3A8A',
        secondary: '#1D4ED8',
        accent: '#172554',
        highlight: '#FACC15',
        badge_icon: 'none',
        seasonal_badge: '',
      },
      {
        nama: 'Hari Kebangkitan Nasional',
        desc: 'Merah marun, emas, putih — Semangat dan optimistis.',
        primary: '#881337',
        secondary: '#9F1239',
        accent: '#4C0519',
        highlight: '#FBBF24',
        badge_icon: 'kemerdekaan',
        seasonal_badge: 'Hari Kebangkitan Nasional',
      },
      {
        nama: 'Hari Sumpah Pemuda',
        desc: 'Merah, putih, biru navy — Persatuan dan semangat muda.',
        primary: '#B91C1C',
        secondary: '#1E40AF',
        accent: '#172554',
        highlight: '#F8FAFC',
        badge_icon: 'kemerdekaan',
        seasonal_badge: 'Hari Sumpah Pemuda',
      },
      {
        nama: 'Hari Pahlawan',
        desc: 'Hitam, merah marun, emas — Tegas dan berwibawa.',
        primary: '#111827',
        secondary: '#7F1D1D',
        accent: '#450A0A',
        highlight: '#F59E0B',
        badge_icon: 'none',
        seasonal_badge: '',
      },
      {
        nama: 'Hari Kesaktian Pancasila',
        desc: 'Merah, putih, abu-abu — Nasionalis dan formal.',
        primary: '#991B1B',
        secondary: '#475569',
        accent: '#1E293B',
        highlight: '#E2E8F0',
        badge_icon: 'kemerdekaan',
        seasonal_badge: 'Hari Kesaktian Pancasila',
      },
      {
        nama: 'Hari Batik Nasional',
        desc: 'Cokelat batik, emas, krem — Tradisional dan elegan.',
        primary: '#78350F',
        secondary: '#92400E',
        accent: '#451A03',
        highlight: '#FDE68A',
        badge_icon: 'none',
        seasonal_badge: '',
      },
    ],
  },
  {
    id: 'pariwisata',
    label: 'Pariwisata Sulteng',
    title: '3. Preset Tema Pariwisata Sulawesi Tengah',
    presets: [
      {
        nama: 'Bumi Seribu Megalit',
        desc: 'Ungu, biru, emas — Warisan megalitikum Sulteng.',
        primary: '#7C3AED',
        secondary: '#383087',
        accent: '#1F5BA6',
        highlight: '#F59E0B',
        badge_icon: 'megalit',
        seasonal_badge: 'Bumi Seribu Megalit Sulteng',
      },
      {
        nama: 'Emerald Bahari Togean',
        desc: 'Tosca, hijau zamrud, biru laut — Kepulauan Togean.',
        primary: '#0D9488',
        secondary: '#059669',
        accent: '#0369A1',
        highlight: '#FBBF24',
        badge_icon: 'none',
        seasonal_badge: '',
      },
      {
        nama: 'Pesona Danau Poso',
        desc: 'Biru danau, hijau alam, putih — Danau Poso.',
        primary: '#0284C7',
        secondary: '#0EA5E9',
        accent: '#15803D',
        highlight: '#F8FAFC',
        badge_icon: 'none',
        seasonal_badge: '',
      },
      {
        nama: 'Senja Teluk Palu',
        desc: 'Jingga, coral, biru navy — Panorama Teluk Palu.',
        primary: '#EA580C',
        secondary: '#E11D48',
        accent: '#1E293B',
        highlight: '#FDBA74',
        badge_icon: 'none',
        seasonal_badge: '',
      },
      {
        nama: 'Lore Lindu Heritage',
        desc: 'Cokelat tanah, krem batu, hijau hutan — Situs megalitikum & alam Lore Lindu.',
        primary: '#78350F',
        secondary: '#57534E',
        accent: '#166534',
        highlight: '#FEF3C7',
        badge_icon: 'megalit',
        seasonal_badge: 'Lore Lindu Heritage',
      },
      {
        nama: 'Emerald Banggai Islands',
        desc: 'Tosca, biru samudra, hijau — Kepulauan Banggai.',
        primary: '#0F766E',
        secondary: '#0369A1',
        accent: '#047857',
        highlight: '#5EEAD4',
        badge_icon: 'none',
        seasonal_badge: '',
      },
      {
        nama: 'Tropical Paradise Sulteng',
        desc: 'Hijau tropis, kuning matahari, biru — Wisata alam & pantai Sulteng.',
        primary: '#16A34A',
        secondary: '#0D9488',
        accent: '#0284C7',
        highlight: '#FACC15',
        badge_icon: 'none',
        seasonal_badge: '',
      },
    ],
  },
  {
    id: 'musiman',
    label: 'Musiman & Perayaan',
    title: '4. Preset Tema Musiman dan Perayaan',
    presets: [
      {
        nama: 'Spring Blossom',
        desc: 'Pink pastel, lavender, putih — Segar dan ceria.',
        primary: '#EC4899',
        secondary: '#A855F7',
        accent: '#7E22CE',
        highlight: '#FBCFE8',
        badge_icon: 'none',
        seasonal_badge: '',
      },
      {
        nama: 'Summer Holiday',
        desc: 'Biru laut, kuning cerah, putih — Cerah dan energik.',
        primary: '#0284C7',
        secondary: '#0EA5E9',
        accent: '#0369A1',
        highlight: '#FDE047',
        badge_icon: 'none',
        seasonal_badge: '',
      },
      {
        nama: 'Autumn Warmth',
        desc: 'Oranye, cokelat, krem — Hangat dan natural.',
        primary: '#C2410C',
        secondary: '#9A3412',
        accent: '#78350F',
        highlight: '#FEF3C7',
        badge_icon: 'none',
        seasonal_badge: '',
      },
      {
        nama: 'Midnight Celebration',
        desc: 'Navy, ungu, emas — Mewah dan modern.',
        primary: '#0F172A',
        secondary: '#312E81',
        accent: '#581C87',
        highlight: '#FBBF24',
        badge_icon: 'none',
        seasonal_badge: '',
      },
      {
        nama: 'Festival Budaya',
        desc: 'Magenta, emas, ungu — Meriah dan artistik.',
        primary: '#BE185D',
        secondary: '#9333EA',
        accent: '#581C87',
        highlight: '#FACC15',
        badge_icon: 'megalit',
        seasonal_badge: 'Festival Budaya Sulteng',
      },
    ],
  },
];

const AdminTemaContent = () => {
  const { theme, updateThemeState } = useTheme();
  const { showToast } = useAdminToast();
  const reduce = useReducedMotion();

  const [form, setForm] = useState({
    nama_tema: theme.nama_tema || 'Sulteng Biru Ungu (Default)',
    primary_color: theme.primary_color || '#1F5BA6',
    secondary_color: theme.secondary_color || '#383087',
    accent_color: theme.accent_color || '#5C2180',
    highlight_color: theme.highlight_color || '#F59E0B',
    badge_icon: theme.badge_icon || 'none',
    seasonal_badge: theme.seasonal_badge || '',
  });
  const [saving, setSaving] = useState(false);
  const [previewTarget, setPreviewTarget] = useState('user');
  const [activeCategory, setActiveCategory] = useState('all');

  useEffect(() => {
    if (theme) {
      setForm({
        nama_tema: theme.nama_tema || 'Sulteng Biru Ungu (Default)',
        primary_color: theme.primary_color || '#1F5BA6',
        secondary_color: theme.secondary_color || '#383087',
        accent_color: theme.accent_color || '#5C2180',
        highlight_color: theme.highlight_color || '#F59E0B',
        badge_icon: theme.badge_icon || 'none',
        seasonal_badge: theme.seasonal_badge || '',
      });
    }
  }, [theme]);

  const applyPreset = (preset) => {
    const updated = {
      nama_tema: preset.nama,
      primary_color: preset.primary,
      secondary_color: preset.secondary,
      accent_color: preset.accent,
      highlight_color: preset.highlight,
      badge_icon: preset.badge_icon || 'none',
      seasonal_badge: preset.seasonal_badge || '',
    };
    setForm(updated);
    updateThemeState(updated);
    showToast(`Pratinjau tema "${preset.nama}" diterapkan — klik Simpan Tema untuk menyimpan`);
  };

  const handleColorChange = (key, val) => {
    const updated = { ...form, [key]: val, nama_tema: 'Tema Kustom' };
    setForm(updated);
    updateThemeState(updated);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await api.put('/tema', form);
      updateThemeState(res.data.data);
      showToast('Tema website berhasil disimpan ke database');
    } catch {
      showToast('Gagal menyimpan tema', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    setSaving(true);
    try {
      const res = await api.post('/tema/reset');
      setForm(res.data.data);
      updateThemeState(res.data.data);
      showToast('Tema dikembalikan ke Default Dispar');
    } catch {
      showToast('Gagal mereset tema', 'error');
    } finally {
      setSaving(false);
    }
  };

  const isOriginalPreview = isOriginalTheme(form);
  const previewVars = {
    '--blue': form.primary_color,
    '--purple': form.accent_color,
    '--amber': form.highlight_color,
    '--grad': isOriginalPreview
      ? '#0b192c'
      : `linear-gradient(135deg, ${form.primary_color}, ${form.secondary_color} 55%, ${form.accent_color})`,
  };

  return (
    <AdminPageShell>
      <div className="admin-panel glass">
        <div className="admin-panel-head">
          <div>
            <h1 className="admin-panel-title">Warna Tema</h1>
            <p className="admin-panel-sub">
              Atur tampilan panel admin &amp; portal — pilih preset musiman atau racik warna sendiri.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <motion.button
              type="button"
              disabled={saving}
              onClick={handleReset}
              className="admin-btn admin-btn-ghost"
              whileTap={reduce ? undefined : { scale: SCALE.press }}
              transition={SPRING.press}
            >
              <RotateCcw className="ic-sm" />
              <span>Reset Tema</span>
            </motion.button>
            <motion.button
              type="button"
              disabled={saving}
              onClick={handleSave}
              className="admin-btn admin-btn-amber"
              whileTap={reduce ? undefined : { scale: SCALE.press }}
              transition={SPRING.press}
            >
              <Save className="ic-sm" />
              <span>{saving ? 'Menyimpan...' : 'Simpan Tema'}</span>
            </motion.button>
          </div>
        </div>

        <div className="admin-theme-split">
          <div className="admin-theme-editor-col">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
          <h2 className="admin-section-title" style={{ margin: 0 }}>
            Preset Tema
          </h2>
          <div className="admin-tabs glass" style={{ margin: 0 }} role="tablist" aria-label="Kategori preset tema">
            <button
              type="button"
              role="tab"
              aria-selected={activeCategory === 'all'}
              onClick={() => setActiveCategory('all')}
              className={`admin-tab ${activeCategory === 'all' ? 'active' : ''}`}
            >
              Semua ({PRESET_CATEGORIES.reduce((sum, c) => sum + c.presets.length, 0)})
            </button>
            {PRESET_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={activeCategory === cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`admin-tab ${activeCategory === cat.id ? 'active' : ''}`}
              >
                {cat.label} ({cat.presets.length})
              </button>
            ))}
          </div>
        </div>

        {(activeCategory === 'all'
          ? PRESET_CATEGORIES
          : PRESET_CATEGORIES.filter((cat) => cat.id === activeCategory)
        ).map((cat) => (
          <div key={cat.id} style={{ marginTop: 18 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
              <h3 style={{ fontSize: 13, fontWeight: 700, color: '#334155', margin: 0 }}>
                {cat.title}
              </h3>
              <span style={{ fontSize: 11, fontWeight: 600, color: '#64748b' }}>
                {cat.presets.length} preset
              </span>
            </div>
            <div className="admin-tema-grid">
              {cat.presets.map((preset) => {
                const active =
                  form.nama_tema === preset.nama ||
                  (form.primary_color.toLowerCase() === preset.primary.toLowerCase() &&
                    form.secondary_color.toLowerCase() === preset.secondary.toLowerCase() &&
                    form.accent_color.toLowerCase() === preset.accent.toLowerCase());
                return (
                  <motion.button
                    key={preset.nama}
                    type="button"
                    onClick={() => applyPreset(preset)}
                    className={`admin-tema-card ${active ? 'active' : ''}`}
                    whileTap={reduce ? undefined : { scale: SCALE.choice }}
                    transition={SPRING.press}
                  >
                    <div
                      className="admin-tema-preview"
                      style={
                        preset.isOriginal
                          ? {
                              background: '#0B192C',
                              boxShadow: 'inset 0 10px 0 rgba(255,255,255,0.14)',
                            }
                          : {
                              backgroundImage: (() => {
                                const pat = getReligiousPattern(preset.nama) || getReligiousPattern(preset.badge_icon);
                                const grad = `linear-gradient(135deg, ${preset.primary}, ${preset.secondary} 55%, ${preset.accent})`;
                                return pat ? `${pat}, ${grad}` : grad;
                              })(),
                              backgroundSize: (getReligiousPattern(preset.nama) || getReligiousPattern(preset.badge_icon))
                                ? '34px 34px, cover'
                                : undefined,
                            }
                      }
                    >
                      <span />
                      <span
                        style={{
                          width: 14,
                          height: 14,
                          borderRadius: '50%',
                          background: preset.highlight,
                          border: '1.5px solid rgba(255,255,255,0.7)',
                        }}
                      />
                    </div>
                    <div className="admin-tema-name">{preset.nama}</div>
                    <div className="admin-tema-desc">{preset.desc}</div>
                  </motion.button>
                );
              })}
            </div>
          </div>
        ))}

        <h2 className="admin-section-title" style={{ marginTop: 22 }}>
          Warna Kustom
        </h2>
        <div className="admin-tema-custom">
          <label className="admin-tema-field">
            Warna Utama
            <span className="admin-tema-swatch">
              <input
                type="color"
                value={form.primary_color}
                onChange={(e) => handleColorChange('primary_color', e.target.value)}
              />
              <span>{form.primary_color.toUpperCase()}</span>
            </span>
          </label>
          <label className="admin-tema-field">
            Warna Tengah
            <span className="admin-tema-swatch">
              <input
                type="color"
                value={form.secondary_color}
                onChange={(e) => handleColorChange('secondary_color', e.target.value)}
              />
              <span>{form.secondary_color.toUpperCase()}</span>
            </span>
          </label>
          <label className="admin-tema-field">
            Warna Kedua
            <span className="admin-tema-swatch">
              <input
                type="color"
                value={form.accent_color}
                onChange={(e) => handleColorChange('accent_color', e.target.value)}
              />
              <span>{form.accent_color.toUpperCase()}</span>
            </span>
          </label>
          <label className="admin-tema-field">
            Warna Aksen
            <span className="admin-tema-swatch">
              <input
                type="color"
                value={form.highlight_color}
                onChange={(e) => handleColorChange('highlight_color', e.target.value)}
              />
              <span>{form.highlight_color.toUpperCase()}</span>
            </span>
          </label>
        </div>

        <div className="admin-tema-custom" style={{ marginTop: 14 }}>
          <label className="admin-tema-field" style={{ minWidth: 240 }}>
            Ikon Tematik Hari Besar
            <select
              className="admin-select-inline"
              value={form.badge_icon}
              onChange={(e) => {
                const val = e.target.value;
                const map = {
                  ketupat: 'Ramadhan & Idul Fitri',
                  kemerdekaan: 'Dirgahayu RI',
                  natal: 'Natal & Tahun Baru',
                  imlek: 'Gong Xi Fa Cai',
                  megalit: 'Bumi Seribu Megalit',
                  none: '',
                };
                const updated = {
                  ...form,
                  badge_icon: val,
                  seasonal_badge: val !== 'none' ? form.seasonal_badge || map[val] : '',
                };
                setForm(updated);
                updateThemeState(updated);
              }}
            >
              <option value="none">Tanpa Ikon Khusus (Standar)</option>
              <option value="ketupat">Belah Ketupat (Ramadhan & Idul Fitri)</option>
              <option value="kemerdekaan">Bendera Merah Putih (HUT RI)</option>
              <option value="natal">Pohon Cemara (Natal & Tahun Baru)</option>
              <option value="imlek">Lampion (Tahun Baru Imlek)</option>
              <option value="megalit">Patung Megalit (Sulawesi Tengah)</option>
            </select>
          </label>
          <label className="admin-tema-field" style={{ minWidth: 240, flex: 1, maxWidth: 340 }}>
            Label Hari Besar
            <input
              type="text"
              className="admin-select-inline"
              disabled={form.badge_icon === 'none'}
              placeholder="Contoh: Marhaban Ya Ramadhan"
              value={form.seasonal_badge}
              onChange={(e) => {
                const updated = { ...form, seasonal_badge: e.target.value };
                setForm(updated);
                updateThemeState(updated);
              }}
            />
          </label>
        </div>

        <p className="admin-count-note" style={{ marginTop: 14 }}>
          Warna aksen langsung mengubah ikon statistik, grafik, badge, fokus input, serta portal publik setelah disimpan.
        </p>
          </div>

          <div className="admin-theme-preview-col">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
          <div>
            <h2 className="admin-section-title" style={{ margin: 0 }}>
              {previewTarget === 'user' ? 'Preview Halaman User (Publik)' : 'Preview Panel Admin'}
            </h2>
            <p className="admin-section-sub" style={{ margin: '4px 0 0' }}>
              Pratinjau langsung tampilan website — warnanya berubah mengikuti preset atau warna kustom di atas.
              <span className="pv-swatch" style={previewVars} title="Gradasi tema aktif" />
            </p>
          </div>
          <div className="admin-tabs glass" style={{ margin: 0 }} role="tablist" aria-label="Mode pratinjau tema">
            <button
              type="button"
              role="tab"
              aria-selected={previewTarget === 'user'}
              onClick={() => setPreviewTarget('user')}
              className={`admin-tab ${previewTarget === 'user' ? 'active' : ''}`}
            >
              Halaman User (Publik)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={previewTarget === 'admin'}
              onClick={() => setPreviewTarget('admin')}
              className={`admin-tab ${previewTarget === 'admin' ? 'active' : ''}`}
            >
              Panel Admin
            </button>
          </div>
        </div>

        <div className="pv-wrap" style={previewVars} aria-hidden="true">
          {previewTarget === 'user' ? (
            <div className="pv-pub-shell">
              {/* Navbar Publik */}
              <div
                className="pv-pub-navbar"
                style={
                  isOriginalPreview
                    ? {
                        background: 'rgba(11, 25, 44, 0.42)',
                        backdropFilter: 'blur(12px)',
                        borderBottom: '1px solid rgba(255, 255, 255, 0.22)',
                      }
                    : {
                        backgroundImage: (() => {
                          const pat = getReligiousPattern(form.badge_icon) || getReligiousPattern(form.seasonal_badge);
                          const grad = `linear-gradient(to right, ${form.primary_color}, ${form.secondary_color}, ${form.accent_color})`;
                          return pat ? `${pat}, ${grad}` : grad;
                        })(),
                        backgroundSize: (getReligiousPattern(form.badge_icon) || getReligiousPattern(form.seasonal_badge))
                          ? '36px 36px, cover'
                          : undefined,
                      }
                }
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <img loading="lazy" decoding="async"
                    src="/dinas-pariwisata-logo-clean.png?v=clean"
                    alt="Logo"
                    style={{ height: 28, width: 'auto', objectFit: 'contain' }}
                  />
                  <div>
                    <div style={{ fontFamily: 'Poppins, sans-serif', fontWeight: 800, fontSize: 11, lineHeight: 1.15 }}>
                      Dinas Pariwisata
                    </div>
                    <div style={{ fontSize: 7.5, fontWeight: 700, letterSpacing: 1, color: form.highlight_color }}>
                      PROVINSI SULAWESI TENGAH
                    </div>
                  </div>
                </div>
                <div className="pv-pub-navpills">
                  <span style={{ background: form.highlight_color, color: '#0b192c', fontWeight: 800 }}>Home</span>
                  <span>Profil</span>
                  <span>Informasi Publik</span>
                  <span>Info Pariwisata</span>
                  <span>Rencana Terbit</span>
                  <span>Lapor</span>
                </div>
              </div>

              {/* Hero Banner Publik */}
              <div
                className="pv-pub-hero"
                style={{ backgroundImage: 'url(/images/slider/hero-banner-destinasi-1.jpg)' }}
              >
                <div style={{ position: 'relative', zIndex: 1, maxWidth: 440 }}>
                  <span
                    style={{
                      display: 'inline-block',
                      padding: '2px 8px',
                      borderRadius: 999,
                      background: 'rgba(255,255,255,0.16)',
                      border: '1px solid rgba(255,255,255,0.28)',
                      fontSize: 8,
                      fontWeight: 700,
                      color: form.highlight_color,
                      marginBottom: 6,
                    }}
                  >
                    WONDERFUL INDONESIA • SULAWESI TENGAH
                  </span>
                  <div style={{ fontFamily: 'Poppins, sans-serif', fontWeight: 900, fontSize: 16, lineHeight: 1.2 }}>
                    Eksplorasi Keindahan Sulawesi Tengah
                  </div>
                  <div style={{ fontSize: 9.5, opacity: 0.9, marginTop: 4 }}>
                    Pesona Megalit, Bukit Selena, Danau Paisupok, Lore Lindu, dan Kepulauan Togean.
                  </div>
                  <span
                    style={{
                      display: 'inline-block',
                      marginTop: 10,
                      padding: '6px 13px',
                      borderRadius: 9,
                      background: form.highlight_color,
                      color: '#0b192c',
                      fontFamily: 'Poppins, sans-serif',
                      fontWeight: 800,
                      fontSize: 9.5,
                    }}
                  >
                    Jelajahi Destinasi
                  </span>
                </div>
              </div>

              {/* Seksi Konten Publik */}
              <div className="pv-pub-body">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ fontFamily: 'Poppins, sans-serif', fontWeight: 800, fontSize: 11.5, color: 'var(--ink)' }}>
                      Destinasi &amp; Berita Terkini
                    </div>
                    <div style={{ fontSize: 8.5, color: 'var(--ink-soft)' }}>
                      Aksen tombol, kategori, dan tautan mengikuti warna tema aktif
                    </div>
                  </div>
                  <span
                    style={{
                      padding: '3px 9px',
                      borderRadius: 999,
                      background: form.primary_color,
                      color: '#fff',
                      fontSize: 8.5,
                      fontWeight: 700,
                    }}
                  >
                    Lihat Semua
                  </span>
                </div>
                <div className="pv-pub-cards">
                  {[
                    { title: 'Danau Lindu', tag: 'Alam', img: '/images/admin/danau-lindu.jpg' },
                    { title: 'Air Terjun Saluopa', tag: 'Poso', img: '/images/admin/air-terjun-saluopa.jpg' },
                    { title: 'Kepulauan Togian', tag: 'Bahari', img: '/images/admin/kepulauan-togian.jpg' },
                  ].map((c) => (
                    <div key={c.title} className="pv-pub-card">
                      <div className="pv-pub-card-img" style={{ backgroundImage: `url(${c.img})` }}>
                        <span
                          style={{
                            position: 'absolute',
                            top: 5,
                            left: 5,
                            padding: '1px 6px',
                            borderRadius: 999,
                            background: form.primary_color,
                            color: '#fff',
                            fontSize: 7.5,
                            fontWeight: 700,
                          }}
                        >
                          {c.tag}
                        </span>
                      </div>
                      <div style={{ padding: '7px 8px' }}>
                        <div style={{ fontFamily: 'Poppins, sans-serif', fontWeight: 700, fontSize: 9.5, color: 'var(--ink)' }}>
                          {c.title}
                        </div>
                        <div style={{ fontSize: 8, fontWeight: 700, color: form.accent_color, marginTop: 2 }}>
                          Selengkapnya →
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Footer Publik */}
              <div
                className="pv-pub-footer"
                style={
                  isOriginalPreview
                    ? {
                        background: '#0B192C',
                      }
                    : {
                        backgroundImage: (() => {
                          const pat = getReligiousPattern(form.badge_icon) || getReligiousPattern(form.seasonal_badge);
                          const grad = `linear-gradient(to bottom, ${form.accent_color}, ${form.secondary_color}, ${form.primary_color})`;
                          return pat ? `${pat}, ${grad}` : grad;
                        })(),
                        backgroundSize: (getReligiousPattern(form.badge_icon) || getReligiousPattern(form.seasonal_badge))
                          ? '36px 36px, cover'
                          : undefined,
                      }
                }
              >
                <div>
                  <div style={{ fontWeight: 800, color: form.highlight_color, marginBottom: 4 }}>Quick Links</div>
                  <div>Home • Profil • PPID • Info Pariwisata</div>
                </div>
                <div>
                  <div style={{ fontWeight: 800, color: form.highlight_color, marginBottom: 4 }}>Kontak Resmi</div>
                  <div>Jl. Moh. Yamin No. 12, Palu</div>
                </div>
                <div>
                  <div style={{ fontWeight: 800, color: form.highlight_color, marginBottom: 4 }}>Dinas Pariwisata</div>
                  <div>Provinsi Sulawesi Tengah</div>
                </div>
              </div>
            </div>
          ) : (
            <>
              <div className="pv-topbar">
                <div className="pv-chip">
                  <div className="pv-chip-logo">
                    <img
                      src="/dinas-pariwisata-logo-clean.png?v=clean"
                      alt="Logo Sulawesi Tengah"
                      style={{ width: 14, height: 14, objectFit: 'contain' }}
                    />
                  </div>
                  <div>
                    <div className="pv-chip-title">Admin Panel</div>
                    <div className="pv-chip-sub">DINAS PARIWISATA SULTENG</div>
                  </div>
                </div>
                <div className="pv-pill">
                  <span className="pv-mini-item"><LayoutDashboard style={{ width: 9, height: 9 }} />Dashboard</span>
                  <span className="pv-mini-item"><Images style={{ width: 9, height: 9 }} />Slider Hero</span>
                  <span className="pv-mini-item"><Newspaper style={{ width: 9, height: 9 }} />Berita</span>
                  <span className="pv-mini-item"><Compass style={{ width: 9, height: 9 }} />DTW</span>
                  <span className="pv-mini-item"><MapPin style={{ width: 9, height: 9 }} />Desa</span>
                  <span className="pv-mini-item"><FileText style={{ width: 9, height: 9 }} />PPID</span>
                  <span className="pv-mini-item"><Building2 style={{ width: 9, height: 9 }} />Profil</span>
                  <span className="pv-mini-item active"><Settings style={{ width: 9, height: 9 }} />Pengaturan</span>
                </div>
                <div className="pv-chip">
                  <div className="pv-avatar">
                    <User style={{ width: 11, height: 11 }} />
                  </div>
                  <span className="pv-user-name">admin</span>
                </div>
              </div>

              <div className="pv-panel">
                <h4 className="pv-panel-title">Dashboard</h4>
                <p className="pv-panel-sub">Ringkasan isi website Dinas Pariwisata Provinsi Sulawesi Tengah</p>
                <div className="pv-divider" />
                <div className="pv-stats">
                  <div className="pv-stat">
                    <span className="pv-stat-ic blue"><Newspaper style={{ width: 12, height: 12 }} /></span>
                    <span className="pv-stat-num">234</span>
                    <span className="pv-stat-label">Total Berita</span>
                    <span className="pv-stat-sub">berita diterbitkan</span>
                  </div>
                  <div className="pv-stat">
                    <span className="pv-stat-ic amber"><Images style={{ width: 12, height: 12 }} /></span>
                    <span className="pv-stat-num">8</span>
                    <span className="pv-stat-label">Slider Aktif</span>
                    <span className="pv-stat-sub">dari 8 slider</span>
                  </div>
                  <div className="pv-stat">
                    <span className="pv-stat-ic emerald"><MapPin style={{ width: 12, height: 12 }} /></span>
                    <span className="pv-stat-num">44</span>
                    <span className="pv-stat-label">Daya Tarik Wisata</span>
                    <span className="pv-stat-sub">destinasi tercatat</span>
                  </div>
                  <div className="pv-stat">
                    <span className="pv-stat-ic purple"><Compass style={{ width: 12, height: 12 }} /></span>
                    <span className="pv-stat-num">10</span>
                    <span className="pv-stat-label">Desa Wisata</span>
                    <span className="pv-stat-sub">desa binaan</span>
                  </div>
                </div>

                <h5 className="pv-sec-title">Destinasi Unggulan</h5>
                <p className="pv-sec-sub">Cuplikan destinasi dan kantor Dinas Pariwisata Provinsi Sulawesi Tengah</p>
                <div className="pv-show">
                  <div className="pv-photos">
                    <div className="pv-photo" style={{ backgroundImage: 'url(/images/admin/danau-lindu.jpg)' }}>
                      <span>
                        <span className="pv-photo-name">Danau Lindu</span>
                        <span className="pv-photo-loc">Taman Nasional Lore Lindu</span>
                      </span>
                    </div>
                    <div className="pv-photo" style={{ backgroundImage: 'url(/images/admin/air-terjun-saluopa.jpg)' }}>
                      <span>
                        <span className="pv-photo-name">Air Terjun Saluopa</span>
                        <span className="pv-photo-loc">Tentena, Kab. Poso</span>
                      </span>
                    </div>
                    <div className="pv-photo" style={{ backgroundImage: 'url(/images/admin/kepulauan-togian.jpg)' }}>
                      <span>
                        <span className="pv-photo-name">Kepulauan Togian</span>
                        <span className="pv-photo-loc">Kab. Tojo Una-Una</span>
                      </span>
                    </div>
                  </div>
                  <div className="pv-office">
                    <span>
                      <span className="pv-photo-name">Kantor Dispar</span>
                      <span className="pv-photo-loc">Dinas Pariwisata Provinsi Sulawesi Tengah</span>
                    </span>
                  </div>
                </div>

                <div className="pv-chart-head" style={{ marginTop: 14 }}>
                  <div>
                    <h5 className="pv-sec-title" style={{ margin: 0 }}>Kunjungan Wisatawan</h5>
                    <p className="pv-sec-sub" style={{ margin: '2px 0 0' }}>Per tahun — domestik dan mancanegara</p>
                  </div>
                  <div className="pv-chart-total">
                    <span className="big">11.697.098</span>
                    <span className="pv-badge-up">+26,58%</span>
                    <div style={{ fontSize: 8, color: 'var(--ink-soft)', marginTop: 2 }}>Total kunjungan tahun 2025</div>
                  </div>
                </div>
                <div className="pv-legend">
                  <span><span className="pv-dot dom" />Domestik</span>
                  <span><span className="pv-dot man" />Mancanegara</span>
                </div>
                <div className="pv-chart">
                  {[
                    { yr: '2022', dom: 14, man: 3 },
                    { yr: '2023', dom: 45, man: 4 },
                    { yr: '2024', dom: 79, man: 6 },
                    { yr: '2025', dom: 96, man: 8 },
                  ].map((b) => (
                    <div key={b.yr} className="pv-year">
                      <div className="pv-bars">
                        <div className="pv-bar-col"><div className="pv-bar dom" style={{ height: `${b.dom}%` }} /></div>
                        <div className="pv-bar-col"><div className="pv-bar man" style={{ height: `${b.man}%`, minHeight: 3 }} /></div>
                      </div>
                      <div className="pv-year-label">{b.yr}</div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
          </div>
        </div>
      </div>
    </AdminPageShell>
  );
};

const AdminTema = () => (
  <AdminLayout>
    <AdminTemaContent />
  </AdminLayout>
);

export default AdminTema;
