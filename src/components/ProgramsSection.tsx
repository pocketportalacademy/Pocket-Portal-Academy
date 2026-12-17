import { ArrowRight, Building2, Download } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import { Reveal } from './Reveal';

interface ProgramsSectionProps {
  onEnrollProgram: (programTitle: string) => void;
  onBookCorporate: () => void;
  onDownloadBrochure: () => void;
}

export function ProgramsSection({
  onEnrollProgram,
  onBookCorporate,
  onDownloadBrochure,
}: ProgramsSectionProps) {
  return (
    <section
      id="programs"
      className="border-b border-slate-200/80 dark:border-slate-800/80 bg-[#F8FAFC] dark:bg-[#081224] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-[#1D4ED8] dark:text-[#60A5FA]">
                Programs &amp; Tracks
              </p>
              <h2
                className="mt-2.5 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0B172A] dark:text-white"
                style={{ textWrap: 'balance' }}
              >
                Seven practical programs built around real business deliverables.
              </h2>
              <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
                Every course ends with a tangible workflow, playbook, or agentic prototype—never just theory slides.
              </p>
            </div>

            <button
              type="button"
              onClick={onDownloadBrochure}
              className="inline-flex min-h-[44px] self-start md:self-end items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B172A] hover:border-[#2563EB] dark:hover:border-[#60A5FA] px-4 py-2.5 text-sm font-semibold text-[#0B172A] dark:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="h-4 w-4 text-[#2563EB] dark:text-[#60A5FA]" aria-hidden="true" />
              <span>Download Brochure</span>
            </button>
          </div>
        </Reveal>

        {/* 7 Program Cards Grid */}
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {siteConfig.programs.map((program, index) => (
            <Reveal
              key={program.id}
              delayMs={(index % 3) * 50}
              className={
                index === siteConfig.programs.length - 1
                  ? 'md:col-span-2 lg:col-span-3'
                  : ''
              }
            >
              <article
                className={`flex h-full flex-col justify-between rounded-xl border bg-white dark:bg-[#0B172A] p-6 sm:p-7 transition-colors duration-150 ${
                  program.featured
                    ? 'border-[#2563EB]/60 dark:border-[#3B82F6]/60'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div>
                  {/* Clean unboxed metadata row */}
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                    <span className="font-mono text-[#1D4ED8] dark:text-[#60A5FA] tabular-nums">
                      0{index + 1}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{program.level}</span>
                    <span aria-hidden="true">·</span>
                    <span>{program.duration}</span>
                    <span aria-hidden="true">·</span>
                    <span>{program.mode}</span>
                  </div>

                  <h3 className="mt-3 font-display text-xl font-bold tracking-tight text-[#0B172A] dark:text-white">
                    {program.title}
                  </h3>

                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {program.summary}
                  </p>

                  {/* What you will build */}
                  <div className="mt-5 rounded-lg bg-slate-50 dark:bg-[#060E1D] p-4">
                    <p className="text-xs font-semibold text-[#0B172A] dark:text-slate-200">
                      What you will build
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {program.whatYouWillBuild}
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800/80 pt-5">
                  <button
                    type="button"
                    onClick={() => onEnrollProgram(program.title)}
                    className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-[#C2410C] hover:bg-[#9A3412] px-4 py-2 text-sm font-semibold text-white transition-colors duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C2410C]"
                  >
                    <span>Enroll Now</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>

                  {program.id === 'corporate-msme-workshops' && (
                    <button
                      type="button"
                      onClick={onBookCorporate}
                      className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent hover:border-[#2563EB] px-4 py-2 text-sm font-semibold text-[#0B172A] dark:text-white transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Building2 className="h-4 w-4 text-[#2563EB] dark:text-[#60A5FA]" aria-hidden="true" />
                      <span>Book Corporate Training</span>
                    </button>
                  )}
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        {/* Dedicated Corporate / Campus Training Banner */}
        <Reveal delayMs={80}>
          <div className="mt-10 flex flex-col gap-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-[#0B172A] dark:bg-[#0F1E3A] p-7 sm:p-9 text-white lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-[#60A5FA]">
                Custom MDPs · FDPs · MSME &amp; Enterprise Cohorts
              </p>
              <h3 className="mt-2 font-display text-2xl font-bold tracking-tight text-white">
                Planning an AI workshop for your organization or business school?
              </h3>
              <p className="mt-2 text-sm sm:text-[15px] leading-relaxed text-slate-300">
                We tailor half-day, full-day, and multi-session workshops around your department workflows, ERP/CRM stack, and leadership priorities.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={onBookCorporate}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[#C2410C] hover:bg-[#9A3412] px-5 py-2.5 text-sm font-semibold text-white transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>Book Corporate Training</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
