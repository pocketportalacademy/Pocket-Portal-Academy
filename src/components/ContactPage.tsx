import { ArrowLeft, ArrowUpRight, Download, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { getWhatsAppUrl, siteConfig } from '../config/siteConfig';
import { ContactForm } from './ContactForm';

interface ContactPageProps {
  prefillMessage?: string;
  onBackHome: () => void;
  onOpenPrivacy: () => void;
  onDownloadBrochure: () => void;
  onPlaceholderNotice: (message: string) => void;
}

export function ContactPage({
  prefillMessage,
  onBackHome,
  onOpenPrivacy,
  onDownloadBrochure,
  onPlaceholderNotice,
}: ContactPageProps) {
  const whatsappUrl = getWhatsAppUrl();

  return (
    <section className="min-h-[calc(100vh-4rem)] bg-[#F8FAFC] dark:bg-[#060E1D] py-12 sm:py-16 lg:py-20">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
        {/* Top Breadcrumb / Back Action */}
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex min-h-[40px] items-center gap-2 text-sm font-semibold text-[#1D4ED8] dark:text-[#60A5FA] hover:underline cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Home</span>
        </button>

        {/* Page Heading */}
        <div className="mt-6 max-w-3xl border-b border-slate-200 dark:border-slate-800 pb-8">
          <p className="text-sm font-medium text-[#1D4ED8] dark:text-[#60A5FA]">
            Contact Us · {siteConfig.brand.name}
          </p>
          <h1
            className="mt-2.5 font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#0B172A] dark:text-white"
            style={{ textWrap: 'balance' }}
          >
            Get in touch with Pocket Portal Academy
          </h1>
          <p className="mt-4 text-base sm:text-lg leading-relaxed text-slate-600 dark:text-slate-300">
            Reach out for AI and Agentic AI courses, student bootcamps, Faculty Development Programs (FDPs), Management Development Programs (MDPs), or customized corporate workshops.
          </p>
        </div>

        {/* Main 2-Column Layout */}
        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Direct Contact Information */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B172A] p-6 sm:p-7">
              <h2 className="font-display text-lg font-bold text-[#0B172A] dark:text-white">
                Direct Contact Details
              </h2>

              <div className="mt-6 space-y-5">
                <div className="flex items-start gap-3.5">
                  <Mail
                    className="mt-0.5 h-5 w-5 shrink-0 text-[#2563EB] dark:text-[#60A5FA]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Contact Email
                    </p>
                    <a
                      href={`mailto:${siteConfig.contact.email}`}
                      className="mt-0.5 block text-base font-semibold text-[#0B172A] dark:text-white hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] break-all"
                    >
                      {siteConfig.contact.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <Phone
                    className="mt-0.5 h-5 w-5 shrink-0 text-[#2563EB] dark:text-[#60A5FA]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Phone / WhatsApp
                    </p>
                    <p className="mt-0.5 text-sm font-medium text-slate-700 dark:text-slate-200">
                      {siteConfig.contact.phoneDisplay}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <MapPin
                    className="mt-0.5 h-5 w-5 shrink-0 text-[#2563EB] dark:text-[#60A5FA]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Location
                    </p>
                    <p className="mt-0.5 text-sm font-medium text-slate-700 dark:text-slate-200">
                      {siteConfig.contact.location}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-7 flex flex-col gap-3 border-t border-slate-200 dark:border-slate-800 pt-6">
                {whatsappUrl ? (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[#0F766E] hover:bg-[#115E59] px-5 py-2.5 text-sm font-semibold text-white transition-colors"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>Talk to Us on WhatsApp</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      onPlaceholderNotice(
                        'WhatsApp number is not configured yet. Add your WhatsApp number in src/config/siteConfig.ts under siteConfig.contact.whatsappNumber.'
                      )
                    }
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[#0F766E] hover:bg-[#115E59] px-5 py-2.5 text-sm font-semibold text-white transition-colors cursor-pointer"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>Talk to Us on WhatsApp</span>
                  </button>
                )}

                <a
                  href={siteConfig.links.workshopRegistrationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#060E1D] hover:border-[#2563EB] px-4 py-2 text-sm font-semibold text-[#0B172A] dark:text-white transition-colors"
                >
                  <span>Register for Workshop</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>

                <button
                  type="button"
                  onClick={onDownloadBrochure}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#060E1D] hover:border-[#2563EB] px-4 py-2 text-sm font-semibold text-[#0B172A] dark:text-white transition-colors cursor-pointer"
                >
                  <Download className="h-4 w-4 text-[#2563EB] dark:text-[#60A5FA]" aria-hidden="true" />
                  <span>Download Brochure</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Contact Form (Name, Email, Organisation, Message -> Google Sheets) */}
          <div className="lg:col-span-7">
            <ContactForm
              prefillMessage={prefillMessage}
              onOpenPrivacy={onOpenPrivacy}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
