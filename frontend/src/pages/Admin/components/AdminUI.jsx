import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'framer-motion';
import {
  Briefcase,
  Building2,
  Check,
  ChevronDown,
  Compass,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Globe,
  Images,
  Inbox,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  Newspaper,
  Settings,
  Sparkles,
  Upload,
  User,
  Users,
  X,
} from 'lucide-react';
import api from '../../../services/api';
import { getImageSrc } from '../../../utils/imageHelper';
import '../admin.css';
import {
  BLUR,
  SCALE,
  SPRING,
  SPRING_SHEET,
  TRANSITION,
  getPageVariants,
} from '../adminMotion';

const useIsMobile = (breakpoint = 720) => {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= breakpoint : false
  );
  useEffect(() => {
    const mq = window.matchMedia(`(max-width: ${breakpoint}px)`);
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, [breakpoint]);
  return isMobile;
};

export const ADMIN_SECTIONS = [
  {
    id: 'home',
    label: 'Home',
    shortLabel: 'Home',
    desc: 'Ringkasan, Slider Hero Beranda, Nilai IKM & Video Beranda',
    path: '/portal-internal-dispar/dashboard',
    icon: LayoutDashboard,
    subItems: [
      { label: 'Ringkasan & Pengunjung', path: '/portal-internal-dispar/dashboard' },
      { label: 'Analitik & Proyeksi', path: '/portal-internal-dispar/analitik' },
      { label: 'Slider Hero Beranda', path: '/portal-internal-dispar/slider' },
      { label: 'Nilai IKM Beranda', path: '/portal-internal-dispar/info-pariwisata?tab=ikm' },
      { label: 'Video Beranda', path: '/portal-internal-dispar/profil?sub=video_beranda' },
    ],
  },
  {
    id: 'berita',
    label: 'Berita',
    shortLabel: 'Berita',
    desc: 'Artikel Berita & Studio Poster QR',
    path: '/portal-internal-dispar/berita',
    icon: Newspaper,
    subItems: [
      { label: 'Berita & Artikel', path: '/portal-internal-dispar/berita' },
      { label: 'Studio Poster & QR', path: '/portal-internal-dispar/poster' },
    ],
  },
  {
    id: 'profil',
    label: 'Profil',
    shortLabel: 'Profil',
    desc: 'Sejarah, Visi Misi, Pimpinan, Tupoksi, Majalah, Logo & Form Hubungi Kami',
    path: '/portal-internal-dispar/profil?sub=sejarah',
    icon: Building2,
    notifKey: 'pesan',
    subItems: [
      { label: 'Sejarah', path: '/portal-internal-dispar/profil?sub=sejarah' },
      { label: 'Visi & Misi', path: '/portal-internal-dispar/profil?sub=visi_misi' },
      { label: 'Profil Pimpinan', path: '/portal-internal-dispar/profil?sub=profil_pimpinan' },
      { label: 'Tupoksi', path: '/portal-internal-dispar/profil?sub=tupoksi' },
      { label: 'Majalah', path: '/portal-internal-dispar/profil?sub=majalah' },
      { label: 'Logo Resmi', path: '/portal-internal-dispar/profil?sub=logo' },
      { label: 'Form Hubungi Kami (Pesan)', path: '/portal-internal-dispar/layanan-masuk?tab=pesan', notifKey: 'pesan' },
    ],
  },
  {
    id: 'ppid',
    label: 'Informasi Publik',
    shortLabel: 'Informasi Publik',
    desc: 'Dokumen Berkala, Laporan Tahunan, Setiap Saat, Serta Merta, Dikecualikan, Regulasi, SK, Pengaduan & Form Layanan',
    path: '/portal-internal-dispar/ppid?tab=items',
    icon: FileText,
    notifKey: 'ppidForms',
    subItems: [
      { label: 'Dokumen Berkala & Publik', path: '/portal-internal-dispar/ppid?tab=items' },
      { label: 'Laporan Tahunan PPID', path: '/portal-internal-dispar/ppid?tab=laporan-tahunan' },
      { label: 'Informasi Setiap Saat', path: '/portal-internal-dispar/ppid?tab=setiap-saat' },
      { label: 'Informasi Serta Merta', path: '/portal-internal-dispar/ppid?tab=serta-merta' },
      { label: 'Informasi Dikecualikan', path: '/portal-internal-dispar/ppid?tab=dikecualikan' },
      { label: 'Regulasi Layanan Publik', path: '/portal-internal-dispar/ppid?tab=regulasi' },
      { label: 'Surat Keputusan (SK)', path: '/portal-internal-dispar/ppid?tab=sk' },
      { label: 'Prosedur Pengaduan', path: '/portal-internal-dispar/ppid?tab=prosedur-pengaduan' },
      { label: 'Profil & Standar PPID', path: '/portal-internal-dispar/ppid?tab=halaman' },
      { label: 'Kategori PPID', path: '/portal-internal-dispar/ppid?tab=kategori' },
      { label: 'Form Permohonan Informasi', path: '/portal-internal-dispar/layanan-masuk?tab=permohonan', notifKey: 'permohonan' },
      { label: 'Form Pengajuan Keberatan', path: '/portal-internal-dispar/layanan-masuk?tab=keberatan', notifKey: 'keberatan' },
      { label: 'Survey Penilaian Layanan', path: '/portal-internal-dispar/layanan-masuk?tab=survey', notifKey: 'survey' },
    ],
  },
  {
    id: 'info-pariwisata',
    label: 'Info Pariwisata',
    shortLabel: 'Info Pariwisata',
    desc: 'DTW, Desa Wisata, Paket, Event, Hunian, Statistik, Ekraf & SDM',
    path: '/portal-internal-dispar/dtw',
    icon: Compass,
    subItems: [
      { label: 'Daya Tarik Wisata', path: '/portal-internal-dispar/dtw' },
      { label: 'Desa Wisata', path: '/portal-internal-dispar/desa-wisata' },
      { label: 'Paket Wisata', path: '/portal-internal-dispar/info-pariwisata?tab=paket' },
      { label: 'Kalender Event', path: '/portal-internal-dispar/info-pariwisata?tab=event' },
      { label: 'Data Hunian', path: '/portal-internal-dispar/info-pariwisata?tab=hunian' },
      { label: 'Statistik Kunjungan', path: '/portal-internal-dispar/info-pariwisata?tab=statistik' },
      { label: 'Ekonomi Kreatif', path: '/portal-internal-dispar/info-pariwisata?tab=ekraf' },
      { label: 'Sumber Daya', path: '/portal-internal-dispar/info-pariwisata?tab=sdm' },
    ],
  },
  {
    id: 'rencana-terbit',
    label: 'Rencana Terbit',
    shortLabel: 'Rencana Terbit',
    desc: 'Jadwal Rilis & Publikasi Resmi Dinas',
    path: '/portal-internal-dispar/info-pariwisata?tab=rencana',
    icon: Briefcase,
    subItems: [],
  },
  {
    id: 'pengaturan',
    label: 'Pengaturan',
    shortLabel: 'Pengaturan',
    desc: 'Warna Tema Web & Kelola Akun Admin',
    path: '/portal-internal-dispar/tema',
    icon: Settings,
    subItems: [
      { label: 'Warna & Tema Web', path: '/portal-internal-dispar/tema' },
      { label: 'Kelola Akun Admin', path: '/portal-internal-dispar/users' },
    ],
  },
];

export const ADMIN_NAV_ITEMS = ADMIN_SECTIONS;

const matchSubPath = (subPath, pathname, search) => {
  const [targetPath, targetQuery] = subPath.split('?');
  if (pathname !== targetPath) return false;
  const curParams = new URLSearchParams(search);
  const currentTab = curParams.get('tab');
  const currentSub = curParams.get('sub');
  if (!targetQuery) {
    if (targetPath === '/portal-internal-dispar/ppid') {
      return !currentTab || ['items', 'regulasi', 'sk'].includes(currentTab);
    }
    if (targetPath === '/portal-internal-dispar/profil') {
      return currentSub !== 'video_beranda';
    }
    return true;
  }
  const expectedParams = new URLSearchParams(targetQuery);
  const expectedSub = expectedParams.get('sub');
  if (expectedSub) {
    if (currentSub) return currentSub === expectedSub;
    if (targetPath === '/portal-internal-dispar/profil') return expectedSub === 'sejarah';
    return false;
  }
  const expectedTab = expectedParams.get('tab');
  if (currentTab) return currentTab === expectedTab;
  // Default tab fallback when no ?tab= in URL
  if (targetPath === '/portal-internal-dispar/ppid') return expectedTab === 'items';
  if (targetPath === '/portal-internal-dispar/info-pariwisata') return expectedTab === 'paket';
  if (targetPath === '/portal-internal-dispar/layanan-masuk') return expectedTab === 'pesan';
  return false;
};

const getActiveSection = (pathname, search) => {
  const params = new URLSearchParams(search);
  const tab = params.get('tab');
  const sub = params.get('sub');
  if (pathname === '/portal-internal-dispar/profil') {
    if (sub === 'video_beranda') return ADMIN_SECTIONS.find((s) => s.id === 'home');
    return ADMIN_SECTIONS.find((s) => s.id === 'profil');
  }
  if (pathname === '/portal-internal-dispar/info-pariwisata') {
    if (tab === 'rencana') return ADMIN_SECTIONS.find((s) => s.id === 'rencana-terbit');
    if (tab === 'ikm') return ADMIN_SECTIONS.find((s) => s.id === 'home');
    return ADMIN_SECTIONS.find((s) => s.id === 'info-pariwisata');
  }
  if (pathname === '/portal-internal-dispar/layanan-masuk') {
    if (!tab || tab === 'pesan') return ADMIN_SECTIONS.find((s) => s.id === 'profil');
    return ADMIN_SECTIONS.find((s) => s.id === 'ppid');
  }
  for (const sec of ADMIN_SECTIONS) {
    if (sec.path.split('?')[0] === pathname) return sec;
  }
  for (const sec of ADMIN_SECTIONS) {
    if (sec.subItems.some((item) => item.path.split('?')[0] === pathname)) return sec;
  }
  return ADMIN_SECTIONS[0];
};

const ToastContext = createContext({ showToast: () => {}, hasProvider: false });

export const useAdminToast = () => useContext(ToastContext);

export const AdminToastProvider = ({ children }) => {
  const reduce = useReducedMotion();
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success', key: 0 });
  const toastTimerRef = useRef(null);

  const showToast = useCallback((message, type = 'success') => {
    clearTimeout(toastTimerRef.current);
    setToast((prev) => ({ visible: true, message, type, key: prev.key + 1 }));
    toastTimerRef.current = setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }));
    }, 3000);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast, hasProvider: true }}>
      {children}
      <AnimatePresence>
        {toast.visible && (
          <motion.div
            key={toast.key}
            role="status"
            aria-live="polite"
            className={`admin-toast ${toast.type === 'error' ? 'error' : ''}`}
            initial={
              reduce
                ? { opacity: 0, x: '-50%' }
                : { opacity: 0, x: '-50%', y: 28, scale: SCALE.toast, filter: BLUR.surface }
            }
            animate={{ opacity: 1, x: '-50%', y: 0, scale: 1, filter: BLUR.none }}
            exit={
              reduce
                ? { opacity: 0, x: '-50%' }
                : { opacity: 0, x: '-50%', y: 18, scale: SCALE.toast, transition: TRANSITION.dismiss }
            }
            transition={SPRING.toast}
          >
            {toast.type === 'error' ? <X className="ic-sm" /> : <Check className="ic-sm" />}
            <span>{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </ToastContext.Provider>
  );
};

export const AdminPageShell = ({ children }) => {
  const reduce = useReducedMotion();
  const variants = getPageVariants(reduce);
  return (
    <motion.div variants={variants} initial="initial" animate="animate">
      {children}
    </motion.div>
  );
};

export const ADMIN_NOTIF_EVENT = 'admin-notifications-refresh';
export const notifyAdminBadgesRefresh = () => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(ADMIN_NOTIF_EVENT));
  }
};

const formatNotifCount = (n) => (n > 99 ? '99+' : String(n));

export const AdminLayout = ({ children, drawerOpen = false }) => {
  const location = useLocation();
  const reduce = useReducedMotion();
  const isMobile = useIsMobile(720);
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifs, setNotifs] = useState({
    pesan: 0,
    permohonan: 0,
    keberatan: 0,
    survey: 0,
    ppidForms: 0,
    total: 0,
  });
  const parentToast = useContext(ToastContext);
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success', key: 0 });
  const closeTimerRef = useRef(null);
  const toastTimerRef = useRef(null);
  const menuWrapRef = useRef(null);
  const fabWrapRef = useRef(null);

  const storedUser = (() => {
    try {
      return JSON.parse(localStorage.getItem('user') || '{}');
    } catch {
      return {};
    }
  })();
  const displayName = storedUser?.username || storedUser?.nama || 'admin';

  const showToast = useCallback((message, type = 'success') => {
    if (parentToast?.hasProvider) {
      parentToast.showToast(message, type);
      return;
    }
    clearTimeout(toastTimerRef.current);
    setToast((prev) => ({ visible: true, message, type, key: prev.key + 1 }));
    toastTimerRef.current = setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }));
    }, 2800);
  }, [parentToast]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      window.location.href = '/portal-internal-dispar/login';
    }
  }, []);

  useEffect(() => {
    document.body.classList.add('admin-active');
    return () => {
      if (!window.location.pathname.startsWith('/portal-internal-dispar')) {
        document.body.classList.remove('admin-active');
      }
      document.body.classList.remove('drawer-open');
      document.body.classList.remove('drawer-animating');
    };
  }, []);

  useEffect(() => {
    document.body.classList.toggle('drawer-open', drawerOpen);
    document.body.classList.add('drawer-animating');
    const t = setTimeout(() => document.body.classList.remove('drawer-animating'), 420);
    return () => clearTimeout(t);
  }, [drawerOpen]);

  useEffect(() => {
    setMenuOpen(false);
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    let active = true;
    const fetchNotifs = async (force = false) => {
      if (!localStorage.getItem('token')) return;
      const now = Date.now();
      if (!force && window.__adminNotifsCache && now - window.__adminNotifsCache.ts < 20000) {
        if (active) setNotifs(window.__adminNotifsCache.data);
        return;
      }
      try {
        const res = await api.get('/ppid/notifications');
        if (active && res.data) {
          const next = {
            pesan: Number(res.data.pesan || 0),
            permohonan: Number(res.data.permohonan || 0),
            keberatan: Number(res.data.keberatan || 0),
            survey: Number(res.data.survey || 0),
            ppidForms: Number(res.data.ppidForms || 0),
            total: Number(res.data.total || 0),
          };
          window.__adminNotifsCache = { ts: Date.now(), data: next };
          setNotifs(next);
        }
      } catch {
        // Ignore network errors silently
      }
    };
    fetchNotifs(false);
    const interval = setInterval(() => fetchNotifs(true), 30000);
    const onRefresh = () => fetchNotifs(true);
    window.addEventListener(ADMIN_NOTIF_EVENT, onRefresh);
    return () => {
      active = false;
      clearInterval(interval);
      window.removeEventListener(ADMIN_NOTIF_EVENT, onRefresh);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        setMobileOpen(false);
      }
    };
    const onClickOutside = (e) => {
      if (menuWrapRef.current && !menuWrapRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
      if (fabWrapRef.current && !fabWrapRef.current.contains(e.target)) {
        setMobileOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  const openMenu = () => {
    clearTimeout(closeTimerRef.current);
    setMenuOpen(true);
  };

  const scheduleCloseMenu = () => {
    clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => setMenuOpen(false), 220);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/portal-internal-dispar/login';
  };

  const activeSection = getActiveSection(location.pathname, location.search);
  const isNavActive = (secId) => activeSection?.id === secId;
  const currentNav = activeSection || ADMIN_SECTIONS[0];
  const CurrentNavIcon = currentNav.icon;

  return (
    <MotionConfig reducedMotion="user">
      <ToastContext.Provider value={{ showToast }}>
        <div className="admin-scope">
          <div id="app" className="admin-app">
            {/* Topbar 3-chip */}
            <header className="admin-topbar">
              <Link to="/portal-internal-dispar/dashboard" className="admin-chip glass-dark admin-chip-brand">
                <div className="admin-chip-logo">
                  <img
                    src="/dinas-pariwisata-logo-clean.png?v=clean"
                    alt="Logo Sulawesi Tengah"
                    className="w-7 h-7 object-contain drop-shadow-sm"
                  />
                </div>
                <div>
                  <div className="admin-chip-title">
                    Admin Panel <span className="admin-cms-badge">CMS</span>
                  </div>
                  <div className="admin-chip-sub">DINAS PARIWISATA SULTENG</div>
                </div>
              </Link>

              {/* Pil menu desktop (tampilan asli horizontal pill, label tombol mengikuti halaman aktif) */}
              <div
                ref={menuWrapRef}
                className={`admin-menu-wrap ${menuOpen ? 'open' : ''}`}
                onMouseEnter={openMenu}
                onMouseLeave={scheduleCloseMenu}
                onFocus={openMenu}
                onBlur={scheduleCloseMenu}
              >
                <div className="admin-menu-pill">
                  <button
                    type="button"
                    className="admin-menu-trigger"
                    aria-haspopup="true"
                    aria-expanded={menuOpen}
                    onClick={openMenu}
                    title={`Halaman aktif: ${currentNav.label} — klik/arahkan kursor untuk ganti menu`}
                  >
                    <CurrentNavIcon className="ic-sm" strokeWidth={2.4} />
                    <span>{currentNav.shortLabel || currentNav.label}</span>
                    {notifs.total > 0 && (
                      <span
                        className="admin-notif-badge admin-notif-badge--sm"
                        title={`${notifs.total} kiriman formulir baru belum ditindaklanjuti`}
                      >
                        {formatNotifCount(notifs.total)}
                      </span>
                    )}
                    <ChevronDown className="ic-sm chev" strokeWidth={2.4} />
                  </button>

                  <nav className="admin-menu-items" aria-label="Menu admin">
                    {ADMIN_SECTIONS.map((item) => {
                      const Icon = item.icon;
                      const active = isNavActive(item.id);
                      const badgeCount = item.notifKey ? Number(notifs[item.notifKey] || 0) : 0;
                      return (
                        <Link
                          key={item.id}
                          to={item.path}
                          title={`${item.label} — ${item.desc}`}
                          className={`admin-menu-item ${active ? 'active' : ''}`}
                        >
                          <Icon className="ic-sm" />
                          <span>{item.shortLabel || item.label}</span>
                          {badgeCount > 0 && (
                            <span
                              className="admin-notif-badge admin-notif-badge--sm"
                              aria-label={`${badgeCount} kiriman baru`}
                            >
                              {formatNotifCount(badgeCount)}
                            </span>
                          )}
                        </Link>
                      );
                    })}
                  </nav>
                </div>
              </div>

              {/* Chip kanan */}
              <div className="admin-chip glass-dark admin-chip-user">
                <div className="admin-avatar">
                  <User className="ic" />
                </div>
                <span className="admin-user-name">{displayName}</span>
                <Link
                  to="/"
                  target="_blank"
                  rel="noreferrer"
                  className="admin-icon-btn globe"
                  title="Buka Web Publik"
                  aria-label="Buka Web Publik"
                >
                  <Globe className="ic" />
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="admin-icon-btn"
                  title="Keluar"
                  aria-label="Keluar"
                >
                  <LogOut className="ic" />
                </button>
              </div>
            </header>

            <main className="admin-main">
              {currentNav.subItems?.length > 1 && (
                <div className="admin-section-subnav glass" aria-label={`Sub-halaman ${currentNav.label}`}>
                  <span className="admin-section-subnav-title">
                    <CurrentNavIcon size={14} />
                    <span>Kelola {currentNav.label}:</span>
                  </span>
                  <div className="admin-section-subnav-links">
                    {currentNav.subItems.map((sub) => {
                      const subActive = matchSubPath(sub.path, location.pathname, location.search);
                      const subNotif = sub.notifKey ? Number(notifs[sub.notifKey] || 0) : 0;
                      return (
                        <Link
                          key={sub.path}
                          to={sub.path}
                          className={`admin-section-subnav-link ${subActive ? 'active' : ''}`}
                        >
                          <span>{sub.label}</span>
                          {subNotif > 0 && (
                            <span
                              className="admin-notif-badge"
                              title={`${subNotif} kiriman baru pada ${sub.label}`}
                              aria-label={`${subNotif} kiriman baru`}
                            >
                              {formatNotifCount(subNotif)}
                            </span>
                          )}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}
              {children}
            </main>
          </div>

          {/* Mobile FAB + kotak popup di luar #app agar position:fixed selalu relatif terhadap viewport */}
          {!drawerOpen && (
            <div ref={fabWrapRef}>
              <motion.button
                type="button"
                className={`admin-fab-menu ${mobileOpen ? 'open' : ''}`}
                aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu'}
                aria-haspopup="true"
                aria-expanded={mobileOpen}
                whileTap={reduce ? undefined : { scale: SCALE.press }}
                transition={SPRING.press}
                onClick={() => setMobileOpen((v) => !v)}
              >
                {!mobileOpen && notifs.total > 0 && (
                  <span className="admin-notif-badge admin-notif-badge--corner">
                    {formatNotifCount(notifs.total)}
                  </span>
                )}
                <AnimatePresence mode="wait" initial={false}>
                  {mobileOpen ? (
                    <motion.span
                      key="close"
                      initial={reduce ? { opacity: 0 } : { opacity: 0, rotate: -90, scale: 0.6 }}
                      animate={{ opacity: 1, rotate: 0, scale: 1 }}
                      exit={reduce ? { opacity: 0 } : { opacity: 0, rotate: 90, scale: 0.6 }}
                      transition={TRANSITION.swap}
                      style={{ display: 'grid', placeItems: 'center' }}
                    >
                      <X className="ic" />
                    </motion.span>
                  ) : (
                    <motion.span
                      key="open"
                      initial={reduce ? { opacity: 0 } : { opacity: 0, rotate: 90, scale: 0.6 }}
                      animate={{ opacity: 1, rotate: 0, scale: 1 }}
                      exit={reduce ? { opacity: 0 } : { opacity: 0, rotate: -90, scale: 0.6 }}
                      transition={TRANSITION.swap}
                      style={{ display: 'grid', placeItems: 'center' }}
                    >
                      <Menu className="ic" />
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>

              <AnimatePresence>
                {mobileOpen && (
                  <motion.div
                    className="admin-fab-pop"
                    role="menu"
                    aria-label="Menu admin mobile"
                    initial={
                      reduce
                        ? { opacity: 0 }
                        : { opacity: 0, y: 12, scale: SCALE.popover, filter: BLUR.surface }
                    }
                    animate={{ opacity: 1, y: 0, scale: 1, filter: BLUR.none }}
                    exit={
                      reduce
                        ? { opacity: 0 }
                        : { opacity: 0, y: 8, scale: 0.92, filter: BLUR.icon }
                    }
                    transition={SPRING.pop}
                    style={{ transformOrigin: 'bottom right' }}
                  >
                    {ADMIN_SECTIONS.map((item) => {
                      const Icon = item.icon;
                      const active = isNavActive(item.id);
                      const badgeCount = item.notifKey ? Number(notifs[item.notifKey] || 0) : 0;
                      return (
                        <Link
                          key={item.id}
                          to={item.path}
                          onClick={() => setMobileOpen(false)}
                          className={`admin-m-item ${active ? 'active' : ''}`}
                        >
                          <Icon className="ic-sm" />
                          <span style={{ flex: 1 }}>{item.label}</span>
                          {badgeCount > 0 && (
                            <span className="admin-notif-badge admin-notif-badge--sm">
                              {formatNotifCount(badgeCount)}
                            </span>
                          )}
                        </Link>
                      );
                    })}
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="admin-m-item logout-item"
                    >
                      <LogOut className="ic-sm" />
                      <span>Logout</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          {/* Floating Toast */}
          <AnimatePresence>
            {toast.visible && (
              <motion.div
                key={toast.key}
                role="status"
                aria-live="polite"
                className={`admin-toast ${toast.type === 'error' ? 'error' : ''}`}
                initial={
                  reduce
                    ? { opacity: 0, x: '-50%' }
                    : { opacity: 0, x: '-50%', y: 28, scale: SCALE.toast, filter: BLUR.surface }
                }
                animate={{ opacity: 1, x: '-50%', y: 0, scale: 1, filter: BLUR.none }}
                exit={
                  reduce
                    ? { opacity: 0, x: '-50%' }
                    : { opacity: 0, x: '-50%', y: 18, scale: SCALE.toast, transition: TRANSITION.dismiss }
                }
                transition={SPRING.toast}
              >
                {toast.type === 'error' ? <X className="ic-sm" /> : <Check className="ic-sm" />}
                <span>{toast.message}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </ToastContext.Provider>
    </MotionConfig>
  );
};

export const AdminDrawer = ({
  open,
  onClose,
  title,
  onSubmit,
  submitting = false,
  submitLabel = 'Simpan',
  children,
}) => {
  const reduce = useReducedMotion();
  const isMobile = useIsMobile(720);
  const bodyRef = useRef(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  // Listener tombol Escape hanya bergantung pada [open] agar tidak re-run tiap user mengetik
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onCloseRef.current?.();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  // Auto-fokus input pertama HANYA SEKALI saat drawer pertama kali dibuka (open: false -> true)
  useEffect(() => {
    if (!open) return;
    const raf = requestAnimationFrame(() => {
      const container = bodyRef.current;
      if (!container) return;
      if (container.contains(document.activeElement)) return;
      const firstInput = container.querySelector('input:not([type="hidden"]):not([disabled]), select:not([disabled]), textarea:not([disabled])');
      if (firstInput) firstInput.focus();
    });
    return () => cancelAnimationFrame(raf);
  }, [open]);

  const initialPos = reduce ? { opacity: 0 } : isMobile ? { y: '100%' } : { x: '103%' };
  const activePos = reduce ? { opacity: 1 } : isMobile ? { y: 0 } : { x: 0 };
  const exitPos = reduce
    ? { opacity: 0 }
    : isMobile
      ? { y: '100%', transition: TRANSITION.dismiss }
      : { x: '103%', transition: TRANSITION.drawerOut };

  const drawerContent = (
    <div className="admin-scope">
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              className="admin-drawer-scrim"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={TRANSITION.overlay}
              onClick={onClose}
            />
            <motion.aside
              className="admin-drawer"
              role="dialog"
              aria-modal="true"
              aria-label={title}
              initial={initialPos}
              animate={activePos}
              exit={exitPos}
              transition={isMobile ? SPRING_SHEET : TRANSITION.drawer}
              drag={isMobile && !reduce ? 'y' : false}
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0.04, bottom: 0.35 }}
              onDragEnd={(_, info) => {
                if (isMobile && (info.offset.y > 90 || info.velocity.y > 450)) {
                  onClose();
                }
              }}
            >
              {isMobile && <div className="admin-sheet-handle" aria-hidden="true" />}
              <div className="admin-drawer-head">
                <div>
                  <span className={`admin-drawer-badge ${/^edit/i.test(title) ? 'edit' : 'add'}`}>
                    {/^edit/i.test(title) ? 'Mode Edit' : 'Tambah Data Baru'}
                  </span>
                  <h3 className="admin-drawer-title">{title}</h3>
                </div>
                <motion.button
                  type="button"
                  className="admin-drawer-close"
                  aria-label="Tutup"
                  whileTap={reduce ? undefined : { scale: SCALE.press }}
                  onClick={onClose}
                >
                  <X className="ic" />
                </motion.button>
              </div>
              <form onSubmit={onSubmit} className="admin-drawer-form">
                <motion.div
                  className="admin-drawer-body"
                  ref={bodyRef}
                  initial={reduce ? undefined : { opacity: 0, y: 8 }}
                  animate={reduce ? undefined : { opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: 0.08 }}
                >
                  {children}
                </motion.div>
                <div className="admin-drawer-foot">
                  <motion.button
                    type="button"
                    className="admin-btn admin-btn-ghost"
                    whileTap={reduce ? undefined : { scale: SCALE.press }}
                    transition={SPRING.press}
                    onClick={onClose}
                  >
                    Batal
                  </motion.button>
                  <motion.button
                    type="submit"
                    disabled={submitting}
                    className="admin-btn admin-btn-amber"
                    whileTap={reduce ? undefined : { scale: SCALE.press }}
                    transition={SPRING.press}
                  >
                    {submitting ? 'Menyimpan...' : submitLabel}
                  </motion.button>
                </div>
              </form>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(drawerContent, document.body) : null;
};

export const AdminDropzone = ({
  accept = 'image/*',
  previewUrl,
  fileName,
  fileUrl,
  onPreviewFile,
  hint = 'Klik untuk memilih berkas, atau seret ke sini',
  onFileSelect,
}) => {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const handleFiles = (files) => {
    const f = files?.[0];
    if (f) onFileSelect(f);
  };

  return (
    <div
      role="button"
      tabIndex={0}
      className={`admin-dropzone ${dragging ? 'dragging' : ''}`}
      onClick={() => inputRef.current?.click()}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          inputRef.current?.click();
        }
      }}
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        handleFiles(e.dataTransfer.files);
      }}
    >
      {previewUrl ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
          <img loading="lazy" decoding="async"
            src={previewUrl}
            alt="Preview"
            style={{ maxHeight: 150, maxWidth: '100%', borderRadius: 10, objectFit: 'cover' }}
          />
          <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--ink)' }}>
            {fileName || 'Klik atau seret untuk mengganti'}
          </span>
        </div>
      ) : fileName ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
          <FileText className="ic" style={{ color: 'var(--blue)' }} />
          <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink)', wordBreak: 'break-all' }}>{fileName}</span>
          {fileUrl && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (onPreviewFile) onPreviewFile({ url: fileUrl, title: fileName });
                else window.open(fileUrl, '_blank', 'noopener,noreferrer');
              }}
              className="admin-pdf-pill"
              style={{ marginTop: 2 }}
            >
              <Eye size={13} />
              <span>Preview Berkas Saat Ini</span>
            </button>
          )}
          <span style={{ fontSize: 11.5 }}>Klik kotak ini untuk mengganti berkas</span>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
          <Upload className="ic" />
          <span>{hint}</span>
        </div>
      )}
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        style={{ display: 'none' }}
        onChange={(e) => handleFiles(e.target.files)}
      />
    </div>
  );
};

export const AdminConfirmModal = ({
  open,
  title = 'Hapus Data',
  message,
  confirmLabel = 'Hapus',
  loading = false,
  onConfirm,
  onCancel,
}) => {
  const reduce = useReducedMotion();
  const onCancelRef = useRef(onCancel);
  onCancelRef.current = onCancel;

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onCancelRef.current?.();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const modalContent = (
    <div className="admin-scope">
      <AnimatePresence>
        {open && (
          <motion.div
            className="admin-modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={TRANSITION.overlay}
            onClick={onCancel}
          >
            <motion.div
              role="alertdialog"
              aria-modal="true"
              aria-label={title}
              className="admin-modal-card"
              initial={
                reduce
                  ? { opacity: 0 }
                  : { opacity: 0, scale: SCALE.dialog, filter: BLUR.surface, transformPerspective: 500, rotateX: -12 }
              }
              animate={
                reduce
                  ? { opacity: 1 }
                  : { opacity: 1, scale: 1, filter: BLUR.none, transformPerspective: 500, rotateX: 0 }
              }
              exit={
                reduce
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.9, filter: BLUR.icon, transition: TRANSITION.dismiss }
              }
              transition={SPRING.dialog}
              onClick={(e) => e.stopPropagation()}
            >
              <h3 style={{ margin: '0 0 8px', fontSize: 18, fontWeight: 800, color: 'var(--ink)' }}>{title}</h3>
              <p style={{ margin: '0 0 20px', fontSize: 13.5, color: 'var(--ink-soft)', lineHeight: 1.55 }}>
                {message}
              </p>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <motion.button
                  type="button"
                  className="admin-btn admin-btn-ghost"
                  whileTap={reduce ? undefined : { scale: SCALE.press }}
                  transition={SPRING.press}
                  onClick={onCancel}
                >
                  Batal
                </motion.button>
                <motion.button
                  type="button"
                  disabled={loading}
                  className="admin-btn admin-btn-danger"
                  whileTap={reduce ? undefined : { scale: SCALE.press }}
                  transition={SPRING.press}
                  onClick={onConfirm}
                >
                  {loading ? 'Menghapus...' : confirmLabel}
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : null;
};

export const isImageFile = (raw = '') => /\.(jpe?g|png|gif|webp|avif|svg)(\?|#|$)/i.test(String(raw || ''));
export const isPdfFile = (raw = '') => /\.pdf(\?|#|$)/i.test(String(raw || ''));
const getGoogleDriveEmbedUrl = (raw = '') => {
  const m = String(raw || '').match(/drive\.google\.com\/file\/d\/([^/?#]+)/i);
  return m ? `https://drive.google.com/file/d/${m[1]}/preview` : '';
};

export const resolveAdminMediaUrl = (raw) => {
  if (!raw) return '';
  return getImageSrc(raw, '');
};

export const AdminMediaCell = ({ file, title = 'Media', label, onPreview }) => {
  const url = resolveAdminMediaUrl(file);
  if (!url) {
    return <span style={{ fontSize: 12, color: 'var(--ink-soft)' }}>—</span>;
  }

  if (isImageFile(url)) {
    return (
      <button
        type="button"
        onClick={() => onPreview({ url, title, type: 'image' })}
        className="admin-media-thumb-btn"
        title={`Preview gambar: ${title}`}
      >
        <img decoding="async"
          src={url}
          alt={title}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
        />
        <span className="admin-media-thumb-zoom">
          <Eye size={13} />
        </span>
      </button>
    );
  }

  const isPdf = isPdfFile(url);
  return (
    <button
      type="button"
      onClick={() => onPreview({ url, title, type: isPdf ? 'pdf' : 'other' })}
      className="admin-pdf-pill"
      title={`Preview ${isPdf ? 'PDF' : 'dokumen'}: ${title}`}
    >
      {isPdf ? <FileText size={13} /> : <Eye size={13} />}
      <span>{label || (isPdf ? 'Preview PDF' : 'Lihat File')}</span>
    </button>
  );
};

export const AdminMediaPreviewModal = ({ media, onClose }) => {
  const reduce = useReducedMotion();
  const open = Boolean(media?.url);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onCloseRef.current?.();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const driveEmbedUrl = getGoogleDriveEmbedUrl(media?.url);
  const detectedType =
    media?.type && media.type !== 'other'
      ? media.type
      : isPdfFile(media?.url) || driveEmbedUrl
        ? 'pdf'
        : isImageFile(media?.url)
          ? 'image'
          : 'other';
  const iframeSrc = driveEmbedUrl || media?.url;

  const content = (
    <div className="admin-scope">
      <AnimatePresence>
        {open && (
          <motion.div
            className="admin-modal-overlay"
            style={{ zIndex: 120 }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={TRANSITION.overlay}
            onClick={onClose}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={media.title || 'Preview Media'}
              className="admin-media-modal"
              initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 10 }}
              transition={SPRING.dialog}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="admin-media-modal-head">
                <div style={{ minWidth: 0 }}>
                  <div className="admin-media-modal-title">{media.title || 'Preview Media'}</div>
                  <div className="admin-media-modal-url">{media.url}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                  <a
                    href={media.url}
                    target="_blank"
                    rel="noreferrer"
                    className="admin-btn admin-btn-sm admin-btn-edit"
                    style={{ textDecoration: 'none' }}
                  >
                    <ExternalLink size={14} />
                    <span>Buka Tab Baru</span>
                  </a>
                  <a
                    href={media.url}
                    download
                    className="admin-btn admin-btn-sm admin-btn-ghost"
                    style={{ textDecoration: 'none' }}
                  >
                    <Download size={14} />
                    <span>Unduh</span>
                  </a>
                  <button
                    type="button"
                    onClick={onClose}
                    className="admin-drawer-close"
                    aria-label="Tutup preview"
                  >
                    <X className="ic" />
                  </button>
                </div>
              </div>

              <div className="admin-media-modal-body">
                {detectedType === 'image' ? (
                  <img loading="lazy" decoding="async"
                    src={media.url}
                    alt={media.title || 'Preview'}
                    className="admin-media-modal-img"
                  />
                ) : detectedType === 'pdf' ? (
                  <iframe
                    src={iframeSrc}
                    title={media.title || 'Preview PDF'}
                    className="admin-media-modal-iframe"
                  />
                ) : (
                  <div style={{ textAlign: 'center', padding: '48px 20px', color: 'var(--ink-soft)' }}>
                    <FileText size={44} style={{ color: 'var(--blue)', margin: '0 auto 12px' }} />
                    <p style={{ fontWeight: 700, color: 'var(--ink)', marginBottom: 6 }}>
                      Pratinjau langsung tidak tersedia untuk format berkas ini.
                    </p>
                    <p style={{ fontSize: 13 }}>Gunakan tombol &ldquo;Buka Tab Baru&rdquo; atau &ldquo;Unduh&rdquo; di kanan atas.</p>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(content, document.body) : null;
};
