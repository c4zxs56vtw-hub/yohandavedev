import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { AboutSection } from './components/AboutSection.tsx';
import { ContactSection } from './components/ContactSection.tsx';
import { CvModal } from './components/CvModal.tsx';
import { EducationSection } from './components/EducationSection.tsx';
import { ExperienceSection } from './components/ExperienceSection.tsx';
import { Footer } from './components/Footer.tsx';
import { HeroSection } from './components/HeroSection.tsx';
import { Navbar, type ActiveSectionId } from './components/Navbar.tsx';
import { ScrollProgress } from './components/ScrollProgress.tsx';
import { SelectedProjectsSection } from './components/SelectedProjectsSection.tsx';
import { SkillsSection } from './components/SkillsSection.tsx';
import { useGitHubProjects } from './hooks/useGitHubProjects.ts';
import { useRouter } from './hooks/useRouter.ts';
import { NotFoundPage } from './pages/NotFoundPage.tsx';
import { ProjectDetailPage } from './pages/ProjectDetailPage.tsx';
import { ProjectsCatalogPage } from './pages/ProjectsCatalogPage.tsx';
import type { Language } from './types/portfolio.ts';

const SECTION_IDS: ActiveSectionId[] = ['hero', 'about', 'experience', 'projects', 'contact'];

export default function App() {
  const [lang, setLang] = useState<Language>(() => {
    try {
      const saved = window.localStorage.getItem('portfolio_lang');
      return saved === 'en' ? 'en' : 'fr';
    } catch {
      return 'fr';
    }
  });
  const [cvModalOpen, setCvModalOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<ActiveSectionId>('hero');

  const { pathname, route, navigate } = useRouter();
  const { data, loading, refreshing, error, refresh } = useGitHubProjects();
  const prefersReduced = useReducedMotion();

  const handleToggleLang = (next: Language) => {
    setLang(next);
    try {
      window.localStorage.setItem('portfolio_lang', next);
    } catch {
      // Ignore storage failures
    }
  };

  // Scroll-spy for home page sections
  useEffect(() => {
    if (route.page !== 'home') {
      return;
    }

    const handleScroll = () => {
      const scrollY = window.scrollY + 140;
      let current: ActiveSectionId = 'hero';

      for (const id of SECTION_IDS) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollY) {
          current = id;
        }
      }
      setActiveSection(current);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [route.page, lang]);

  // Sync <html lang>, document title, and meta description dynamically
  useEffect(() => {
    document.documentElement.lang = lang;

    let title = 'Onobiono Dave — Full-Stack Software Developer | Master 1 Student';
    if (route.page === 'projects') {
      title =
        lang === 'fr'
          ? 'Projets GitHub — Onobiono Dave | Full-Stack Software Developer'
          : 'GitHub Projects — Onobiono Dave | Full-Stack Software Developer';
    } else if (route.page === 'project-detail') {
      title = `${route.slug} — Onobiono Dave`;
    } else if (route.page === 'not-found') {
      title = '404 — Onobiono Dave';
    }
    document.title = title;

    const descContent =
      lang === 'fr'
        ? "Portfolio de Onobiono Elogo Dave Yohan, développeur Full-Stack web et mobile (Java, Spring Boot, React, React Native, Django), diplômé d'une Licence Professionnelle en Génie Logiciel et étudiant en Master 1 à Douala."
        : 'Portfolio of Onobiono Elogo Dave Yohan, Full-Stack web & mobile developer (Java, Spring Boot, React, React Native, Django), Software Engineering graduate and Master 1 student in Douala.';
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', descContent);
  }, [lang, route]);

  const routeKey =
    route.page === 'project-detail' ? `${route.page}-${route.slug}` : route.page;

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F4EF] text-[#141414]">
      <ScrollProgress />

      <Navbar
        lang={lang}
        onToggleLang={handleToggleLang}
        onNavigate={navigate}
        onOpenCv={() => setCvModalOpen(true)}
        currentPath={pathname}
        activeSection={activeSection}
      />

      <AnimatePresence mode="wait">
        <motion.div
          key={`${routeKey}-${lang}`}
          initial={prefersReduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={prefersReduced ? undefined : { opacity: 0 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="flex-1 flex flex-col"
        >
          {route.page === 'home' && (
            <main className="flex-1">
              <HeroSection
                lang={lang}
                onToggleLang={handleToggleLang}
                onNavigate={navigate}
                onOpenCv={() => setCvModalOpen(true)}
                repoCount={data ? data.totalPublicRepos : null}
              />
              <AboutSection lang={lang} />
              <ExperienceSection lang={lang} />
              <EducationSection lang={lang} />
              <SkillsSection lang={lang} />
              <SelectedProjectsSection
                lang={lang}
                data={data}
                loading={loading}
                refreshing={refreshing}
                error={error}
                onRefresh={() => void refresh()}
                onNavigate={navigate}
              />
              <ContactSection
                lang={lang}
                onOpenCv={() => setCvModalOpen(true)}
              />
            </main>
          )}

          {route.page === 'projects' && (
            <ProjectsCatalogPage
              lang={lang}
              data={data}
              loading={loading}
              refreshing={refreshing}
              error={error}
              onRefresh={() => void refresh()}
              onNavigate={navigate}
            />
          )}

          {route.page === 'project-detail' && (
            <ProjectDetailPage
              slug={route.slug}
              lang={lang}
              data={data}
              loading={loading}
              onNavigate={navigate}
            />
          )}

          {route.page === 'not-found' && (
            <NotFoundPage lang={lang} onNavigate={navigate} />
          )}
        </motion.div>
      </AnimatePresence>

      <Footer
        lang={lang}
        onToggleLang={handleToggleLang}
        onNavigate={navigate}
      />

      <CvModal
        open={cvModalOpen}
        lang={lang}
        onClose={() => setCvModalOpen(false)}
      />
    </div>
  );
}
