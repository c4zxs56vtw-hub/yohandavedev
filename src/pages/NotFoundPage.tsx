import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { getCopy } from '../i18n/translations.ts';
import type { Language } from '../types/portfolio.ts';

interface NotFoundPageProps {
  lang: Language;
  onNavigate: (to: string) => void;
}

export function NotFoundPage({ lang, onNavigate }: NotFoundPageProps) {
  const t = getCopy(lang);

  return (
    <main className="min-h-[75vh] bg-[#F5F4EF] flex items-center border-b border-[#E4E4DC]">
      <div className="max-w-[1440px] mx-auto w-full px-5 md:px-10 lg:px-14 py-20 space-y-6">
        <p className="font-mono text-xs uppercase tracking-widest text-[#52524E] tabular-nums">
          Error {t.notFound.code}
        </p>
        <h1 className="font-display font-extrabold text-5xl md:text-7xl tracking-tight text-[#141414]">
          {t.notFound.title}
        </h1>
        <p className="max-w-lg text-base text-[#2E2E2B] leading-relaxed">
          {t.notFound.description}
        </p>
        <div className="pt-4 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-2 min-h-[44px] px-5 bg-[#141414] text-[#F5F4EF] hover:bg-[#D2F65A] hover:text-[#141414] text-xs font-mono uppercase tracking-wider transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.notFound.backHome}</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('/projects')}
            className="inline-flex items-center gap-2 min-h-[44px] px-5 border border-[#141414] text-[#141414] hover:bg-[#141414] hover:text-[#F5F4EF] text-xs font-mono uppercase tracking-wider transition-colors cursor-pointer"
          >
            <span>{t.notFound.exploreProjects}</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </main>
  );
}
