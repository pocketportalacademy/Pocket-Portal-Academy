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
import { Footer } from './components/Footer';
import { FloatingActions } from './components/FloatingActions';
import { BrochureModal, LegalModal, NoticeBanner } from './components/Modals';
import { AdminInquiriesModal } from './components/AdminInquiriesModal';

export default function App() {
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof document !== 'undefined') {
      return document.documentElement.classList.contains('dark');
    }
    return false;
  });

  const [activeSection, setActiveSection] = useState<string>('home');
  const [selectedProgram, setSelectedProgram] = useState<string>(siteConfig.programs[0].title);
  const [selectedRole, setSelectedRole] = useState<'Student' | 'Working Professional'>('Student');
  const [legalModal, setLegalModal] = useState<'privacy' | 'terms' | null>(null);
  const [brochureModalOpen, setBrochureModalOpen] = useState(false);
  const [adminModalOpen, setAdminModalOpen] = useState(false);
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

  // Active menu highlighting via scroll spy
  useEffect(() => {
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
  }, []);

  const scrollToElement = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleEnrollClick = (programTitle?: string) => {
    if (programTitle) {
      setSelectedProgram(programTitle);
    }
    scrollToElement('contact');
  };

  const handleBookCorporate = () => {
    setSelectedProgram('Corporate and MSME Workshops');
    setSelectedRole('Working Professional');
    scrollToElement('contact');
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
        onEnrollClick={handleEnrollClick}
      />

      <main id="main-content">
        <HeroSection
          onExplorePrograms={() => scrollToElement('programs')}
          onDownloadBrochure={handleDownloadBrochure}
          onOpenGallery={() => scrollToElement('gallery')}
        />

        <AboutAndAudienceSection
          onExplorePrograms={() => scrollToElement('programs')}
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
          selectedProgram={selectedProgram}
          selectedRole={selectedRole}
          onOpenPrivacy={() => setLegalModal('privacy')}
          onDownloadBrochure={handleDownloadBrochure}
          onPlaceholderNotice={setNoticeMessage}
        />
      </main>

      <Footer
        onSelectProgram={(programTitle) => handleEnrollClick(programTitle)}
        onOpenLegal={(type) => setLegalModal(type)}
        onOpenAdmin={() => setAdminModalOpen(true)}
        onPlaceholderNotice={setNoticeMessage}
      />

      <FloatingActions onPlaceholderNotice={setNoticeMessage} />

      <LegalModal type={legalModal} onClose={() => setLegalModal(null)} />

      <BrochureModal
        open={brochureModalOpen}
        onClose={() => setBrochureModalOpen(false)}
        onRequestViaContact={() => scrollToElement('contact')}
      />

      <AdminInquiriesModal
        open={adminModalOpen}
        onClose={() => setAdminModalOpen(false)}
      />

      <NoticeBanner
        message={noticeMessage}
        onDismiss={() => setNoticeMessage(null)}
      />
    </div>
  );
}
