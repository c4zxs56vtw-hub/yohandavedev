import { PROFILE_CONFIG } from '../config/profile.ts';
import { getCopy } from '../i18n/translations.ts';
import type { Language } from '../types/portfolio.ts';
import { EditorialReveal } from './Reveal.tsx';
import { TechIcon } from './TechIcon.tsx';

interface SkillsSectionProps {
  lang: Language;
}

const FEATURED_STACK = [
  'Java',
  'Spring Boot',
  'React',
  'React Native',
  'Django',
  'PostgreSQL',
  'Git',
  'GitHub',
];

export function SkillsSection({ lang }: SkillsSectionProps) {
  const t = getCopy(lang);

  return (
    <section
      id="skills"
      className="scroll-mt-20 border-b border-[#E4E4DC] bg-[#F5F4EF] py-14 md:py-20"
    >
      <div className="max-w-[1440px] mx-auto px-5 md:px-10 lg:px-14">
        <EditorialReveal>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#141414]">
            <div>
              <div className="flex items-baseline gap-3 font-mono text-xs uppercase tracking-widest text-[#52524E] mb-2.5">
                <span className="text-[#141414] font-medium tabular-nums">
                  {t.skills.index}.
                </span>
                <span>{lang === 'fr' ? 'Stack & outils' : 'Core stack'}</span>
              </div>
              <h2 className="font-display font-bold text-3xl md:text-5xl tracking-tight text-[#141414]">
                {t.skills.title}
              </h2>
            </div>

            {/* Priority Stack Spotlight Strip */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 pt-2 lg:pt-0">
              {FEATURED_STACK.map((tech) => (
                <div
                  key={tech}
                  className="group/spot inline-flex items-center gap-2 text-xs font-mono text-[#141414] cursor-default"
                >
                  <TechIcon name={tech} className="w-4 h-4" />
                  <span className="font-medium group-hover/spot:underline underline-offset-4">
                    {tech}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </EditorialReveal>

        {/* Top-Aligned Architectural Matrix */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border-l border-[#E4E4DC] items-stretch">
          {PROFILE_CONFIG.skills.map((category, catIdx) => (
            <div
              key={category.id}
              className="p-6 md:p-7 border-r border-b border-[#E4E4DC] flex flex-col justify-start gap-5 bg-[#F5F4EF] hover:bg-[#ECEBE4]/70 transition-colors duration-200"
            >
              <div className="flex items-baseline justify-between gap-3 pb-3.5 border-b border-[#E4E4DC]">
                <h3 className="font-display font-bold text-lg text-[#141414]">
                  {category.label[lang]}
                </h3>
                <span className="font-mono text-[11px] text-[#858580] tabular-nums">
                  0{catIdx + 1}
                </span>
              </div>

              <ul className="space-y-2.5">
                {category.items.map((item) => (
                  <li
                    key={item.name}
                    className="group/item flex items-center justify-between gap-3 py-0.5 text-sm text-[#141414]"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <TechIcon name={item.name} className="w-4 h-4" />
                      <span
                        className={`transition-transform duration-150 group-hover/item:translate-x-0.5 ${
                          item.featured ? 'font-semibold text-[#141414]' : 'font-medium text-[#2E2E2B]'
                        }`}
                      >
                        {item.name}
                      </span>
                    </span>

                    {item.detail ? (
                      <span className="font-mono text-[11px] text-[#52524E] text-right">
                        {item.detail[lang]}
                      </span>
                    ) : item.featured ? (
                      <span
                        aria-hidden="true"
                        className="w-1.5 h-1.5 bg-[#141414]/25 group-hover/item:bg-[#D2F65A] group-hover/item:ring-1 group-hover/item:ring-[#141414] transition-colors"
                      />
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
