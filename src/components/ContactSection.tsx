import { FormEvent, useEffect, useRef, useState } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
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
import { getWhatsAppUrl, siteConfig } from '../config/siteConfig';
import { db, handleFirestoreError, OperationType } from '../firebase';
import firebaseConfig from '../../firebase-applet-config.json';
import { Reveal } from './Reveal';

// Validation constants synchronized verbatim with firebase-blueprint.json & firestore.rules
const VALIDATION = {
  NAME_MIN: 2,
  NAME_MAX: 120,
  EMAIL_MIN: 5,
  EMAIL_MAX: 254,
  EMAIL_PATTERN: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PHONE_MIN: 7,
  PHONE_MAX: 30,
  PHONE_PATTERN: /^[+0-9()\-\s]{7,30}$/,
  ORG_MIN: 2,
  ORG_MAX: 150,
  PROGRAM_MIN: 2,
  PROGRAM_MAX: 150,
} as const;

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
  organisation: string;
  role: 'Student' | 'Working Professional';
  program: string;
  consent: boolean;
}

interface FormErrors {
  name?: string;
  email?: string;
  phone?: string;
  organisation?: string;
  program?: string;
  consent?: string;
}

type SubmitStatus =
  | { state: 'idle' }
  | { state: 'submitting' }
  | { state: 'success'; message: string }
  | { state: 'error'; message: string };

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
    organisation: '',
    role: selectedRole,
    program: selectedProgram || siteConfig.programs[0].title,
    consent: false,
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [status, setStatus] = useState<SubmitStatus>({ state: 'idle' });
  const submittingRef = useRef(false);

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

  const normalizePhone = (raw: string) =>
    raw
      .replace(/[^\d+()\-\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};
    const name = form.name.trim();
    const email = form.email.trim();
    const phone = normalizePhone(form.phone);
    const organisation = form.organisation.trim();
    const program = form.program.trim();
    const phoneDigits = phone.replace(/[^\d]/g, '');

    if (name.length < VALIDATION.NAME_MIN || name.length > VALIDATION.NAME_MAX) {
      nextErrors.name = `Please enter your name (${VALIDATION.NAME_MIN}–${VALIDATION.NAME_MAX} characters).`;
    }

    if (
      email.length < VALIDATION.EMAIL_MIN ||
      email.length > VALIDATION.EMAIL_MAX ||
      !VALIDATION.EMAIL_PATTERN.test(email)
    ) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    if (
      phone.length < VALIDATION.PHONE_MIN ||
      phone.length > VALIDATION.PHONE_MAX ||
      !VALIDATION.PHONE_PATTERN.test(phone) ||
      phoneDigits.length < 7 ||
      phoneDigits.length > 15
    ) {
      nextErrors.phone = 'Please enter a valid phone number (7–15 digits, e.g. +91 98765 43210).';
    }

    if (organisation.length < VALIDATION.ORG_MIN || organisation.length > VALIDATION.ORG_MAX) {
      nextErrors.organisation = `Please enter your organisation or institute (${VALIDATION.ORG_MIN}–${VALIDATION.ORG_MAX} characters).`;
    }

    if (program.length < VALIDATION.PROGRAM_MIN || program.length > VALIDATION.PROGRAM_MAX) {
      nextErrors.program = 'Please select a program of interest.';
    }

    if (!form.consent) {
      nextErrors.consent = 'Please confirm your consent so we can contact you.';
    }

    return nextErrors;
  };

  const saveInquiryViaFirestoreRest = async (payload: {
    name: string;
    email: string;
    phone: string;
    organisation: string;
    role: 'Student' | 'Working Professional';
    program: string;
    consent: true;
    source: string;
    status: 'new';
  }): Promise<string> => {
    const randomBytes = new Uint8Array(12);
    crypto.getRandomValues(randomBytes);
    const docId =
      'inq_' +
      Array.from(randomBytes, (b) => b.toString(16).padStart(2, '0')).join('');

    const commitUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
      firebaseConfig.projectId
    )}/databases/${encodeURIComponent(
      firebaseConfig.firestoreDatabaseId
    )}/documents:commit?key=${encodeURIComponent(firebaseConfig.apiKey)}`;

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 12000);

    try {
      const response = await fetch(commitUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          writes: [
            {
              update: {
                name: `projects/${firebaseConfig.projectId}/databases/${firebaseConfig.firestoreDatabaseId}/documents/inquiries/${docId}`,
                fields: {
                  name: { stringValue: payload.name },
                  email: { stringValue: payload.email },
                  phone: { stringValue: payload.phone },
                  organisation: { stringValue: payload.organisation },
                  role: { stringValue: payload.role },
                  program: { stringValue: payload.program },
                  consent: { booleanValue: true },
                  source: { stringValue: payload.source },
                  status: { stringValue: 'new' },
                },
              },
              updateTransforms: [
                { fieldPath: 'createdAt', setToServerValue: 'REQUEST_TIME' },
              ],
              currentDocument: { exists: false },
            },
          ],
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => null);
        const msg =
          errData?.error?.message || `Firestore REST write failed (${response.status})`;
        throw new Error(msg);
      }

      return docId;
    } finally {
      window.clearTimeout(timeoutId);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submittingRef.current) return;

    const validationErrors = validate();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      setStatus({
        state: 'error',
        message: 'Please correct the highlighted fields before submitting.',
      });
      return;
    }

    submittingRef.current = true;
    setStatus({ state: 'submitting' });

    const collectionPath = 'inquiries';
    const basePayload = {
      name: form.name.trim().slice(0, VALIDATION.NAME_MAX),
      email: form.email.trim().slice(0, VALIDATION.EMAIL_MAX),
      phone: normalizePhone(form.phone).slice(0, VALIDATION.PHONE_MAX),
      organisation: form.organisation.trim().slice(0, VALIDATION.ORG_MAX),
      role: form.role,
      program: form.program.trim().slice(0, VALIDATION.PROGRAM_MAX),
      consent: true as const,
      source: siteConfig.brand.domain.slice(0, 100),
      status: 'new' as const,
    };

    const sanitizedPayload = {
      ...basePayload,
      createdAt: serverTimestamp(),
    };

    try {
      let savedDocId = '';

      // Primary: Firebase client SDK (with 8s guard so iframe WebChannel stalls never freeze the button)
      try {
        const sdkWrite = addDoc(collection(db, collectionPath), sanitizedPayload).then(
          (docRef) => docRef.id
        );
        let timeoutHandle = 0;
        const timeoutPromise = new Promise<never>((_resolve, reject) => {
          timeoutHandle = window.setTimeout(
            () => reject(new Error('FIRESTORE_SDK_TIMEOUT')),
            8000
          );
        });
        try {
          savedDocId = await Promise.race([sdkWrite, timeoutPromise]);
        } finally {
          window.clearTimeout(timeoutHandle);
        }
      } catch (sdkError) {
        const sdkMsg = sdkError instanceof Error ? sdkError.message : String(sdkError);
        const isRuleOrQuotaRejection =
          sdkMsg.toLowerCase().includes('permission') ||
          sdkMsg.toLowerCase().includes('quota exceeded');

        if (isRuleOrQuotaRejection) {
          throw sdkError;
        }

        // Fallback: Direct stateless Firestore HTTPS REST commit (enforces exact same firestore.rules)
        savedDocId = await saveInquiryViaFirestoreRest(basePayload);
      }

      // Immediately confirm submission to the visitor
      setStatus({
        state: 'success',
        message: siteConfig.contact.successResponseMessage,
      });
      setForm({
        name: '',
        email: '',
        phone: '',
        organisation: '',
        role: 'Student',
        program: siteConfig.programs[0].title,
        consent: false,
      });
      setErrors({});

      // Dispatch email notification to sammohanty141@gmail.com in the background (non-blocking)
      // Uses server route /api/notify-inquiry when available (AI Studio / Node host),
      // and falls back to direct FormSubmit HTTPS delivery on static hosts like Netlify.
      const stripHeaderChars = (val: string) => val.replace(/[\r\n\t]+/g, ' ').trim();
      const notifyPayload = {
        name: basePayload.name,
        email: basePayload.email,
        phone: basePayload.phone,
        organisation: basePayload.organisation,
        role: basePayload.role,
        program: basePayload.program,
        inquiryId: savedDocId,
      };

      void (async () => {
        let deliveredByServer = false;
        try {
          const serverRes = await fetch('/api/notify-inquiry', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            keepalive: true,
            signal: AbortSignal.timeout(15000),
            body: JSON.stringify(notifyPayload),
          });
          const contentType = serverRes.headers.get('content-type') || '';
          if (serverRes.ok && contentType.includes('application/json')) {
            const data = (await serverRes.json().catch(() => null)) as { ok?: boolean } | null;
            if (data?.ok === true) {
              deliveredByServer = true;
            }
          }
        } catch {
          // Server route unavailable (e.g. static Netlify deployment) — fall through to FormSubmit
        }

        if (deliveredByServer) return;

        try {
          const fsRes = await fetch('https://formsubmit.co/ajax/sammohanty141@gmail.com', {
            method: 'POST',
            keepalive: true,
            signal: AbortSignal.timeout(20000),
            headers: {
              'Content-Type': 'application/json',
              Accept: 'application/json',
            },
            body: JSON.stringify({
              _subject: stripHeaderChars(
                `New Pocket Portal Academy Inquiry: ${basePayload.name} (${basePayload.program})`
              ),
              _replyto: stripHeaderChars(basePayload.email),
              _template: 'table',
              _captcha: 'false',
              Name: basePayload.name,
              Email: basePayload.email,
              Phone: basePayload.phone,
              Organisation_Institute: basePayload.organisation,
              Profile: basePayload.role,
              Program_of_Interest: basePayload.program,
              Firestore_ID: savedDocId || 'N/A',
              Submitted_At_UTC: new Date().toISOString(),
            }),
          });
          const fsData = (await fsRes.json().catch(() => null)) as {
            success?: boolean | string;
            message?: string;
          } | null;
          const ok = fsData?.success === true || fsData?.success === 'true';
          if (!fsRes.ok || !ok) {
            console.warn(
              'FormSubmit notification did not confirm delivery:',
              fsData?.message || fsRes.status
            );
          }
        } catch (fsError) {
          console.error('Direct FormSubmit notification failed:', fsError);
        }
      })();
    } catch (error) {
      const rawMessage = error instanceof Error ? error.message : String(error);
      const isQuotaError = rawMessage.toLowerCase().includes('quota exceeded');

      try {
        handleFirestoreError(error, OperationType.CREATE, collectionPath);
      } catch {
        setStatus({
          state: 'error',
          message: isQuotaError
            ? 'Our database has temporarily reached its daily free-tier limit (resets at midnight Pacific). Please email pocketportalacademy@gmail.com directly.'
            : `We could not save your query right now (${rawMessage}). Please try again or email pocketportalacademy@gmail.com directly.`,
        });
      }
    } finally {
      submittingRef.current = false;
    }
  };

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
                Enroll in a program or request a callback.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
                Share your contact details, organisation or institute, and preferred program track, and our team will reach out promptly.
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
                    <a
                      href={`tel:+${siteConfig.contact.whatsappNumber.replace(/[^\d]/g, '')}`}
                      className="mt-0.5 block text-sm sm:text-[15px] font-semibold text-[#0B172A] dark:text-white hover:text-[#1D4ED8] dark:hover:text-[#60A5FA]"
                    >
                      {siteConfig.contact.phoneDisplay}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#2563EB] dark:text-[#60A5FA]" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Location</p>
                    <p className="mt-0.5 text-sm leading-relaxed font-medium text-slate-700 dark:text-slate-200">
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

          {/* Right Column: Contact Us Form (Name, Email, Phone Number, Organisation / Institute, Student/Working Professional, Program of Interest, Consent) */}
          <Reveal delayMs={80} className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B172A] p-6 sm:p-8"
            >
              <h3 className="font-display text-xl font-bold text-[#0B172A] dark:text-white">
                Contact Us
              </h3>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Fields marked with * are required.
              </p>

              <div className="mt-6 space-y-5">
                {/* Name & Email */}
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-sm font-medium text-[#0B172A] dark:text-slate-200"
                    >
                      Name *
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      maxLength={VALIDATION.NAME_MAX}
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

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-sm font-medium text-[#0B172A] dark:text-slate-200"
                    >
                      Email *
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      maxLength={VALIDATION.EMAIL_MAX}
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
                </div>

                {/* Phone Number & Organisation / Institute */}
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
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
                      maxLength={VALIDATION.PHONE_MAX}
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

                  <div>
                    <label
                      htmlFor="contact-organisation"
                      className="block text-sm font-medium text-[#0B172A] dark:text-slate-200"
                    >
                      Organisation / Institute *
                    </label>
                    <input
                      id="contact-organisation"
                      name="organisation"
                      type="text"
                      autoComplete="organization"
                      maxLength={VALIDATION.ORG_MAX}
                      required
                      value={form.organisation}
                      onChange={(e) => {
                        setForm((prev) => ({ ...prev, organisation: e.target.value }));
                        if (errors.organisation)
                          setErrors((prev) => ({ ...prev, organisation: undefined }));
                      }}
                      placeholder="Company, college, or university"
                      className={`mt-1.5 block w-full rounded-lg border bg-[#F8FAFC] dark:bg-[#060E1D] px-3.5 py-2.5 text-sm text-[#0B172A] dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB] ${
                        errors.organisation
                          ? 'border-red-500 dark:border-red-400'
                          : 'border-slate-300 dark:border-slate-700'
                      }`}
                    />
                    {errors.organisation && (
                      <p className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                        {errors.organisation}
                      </p>
                    )}
                  </div>
                </div>

                {/* Student / Working Professional */}
                <fieldset>
                  <legend className="block text-sm font-medium text-[#0B172A] dark:text-slate-200">
                    Student / Working Professional *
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

                {/* Program of Interest */}
                <div>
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
                  {errors.program && (
                    <p className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                      {errors.program}
                    </p>
                  )}
                </div>

                {/* Consent Checkbox */}
                <div>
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

              {/* Status Banner (Explicit Icon + Text) */}
              {status.state === 'success' && (
                <div
                  role="status"
                  className="mt-6 flex items-start gap-3 rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/40 p-4 text-sm text-emerald-900 dark:text-emerald-200"
                >
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  <div>
                    <p className="font-semibold">Query Submitted</p>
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
                    <p className="font-semibold">Submission Failed</p>
                    <p className="mt-0.5 text-xs sm:text-sm leading-relaxed">{status.message}</p>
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
                  <span>{status.state === 'submitting' ? 'Submitting...' : 'Submit'}</span>
                </button>
              </div>
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
