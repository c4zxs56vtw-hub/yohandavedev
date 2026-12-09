import { PROFILE_CONFIG } from '../config/profile.ts';
import { getCopy } from '../i18n/translations.ts';
import type { Language } from '../types/portfolio.ts';

interface FooterProps {
  lang: Language;
  onToggleLang: (next: Language) => void;
  onNavigate: (to: string) => void;
}

export function Footer({ lang, onToggleLang, onNavigate }: FooterProps) {
  const t = getCopy(lang);
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#141414] text-[#F5F4EF] py-8 no-print">
      <div className="max-w-[1440px] mx-auto px-5 md:px-10 lg:px-14 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-1">
          <p className="font-mono text-xs text-[#F5F4EF]">
            © {year} {PROFILE_CONFIG.fullName} — {t.footer.rights}
          </p>
          <p className="font-mono text-[11px] text-[#858580]">{t.footer.builtNote}</p>
        </div>

        <div className="flex flex-wrap items-center gap-6 font-mono text-xs text-[#E4E4DC]">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            className="hover:text-[#D2F65A] transition-colors"
          >
            {t.nav.home}
          </a>
          <a
            href="/projects"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/projects');
            }}
            className="hover:text-[#D2F65A] transition-colors"
          >
            {t.nav.projects}
          </a>
          <a
            href={PROFILE_CONFIG.contact.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[#D2F65A] transition-colors"
          >
            GitHub
          </a>
          <button
            type="button"
            onClick={() => onToggleLang(lang === 'fr' ? 'en' : 'fr')}
            className="px-2.5 py-1 border border-[#F5F4EF]/20 hover:border-[#D2F65A] hover:text-[#D2F65A] transition-colors cursor-pointer"
          >
            {lang === 'fr' ? 'EN' : 'FR'}
          </button>
        </div>
      </div>
    </footer>
  );
}
