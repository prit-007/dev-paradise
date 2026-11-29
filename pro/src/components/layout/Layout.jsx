// components/layout/Layout.jsx
import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import CommandPalette from '@/components/common/CommandPalette';
import BackToTop from '@/components/common/BackToTop';

const Layout = () => {
  const { pathname } = useLocation();
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);

  // Scroll to top on navigation change
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);

  // Global Cmd+K / Ctrl+K shortcut for Command Palette
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="flex flex-col min-h-screen bg-[#FDF2F8] dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-300">
      {/* Feature 6: Accessible Skip to Content Link */}
      <a
        href="#main-content"
        onClick={() => {
          const el = document.getElementById('main-content');
          if (el) {
            el.focus();
            el.scrollIntoView({ behavior: 'smooth' });
          }
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 z-[999] px-4 py-2.5 bg-[#EC4899] text-white font-heading font-semibold text-sm rounded-xl shadow-xl focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#EC4899] transition-all"
      >
        Skip to main content
      </a>

      <Navbar onOpenSearch={() => setIsPaletteOpen(true)} />
      <main id="main-content" tabIndex={-1} className="flex-grow outline-none">
        <Outlet />
      </main>
      <Footer />
      <BackToTop />
      <CommandPalette isOpen={isPaletteOpen} onClose={() => setIsPaletteOpen(false)} />
    </div>
  );
};

export default Layout;
