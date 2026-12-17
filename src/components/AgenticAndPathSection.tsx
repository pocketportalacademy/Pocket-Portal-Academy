import { useEffect, useState } from 'react';
import { ArrowRight, Pause, Play } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import { Reveal } from './Reveal';

export function AgenticAndPathSection() {
  const [activeUseCaseId, setActiveUseCaseId] = useState(siteConfig.agenticAI.useCases[0].id);
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setIsAutoPlaying(false);
      return;
    }
    if (!isAutoPlaying) return;

    const timer = window.setInterval(() => {
      setActiveStepIndex((prev) => (prev + 1) % siteConfig.agenticAI.steps.length);
    }, 2800);

    return () => window.clearInterval(timer);
  }, [isAutoPlaying]);

  const activeUseCase =
    siteConfig.agenticAI.useCases.find((u) => u.id === activeUseCaseId) ??
    siteConfig.agenticAI.useCases[0];
  const activeStep = siteConfig.agenticAI.steps[activeStepIndex];

  return (
    <>
      {/* Section 5: Agentic AI in Business */}
      <section
        id="agentic-ai"
        className="border-b border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-[#060E1D] py-20 sm:py-24"
      >
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <div className="max-w-2xl">
                <p className="text-sm font-medium text-[#1D4ED8] dark:text-[#60A5FA]">
                  {siteConfig.agenticAI.eyebrow}
                </p>
                <h2
                  className="mt-2.5 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0B172A] dark:text-white"
                  style={{ textWrap: 'balance' }}
                >
                  {siteConfig.agenticAI.headline}
                </h2>
                <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
                  {siteConfig.agenticAI.subheading}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsAutoPlaying((prev) => !prev)}
                className="inline-flex min-h-[40px] self-start md:self-end items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#0B172A] px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#2563EB] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isAutoPlaying ? (
                  <>
                    <Pause className="h-3.5 w-3.5 text-[#2563EB] dark:text-[#60A5FA]" aria-hidden="true" />
                    <span>Pause Flow</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 text-[#2563EB] dark:text-[#60A5FA]" aria-hidden="true" />
                    <span>Play Flow</span>
                  </>
                )}
              </button>
            </div>
          </Reveal>

          {/* Animated 5-Step Flow: Goal > Plan > Tools > Action > Review */}
          <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {siteConfig.agenticAI.steps.map((step, index) => {
              const isActive = index === activeStepIndex;
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => {
                    setActiveStepIndex(index);
                    setIsAutoPlaying(false);
                  }}
                  aria-pressed={isActive}
                  className={`group relative flex flex-col items-start rounded-xl border p-5 text-left transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] ${
                    isActive
                      ? 'border-[#2563EB] bg-[#0B172A] text-white shadow-sm -translate-y-0.5'
                      : 'border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#0B172A] text-[#0B172A] dark:text-white hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <span
                      className={`font-mono text-xs font-semibold tabular-nums ${
                        isActive ? 'text-[#FB923C]' : 'text-[#1D4ED8] dark:text-[#60A5FA]'
                      }`}
                    >
                      {step.stepNumber}
                    </span>
                    {index < siteConfig.agenticAI.steps.length - 1 && (
                      <ArrowRight
                        className={`hidden lg:block h-4 w-4 transition-transform duration-200 ${
                          isActive ? 'text-[#60A5FA] translate-x-0.5' : 'text-slate-400 dark:text-slate-600'
                        }`}
                        aria-hidden="true"
                      />
                    )}
                  </div>
                  <p className="mt-3 font-display text-lg font-bold">{step.label}</p>
                  <p
                    className={`mt-1.5 text-xs leading-relaxed ${
                      isActive ? 'text-slate-300' : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {step.shortDesc}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Interactive Business Use-Cases (Sales, Marketing, HR, Finance, Operations) */}
          <div className="mt-10 rounded-2xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#0B172A] p-6 sm:p-8">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between border-b border-slate-200 dark:border-slate-800 pb-6">
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Interactive Business Use Cases
                </p>
                <h3 className="mt-1 font-display text-xl font-bold text-[#0B172A] dark:text-white">
                  {activeUseCase.department}: {activeUseCase.title}
                </h3>
              </div>

              <div
                role="tablist"
                aria-label="Business department use cases"
                className="flex flex-wrap items-center gap-1.5"
              >
                {siteConfig.agenticAI.useCases.map((uc) => {
                  const selected = uc.id === activeUseCaseId;
                  return (
                    <button
                      key={uc.id}
                      role="tab"
                      type="button"
                      aria-selected={selected}
                      onClick={() => {
                        setActiveUseCaseId(uc.id);
                        setActiveStepIndex(0);
                      }}
                      className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        selected
                          ? 'bg-[#2563EB] text-white'
                          : 'bg-white dark:bg-[#060E1D] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-[#2563EB]'
                      }`}
                    >
                      {uc.department}
                    </button>
                  );
                })}
              </div>
            </div>

            <p className="mt-5 text-sm sm:text-base text-slate-600 dark:text-slate-300">
              {activeUseCase.summary}
            </p>

            {/* Active Step Highlight + Full 5-Step Mapping */}
            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-5">
              {siteConfig.agenticAI.steps.map((step, idx) => {
                const isCurrent = step.id === activeStep.id;
                return (
                  <div
                    key={step.id}
                    onClick={() => {
                      setActiveStepIndex(idx);
                      setIsAutoPlaying(false);
                    }}
                    className={`rounded-xl border p-4 transition-colors duration-200 cursor-pointer ${
                      isCurrent
                        ? 'border-[#2563EB] bg-white dark:bg-[#122340]'
                        : 'border-slate-200/80 dark:border-slate-800/80 bg-white/60 dark:bg-[#060E1D]/60 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <p
                      className={`text-xs font-semibold ${
                        isCurrent
                          ? 'text-[#1D4ED8] dark:text-[#60A5FA]'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {step.stepNumber}. {step.label}
                    </p>
                    <p className="mt-2 text-xs sm:text-[13px] leading-relaxed text-slate-700 dark:text-slate-200">
                      {activeUseCase.steps[step.id]}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Section 6: Learning Path */}
      <section
        id="learning-path"
        className="border-b border-slate-200/80 dark:border-slate-800/80 bg-[#F8FAFC] dark:bg-[#081224] py-20 sm:py-24"
      >
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-[#1D4ED8] dark:text-[#60A5FA]">
                {siteConfig.learningPath.eyebrow}
              </p>
              <h2
                className="mt-2.5 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0B172A] dark:text-white"
                style={{ textWrap: 'balance' }}
              >
                {siteConfig.learningPath.headline}
              </h2>
            </div>
          </Reveal>

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {siteConfig.learningPath.stages.map((stage, index) => (
              <Reveal key={stage.number} delayMs={index * 60}>
                <div className="relative flex h-full flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B172A] p-6">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-sm font-semibold text-[#1D4ED8] dark:text-[#60A5FA] tabular-nums">
                        {stage.number}
                      </span>
                      {index < siteConfig.learningPath.stages.length - 1 && (
                        <ArrowRight
                          className="hidden lg:block h-4 w-4 text-slate-300 dark:text-slate-700"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                    <h3 className="mt-4 font-display text-xl font-bold text-[#0B172A] dark:text-white">
                      {stage.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {stage.description}
                    </p>
                  </div>

                  <div className="mt-6 border-t border-slate-100 dark:border-slate-800 pt-4">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Output
                    </p>
                    <p className="mt-1 text-xs font-semibold text-[#0B172A] dark:text-slate-200">
                      {stage.deliverable}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
