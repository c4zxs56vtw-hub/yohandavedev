import { useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Download, Printer, X } from 'lucide-react';
import { PROFILE_CONFIG } from '../config/profile.ts';
import { getCopy } from '../i18n/translations.ts';
import type { Language } from '../types/portfolio.ts';

interface CvModalProps {
  open: boolean;
  lang: Language;
  onClose: () => void;
}

export function CvModal({ open, lang, onClose }: CvModalProps) {
  const t = getCopy(lang);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={prefersReduced ? { opacity: 0 } : { opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 bg-[#141414]/80 backdrop-blur-xs flex items-center justify-center p-4 md:p-8"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cv-modal-title"
        >
          <motion.div
            initial={prefersReduced ? false : { y: 16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={prefersReduced ? undefined : { y: 16, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-4xl max-h-[90vh] bg-[#F5F4EF] text-[#141414] border border-[#141414] flex flex-col overflow-hidden"
          >
            {/* Modal Bar */}
            <div className="px-6 py-4 border-b border-[#E4E4DC] flex flex-wrap items-center justify-between gap-4 bg-[#F5F4EF] no-print">
              <div>
                <h2 id="cv-modal-title" className="font-display font-bold text-lg">
                  {t.cvModal.title}
                </h2>
                <p className="font-mono text-xs text-[#52524E]">{t.cvModal.subtitle}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href={`/api/cv.pdf?lang=${lang}`}
                  download={PROFILE_CONFIG.cv.downloadFilename}
                  className="inline-flex items-center gap-2 min-h-[40px] px-4 bg-[#141414] text-[#F5F4EF] hover:bg-[#D2F65A] hover:text-[#141414] text-xs font-mono uppercase tracking-wider transition-colors"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.cvModal.downloadPdf}</span>
                </a>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 min-h-[40px] px-3.5 border border-[#141414]/25 text-xs font-mono text-[#141414] hover:border-[#141414] cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.cvModal.printCv}</span>
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label={t.cvModal.close}
                  className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] border border-[#141414]/25 text-[#141414] hover:border-[#141414] cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Printable CV Body */}
            <div className="p-6 md:p-10 overflow-y-auto space-y-8 bg-[#F5F4EF]">
              <header className="pb-6 border-b border-[#141414] space-y-2">
                <h3 className="font-display font-bold text-3xl tracking-tight">
                  {PROFILE_CONFIG.fullName}
                </h3>
                <p className="font-medium text-base text-[#2E2E2B]">
                  {PROFILE_CONFIG.roleTitle[lang]}
                </p>
                <p className="font-mono text-xs text-[#52524E]">
                  {PROFILE_CONFIG.location.label[lang]} · {PROFILE_CONFIG.contact.email} ·{' '}
                  {PROFILE_CONFIG.contact.githubUrl}
                </p>
              </header>

              <section className="space-y-2">
                <p className="text-sm leading-relaxed text-[#242422]">
                  {PROFILE_CONFIG.aboutParagraphs[lang].join(' ')}
                </p>
              </section>

              <section className="space-y-4">
                <h4 className="font-mono text-xs uppercase tracking-widest text-[#52524E] pb-2 border-b border-[#E4E4DC]">
                  {t.cvModal.experienceSection}
                </h4>
                <div className="space-y-5">
                  {PROFILE_CONFIG.experiences.map((exp) => (
                    <div key={exp.id} className="space-y-1.5">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <p className="font-display font-bold text-base">
                          {exp.company} — {exp.role[lang]}
                        </p>
                        <span className="font-mono text-xs text-[#52524E] tabular-nums">
                          {exp.period[lang]}
                        </span>
                      </div>
                      <ul className="space-y-1 text-sm text-[#2E2E2B]">
                        {exp.missions[lang].map((m, i) => (
                          <li key={i} className="flex items-baseline gap-2">
                            <span className="font-mono text-xs text-[#858580]">—</span>
                            <span>{m}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </section>

              <section className="space-y-4">
                <h4 className="font-mono text-xs uppercase tracking-widest text-[#52524E] pb-2 border-b border-[#E4E4DC]">
                  {t.cvModal.educationSection}
                </h4>
                <div className="space-y-3">
                  {PROFILE_CONFIG.education.map((edu) => {
                    const subParts = [edu.institution[lang], edu.field?.[lang]].filter(
                      (v): v is string => Boolean(v && v.trim().length > 0),
                    );
                    return (
                      <div key={edu.id} className="flex flex-wrap items-baseline justify-between gap-2">
                        <div>
                          <p className="font-display font-bold text-sm">{edu.degree[lang]}</p>
                          {subParts.length > 0 && (
                            <p className="text-xs text-[#52524E]">{subParts.join(' · ')}</p>
                          )}
                        </div>
                        <span className="font-mono text-xs text-[#52524E] tabular-nums">
                          {edu.period[lang]} · {edu.status[lang]}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </section>

              <section className="space-y-3">
                <h4 className="font-mono text-xs uppercase tracking-widest text-[#52524E] pb-2 border-b border-[#E4E4DC]">
                  {t.cvModal.skillsSection}
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  {PROFILE_CONFIG.skills.map((cat) => (
                    <div key={cat.id}>
                      <span className="font-semibold text-[#141414]">{cat.label[lang]} : </span>
                      <span className="text-[#52524E]">
                        {cat.items
                          .map((item) =>
                            item.detail ? `${item.name} (${item.detail[lang]})` : item.name,
                          )
                          .join(', ')}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
