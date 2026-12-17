/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { isPlaceholder, siteConfig } from './config/siteConfig';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { AboutAndAudienceSection } from './components/AboutAndAudienceSection';
import { ProgramsSection } from './components/ProgramsSection';
import { AgenticAndPathSection } from './components/AgenticAndPathSection';
import { FounderSection } from './components/FounderSection';
import { YouTubeSection } from './components/YouTubeSection';
import { GallerySection } from './components/GallerySection';
import { SocialAndFaqSection } from './components/SocialAndFaqSection';
import { ContactSection } from './components/ContactSection';
import { ContactPage } from './components/ContactPage';
import { Footer } from './components/Footer';
import { FloatingActions } from './components/FloatingActions';
import { BrochureModal, LegalModal, NoticeBanner } from './components/Modals';

type PageView = 'home' | 'contact';

export default function App() {
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof document !== 'undefined') {
      return document.documentElement.classList.contains('dark');
    }
    return false;
  });

  const [currentPage, setCurrentPage] = useState<PageView>(() => {
    if (typeof window !== 'undefined') {
      const hash = window.location.hash.toLowerCase();
      const path = window.location.pathname.toLowerCase();
      if (hash === '#contact-us' || path === '/contact' || path === '/contact-us') {
        return 'contact';
      }
    }
    return 'home';
  });

  const [activeSection, setActiveSection] = useState<string>(
    currentPage === 'contact' ? 'contact' : 'home'
  );
  const [prefillMessage, setPrefillMessage] = useState<string>('');
  const [legalModal, setLegalModal] = useState<'privacy' | 'terms' | null>(null);
  const [brochureModalOpen, setBrochureModalOpen] = useState(false);
  const [noticeMessage, setNoticeMessage] = useState<string | null>(null);

  // Sync theme toggle to <html> class and localStorage
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem('ppa-theme', isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage restrictions
    }
  }, [isDark]);

  // Listen to browser hash navigation for #contact-us
  useEffect(() => {
    const onHashChange = () => {
      if (window.location.hash.toLowerCase() === '#contact-us') {
        setCurrentPage('contact');
        setActiveSection('contact');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Active menu highlighting via scroll spy on Home page
  useEffect(() => {
    if (currentPage === 'contact') {
      setActiveSection('contact');
      return;
    }

    const sectionIds = siteConfig.navigation.map((item) => item.id);
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0 || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible.length > 0 && visible[0].target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      {
        rootMargin: '-25% 0px -55% 0px',
        threshold: [0.1, 0.25, 0.5],
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [currentPage]);

  const openContactPage = (starterMessage?: string) => {
    if (starterMessage) {
      setPrefillMessage(starterMessage);
    }
    setCurrentPage('contact');
    setActiveSection('contact');
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', '#contact-us');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const navigateToSection = (id: string) => {
    if (id === 'contact') {
      openContactPage();
      return;
    }

    if (currentPage !== 'home') {
      setCurrentPage('home');
      setActiveSection(id);
      if (typeof window !== 'undefined') {
        window.history.replaceState(null, '', `#${id}`);
      }
      window.setTimeout(() => {
        if (id === 'home') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          const el = document.getElementById(id);
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 60);
      return;
    }

    if (id === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleEnrollClick = (programTitle?: string) => {
    openContactPage(
      programTitle
        ? `I would like to inquire about enrolling in: ${programTitle}.`
        : 'I would like to enroll in a Pocket Portal Academy program.'
    );
  };

  const handleBookCorporate = () => {
    openContactPage(
      'We are interested in booking a Corporate / MSME Workshop or FDP/MDP for our organisation.'
    );
  };

  const handleDownloadBrochure = () => {
    const brochureUrl = siteConfig.links.brochureUrl;
    if (!isPlaceholder(brochureUrl)) {
      const link = document.createElement('a');
      link.href = brochureUrl.trim();
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.download = 'Pocket-Portal-Academy-Brochure.pdf';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      setBrochureModalOpen(true);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0B172A] dark:bg-[#060E1D] dark:text-[#F1F5F9]">
      {/* Accessible skip link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[#0B172A] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      <Header
        activeSection={activeSection}
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
        onNavigate={navigateToSection}
        onEnrollClick={handleEnrollClick}
      />

      <main id="main-content">
        {currentPage === 'contact' ? (
          <ContactPage
            prefillMessage={prefillMessage}
            onBackHome={() => navigateToSection('home')}
            onOpenPrivacy={() => setLegalModal('privacy')}
            onDownloadBrochure={handleDownloadBrochure}
            onPlaceholderNotice={setNoticeMessage}
          />
        ) : (
          <>
            <HeroSection
              onExplorePrograms={() => navigateToSection('programs')}
              onDownloadBrochure={handleDownloadBrochure}
            />

            <AboutAndAudienceSection
              onExplorePrograms={() => navigateToSection('programs')}
              onBookCorporate={handleBookCorporate}
            />

            <ProgramsSection
              onEnrollProgram={handleEnrollClick}
              onBookCorporate={handleBookCorporate}
              onDownloadBrochure={handleDownloadBrochure}
            />

            <AgenticAndPathSection />

            <FounderSection />

            <YouTubeSection />

            <GallerySection />

            <SocialAndFaqSection onPlaceholderNotice={setNoticeMessage} />

            <ContactSection
              prefillMessage={prefillMessage}
              onOpenContactPage={() => openContactPage()}
              onOpenPrivacy={() => setLegalModal('privacy')}
              onDownloadBrochure={handleDownloadBrochure}
              onPlaceholderNotice={setNoticeMessage}
            />
          </>
        )}
      </main>

      <Footer
        onNavigate={navigateToSection}
        onSelectProgram={(programTitle) => handleEnrollClick(programTitle)}
        onOpenLegal={(type) => setLegalModal(type)}
        onPlaceholderNotice={setNoticeMessage}
      />

      <FloatingActions onPlaceholderNotice={setNoticeMessage} />

      <LegalModal type={legalModal} onClose={() => setLegalModal(null)} />

      <BrochureModal
        open={brochureModalOpen}
        onClose={() => setBrochureModalOpen(false)}
        onRequestViaContact={() =>
          openContactPage('Please share the official Pocket Portal Academy brochure PDF.')
        }
      />

      <NoticeBanner
        message={noticeMessage}
        onDismiss={() => setNoticeMessage(null)}
      />
    </div>
  );
}
