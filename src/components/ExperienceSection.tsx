import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import { PROFILE_CONFIG } from '../config/profile.ts';
import { getCopy } from '../i18n/translations.ts';
import type { Language } from '../types/portfolio.ts';
import { EditorialReveal } from './Reveal.tsx';

interface ExperienceSectionProps {
  lang: Language;
}

export function ExperienceSection({ lang }: ExperienceSectionProps) {
  const t = getCopy(lang);
  const prefersReduced = useReducedMotion();
  const [activeId, setActiveId] = useState<string>(PROFILE_CONFIG.experiences[0].id);

  return (
    <section
      id="experience"
      className="scroll-mt-20 border-b border-[#E4E4DC] bg-[#F5F4EF] py-14 md:py-20"
    >
      <div className="max-w-[1440px] mx-auto px-5 md:px-10 lg:px-14">
        <EditorialReveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[#141414]">
            <div>
              <div className="flex items-baseline gap-3 font-mono text-xs uppercase tracking-widest text-[#52524E] mb-2.5">
                <span className="text-[#141414] font-medium tabular-nums">
                  {t.experience.index}.
                </span>
                <span>{t.experience.subtitle}</span>
              </div>
              <h2 className="font-display font-bold text-3xl md:text-5xl tracking-tight text-[#141414]">
                {t.experience.title}
              </h2>
            </div>
            <p className="font-mono text-xs text-[#52524E] tabular-nums">
              01 — 0{PROFILE_CONFIG.experiences.length}
            </p>
          </div>
        </EditorialReveal>

        {/* Vertical Timeline Spine */}
        <div className="relative pl-6 md:pl-10 border-l border-[#141414]/20 mt-8 space-y-6">
          {PROFILE_CONFIG.experiences.map((exp, idx) => {
            const isOpen = activeId === exp.id;
            return (
              <div
                key={exp.id}
                className={`relative border transition-colors duration-200 ${
                  isOpen
                    ? 'border-[#141414] bg-[#ECEBE4]/55'
                    : 'border-[#E4E4DC] bg-[#F5F4EF] hover:border-[#141414]/40'
                }`}
              >
                {/* Timeline Spine Node */}
                <span
                  aria-hidden="true"
                  className={`absolute -left-[31px] md:-left-[47px] top-7 w-3 h-3 border border-[#141414] transition-colors duration-200 ${
                    isOpen ? 'bg-[#D2F65A]' : 'bg-[#F5F4EF]'
                  }`}
                />

                <button
                  type="button"
                  onClick={() => setActiveId(isOpen ? '' : exp.id)}
                  aria-expanded={isOpen}
                  className="w-full p-5 md:p-7 text-left grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 items-baseline cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#141414]"
                >
                  <div className="md:col-span-3 flex items-center gap-2.5 font-mono text-xs text-[#52524E] tabular-nums">
                    <span className="font-semibold text-[#141414]">0{idx + 1}</span>
                    <span aria-hidden="true">/</span>
                    <span className="text-[#141414]">{exp.period[lang]}</span>
                  </div>

                  <div className="md:col-span-4">
                    <h3 className="font-display font-bold text-2xl tracking-tight text-[#141414]">
                      {exp.company}
                    </h3>
                  </div>

                  <div className="md:col-span-4">
                    <p className="font-medium text-sm md:text-base text-[#2E2E2B]">
                      {exp.role[lang]}
                    </p>
                  </div>

                  <div className="md:col-span-1 flex md:justify-end">
                    <ChevronDown
                      className={`w-5 h-5 text-[#141414] transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </div>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={prefersReduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
                      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 md:px-7 pb-6 pt-5 border-t border-[#141414]/15 grid grid-cols-1 lg:grid-cols-12 gap-6">
                        <div className="lg:col-span-8">
                          <h4 className="font-mono text-[11px] uppercase tracking-widest text-[#858580] mb-3">
                            {t.experience.missionsLabel}
                          </h4>
                          <ul className="space-y-2 text-sm md:text-[15px] leading-relaxed text-[#242422]">
                            {exp.missions[lang].map((mission, mIdx) => (
                              <li key={mIdx} className="flex items-baseline gap-3">
                                <span
                                  className="font-mono text-[11px] text-[#858580] tabular-nums shrink-0"
                                  aria-hidden="true"
                                >
                                  —
                                </span>
                                <span>{mission}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="lg:col-span-4">
                          <h4 className="font-mono text-[11px] uppercase tracking-widest text-[#858580] mb-3">
                            {t.experience.stackLabel}
                          </h4>
                          <p className="font-mono text-xs leading-loose text-[#141414]">
                            {exp.stack.join(' · ')}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
