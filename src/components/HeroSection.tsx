import { useState } from 'react';
import { ArrowDownRight, ArrowUpRight, Download, FileText, Images, Play } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';

interface HeroSectionProps {
  onExplorePrograms: () => void;
  onDownloadBrochure: () => void;
  onOpenGallery: () => void;
  onOpenKeynotes: () => void;
}

export function HeroSection({
  onExplorePrograms,
  onDownloadBrochure,
  onOpenGallery,
  onOpenKeynotes,
}: HeroSectionProps) {
  const [imgSrc, setImgSrc] = useState(siteConfig.images.heroVisual);
  const [imgError, setImgError] = useState(false);

  const handleHeroImgError = () => {
    const fallbackUrl = '/src/assets/images/hero_agentic_ai_1797478592056.jpg';
    if (imgSrc !== fallbackUrl) {
      setImgSrc(fallbackUrl);
    } else {
      setImgError(true);
    }
  };

  return (
    <section
      id="home"
      className="relative overflow-hidden border-b border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-[#060E1D]"
    >
      <div className="mx-auto max-w-[1240px] px-4 pt-12 pb-16 sm:px-6 sm:pt-16 sm:pb-20 lg:px-8 lg:pt-20 lg:pb-24">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch lg:gap-12">
          {/* Left Copy Column */}
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="text-sm font-medium text-[#1D4ED8] dark:text-[#60A5FA]">
              {siteConfig.hero.kicker}
            </p>

            <h1
              className="mt-4 font-display font-bold tracking-tight text-[#0B172A] dark:text-white leading-[1.08]"
              style={{
                fontSize: 'clamp(2.25rem, 4.2vw, 3.65rem)',
                textWrap: 'balance',
              }}
            >
              {siteConfig.hero.headline}
            </h1>

            <p className="mt-6 max-w-xl text-base sm:text-lg leading-relaxed text-slate-600 dark:text-slate-300">
              {siteConfig.hero.subheading}
            </p>

            {/* Primary & Secondary Buttons */}
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <a
                href={siteConfig.links.workshopRegistrationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-[#C2410C] hover:bg-[#9A3412] px-6 py-3 text-sm sm:text-[15px] font-semibold text-white transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C2410C]"
              >
                <span>{siteConfig.hero.primaryCta}</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={onExplorePrograms}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B172A] hover:border-[#2563EB] dark:hover:border-[#60A5FA] hover:text-[#1D4ED8] dark:hover:text-[#93C5FD] px-6 py-3 text-sm sm:text-[15px] font-semibold text-[#0B172A] dark:text-white transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] cursor-pointer"
              >
                <span>{siteConfig.hero.secondaryCta}</span>
                <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Quiet Secondary Utility Actions */}
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-slate-200 dark:border-slate-800 pt-6 text-sm">
              <button
                type="button"
                onClick={onOpenKeynotes}
                className="inline-flex items-center gap-2 font-medium text-slate-700 dark:text-slate-200 hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] transition-colors whitespace-nowrap cursor-pointer"
              >
                <FileText className="h-4 w-4 text-[#2563EB] dark:text-[#60A5FA]" aria-hidden="true" />
                <span>FDP/MDP &amp; Keynote Sessions</span>
              </button>

              <span aria-hidden="true" className="hidden sm:inline text-slate-300 dark:text-slate-700">
                ·
              </span>

              <a
                href={siteConfig.links.youtubeChannelUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 font-medium text-slate-700 dark:text-slate-200 hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] transition-colors whitespace-nowrap"
              >
                <Play className="h-4 w-4 text-[#2563EB] dark:text-[#60A5FA]" aria-hidden="true" />
                <span>Watch on YouTube</span>
              </a>

              <span aria-hidden="true" className="hidden sm:inline text-slate-300 dark:text-slate-700">
                ·
              </span>

              <button
                type="button"
                onClick={onDownloadBrochure}
                className="inline-flex items-center gap-2 font-medium text-slate-700 dark:text-slate-200 hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] transition-colors whitespace-nowrap cursor-pointer"
              >
                <Download className="h-4 w-4 text-[#2563EB] dark:text-[#60A5FA]" aria-hidden="true" />
                <span>Download Brochure</span>
              </button>

              <span aria-hidden="true" className="hidden sm:inline text-slate-300 dark:text-slate-700">
                ·
              </span>

              <button
                type="button"
                onClick={onOpenGallery}
                className="inline-flex items-center gap-2 font-medium text-slate-700 dark:text-slate-200 hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] transition-colors whitespace-nowrap cursor-pointer"
              >
                <Images className="h-4 w-4 text-[#2563EB] dark:text-[#60A5FA]" aria-hidden="true" />
                <span>View Gallery</span>
              </button>
            </div>
          </div>

          {/* Right Abstract AI Visual */}
          <div className="lg:col-span-6 flex">
            <div className="relative w-full overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-[#0B172A] aspect-[4/3] lg:aspect-auto lg:h-full min-h-[300px]">
              {!imgError ? (
                <img
                  src={imgSrc}
                  alt={siteConfig.images.heroVisualAlt}
                  fetchPriority="high"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={handleHeroImgError}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#0B172A] via-[#122340] to-[#1B3259] p-8 text-center">
                  <svg
                    viewBox="0 0 240 160"
                    className="h-36 w-56 text-[#60A5FA]"
                    fill="none"
                    aria-hidden="true"
                  >
                    <rect x="24" y="24" width="56" height="40" rx="8" stroke="currentColor" strokeWidth="1.5" />
                    <rect x="96" y="60" width="56" height="40" rx="8" stroke="#FB923C" strokeWidth="1.5" />
                    <rect x="164" y="24" width="56" height="40" rx="8" stroke="currentColor" strokeWidth="1.5" />
                    <path d="M80 44H112V60M152 80H192V64" stroke="currentColor" strokeWidth="1.5" />
                  </svg>
                  <p className="mt-4 text-sm font-medium text-slate-200">
                    Goal · Plan · Tools · Action · Review
                  </p>
                </div>
              )}

              {/* Measured bottom caption scrim */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#060E1D]/90 via-[#060E1D]/45 to-transparent p-6">
                <p className="text-xs font-medium text-slate-300">
                  Bhutan · Academic Leadership Program (Dec 2026)
                </p>
                <p className="mt-1 text-sm font-medium text-white">
                  Practical AI &amp; Agentic AI education delivered across campuses and leadership cohorts.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 3-Column Overview Strip below Hero Split */}
        <div className="mt-12 grid grid-cols-1 gap-6 border-t border-slate-200 dark:border-slate-800 pt-8 sm:grid-cols-3">
          {siteConfig.hero.highlights.map((item) => (
            <div key={item.label}>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {item.label}
              </p>
              <p className="mt-1.5 font-display text-base font-semibold text-[#0B172A] dark:text-white">
                {item.value}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
