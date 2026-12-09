import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowDown, ArrowUpRight, FileText } from 'lucide-react';
import { PROFILE_CONFIG } from '../config/profile.ts';
import { getCopy } from '../i18n/translations.ts';
import type { Language } from '../types/portfolio.ts';
import { MagneticButton } from './MagneticButton.tsx';
import { Monogram } from './Monogram.tsx';
import { TitleLineReveal } from './Reveal.tsx';

interface HeroSectionProps {
  lang: Language;
  onToggleLang: (next: Language) => void;
  onNavigate: (to: string) => void;
  onOpenCv: () => void;
  repoCount: number | null;
}

export function HeroSection({
  lang,
  onToggleLang,
  onNavigate,
  onOpenCv,
  repoCount,
}: HeroSectionProps) {
  const t = getCopy(lang);
  const prefersReduced = useReducedMotion();
  const [photoLoadFailed, setPhotoLoadFailed] = useState(false);

  const hasCustomPhoto = Boolean(PROFILE_CONFIG.portrait.url) && !photoLoadFailed;

  return (
    <section
      id="hero"
      className="scroll-mt-20 relative border-b border-[#E4E4DC] bg-[#F5F4EF]"
    >
      <div className="max-w-[1440px] mx-auto px-5 md:px-10 lg:px-14 pt-5 pb-8 md:pt-7 md:pb-12 flex flex-col justify-between gap-8">
        {/* Top utility strip inside Hero */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E4E4DC]">
          <p className="font-mono text-xs text-[#52524E] tracking-wide">
            {t.hero.kicker}
          </p>

          <div className="flex items-center gap-5 shrink-0">
            <a
              href={PROFILE_CONFIG.contact.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-mono text-[#141414] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              <span>{t.hero.viewGithub}</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>

            <div
              className="inline-flex border border-[#141414]/20 bg-[#ECEBE4]"
              role="group"
              aria-label={lang === 'fr' ? 'Sélecteur de langue' : 'Language selector'}
            >
              <button
                type="button"
                onClick={() => onToggleLang('fr')}
                aria-pressed={lang === 'fr'}
                className={`min-h-[32px] px-2.5 text-xs font-mono transition-colors cursor-pointer whitespace-nowrap ${
                  lang === 'fr'
                    ? 'bg-[#141414] text-[#D2F65A] font-medium'
                    : 'text-[#52524E] hover:text-[#141414]'
                }`}
              >
                FR
              </button>
              <button
                type="button"
                onClick={() => onToggleLang('en')}
                aria-pressed={lang === 'en'}
                className={`min-h-[32px] px-2.5 text-xs font-mono transition-colors cursor-pointer whitespace-nowrap ${
                  lang === 'en'
                    ? 'bg-[#141414] text-[#D2F65A] font-medium'
                    : 'text-[#52524E] hover:text-[#141414]'
                }`}
              >
                EN
              </button>
            </div>
          </div>
        </div>

        {/* Main 12-Column Asymmetric Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between gap-7">
            <div className="space-y-5">
              <h1 className="font-display font-extrabold tracking-[-0.04em] leading-[0.9] text-[#141414] text-[clamp(3.15rem,7.8vw,6.4rem)]">
                <TitleLineReveal delay={0.04}>
                  <span className="block">{PROFILE_CONFIG.heroLines[0]}</span>
                </TitleLineReveal>
                <TitleLineReveal delay={0.14}>
                  <span className="block">{PROFILE_CONFIG.heroLines[1]}</span>
                </TitleLineReveal>
              </h1>

              <motion.div
                initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
                className="pt-1 space-y-1"
              >
                <p className="font-display font-semibold text-xl md:text-2xl text-[#141414] tracking-tight">
                  {PROFILE_CONFIG.heroSubtitlePrimary}
                </p>
                <p className="font-mono text-xs md:text-sm text-[#52524E]">
                  {PROFILE_CONFIG.heroSubtitleSecondary[lang]}
                </p>
              </motion.div>

              <motion.p
                initial={prefersReduced ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.34, ease: [0.16, 1, 0.3, 1] }}
                className="max-w-xl text-base md:text-[17px] leading-[1.65] text-[#2B2B28]"
              >
                {PROFILE_CONFIG.heroIntro[lang]}
              </motion.p>
            </div>

            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.42, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-wrap items-center gap-4 pt-1"
            >
              <MagneticButton
                onClick={() => onNavigate('/projects')}
                className="inline-flex items-center justify-center gap-2.5 min-h-[46px] px-6 py-3 bg-[#141414] text-[#F5F4EF] hover:bg-[#D2F65A] hover:text-[#141414] transition-colors duration-200 font-medium text-sm whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{t.hero.discoverProjects}</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </MagneticButton>

              <MagneticButton
                onClick={() => onNavigate('/#contact')}
                className="inline-flex items-center justify-center min-h-[46px] px-6 py-3 border border-[#141414] text-[#141414] hover:bg-[#141414] hover:text-[#F5F4EF] transition-colors duration-200 font-medium text-sm whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{t.hero.contactMe}</span>
              </MagneticButton>

              <button
                type="button"
                onClick={onOpenCv}
                className="inline-flex items-center gap-2 min-h-[44px] px-3 text-sm font-medium text-[#141414] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0"
              >
                <FileText className="w-4 h-4" aria-hidden="true" />
                <span>{t.hero.viewCv}</span>
              </button>
            </motion.div>
          </div>

          {/* Right Column: Real Photo Slot or Architectural Monogram Plate */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 flex flex-col justify-between border border-[#141414] bg-[#141414] text-[#F5F4EF] min-h-[340px] lg:min-h-[380px] overflow-hidden"
          >
            {hasCustomPhoto ? (
              <>
                <div className="relative flex-1 min-h-[320px] sm:min-h-[380px] lg:min-h-0 overflow-hidden bg-[#D4D4D6]">
                  <img
                    src={PROFILE_CONFIG.portrait.url}
                    alt={PROFILE_CONFIG.portrait.alt[lang]}
                    loading="eager"
                    decoding="async"
                    onError={() => setPhotoLoadFailed(true)}
                    className="absolute inset-0 w-full h-full object-cover object-[50%_54%]"
                  />
                </div>
                <div className="px-5 py-3.5 border-t border-[#F5F4EF]/15 bg-[#141414] flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="font-mono text-xs text-[#F5F4EF] truncate">
                      {PROFILE_CONFIG.fullName}
                    </p>
                    <p className="font-mono text-[11px] text-[#858580] truncate">
                      {t.hero.portraitCaption}
                    </p>
                  </div>
                  <span className="font-mono text-[11px] uppercase tracking-widest text-[#D2F65A] shrink-0 tabular-nums">
                    CM / DLA
                  </span>
                </div>
              </>
            ) : (
              <div className="relative flex-1 p-7 md:p-8 flex flex-col justify-between overflow-hidden">
                <div
                  aria-hidden="true"
                  className="absolute inset-0 opacity-20 pointer-events-none"
                  style={{
                    backgroundImage:
                      'linear-gradient(to right, rgba(245,244,239,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(245,244,239,0.22) 1px, transparent 1px)',
                    backgroundSize: '44px 44px',
                  }}
                />

                <div className="relative flex items-start justify-between gap-4">
                  <span className="font-mono text-[11px] uppercase tracking-widest text-[#D2F65A]">
                    {PROFILE_CONFIG.initials} · 04°03′N 09°42′E
                  </span>
                  <span className="font-mono text-[11px] text-[#858580] tabular-nums">
                    CM / DLA
                  </span>
                </div>

                <div className="relative my-auto py-6 flex items-center justify-center">
                  <Monogram className="w-32 h-32 md:w-40 md:h-40" />
                </div>

                <div className="relative pt-4 border-t border-[#F5F4EF]/15 flex flex-col gap-1">
                  <p className="font-mono text-xs text-[#F5F4EF]">
                    {PROFILE_CONFIG.fullName}
                  </p>
                  <p className="font-mono text-[11px] text-[#858580]">
                    {t.hero.portraitCaption}
                  </p>
                </div>
              </div>
            )}
          </motion.div>
        </div>

        {/* Bottom Hero Strip */}
        <div className="pt-4 border-t border-[#E4E4DC] flex items-center justify-between gap-4">
          <a
            href="#about"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/#about');
            }}
            className="inline-flex items-center gap-2.5 text-xs font-mono uppercase tracking-wider text-[#52524E] hover:text-[#141414] transition-colors"
          >
            <motion.span
              animate={prefersReduced ? undefined : { y: [0, 4, 0] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
              className="inline-flex items-center justify-center w-6 h-6 border border-[#141414]/25"
            >
              <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
            </motion.span>
            <span>{t.hero.scrollCue}</span>
          </a>

          <div className="font-mono text-xs text-[#52524E] tabular-nums">
            <span>{PROFILE_CONFIG.location.label[lang]}</span>
            {repoCount !== null && repoCount > 0 && (
              <>
                <span className="mx-2" aria-hidden="true">·</span>
                <span>
                  {repoCount} {lang === 'fr' ? 'dépôts publics GitHub' : 'public GitHub repos'}
                </span>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
