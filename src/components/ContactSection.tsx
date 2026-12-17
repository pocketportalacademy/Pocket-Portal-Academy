import { FormEvent, useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  Download,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import { getWhatsAppUrl, isPlaceholder, siteConfig } from '../config/siteConfig';
import { Reveal } from './Reveal';

interface ContactSectionProps {
  selectedProgram: string;
  selectedRole: 'Student' | 'Working Professional';
  onOpenPrivacy: () => void;
  onDownloadBrochure: () => void;
  onPlaceholderNotice: (message: string) => void;
}

interface FormState {
  name: string;
  email: string;
  phone: string;
  role: 'Student' | 'Working Professional';
  program: string;
  message: string;
  consent: boolean;
}

interface FormErrors {
  name?: string;
  email?: string;
  phone?: string;
  program?: string;
  message?: string;
  consent?: string;
}

type SubmitStatus =
  | { state: 'idle' }
  | { state: 'submitting' }
  | { state: 'success'; message: string }
  | { state: 'error'; message: string; isConfigMissing?: boolean };

export function ContactSection({
  selectedProgram,
  selectedRole,
  onOpenPrivacy,
  onDownloadBrochure,
  onPlaceholderNotice,
}: ContactSectionProps) {
  const [form, setForm] = useState<FormState>({
    name: '',
    email: '',
    phone: '',
    role: selectedRole,
    program: selectedProgram || siteConfig.programs[0].title,
    message: '',
    consent: false,
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [status, setStatus] = useState<SubmitStatus>({ state: 'idle' });

  useEffect(() => {
    if (selectedProgram) {
      setForm((prev) => ({ ...prev, program: selectedProgram }));
    }
  }, [selectedProgram]);

  useEffect(() => {
    if (selectedRole) {
      setForm((prev) => ({ ...prev, role: selectedRole }));
    }
  }, [selectedRole]);

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};

    if (!form.name.trim() || form.name.trim().length < 2) {
      nextErrors.name = 'Please enter your full name.';
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!form.email.trim() || !emailRegex.test(form.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    const phoneDigits = form.phone.replace(/[^\d]/g, '');
    if (!form.phone.trim() || phoneDigits.length < 7 || phoneDigits.length > 15) {
      nextErrors.phone = 'Please enter a valid phone number (7–15 digits).';
    }

    if (!form.program.trim()) {
      nextErrors.program = 'Please select a program.';
    }

    if (!form.message.trim() || form.message.trim().length < 10) {
      nextErrors.message = 'Please share a brief message (at least 10 characters).';
    }

    if (!form.consent) {
      nextErrors.consent = 'Please confirm your consent so we can respond to your inquiry.';
    }

    return nextErrors;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      setStatus({
        state: 'error',
        message: 'Please correct the highlighted fields before submitting.',
      });
      return;
    }

    const endpoint = siteConfig.contact.formspreeEndpoint;

    // Never display a fake success state if Formspree endpoint has not been configured
    if (isPlaceholder(endpoint) || !/^https:\/\/formspree\.io\/f\/[a-zA-Z0-9]+$/.test(endpoint.trim())) {
      setStatus({
        state: 'error',
        isConfigMissing: true,
        message:
          'Message was not sent because the Formspree endpoint has not been configured yet in src/config/siteConfig.ts. You can email pocketportalacademy@gmail.com directly below.',
      });
      return;
    }

    setStatus({ state: 'submitting' });

    try {
      const response = await fetch(endpoint.trim(), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          audienceType: form.role,
          program: form.program,
          message: form.message.trim(),
          consentGiven: form.consent,
          source: siteConfig.brand.domain,
        }),
      });

      if (response.ok) {
        setStatus({
          state: 'success',
          message:
            'Thank you. Your inquiry has been sent to Pocket Portal Academy. We will respond via email or phone shortly.',
        });
        setForm({
          name: '',
          email: '',
          phone: '',
          role: 'Student',
          program: siteConfig.programs[0].title,
          message: '',
          consent: false,
        });
        setErrors({});
      } else {
        let serverError = 'We could not deliver your inquiry right now. Please try again or email us directly.';
        try {
          const data = (await response.json()) as { error?: string; errors?: { message?: string }[] };
          if (data?.errors && data.errors.length > 0 && data.errors[0].message) {
            serverError = data.errors[0].message;
          } else if (data?.error) {
            serverError = data.error;
          }
        } catch {
          // Use default fallback message
        }
        setStatus({ state: 'error', message: serverError });
      }
    } catch {
      setStatus({
        state: 'error',
        message:
          'Network error: your message could not be sent. Please check your connection or email pocketportalacademy@gmail.com directly.',
      });
    }
  };

  const whatsappUrl = getWhatsAppUrl();
  const mailtoFallback = `mailto:${siteConfig.contact.email}?subject=${encodeURIComponent(
    `Program Inquiry: ${form.program}`
  )}&body=${encodeURIComponent(
    `Name: ${form.name}\nPhone: ${form.phone}\nRole: ${form.role}\nProgram: ${form.program}\n\nMessage:\n${form.message}`
  )}`;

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
                Contact &amp; Enrollment
              </p>
              <h2
                className="mt-2.5 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0B172A] dark:text-white"
                style={{ textWrap: 'balance' }}
              >
                Enroll in a program or plan a workshop for your team.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
                Share your goals, cohort size, or program questions. We respond to student enrollments, faculty development inquiries, and corporate training requests directly.
              </p>

              {/* Contact Details */}
              <div className="mt-8 space-y-4 border-t border-slate-200 dark:border-slate-800 pt-7">
                <div className="flex items-start gap-3.5">
                  <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#2563EB] dark:text-[#60A5FA]" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Email</p>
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

              {/* Action Buttons: WhatsApp, Workshop, Brochure */}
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
              </div>
            </div>
          </Reveal>

          {/* Right Column: Validated Formspree Contact Form */}
          <Reveal delayMs={80} className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B172A] p-6 sm:p-8"
            >
              <h3 className="font-display text-xl font-bold text-[#0B172A] dark:text-white">
                Send an Inquiry
              </h3>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Fields marked with * are required.
              </p>

              <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
                {/* Full Name */}
                <div className="sm:col-span-2">
                  <label
                    htmlFor="contact-name"
                    className="block text-sm font-medium text-[#0B172A] dark:text-slate-200"
                  >
                    Full Name *
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    value={form.name}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, name: e.target.value }));
                      if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                    }}
                    placeholder="Enter your full name"
                    className={`mt-1.5 block w-full rounded-lg border bg-[#F8FAFC] dark:bg-[#060E1D] px-3.5 py-2.5 text-sm text-[#0B172A] dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB] ${
                      errors.name
                        ? 'border-red-500 dark:border-red-400'
                        : 'border-slate-300 dark:border-slate-700'
                    }`}
                  />
                  {errors.name && (
                    <p className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                      {errors.name}
                    </p>
                  )}
                </div>

                {/* Email */}
                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-sm font-medium text-[#0B172A] dark:text-slate-200"
                  >
                    Email Address *
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={form.email}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, email: e.target.value }));
                      if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                    }}
                    placeholder="you@example.com"
                    className={`mt-1.5 block w-full rounded-lg border bg-[#F8FAFC] dark:bg-[#060E1D] px-3.5 py-2.5 text-sm text-[#0B172A] dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB] ${
                      errors.email
                        ? 'border-red-500 dark:border-red-400'
                        : 'border-slate-300 dark:border-slate-700'
                    }`}
                  />
                  {errors.email && (
                    <p className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                      {errors.email}
                    </p>
                  )}
                </div>

                {/* Phone */}
                <div>
                  <label
                    htmlFor="contact-phone"
                    className="block text-sm font-medium text-[#0B172A] dark:text-slate-200"
                  >
                    Phone Number *
                  </label>
                  <input
                    id="contact-phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    required
                    value={form.phone}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, phone: e.target.value }));
                      if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
                    }}
                    placeholder="+91 98765 43210"
                    className={`mt-1.5 block w-full rounded-lg border bg-[#F8FAFC] dark:bg-[#060E1D] px-3.5 py-2.5 text-sm text-[#0B172A] dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB] ${
                      errors.phone
                        ? 'border-red-500 dark:border-red-400'
                        : 'border-slate-300 dark:border-slate-700'
                    }`}
                  />
                  {errors.phone && (
                    <p className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                      {errors.phone}
                    </p>
                  )}
                </div>

                {/* Student / Working Professional */}
                <fieldset className="sm:col-span-2">
                  <legend className="block text-sm font-medium text-[#0B172A] dark:text-slate-200">
                    I am a *
                  </legend>
                  <div className="mt-2 grid grid-cols-2 gap-3">
                    {(['Student', 'Working Professional'] as const).map((option) => {
                      const active = form.role === option;
                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() => setForm((prev) => ({ ...prev, role: option }))}
                          aria-pressed={active}
                          className={`min-h-[44px] rounded-lg border px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                            active
                              ? 'border-[#2563EB] bg-[#2563EB]/10 text-[#1D4ED8] dark:bg-[#2563EB]/20 dark:text-[#93C5FD]'
                              : 'border-slate-300 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#060E1D] text-slate-700 dark:text-slate-300 hover:border-slate-400'
                          }`}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                {/* Program Selector */}
                <div className="sm:col-span-2">
                  <label
                    htmlFor="contact-program"
                    className="block text-sm font-medium text-[#0B172A] dark:text-slate-200"
                  >
                    Program of Interest *
                  </label>
                  <select
                    id="contact-program"
                    name="program"
                    value={form.program}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, program: e.target.value }));
                      if (errors.program) setErrors((prev) => ({ ...prev, program: undefined }));
                    }}
                    className="mt-1.5 block w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#060E1D] px-3.5 py-2.5 text-sm text-[#0B172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  >
                    {siteConfig.programs.map((program) => (
                      <option key={program.id} value={program.title}>
                        {program.title}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Message */}
                <div className="sm:col-span-2">
                  <label
                    htmlFor="contact-message"
                    className="block text-sm font-medium text-[#0B172A] dark:text-slate-200"
                  >
                    Message *
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={4}
                    required
                    value={form.message}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, message: e.target.value }));
                      if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
                    }}
                    placeholder="Share your learning goals, preferred timeline, or team size for workshops..."
                    className={`mt-1.5 block w-full rounded-lg border bg-[#F8FAFC] dark:bg-[#060E1D] px-3.5 py-2.5 text-sm text-[#0B172A] dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB] ${
                      errors.message
                        ? 'border-red-500 dark:border-red-400'
                        : 'border-slate-300 dark:border-slate-700'
                    }`}
                  />
                  {errors.message && (
                    <p className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                      {errors.message}
                    </p>
                  )}
                </div>

                {/* Consent Checkbox */}
                <div className="sm:col-span-2">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.consent}
                      onChange={(e) => {
                        setForm((prev) => ({ ...prev, consent: e.target.checked }));
                        if (errors.consent) setErrors((prev) => ({ ...prev, consent: undefined }));
                      }}
                      className="mt-1 h-4 w-4 rounded border-slate-300 dark:border-slate-600 text-[#2563EB] focus:ring-[#2563EB]"
                    />
                    <span className="text-xs sm:text-[13px] leading-relaxed text-slate-600 dark:text-slate-300">
                      I agree to be contacted by Pocket Portal Academy regarding my inquiry in accordance with the{' '}
                      <button
                        type="button"
                        onClick={onOpenPrivacy}
                        className="font-semibold text-[#1D4ED8] dark:text-[#60A5FA] underline underline-offset-2 cursor-pointer"
                      >
                        Privacy Policy
                      </button>
                      . *
                    </span>
                  </label>
                  {errors.consent && (
                    <p className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                      {errors.consent}
                    </p>
                  )}
                </div>
              </div>

              {/* Status Banner (Explicit Icon + Text, Never Fake Success) */}
              {status.state === 'success' && (
                <div
                  role="status"
                  className="mt-6 flex items-start gap-3 rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/40 p-4 text-sm text-emerald-900 dark:text-emerald-200"
                >
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  <div>
                    <p className="font-semibold">Inquiry Sent</p>
                    <p className="mt-0.5 text-xs sm:text-sm">{status.message}</p>
                  </div>
                </div>
              )}

              {status.state === 'error' && (
                <div
                  role="alert"
                  className="mt-6 flex items-start gap-3 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 p-4 text-sm text-red-900 dark:text-red-200"
                >
                  <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600 dark:text-red-400" aria-hidden="true" />
                  <div>
                    <p className="font-semibold">Submission Not Sent</p>
                    <p className="mt-0.5 text-xs sm:text-sm leading-relaxed">{status.message}</p>
                    {status.isConfigMissing && (
                      <a
                        href={mailtoFallback}
                        className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] dark:text-[#93C5FD] underline underline-offset-2"
                      >
                        <span>Open Email Draft to {siteConfig.contact.email}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>
              )}

              <div className="mt-6">
                <button
                  type="submit"
                  disabled={status.state === 'submitting'}
                  className="inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-[#C2410C] hover:bg-[#9A3412] disabled:opacity-60 px-6 py-3 text-sm font-semibold text-white transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C2410C]"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>{status.state === 'submitting' ? 'Sending...' : 'Submit Inquiry'}</span>
                </button>
              </div>
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
