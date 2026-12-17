import { ArrowUpRight, Download, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { getWhatsAppUrl, siteConfig } from '../config/siteConfig';
import { ContactForm } from './ContactForm';
import { Reveal } from './Reveal';

interface ContactSectionProps {
  prefillMessage?: string;
  onOpenContactPage: () => void;
  onOpenPrivacy: () => void;
  onDownloadBrochure: () => void;
  onPlaceholderNotice: (message: string) => void;
}

export function ContactSection({
  prefillMessage,
  onOpenContactPage,
  onOpenPrivacy,
  onDownloadBrochure,
  onPlaceholderNotice,
}: ContactSectionProps) {
  const whatsappUrl = getWhatsAppUrl();

  return (
    <section
      id="contact"
      className="bg-[#F8FAFC] dark:bg-[#081224] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Direct Contact & Quick Actions */}
          <Reveal className="lg:col-span-5 flex flex-col justify-between">
            <div>
              <p className="text-sm font-medium text-[#1D4ED8] dark:text-[#60A5FA]">
                Contact Us
              </p>
              <h2
                className="mt-2.5 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0B172A] dark:text-white"
                style={{ textWrap: 'balance' }}
              >
                Enroll in a program or plan a workshop for your team.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
                Share your goals, organisation, or program questions. We respond to student enrollments, faculty development inquiries, and corporate training requests directly.
              </p>

              {/* Contact Details */}
              <div className="mt-8 space-y-4 border-t border-slate-200 dark:border-slate-800 pt-7">
                <div className="flex items-start gap-3.5">
                  <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#2563EB] dark:text-[#60A5FA]" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Contact Email</p>
                    <a
                      href={`mailto:${siteConfig.contact.email}`}
                      className="mt-0.5 block text-sm sm:text-[15px] font-semibold text-[#0B172A] dark:text-white hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] break-all"
                    >
                      {siteConfig.contact.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#2563EB] dark:text-[#60A5FA]" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Phone / WhatsApp</p>
                    <p className="mt-0.5 text-sm font-medium text-slate-700 dark:text-slate-200">
                      {siteConfig.contact.phoneDisplay}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#2563EB] dark:text-[#60A5FA]" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Location</p>
                    <p className="mt-0.5 text-sm font-medium text-slate-700 dark:text-slate-200">
                      {siteConfig.contact.location}
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-8 flex flex-col gap-3">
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
                        'WhatsApp number is not configured yet. Add your WhatsApp number (with country code) in src/config/siteConfig.ts under siteConfig.contact.whatsappNumber.'
                      )
                    }
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[#0F766E] hover:bg-[#115E59] px-5 py-2.5 text-sm font-semibold text-white transition-colors cursor-pointer"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>Talk to Us on WhatsApp</span>
                  </button>
                )}

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <a
                    href={siteConfig.links.workshopRegistrationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B172A] hover:border-[#2563EB] px-4 py-2 text-sm font-semibold text-[#0B172A] dark:text-white transition-colors whitespace-nowrap"
                  >
                    <span>Register for Workshop</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>

                  <button
                    type="button"
                    onClick={onDownloadBrochure}
                    className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B172A] hover:border-[#2563EB] px-4 py-2 text-sm font-semibold text-[#0B172A] dark:text-white transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Download className="h-4 w-4 text-[#2563EB] dark:text-[#60A5FA]" aria-hidden="true" />
                    <span>Download Brochure</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={onOpenContactPage}
                  className="inline-flex min-h-[40px] items-center justify-start gap-1.5 text-xs font-semibold text-[#1D4ED8] dark:text-[#60A5FA] hover:underline cursor-pointer"
                >
                  <span>Open Dedicated Contact Us Page</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </Reveal>

          {/* Right Column: Shared Google Sheets ContactForm */}
          <Reveal delayMs={80} className="lg:col-span-7">
            <ContactForm
              prefillMessage={prefillMessage}
              onOpenPrivacy={onOpenPrivacy}
            />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
