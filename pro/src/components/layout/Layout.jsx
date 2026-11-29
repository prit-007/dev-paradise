// components/layout/Layout.jsx
import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Navbar from './Navbar';
import Footer from './Footer';
import CommandPalette from '@/components/common/CommandPalette';
import BackToTop from '@/components/common/BackToTop';
import { useReducedMotion } from '@/lib/useReducedMotion';
import { MOTION } from '@/lib/motion';

const Layout = () => {
  const { pathname } = useLocation();
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const reducedMotion = useReducedMotion();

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
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: reducedMotion ? 0 : 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reducedMotion ? 0 : -6 }}
            transition={{
              duration: reducedMotion ? MOTION.reducedDuration : 0.24,
              ease: MOTION.ease.enter,
            }}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>
      <Footer />
      <BackToTop />
      <CommandPalette isOpen={isPaletteOpen} onClose={() => setIsPaletteOpen(false)} />
    </div>
  );
};

export default Layout;
