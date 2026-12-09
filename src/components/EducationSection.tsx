import { PROFILE_CONFIG } from '../config/profile.ts';
import { getCopy } from '../i18n/translations.ts';
import type { Language } from '../types/portfolio.ts';
import { EditorialReveal } from './Reveal.tsx';

interface EducationSectionProps {
  lang: Language;
}

export function EducationSection({ lang }: EducationSectionProps) {
  const t = getCopy(lang);

  return (
    <section
      id="education"
      className="scroll-mt-20 border-b border-[#E4E4DC] bg-[#ECEBE4]/55 py-14 md:py-20"
    >
      <div className="max-w-[1440px] mx-auto px-5 md:px-10 lg:px-14">
        <EditorialReveal>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
            <div className="lg:col-span-4 space-y-2.5">
              <div className="flex items-baseline gap-3 font-mono text-xs uppercase tracking-widest text-[#52524E]">
                <span className="text-[#141414] font-medium tabular-nums">
                  {t.education.index}.
                </span>
                <span>{t.education.subtitle}</span>
              </div>
              <h2 className="font-display font-bold text-3xl md:text-5xl tracking-tight text-[#141414]">
                {t.education.title}
              </h2>
            </div>

            <div className="lg:col-span-8 divide-y divide-[#D8D8CE] border-t border-b border-[#D8D8CE]">
              {PROFILE_CONFIG.education.map((edu) => {
                const subParts = [edu.institution[lang], edu.field?.[lang]].filter(
                  (v): v is string => Boolean(v && v.trim().length > 0),
                );

                return (
                  <article
                    key={edu.id}
                    className="py-6 md:py-7 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-4 items-baseline"
                  >
                    <div className="md:col-span-4 space-y-1">
                      <p className="font-mono text-xs text-[#141414] font-medium tabular-nums">
                        {edu.period[lang]}
                      </p>
                      <p
                        className={`font-mono text-[11px] uppercase tracking-wider ${
                          edu.isCurrent
                            ? 'inline-block bg-[#D2F65A] text-[#141414] px-1.5 py-0.5 font-medium'
                            : 'text-[#52524E]'
                        }`}
                      >
                        {edu.status[lang]}
                      </p>
                    </div>

                    <div className="md:col-span-8 space-y-1.5">
                      <h3 className="font-display font-bold text-xl md:text-2xl tracking-tight text-[#141414]">
                        {edu.degree[lang]}
                      </h3>
                      {subParts.length > 0 && (
                        <p className="text-sm md:text-base font-medium text-[#2E2E2B]">
                          {subParts.join(' · ')}
                        </p>
                      )}
                      {edu.domains && (
                        <p className="pt-1 font-mono text-xs text-[#52524E]">
                          <span className="text-[#858580] mr-2">{t.education.domainsLabel}:</span>
                          {edu.domains[lang].join(' · ')}
                        </p>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </EditorialReveal>
      </div>
    </section>
  );
}
