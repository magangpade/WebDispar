import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import Footer from './Footer';
import StatistikPengunjung from './StatistikPengunjung';
import BackToTop from './BackToTop';
import SurveiKepuasan from './SurveiKepuasan';
import PortalGuidanceTour from './PortalGuidanceTour';
import { useTheme } from '../context/ThemeContext';

export const MainLayout = ({ children, language, setLanguage }) => {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const { isOriginal } = useTheme();
  const location = useLocation();
  const isHome = location.pathname === '/';

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col w-full antialiased selection:bg-amber-500 selection:text-slate-950">
      {/* Glassy Top Navigation Bar */}
      <Navbar
        onToggleMobile={() => setIsMobileOpen((prev) => !prev)}
        language={language}
        setLanguage={setLanguage}
      />

      {/* Drawer Sidebar untuk Mobile & Tablet (lg:hidden) */}
      <Sidebar
        isMobileOpen={isMobileOpen}
        setIsMobileOpen={setIsMobileOpen}
        language={language}
        setLanguage={setLanguage}
      />

      {/* Backdrop overlay saat drawer sidebar mobile terbuka */}
      {isMobileOpen && (
        <div
          onClick={() => setIsMobileOpen(false)}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden transition-opacity"
        />
      )}

      {/* Konten Utama Full-Width di Laptop */}
      <main className={`flex-1 w-full overflow-x-hidden ${isOriginal && !isHome ? 'pt-20' : ''}`}>
        {children}
      </main>

      {/* Footer */}
      <Footer />

      {/* Floating Widget Statistik Pengunjung (Pojok Kiri Bawah) */}
      <StatistikPengunjung language={language} />

      {/* Floating Widget Survei Kepuasan Masyarakat / Wonderful Indonesia (Pojok Kiri Bawah - Stacked) */}
      <SurveiKepuasan language={language} />

      {/* Floating Widget Panduan Interaktif Web */}
      <PortalGuidanceTour language={language} />

      {/* Floating Button Back to Top (Pojok Kanan Bawah) */}
      <BackToTop language={language} />
    </div>
  );
};

export default MainLayout;