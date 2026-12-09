import { useState } from 'react';
import type { ProjectCategory } from '../types/portfolio.ts';

interface ProjectVisualProps {
  src: string | null;
  alt: string;
  indexNumber?: string;
  title: string;
  category: ProjectCategory;
  primaryLanguage: string | null;
  technologies?: string[];
  variant?: 'dark' | 'light';
  className?: string;
}

export function ProjectVisual({
  src,
  alt,
  indexNumber = '01',
  title,
  category,
  primaryLanguage,
  technologies = [],
  variant = 'dark',
  className = '',
}: ProjectVisualProps) {
  const [failed, setFailed] = useState(false);

  if (src && !failed) {
    return (
      <div className={`relative w-full h-full overflow-hidden bg-[#141414] ${className}`}>
        <img
          src={src}
          alt={alt}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  const isDark = variant === 'dark';
  const bgClass = isDark
    ? 'bg-[#141414] text-[#F5F4EF] border-[#141414]'
    : 'bg-[#E8E7DF] text-[#141414] border-[#141414]/20';
  const mutedClass = isDark ? 'text-[#858580]' : 'text-[#52524E]';
  const hairlineColor = isDark ? 'rgba(245,244,239,0.14)' : 'rgba(20,20,20,0.09)';
  const ruleClass = isDark ? 'border-[#F5F4EF]/15' : 'border-[#141414]/15';

  const topTechs = technologies.slice(0, 4);

  return (
    <div
      className={`relative w-full h-full p-6 md:p-7 flex flex-col justify-between border overflow-hidden transition-colors duration-300 ${bgClass} ${className}`}
    >
      {/* Architectural Grid Texture */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: `linear-gradient(to right, ${hairlineColor} 1px, transparent 1px), linear-gradient(to bottom, ${hairlineColor} 1px, transparent 1px)`,
          backgroundSize: '42px 42px',
        }}
      />

      {/* Top Specification Row */}
      <div className={`relative flex items-center justify-between gap-3 pb-3 border-b ${ruleClass}`}>
        <div className="flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-widest">
          <span
            className={`inline-block w-2 h-2 transition-colors duration-300 ${
              isDark
                ? 'bg-[#D2F65A]'
                : 'bg-[#141414] group-hover:bg-[#D2F65A] group-hover:ring-1 group-hover:ring-[#141414]'
            }`}
            aria-hidden="true"
          />
          <span className="tabular-nums font-medium">{indexNumber}</span>
          <span className={mutedClass} aria-hidden="true">
            /
          </span>
          <span className={mutedClass}>{category}</span>
        </div>

        {primaryLanguage && (
          <span className={`font-mono text-[11px] ${mutedClass}`}>{primaryLanguage}</span>
        )}
      </div>

      {/* Center Expressive Typographic Lockup */}
      <div className="relative my-auto py-4">
        <p className="font-display font-extrabold text-2xl sm:text-3xl md:text-[2rem] leading-[1.02] tracking-[-0.03em] break-words transition-transform duration-300 ease-out group-hover:translate-x-1">
          {title}
        </p>
      </div>

      {/* Bottom Stack Strip */}
      <div className={`relative pt-3 border-t ${ruleClass} flex items-center justify-between gap-3`}>
        <p className={`font-mono text-[11px] truncate ${mutedClass}`}>
          {topTechs.length > 0 ? topTechs.join(' · ') : category}
        </p>
        <span
          aria-hidden="true"
          className={`shrink-0 h-1.5 w-6 transition-all duration-300 group-hover:w-10 ${
            isDark ? 'bg-[#D2F65A]' : 'bg-[#141414]'
          }`}
        />
      </div>
    </div>
  );
}
