import { useEffect, useState } from 'react';
import { ArrowUp, MessageCircle } from 'lucide-react';
import { getWhatsAppUrl } from '../config/siteConfig';

interface FloatingActionsProps {
  onPlaceholderNotice: (message: string) => void;
}

export function FloatingActions({ onPlaceholderNotice }: FloatingActionsProps) {
  const [showBackToTop, setShowBackToTop] = useState(false);
  const whatsappUrl = getWhatsAppUrl();

  useEffect(() => {
    const onScroll = () => {
      setShowBackToTop(window.scrollY > 480);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="fixed bottom-4 right-4 z-30 flex flex-col items-end gap-2.5 sm:bottom-6 sm:right-6">
      {showBackToTop && (
        <button
          type="button"
          onClick={scrollToTop}
          aria-label="Back to Top"
          title="Back to Top"
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-[#0B172A]/95 text-[#0B172A] dark:text-white shadow-md hover:border-[#2563EB] hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
        >
          <ArrowUp className="h-4 w-4" aria-hidden="true" />
        </button>
      )}

      {whatsappUrl ? (
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Talk to Us on WhatsApp"
          title="Talk to Us on WhatsApp"
          className="inline-flex h-12 items-center gap-2 rounded-full bg-[#0F766E] hover:bg-[#115E59] px-4 text-sm font-semibold text-white shadow-lg transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E]"
        >
          <MessageCircle className="h-5 w-5" aria-hidden="true" />
          <span className="hidden sm:inline">WhatsApp</span>
        </a>
      ) : (
        <button
          type="button"
          onClick={() =>
            onPlaceholderNotice(
              'WhatsApp number is not configured yet. Add your WhatsApp number in src/config/siteConfig.ts under siteConfig.contact.whatsappNumber.'
            )
          }
          aria-label="Talk to Us on WhatsApp"
          title="Talk to Us on WhatsApp"
          className="inline-flex h-12 items-center gap-2 rounded-full bg-[#0F766E] hover:bg-[#115E59] px-4 text-sm font-semibold text-white shadow-lg transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E]"
        >
          <MessageCircle className="h-5 w-5" aria-hidden="true" />
          <span className="hidden sm:inline">WhatsApp</span>
        </button>
      )}
    </div>
  );
}
