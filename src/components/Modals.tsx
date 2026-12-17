import { useEffect } from 'react';
import { ArrowRight, Download, Info, X } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';

interface LegalModalProps {
  type: 'privacy' | 'terms' | null;
  onClose: () => void;
}

export function LegalModal({ type, onClose }: LegalModalProps) {
  useEffect(() => {
    if (!type) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [type, onClose]);

  if (!type) return null;

  const content =
    type === 'privacy'
      ? siteConfig.legal.privacyPolicy
      : siteConfig.legal.termsOfUse;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={content.title}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#060E1D]/80 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B172A] p-6 sm:p-8 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#0B172A] dark:text-white">
              {content.title}
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Last updated: {content.lastUpdated}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${content.title}`}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 dark:text-slate-300 cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-6 space-y-5">
          {content.sections.map((section) => (
            <div key={section.heading}>
              <h3 className="font-display text-base font-semibold text-[#0B172A] dark:text-white">
                {section.heading}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {section.body}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-8 flex justify-end border-t border-slate-200 dark:border-slate-800 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-[#0B172A] dark:bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

interface BrochureModalProps {
  open: boolean;
  onClose: () => void;
  onRequestViaContact: () => void;
}

export function BrochureModal({
  open,
  onClose,
  onRequestViaContact,
}: BrochureModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleDownloadSummaryFile = () => {
    const lines = [
      `${siteConfig.brand.name} — Program Overview`,
      `Website: ${siteConfig.brand.url}`,
      `Email: ${siteConfig.contact.email}`,
      `Founder: Dr. Saumendra Mohanty (${siteConfig.founder.websiteUrl})`,
      `Workshop Registration: ${siteConfig.links.workshopRegistrationUrl}`,
      '',
      'PROGRAMS',
      '========================================',
      ...siteConfig.programs.flatMap((p, i) => [
        `${i + 1}. ${p.title}`,
        `   Level: ${p.level} | Duration: ${p.duration} | Mode: ${p.mode}`,
        `   Summary: ${p.summary}`,
        `   What you will build: ${p.whatYouWillBuild}`,
        '',
      ]),
      'Note: Official PDF brochure link can be configured in src/config/siteConfig.ts (links.brochureUrl).',
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Pocket-Portal-Academy-Programs-Overview.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Download Pocket Portal Academy Brochure"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#060E1D]/80 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B172A] p-6 sm:p-8 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div>
            <p className="text-xs font-medium text-[#1D4ED8] dark:text-[#60A5FA]">
              Program Guide
            </p>
            <h2 className="mt-1 font-display text-xl font-bold text-[#0B172A] dark:text-white">
              Pocket Portal Academy Brochure
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close brochure modal"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 dark:text-slate-300 cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          The direct PDF brochure link is currently set to a placeholder in{' '}
          <code className="text-xs text-[#0B172A] dark:text-slate-200">siteConfig.ts</code>. You can download a complete text overview of all 7 programs right now, or request the latest cohort brochure via the contact form.
        </p>

        <ul className="mt-5 space-y-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#060E1D] p-4 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
          {siteConfig.programs.map((program, idx) => (
            <li key={program.id}>
              <span className="font-mono text-xs text-[#1D4ED8] dark:text-[#60A5FA] mr-2">
                0{idx + 1}.
              </span>
              {program.title}
            </li>
          ))}
        </ul>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleDownloadSummaryFile}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#C2410C] hover:bg-[#9A3412] px-4 py-2.5 text-sm font-semibold text-white transition-colors cursor-pointer"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Download Program Overview</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onRequestViaContact();
            }}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent hover:border-[#2563EB] px-4 py-2.5 text-sm font-semibold text-[#0B172A] dark:text-white transition-colors cursor-pointer"
          >
            <span>Request Official PDF</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}

interface NoticeBannerProps {
  message: string | null;
  onDismiss: () => void;
}

export function NoticeBanner({ message, onDismiss }: NoticeBannerProps) {
  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(onDismiss, 6500);
    return () => window.clearTimeout(timer);
  }, [message, onDismiss]);

  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 left-4 right-4 z-40 mx-auto max-w-md sm:left-6 sm:right-auto"
    >
      <div className="flex items-start gap-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B172A] p-4 shadow-xl">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#2563EB] dark:text-[#60A5FA]" aria-hidden="true" />
        <p className="flex-1 text-xs sm:text-sm leading-relaxed text-[#0B172A] dark:text-slate-100">
          {message}
        </p>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notice"
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 dark:text-slate-300 cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
