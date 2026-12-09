import { PROFILE_CONFIG } from '../config/profile.ts';
import { getCopy } from '../i18n/translations.ts';
import type { Language } from '../types/portfolio.ts';
import { EditorialReveal } from './Reveal.tsx';

interface AboutSectionProps {
  lang: Language;
}

export function AboutSection({ lang }: AboutSectionProps) {
  const t = getCopy(lang);

  return (
    <section
      id="about"
      className="scroll-mt-20 border-b border-[#E4E4DC] bg-[#F5F4EF] py-14 md:py-20"
    >
      <div className="max-w-[1440px] mx-auto px-5 md:px-10 lg:px-14">
        <EditorialReveal>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
            {/* Section Index & Key Coordinates */}
            <div className="lg:col-span-4 space-y-5">
              <div>
                <div className="flex items-baseline gap-3 font-mono text-xs uppercase tracking-widest text-[#52524E] mb-2.5">
                  <span className="text-[#141414] font-medium tabular-nums">{t.about.index}.</span>
                  <span>{t.about.subtitle}</span>
                </div>
                <h2 className="font-display font-bold text-3xl md:text-5xl tracking-tight text-[#141414]">
                  {t.about.title}
                </h2>
              </div>

              <dl className="pt-5 border-t border-[#E4E4DC] space-y-4 text-sm">
                <div>
                  <dt className="font-mono text-[11px] uppercase tracking-wider text-[#858580]">
                    {t.about.factsLocation}
                  </dt>
                  <dd className="mt-0.5 font-medium text-[#141414]">
                    {PROFILE_CONFIG.location.label[lang]}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[11px] uppercase tracking-wider text-[#858580]">
                    {t.about.factsFocus}
                  </dt>
                  <dd className="mt-0.5 font-medium text-[#141414]">
                    {t.about.factsFocusValue}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[11px] uppercase tracking-wider text-[#858580]">
                    {t.about.factsStatus}
                  </dt>
                  <dd className="mt-0.5 font-medium text-[#141414]">
                    {t.about.factsStatusValue}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Editorial Prose + Asymmetric Practice List */}
            <div className="lg:col-span-8 space-y-8">
              <div className="space-y-4 max-w-[68ch]">
                {PROFILE_CONFIG.aboutParagraphs[lang].map((paragraph, idx) => (
                  <p
                    key={idx}
                    className={`leading-[1.7] ${
                      idx === 0
                        ? 'text-lg md:text-2xl font-display font-semibold text-[#141414] leading-[1.4]'
                        : 'text-base text-[#2E2E2B]'
                    }`}
                  >
                    {paragraph}
                  </p>
                ))}
              </div>

              <div className="pt-6 border-t border-[#141414]/15">
                <h3 className="font-mono text-xs uppercase tracking-widest text-[#52524E] mb-4">
                  {t.about.domainsTitle}
                </h3>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 divide-y sm:divide-y-0 border-t border-b border-[#E4E4DC] py-3">
                  {PROFILE_CONFIG.expertiseDomains.map((domain, idx) => (
                    <li
                      key={domain.fr}
                      className="py-2.5 flex items-baseline gap-3 text-sm"
                    >
                      <span className="font-mono text-[11px] text-[#858580] tabular-nums">
                        0{idx + 1}
                      </span>
                      <span className="font-medium text-[#141414]">{domain[lang]}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </EditorialReveal>
      </div>
    </section>
  );
}
