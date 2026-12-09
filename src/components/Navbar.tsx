import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { PROFILE_CONFIG } from '../config/profile.ts';
import { getCopy } from '../i18n/translations.ts';
import type { Language } from '../types/portfolio.ts';
import { Monogram } from './Monogram.tsx';

export type ActiveSectionId = 'hero' | 'about' | 'experience' | 'projects' | 'contact';

interface NavbarProps {
  lang: Language;
  onToggleLang: (next: Language) => void;
  onNavigate: (to: string) => void;
  onOpenCv: () => void;
  currentPath: string;
  activeSection: ActiveSectionId;
}

export function Navbar({
  lang,
  onToggleLang,
  onNavigate,
  onOpenCv,
  currentPath,
  activeSection,
}: NavbarProps) {
  const t = getCopy(lang);
  const [mobileOpen, setMobileOpen] = useState(false);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const handleLink = (to: string) => {
    setMobileOpen(false);
    onNavigate(to);
  };

  const navItems: Array<{ label: string; to: string; sectionKey: ActiveSectionId }> = [
    { label: t.nav.home, to: '/', sectionKey: 'hero' },
    { label: t.nav.about, to: '/#about', sectionKey: 'about' },
    { label: t.nav.projects, to: '/projects', sectionKey: 'projects' },
    { label: t.nav.experience, to: '/#experience', sectionKey: 'experience' },
    { label: t.nav.contact, to: '/#contact', sectionKey: 'contact' },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 h-14 md:h-16 bg-[#F5F4EF]/95 backdrop-blur-sm border-b border-[#E4E4DC] no-print">
        <div className="max-w-[1440px] mx-auto h-full px-5 md:px-10 lg:px-14 flex items-center justify-between gap-8">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              handleLink('/');
            }}
            className="flex items-center gap-3 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#141414]"
          >
            <Monogram className="w-7 h-7 shrink-0" />
            <span className="font-display font-bold text-base tracking-tight text-[#141414]">
              {PROFILE_CONFIG.displayName}
            </span>
          </a>

          <nav
            aria-label={lang === 'fr' ? 'Navigation principale' : 'Primary navigation'}
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#52524E]"
          >
            {navItems.map((item) => {
              const isProjectsRoute = currentPath.startsWith('/projects');
              const isActive = isProjectsRoute
                ? item.sectionKey === 'projects'
                : currentPath === '/' && activeSection === item.sectionKey;

              return (
                <a
                  key={item.to}
                  href={item.to}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLink(item.to);
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-200 hover:text-[#141414] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#141414] ${
                    isActive ? 'text-[#141414] font-semibold' : ''
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 right-0 -bottom-0.5 h-[2px] bg-[#141414]"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={onOpenCv}
              className="hidden md:inline-flex items-center justify-center min-h-[40px] px-5 py-2 text-xs font-mono uppercase tracking-wider bg-[#141414] text-[#F5F4EF] hover:bg-[#D2F65A] hover:text-[#141414] transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#141414]"
            >
              {t.nav.cv}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label={t.nav.menuOpen}
              aria-expanded={mobileOpen}
              className="md:hidden inline-flex items-center justify-center min-h-[44px] min-w-[44px] gap-2 px-3 text-xs font-mono uppercase tracking-wider border border-[#141414] text-[#141414] cursor-pointer"
            >
              <span>{t.nav.menuOpen}</span>
              <Menu className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -16 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-50 bg-[#141414] text-[#F5F4EF] flex flex-col justify-between p-6 overflow-y-auto md:hidden no-print"
            role="dialog"
            aria-modal="true"
            aria-label={lang === 'fr' ? 'Menu mobile' : 'Mobile navigation'}
          >
            <div className="flex items-center justify-between pb-4 border-b border-[#F5F4EF]/15">
              <div className="flex items-center gap-3">
                <Monogram className="w-8 h-8" inverted />
                <span className="font-display font-bold text-base">
                  {PROFILE_CONFIG.displayName}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label={t.nav.menuClose}
                className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] gap-2 px-3 text-xs font-mono uppercase tracking-wider border border-[#F5F4EF]/30 text-[#F5F4EF]"
              >
                <span>{t.nav.menuClose}</span>
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <nav className="py-8 flex flex-col gap-3">
              {navItems.map((item, idx) => (
                <a
                  key={item.to}
                  href={item.to}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLink(item.to);
                  }}
                  className="group flex items-baseline justify-between py-3 border-b border-[#F5F4EF]/12 font-display text-3xl font-bold tracking-tight hover:text-[#D2F65A] transition-colors"
                >
                  <span>{item.label}</span>
                  <span className="font-mono text-xs text-[#858580] tabular-nums">
                    0{idx + 1}
                  </span>
                </a>
              ))}
            </nav>

            <div className="pt-6 border-t border-[#F5F4EF]/15 flex flex-col gap-4">
              <div className="flex items-center justify-between gap-4">
                <span className="font-mono text-xs uppercase tracking-wider text-[#858580]">
                  Langue / Language
                </span>
                <div className="inline-flex border border-[#F5F4EF]/25">
                  <button
                    type="button"
                    onClick={() => onToggleLang('fr')}
                    className={`min-h-[40px] px-4 text-xs font-mono transition-colors ${
                      lang === 'fr'
                        ? 'bg-[#D2F65A] text-[#141414] font-medium'
                        : 'text-[#F5F4EF]'
                    }`}
                  >
                    FR
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleLang('en')}
                    className={`min-h-[40px] px-4 text-xs font-mono transition-colors ${
                      lang === 'en'
                        ? 'bg-[#D2F65A] text-[#141414] font-medium'
                        : 'text-[#F5F4EF]'
                    }`}
                  >
                    EN
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <a
                  href={PROFILE_CONFIG.contact.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 border border-[#F5F4EF]/25 text-xs font-mono uppercase tracking-wider text-[#F5F4EF]"
                >
                  <span>{t.nav.github}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenCv();
                  }}
                  className="inline-flex items-center justify-center min-h-[44px] px-4 bg-[#D2F65A] text-[#141414] text-xs font-mono font-medium uppercase tracking-wider"
                >
                  {t.nav.cv} (PDF)
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
