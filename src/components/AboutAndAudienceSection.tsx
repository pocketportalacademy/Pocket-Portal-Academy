import { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import { Reveal } from './Reveal';

interface AboutAndAudienceSectionProps {
  onExplorePrograms: () => void;
  onBookCorporate: () => void;
}

export function AboutAndAudienceSection({
  onExplorePrograms,
  onBookCorporate,
}: AboutAndAudienceSectionProps) {
  const [activeTab, setActiveTab] = useState<'students' | 'professionals'>('students');
  const [imgError, setImgError] = useState(false);

  const selectedAudience =
    siteConfig.whoItsFor.tabs.find((tab) => tab.id === activeTab) ?? siteConfig.whoItsFor.tabs[0];

  return (
    <>
      {/* Section 2: About */}
      <section
        id="about"
        className="border-b border-slate-200/80 dark:border-slate-800/80 bg-[#F8FAFC] dark:bg-[#081224] py-20 sm:py-24"
      >
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="max-w-3xl">
              <p className="text-sm font-medium text-[#1D4ED8] dark:text-[#60A5FA]">
                {siteConfig.about.eyebrow}
              </p>
              <h2
                className="mt-2.5 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0B172A] dark:text-white"
                style={{ textWrap: 'balance' }}
              >
                {siteConfig.about.headline}
              </h2>
              <p className="mt-4 text-base sm:text-lg leading-relaxed text-slate-600 dark:text-slate-300">
                {siteConfig.about.intro}
              </p>
            </div>
          </Reveal>

          <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
            {/* Left Editorial Column: Mission + Vision + Visual */}
            <Reveal className="lg:col-span-7 flex flex-col gap-6">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B172A] p-6">
                  <p className="text-xs font-medium text-[#1D4ED8] dark:text-[#60A5FA]">01</p>
                  <h3 className="mt-2 font-display text-lg font-semibold text-[#0B172A] dark:text-white">
                    {siteConfig.about.mission.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {siteConfig.about.mission.description}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B172A] p-6">
                  <p className="text-xs font-medium text-[#1D4ED8] dark:text-[#60A5FA]">02</p>
                  <h3 className="mt-2 font-display text-lg font-semibold text-[#0B172A] dark:text-white">
                    {siteConfig.about.vision.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {siteConfig.about.vision.description}
                  </p>
                </div>
              </div>

              <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-[#0B172A] aspect-[16/9]">
                {!imgError ? (
                  <img
                    src={siteConfig.images.aboutVisual}
                    alt={siteConfig.images.aboutVisualAlt}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#0B172A] to-[#1B3259] p-6 text-center text-sm text-slate-200">
                    Structured, Hands-On AI &amp; Agentic Systems
                  </div>
                )}
              </div>
            </Reveal>

            {/* Right Column: Learn by Doing Approach */}
            <Reveal delayMs={80} className="lg:col-span-5 flex">
              <div className="flex w-full flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-[#0B172A] dark:bg-[#0F1E3A] p-7 sm:p-8 text-white">
                <div>
                  <p className="text-xs font-medium text-[#60A5FA]">03 · Methodology</p>
                  <h3 className="mt-2.5 font-display text-2xl font-bold tracking-tight text-white">
                    {siteConfig.about.approach.title}
                  </h3>
                  <p className="mt-4 text-sm sm:text-[15px] leading-relaxed text-slate-300">
                    {siteConfig.about.approach.description}
                  </p>

                  <ul className="mt-7 space-y-4 border-t border-white/10 pt-6">
                    {siteConfig.about.approach.principles.map((principle, idx) => (
                      <li key={idx} className="flex items-start gap-3 text-sm leading-relaxed text-slate-200">
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#2563EB]/25 text-[#93C5FD]">
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                        <span>{principle}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8 border-t border-white/10 pt-6">
                  <button
                    type="button"
                    onClick={onExplorePrograms}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-[#FB923C] hover:text-white transition-colors cursor-pointer"
                  >
                    <span>Explore Programs</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Section 3: Who It's For (Two Tabs) */}
      <section
        id="audience"
        className="border-b border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-[#060E1D] py-20 sm:py-24"
      >
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <div className="max-w-2xl">
                <p className="text-sm font-medium text-[#1D4ED8] dark:text-[#60A5FA]">
                  {siteConfig.whoItsFor.eyebrow}
                </p>
                <h2
                  className="mt-2.5 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0B172A] dark:text-white"
                  style={{ textWrap: 'balance' }}
                >
                  {siteConfig.whoItsFor.headline}
                </h2>
              </div>

              {/* Interactive Tab Switcher */}
              <div
                role="tablist"
                aria-label="Audience pathways"
                className="inline-flex self-start rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-[#0B172A] p-1"
              >
                {siteConfig.whoItsFor.tabs.map((tab) => {
                  const selected = tab.id === activeTab;
                  return (
                    <button
                      key={tab.id}
                      role="tab"
                      type="button"
                      id={`tab-${tab.id}`}
                      aria-selected={selected}
                      aria-controls={`panel-${tab.id}`}
                      onClick={() => setActiveTab(tab.id)}
                      className={`min-h-[40px] rounded-lg px-5 py-2 text-sm font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] ${
                        selected
                          ? 'bg-[#0B172A] dark:bg-[#2563EB] text-white shadow-xs'
                          : 'text-slate-600 dark:text-slate-300 hover:text-[#0B172A] dark:hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </Reveal>

          {/* Active Tab Panel */}
          <div
            role="tabpanel"
            id={`panel-${selectedAudience.id}`}
            aria-labelledby={`tab-${selectedAudience.id}`}
            className="mt-10 rounded-2xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#0B172A] p-6 sm:p-8 lg:p-10"
          >
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
              {/* Outcomes Column */}
              <div className="lg:col-span-6">
                <p className="text-xs font-medium text-[#1D4ED8] dark:text-[#60A5FA]">
                  Track · {selectedAudience.label}
                </p>
                <h3 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#0B172A] dark:text-white">
                  {selectedAudience.headline}
                </h3>
                <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300">
                  {selectedAudience.summary}
                </p>

                <h4 className="mt-7 text-sm font-semibold text-[#0B172A] dark:text-white">
                  Key Learning Outcomes
                </h4>
                <ul className="mt-4 space-y-3">
                  {selectedAudience.outcomes.map((outcome, index) => (
                    <li
                      key={index}
                      className="flex items-start gap-3 text-sm leading-relaxed text-slate-700 dark:text-slate-200"
                    >
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB] dark:text-[#60A5FA]"
                        aria-hidden="true"
                      />
                      <span>{outcome}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-8">
                  <button
                    type="button"
                    onClick={
                      selectedAudience.ctaTarget === 'corporate'
                        ? onBookCorporate
                        : onExplorePrograms
                    }
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#C2410C] hover:bg-[#9A3412] px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-150 whitespace-nowrap cursor-pointer"
                  >
                    <span>{selectedAudience.ctaLabel}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Career / Business Benefits Column */}
              <div className="lg:col-span-6 flex flex-col justify-center">
                <h4 className="text-sm font-semibold text-[#0B172A] dark:text-white">
                  {selectedAudience.id === 'students'
                    ? 'Career & Academic Advantages'
                    : 'Business & Leadership Impact'}
                </h4>
                <div className="mt-4 divide-y divide-slate-200 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800">
                  {selectedAudience.benefits.map((benefit, idx) => (
                    <div key={benefit.title} className="py-5">
                      <p className="font-display text-base font-semibold text-[#0B172A] dark:text-white">
                        <span className="mr-2 font-mono text-xs text-[#2563EB] dark:text-[#60A5FA] tabular-nums">
                          0{idx + 1}.
                        </span>
                        {benefit.title}
                      </p>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        {benefit.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
