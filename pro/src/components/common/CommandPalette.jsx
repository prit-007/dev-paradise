import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import PropTypes from 'prop-types';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  X,
  ArrowRight,
  Compass,
  FolderGit2,
  Users,
  Sun,
  Moon,
  Sparkles,
  CornerDownLeft,
} from 'lucide-react';
import { projects } from '@/data/projects';
import { teamMembers } from '@/data/teamMembers';
import { useTheme } from '@/context/ThemeContext';

const useSafeNavigate = () => {
  try {
    return useNavigate();
  } catch {
    return () => {};
  }
};

const PAGES = [
  { id: 'page-home', title: 'Home', subtitle: 'Studio overview & interactive console', path: '/', group: 'Pages' },
  { id: 'page-about', title: 'About Us', subtitle: 'Studio blueprint, heritage & engineering principles', path: '/about', group: 'Pages' },
  { id: 'page-services', title: 'Services', subtitle: 'Web, Mobile, Cloud, .NET & AI capabilities', path: '/services', group: 'Pages' },
  { id: 'page-portfolio', title: 'Portfolio', subtitle: `Browse all ${projects.length} production case studies`, path: '/portfolio', group: 'Pages' },
  { id: 'page-team', title: 'Our Team', subtitle: 'Meet the 7 core engineers & architects', path: '/team', group: 'Pages' },
  { id: 'page-testimonials', title: 'Testimonials', subtitle: 'Client reviews & delivery outcomes', path: '/testimonials', group: 'Pages' },
  { id: 'page-contact', title: 'Contact Us', subtitle: 'Start a project — 24h response SLA', path: '/contact', group: 'Pages' },
];

const CommandPalette = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef(null);
  const listRef = useRef(null);
  const navigate = useSafeNavigate();
  const { resolvedTheme, toggleTheme } = useTheme();

  // Focus input and reset query when opened
  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setActiveIndex(0);
      const timer = setTimeout(() => inputRef.current?.focus(), 20);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  // Build searchable catalog
  const allItems = useMemo(() => {
    const actionItems = [
      {
        id: 'action-theme',
        title: `Switch to ${resolvedTheme === 'dark' ? 'Light' : 'Dark'} Mode`,
        subtitle: 'Toggle studio visual theme',
        group: 'Actions',
        icon: resolvedTheme === 'dark' ? Sun : Moon,
        action: () => toggleTheme(),
      },
      {
        id: 'action-cta',
        title: 'Start a New Project',
        subtitle: 'Open direct engineering consultation form',
        group: 'Actions',
        icon: Sparkles,
        path: '/contact',
      },
    ];

    const pageItems = PAGES.map((p) => ({ ...p, icon: Compass }));

    const projectItems = projects.map((proj) => ({
      id: `proj-${proj.id}`,
      title: proj.title,
      subtitle: `${proj.category} · ${Array.isArray(proj.tech) ? proj.tech.slice(0, 3).join(', ') : proj.tech}`,
      path: `/portfolio/${proj.id}`,
      group: 'Case Studies',
      icon: FolderGit2,
      keywords: `${proj.category} ${Array.isArray(proj.tech) ? proj.tech.join(' ') : ''}`,
    }));

    const teamItems = teamMembers.map((m) => ({
      id: `team-${m.slug}`,
      title: m.name,
      subtitle: m.title,
      path: `/team/${m.slug}`,
      group: 'Engineers',
      icon: Users,
      keywords: `${m.specialty} ${(m.skills || []).join(' ')}`,
    }));

    return [...actionItems, ...pageItems, ...projectItems, ...teamItems];
  }, [resolvedTheme, toggleTheme]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      // Show curated quick jumps when empty
      return allItems.slice(0, 12);
    }
    return allItems
      .filter((item) => {
        const hay = `${item.title} ${item.subtitle} ${item.group} ${item.keywords || ''}`.toLowerCase();
        return hay.includes(q);
      })
      .slice(0, 14);
  }, [allItems, query]);

  // Keep activeIndex in bounds
  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const executeItem = useCallback(
    (item) => {
      if (!item) return;
      if (item.action) {
        item.action();
      } else if (item.path) {
        navigate(item.path);
      }
      onClose();
    },
    [navigate, onClose]
  );

  // Keyboard navigation inside modal
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) => (filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0));
      } else if (e.key === 'Enter' && filtered[activeIndex]) {
        e.preventDefault();
        executeItem(filtered[activeIndex]);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, filtered, activeIndex, executeItem, onClose]);

  // Scroll active item into view
  useEffect(() => {
    if (!listRef.current) return;
    const activeEl = listRef.current.querySelector(`[data-index="${activeIndex}"]`);
    activeEl?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex]);

  if (!isOpen) return null;

  // Group filtered items for clean section headers
  const grouped = filtered.reduce((acc, item, idx) => {
    const g = item.group;
    if (!acc[g]) acc[g] = [];
    acc[g].push({ ...item, flatIndex: idx });
    return acc;
  }, {});

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center pt-[12vh] px-4 bg-slate-950/50 dark:bg-slate-950/75 backdrop-blur-sm animate-fadeIn"
      role="dialog"
      aria-modal="true"
      aria-label="Quick navigation command palette"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-3xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl border border-pink-200/80 dark:border-slate-700/80 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input */}
        <div className="flex items-center gap-3 px-5 py-4 border-b border-pink-100 dark:border-slate-800">
          <Search className="w-5 h-5 text-[#EC4899] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search pages, case studies, tech stack, or engineers..."
            aria-label="Command search"
            className="w-full bg-transparent text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 text-base focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results */}
        <div ref={listRef} className="max-h-[55vh] overflow-y-auto p-3 space-y-4">
          {filtered.length === 0 ? (
            <div className="py-12 text-center">
              <p className="font-heading font-semibold text-slate-700 dark:text-slate-300">
                No matches for &ldquo;{query}&rdquo;
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Try searching React, Flutter, .NET, Rajvi, or Portfolio.
              </p>
            </div>
          ) : (
            Object.entries(grouped).map(([groupName, items]) => (
              <div key={groupName}>
                <div className="px-3 pb-1.5 text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  {groupName}
                </div>
                <div className="space-y-1">
                  {items.map((item) => {
                    const Icon = item.icon;
                    const isSelected = item.flatIndex === activeIndex;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        data-index={item.flatIndex}
                        onMouseEnter={() => setActiveIndex(item.flatIndex)}
                        onClick={() => executeItem(item)}
                        className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl text-left transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-pink-50 dark:bg-pink-950/50 text-[#831843] dark:text-pink-200 border border-pink-200/80 dark:border-pink-800/60'
                            : 'text-slate-700 dark:text-slate-300 border border-transparent hover:bg-slate-50 dark:hover:bg-slate-800/60'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`p-2 rounded-xl shrink-0 ${
                              isSelected
                                ? 'bg-[#EC4899] text-white'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            <Icon className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="font-heading font-semibold text-sm truncate">{item.title}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{item.subtitle}</p>
                          </div>
                        </div>
                        <ArrowRight
                          className={`w-4 h-4 shrink-0 transition-transform ${
                            isSelected ? 'text-[#EC4899] translate-x-0.5 opacity-100' : 'opacity-0'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Hints */}
        <div className="px-5 py-2.5 bg-slate-50/80 dark:bg-slate-950/60 border-t border-pink-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-[10px]">↑↓</kbd>
              Navigate
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-[10px] inline-flex items-center">
                <CornerDownLeft className="w-2.5 h-2.5" />
              </kbd>
              Open
            </span>
          </div>
          <span className="inline-flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-[10px]">Esc</kbd>
            Close
          </span>
        </div>
      </div>
    </div>
  );
};

CommandPalette.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
};

export default CommandPalette;
