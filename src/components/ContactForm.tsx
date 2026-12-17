import { FormEvent, useEffect, useRef, useState } from 'react';
import { AlertCircle, ArrowUpRight, CheckCircle2, Send } from 'lucide-react';
import { isPlaceholder, siteConfig } from '../config/siteConfig';

interface ContactFormProps {
  prefillMessage?: string;
  onOpenPrivacy: () => void;
}

interface FormState {
  name: string;
  email: string;
  organisation: string;
  message: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  organisation?: string;
  message?: string;
}

type SubmitStatus =
  | { state: 'idle' }
  | { state: 'submitting' }
  | { state: 'success'; message: string }
  | { state: 'error'; message: string; isConfigMissing?: boolean };

export function ContactForm({ prefillMessage, onOpenPrivacy }: ContactFormProps) {
  const [form, setForm] = useState<FormState>({
    name: '',
    email: '',
    organisation: '',
    message: prefillMessage ?? '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [status, setStatus] = useState<SubmitStatus>({ state: 'idle' });
  const submittingRef = useRef(false);

  useEffect(() => {
    if (prefillMessage) {
      setForm((prev) => ({
        ...prev,
        message: prev.message.trim().length === 0 ? prefillMessage : prefillMessage,
      }));
    }
  }, [prefillMessage]);

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};

    if (!form.name.trim() || form.name.trim().length < 2) {
      nextErrors.name = 'Please enter your name.';
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!form.email.trim() || !emailRegex.test(form.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    if (!form.organisation.trim() || form.organisation.trim().length < 2) {
      nextErrors.organisation = 'Please enter your organisation, institution, or college name.';
    }

    if (!form.message.trim() || form.message.trim().length < 5) {
      nextErrors.message = 'Please enter your message or query.';
    }

    return nextErrors;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    // Prevent duplicate rows from accidental double-clicks
    if (submittingRef.current) return;

    const validationErrors = validate();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      setStatus({
        state: 'error',
        message: 'Please fill in all required fields before submitting.',
      });
      return;
    }

    const endpoint = siteConfig.contact.googleSheetsWebAppUrl?.trim() ?? '';

    if (isPlaceholder(endpoint) || !/^https:\/\/.+/.test(endpoint)) {
      setStatus({
        state: 'error',
        isConfigMissing: true,
        message:
          'Your query was not sent because the Google Sheets Web App URL has not been configured yet in src/config/siteConfig.ts (siteConfig.contact.googleSheetsWebAppUrl). You can email pocketportalacademy@gmail.com directly below.',
      });
      return;
    }

    submittingRef.current = true;
    setStatus({ state: 'submitting' });

    const payload = {
      Timestamp: new Date().toISOString(),
      Name: form.name.trim(),
      Email: form.email.trim(),
      Organization: form.organisation.trim(),
      Message: form.message.trim(),
    };

    try {
      const isFormFormat = siteConfig.contact.googleSheetsPayloadFormat === 'form';
      const body = isFormFormat
        ? new URLSearchParams(payload).toString()
        : JSON.stringify(payload);

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': isFormFormat
            ? 'application/x-www-form-urlencoded;charset=UTF-8'
            : 'text/plain;charset=utf-8',
        },
        body,
      });

      if (response.ok) {
        setStatus({
          state: 'success',
          message: siteConfig.contact.successResponseMessage,
        });
        setForm({
          name: '',
          email: '',
          organisation: '',
          message: '',
        });
        setErrors({});
      } else {
        setStatus({
          state: 'error',
          message:
            'We could not record your query in Google Sheets right now. Please try again or email pocketportalacademy@gmail.com directly.',
        });
      }
    } catch {
      setStatus({
        state: 'error',
        message:
          'Unable to reach the Google Sheets endpoint. Please verify that your Google Apps Script Web App is deployed with "Anyone" access, or email pocketportalacademy@gmail.com directly.',
      });
    } finally {
      submittingRef.current = false;
    }
  };

  const mailtoFallback = `mailto:${siteConfig.contact.email}?subject=${encodeURIComponent(
    `Query from ${form.name || 'Website Visitor'} (${form.organisation || 'Pocket Portal Academy'})`
  )}&body=${encodeURIComponent(
    `Name: ${form.name}\nEmail: ${form.email}\nOrganisation: ${form.organisation}\n\nMessage:\n${form.message}`
  )}`;

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B172A] p-6 sm:p-8"
    >
      <h3 className="font-display text-xl font-bold text-[#0B172A] dark:text-white">
        Send Us a Message
      </h3>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
        Fill in the form below and we will get back to you promptly.
      </p>

      <div className="mt-6 space-y-5">
        {/* Name */}
        <div>
          <label
            htmlFor="contact-name"
            className="block text-sm font-medium text-[#0B172A] dark:text-slate-200"
          >
            Name *
          </label>
          <input
            id="contact-name"
            name="Name"
            type="text"
            autoComplete="name"
            required
            value={form.name}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, name: e.target.value }));
              if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
            }}
            placeholder="Your full name"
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
            Email *
          </label>
          <input
            id="contact-email"
            name="Email"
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

        {/* Organisation */}
        <div>
          <label
            htmlFor="contact-organisation"
            className="block text-sm font-medium text-[#0B172A] dark:text-slate-200"
          >
            Organisation *
          </label>
          <input
            id="contact-organisation"
            name="Organization"
            type="text"
            autoComplete="organization"
            required
            value={form.organisation}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, organisation: e.target.value }));
              if (errors.organisation) {
                setErrors((prev) => ({ ...prev, organisation: undefined }));
              }
            }}
            placeholder="Company, University, Institution, or Individual"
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

        {/* Message */}
        <div>
          <label
            htmlFor="contact-message"
            className="block text-sm font-medium text-[#0B172A] dark:text-slate-200"
          >
            Message *
          </label>
          <textarea
            id="contact-message"
            name="Message"
            rows={5}
            required
            value={form.message}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, message: e.target.value }));
              if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
            }}
            placeholder="Tell us about your program interest, workshop, FDP, or corporate training query..."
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
      </div>

      {/* Response Banner */}
      {status.state === 'success' && (
        <div
          role="status"
          className="mt-6 flex items-start gap-3 rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/40 p-4 text-sm text-emerald-900 dark:text-emerald-200"
        >
          <CheckCircle2
            className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400"
            aria-hidden="true"
          />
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
          <AlertCircle
            className="mt-0.5 h-5 w-5 shrink-0 text-red-600 dark:text-red-400"
            aria-hidden="true"
          />
          <div>
            <p className="font-semibold">Query Not Sent</p>
            <p className="mt-0.5 text-xs sm:text-sm leading-relaxed">{status.message}</p>
            {status.isConfigMissing && (
              <a
                href={mailtoFallback}
                className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] dark:text-[#93C5FD] underline underline-offset-2"
              >
                <span>Send via Email to {siteConfig.contact.email}</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      )}

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="submit"
          disabled={status.state === 'submitting'}
          className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-[#C2410C] hover:bg-[#9A3412] disabled:opacity-60 px-6 py-3 text-sm font-semibold text-white transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C2410C]"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          <span>{status.state === 'submitting' ? 'Submitting...' : 'Submit'}</span>
        </button>

        <p className="text-xs text-slate-500 dark:text-slate-400">
          Protected under our{' '}
          <button
            type="button"
            onClick={onOpenPrivacy}
            className="font-medium text-[#1D4ED8] dark:text-[#60A5FA] underline underline-offset-2 cursor-pointer"
          >
            Privacy Policy
          </button>
          .
        </p>
      </div>
    </form>
  );
}
