import { useState } from 'react';
import { ArrowUpRight, Check, FileText, User } from 'lucide-react';
import { isPlaceholder, siteConfig } from '../config/siteConfig';
import { Reveal } from './Reveal';

interface FounderSectionProps {
  onOpenKeynotes: () => void;
}

export function FounderSection({ onOpenKeynotes }: FounderSectionProps) {
  const [imgError, setImgError] = useState(false);
  const { founder } = siteConfig;
  const hasPhoto = !isPlaceholder(founder.photoUrl) && !imgError;

  return (
    <section
      id="founder"
      className="border-b border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-[#060E1D] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
          {/* Left Column: Founder Portrait Frame */}
          <Reveal className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#0B172A]">
              <div className="relative aspect-square w-full overflow-hidden bg-white">
                {hasPhoto ? (
                  <img
                    src={founder.photoUrl}
                    alt="Dr. Saumendra Mohanty, Founder and Promoter of Pocket Portal Academy"
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="h-full w-full object-cover object-top"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-b from-[#0B172A] to-[#122340] p-8 text-center">
                    <div className="flex h-20 w-20 items-center justify-center rounded-full border border-white/15 bg-white/5 text-[#60A5FA]">
                      <User className="h-9 w-9" aria-hidden="true" />
                    </div>
                    <p className="mt-5 font-display text-base font-semibold text-white">
                      Dr. Saumendra Mohanty
                    </p>
                    <p className="mt-2 max-w-xs font-mono text-xs text-slate-300">
                      {founder.photoPlaceholderLabel}
                    </p>
                    <p className="mt-3 text-xs text-slate-400">
                      Add photo path in <code className="text-slate-200">siteConfig.ts</code>
                    </p>
                  </div>
                )}
              </div>

              <div className="border-t border-slate-200 dark:border-slate-800 p-5">
                <p className="font-display text-base font-bold text-[#0B172A] dark:text-white">
                  Dr. Saumendra Mohanty
                </p>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                  {founder.roleLine}
                </p>
              </div>
            </div>
          </Reveal>

          {/* Right Column: Credentials & Profile */}
          <Reveal delayMs={80} className="lg:col-span-7">
            <p className="text-sm font-medium text-[#1D4ED8] dark:text-[#60A5FA]">
              {founder.eyebrow}
            </p>
            <h2
              className="mt-2.5 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0B172A] dark:text-white"
              style={{ textWrap: 'balance' }}
            >
              {founder.headline}
            </h2>
            <p className="mt-2 text-base font-medium text-slate-700 dark:text-slate-200">
              {founder.roleLine}
            </p>
            <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
              {founder.bioSummary}
            </p>

            {/* Academic & Advisory Roles */}
            <div className="mt-8 border-t border-slate-200 dark:border-slate-800 pt-7">
              <h3 className="font-display text-base font-semibold text-[#0B172A] dark:text-white">
                Academic &amp; Advisory Positions
              </h3>
              <ul className="mt-4 space-y-3">
                {founder.academicRoles.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 text-sm sm:text-[15px] leading-relaxed text-slate-700 dark:text-slate-200"
                  >
                    <Check
                      className="mt-1 h-4 w-4 shrink-0 text-[#2563EB] dark:text-[#60A5FA]"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Industry & Training Experience */}
            <div className="mt-7 border-t border-slate-200 dark:border-slate-800 pt-7">
              <h3 className="font-display text-base font-semibold text-[#0B172A] dark:text-white">
                Industry &amp; Training Track Record
              </h3>
              <ul className="mt-4 space-y-3">
                {founder.industryHighlights.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 text-sm sm:text-[15px] leading-relaxed text-slate-700 dark:text-slate-200"
                  >
                    <Check
                      className="mt-1 h-4 w-4 shrink-0 text-[#2563EB] dark:text-[#60A5FA]"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Founder Website Button */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href={founder.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[#C2410C] hover:bg-[#9A3412] px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C2410C]"
              >
                <span>{founder.websiteLabel}</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={onOpenKeynotes}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B172A] hover:border-[#2563EB] px-5 py-2.5 text-sm font-semibold text-[#0B172A] dark:text-white transition-colors duration-150 whitespace-nowrap cursor-pointer"
              >
                <FileText className="h-4 w-4 text-[#2563EB] dark:text-[#60A5FA]" aria-hidden="true" />
                <span>FDP/MDP &amp; Keynote Sessions</span>
              </button>

              <a
                href={siteConfig.links.workshopRegistrationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B172A] hover:border-[#2563EB] px-5 py-2.5 text-sm font-semibold text-[#0B172A] dark:text-white transition-colors duration-150 whitespace-nowrap"
              >
                <span>Register for Workshop</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
