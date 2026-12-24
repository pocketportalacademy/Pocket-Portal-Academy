import { useEffect, useState } from 'react';
import { FileText, Images, Menu, Moon, Sun, X, ArrowUpRight, Youtube } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';

interface HeaderProps {
  activeSection: string;
  isDark: boolean;
  onToggleTheme: () => void;
  onEnrollClick: (programTitle?: string) => void;
  onOpenKeynotes: () => void;
}

export function Header({
  activeSection,
  isDark,
  onToggleTheme,
  onEnrollClick,
  onOpenKeynotes,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleNavClick = (id: string) => {
    setMobileOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <>
      {/* Absolute Top Centered Colourful Brand Title */}
      <div className="border-b border-slate-200/70 dark:border-slate-800/70 bg-white dark:bg-[#060E1D] px-4 py-2 text-center">
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('home');
          }}
          className="inline-block font-display text-lg sm:text-2xl font-extrabold tracking-tight bg-gradient-to-r from-[#1D4ED8] via-[#7C3AED] to-[#EA580C] dark:from-[#60A5FA] dark:via-[#A78BFA] dark:to-[#FB923C] bg-clip-text text-transparent"
        >
          {siteConfig.brand.name}
        </a>
      </div>

      <header className="sticky top-0 z-40 h-[72px] border-b border-slate-200/80 dark:border-slate-800/80 bg-[#F8FAFC]/95 dark:bg-[#060E1D]/95 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-2 sm:gap-3 px-3 sm:px-6 lg:px-8">
          {/* Brand Logo */}
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('home');
            }}
            aria-label={siteConfig.brand.name}
            className="inline-flex items-center shrink-0 rounded-lg dark:bg-white/95 dark:px-2.5 dark:py-1 transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563EB]"
          >
            <img
              src={siteConfig.brand.logoUrl}
              alt={siteConfig.brand.logoAlt}
              className="h-11 sm:h-12 w-auto object-contain"
            />
          </a>

        {/* Primary Desktop Navigation */}
        <nav aria-label="Primary Navigation" className="hidden xl:flex items-center gap-2.5 2xl:gap-4">
          {siteConfig.navigation.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(item.id);
                }}
                aria-current={isActive ? 'location' : undefined}
                className={`relative py-1 text-[13px] font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563EB] rounded-sm ${
                  isActive
                    ? 'text-[#1D4ED8] dark:text-[#60A5FA]'
                    : 'text-slate-600 dark:text-slate-300 hover:text-[#0B172A] dark:hover:text-white'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-1 h-0.5 rounded-full bg-[#2563EB] dark:bg-[#60A5FA]"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Actions: Theme Toggle, FDP/MDP, YouTube, Gallery Button, Enroll Now, Mobile Trigger */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B172A] text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-700 hover:text-[#0B172A] dark:hover:text-white transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] cursor-pointer"
          >
            {isDark ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
          </button>

          <button
            type="button"
            onClick={onOpenKeynotes}
            aria-label="FDP/MDP & Keynote Sessions"
            title="FDP/MDP & Keynote Sessions"
            className="hidden sm:inline-flex h-9 2xl:h-10 items-center justify-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B172A] hover:border-[#2563EB] dark:hover:border-[#60A5FA] hover:text-[#1D4ED8] dark:hover:text-[#93C5FD] px-2.5 2xl:px-3 text-xs 2xl:text-sm font-semibold text-[#0B172A] dark:text-white transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] cursor-pointer"
          >
            <FileText className="h-4 w-4 text-[#2563EB] dark:text-[#60A5FA]" aria-hidden="true" />
            <span className="hidden md:inline">FDP/MDP</span>
          </button>

          <a
            href={siteConfig.links.youtubeChannelUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Pocket Portal Academy YouTube Channel"
            title="Watch on YouTube (@PocketPortalAcademy)"
            className="hidden sm:inline-flex h-9 2xl:h-10 items-center justify-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B172A] hover:border-[#DC2626] dark:hover:border-[#F87171] hover:text-[#DC2626] dark:hover:text-[#F87171] px-2.5 2xl:px-3 text-xs 2xl:text-sm font-semibold text-[#0B172A] dark:text-white transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
          >
            <Youtube className="h-4 w-4 text-[#DC2626] dark:text-[#F87171]" aria-hidden="true" />
            <span className="hidden md:inline">YouTube</span>
          </a>

          <button
            type="button"
            onClick={() => handleNavClick('gallery')}
            className="hidden sm:inline-flex h-9 2xl:h-10 items-center justify-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B172A] hover:border-[#2563EB] dark:hover:border-[#60A5FA] hover:text-[#1D4ED8] dark:hover:text-[#93C5FD] px-2.5 2xl:px-3.5 text-xs 2xl:text-sm font-semibold text-[#0B172A] dark:text-white transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] cursor-pointer"
          >
            <Images className="h-4 w-4 text-[#2563EB] dark:text-[#60A5FA]" aria-hidden="true" />
            <span>Gallery</span>
          </button>

          <button
            type="button"
            onClick={() => onEnrollClick()}
            className="hidden sm:inline-flex h-9 2xl:h-10 items-center justify-center rounded-lg bg-[#C2410C] hover:bg-[#9A3412] px-3 2xl:px-4 text-xs 2xl:text-sm font-semibold text-white transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C2410C] cursor-pointer"
          >
            Enroll Now
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex xl:hidden h-11 w-11 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B172A] text-slate-700 dark:text-slate-200 hover:text-[#0B172A] dark:hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Mobile & Tablet Drawer */}
      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          className="xl:hidden border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B172A] shadow-lg"
        >
          <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6">
            <nav aria-label="Mobile Navigation" className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
              {siteConfig.navigation.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavClick(item.id);
                    }}
                    aria-current={isActive ? 'location' : undefined}
                    className={`flex min-h-[44px] items-center rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[#2563EB]/10 text-[#1D4ED8] dark:bg-[#2563EB]/20 dark:text-[#93C5FD]'
                        : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                    }`}
                  >
                    {item.label}
                  </a>
                );
              })}
            </nav>

            <div className="mt-4 flex flex-col sm:flex-row sm:flex-wrap gap-2.5 border-t border-slate-200 dark:border-slate-800 pt-4">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenKeynotes();
                }}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#060E1D] px-4 py-2.5 text-sm font-semibold text-[#0B172A] dark:text-white hover:border-[#2563EB] transition-colors whitespace-nowrap cursor-pointer"
              >
                <FileText className="h-4 w-4 text-[#2563EB] dark:text-[#60A5FA]" aria-hidden="true" />
                <span>FDP/MDP &amp; Keynote Sessions</span>
              </button>
              <a
                href={siteConfig.links.youtubeChannelUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileOpen(false)}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#060E1D] px-4 py-2.5 text-sm font-semibold text-[#0B172A] dark:text-white hover:border-[#DC2626] transition-colors"
              >
                <Youtube className="h-4 w-4 text-[#DC2626] dark:text-[#F87171]" aria-hidden="true" />
                <span>YouTube</span>
              </a>
              <button
                type="button"
                onClick={() => handleNavClick('gallery')}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#060E1D] px-4 py-2.5 text-sm font-semibold text-[#0B172A] dark:text-white hover:border-[#2563EB] transition-colors cursor-pointer"
              >
                <Images className="h-4 w-4 text-[#2563EB] dark:text-[#60A5FA]" aria-hidden="true" />
                <span>Gallery</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onEnrollClick();
                }}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-lg bg-[#C2410C] hover:bg-[#9A3412] px-4 py-2.5 text-sm font-semibold text-white transition-colors cursor-pointer"
              >
                Enroll Now
              </button>
              <a
                href={siteConfig.links.workshopRegistrationUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileOpen(false)}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#060E1D] px-4 py-2.5 text-sm font-semibold text-[#0B172A] dark:text-white hover:border-[#2563EB] transition-colors"
              >
                <span>Register for Workshop</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      )}
      </header>
    </>
  );
}
