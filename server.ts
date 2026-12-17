import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import nodemailer from 'nodemailer';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const NOTIFY_EMAIL = (process.env.NOTIFY_EMAIL || 'sammohanty141@gmail.com').trim();

// Validation rules mirrored verbatim from firebase-blueprint.json & firestore.rules
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+0-9()\-\s]{7,30}$/;
const DOC_ID_REGEX = /^[a-zA-Z0-9_-]{1,128}$/;

interface InquiryPayload {
  name: string;
  email: string;
  phone: string;
  organisation: string;
  role: 'Student' | 'Working Professional';
  program: string;
  inquiryId?: string;
}

// Simple per-IP sliding-window rate limiter to protect outbound mail from abuse
const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_MAX_REQUESTS = 8;
const ipHits = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const windowStart = now - RATE_WINDOW_MS;
  const recent = (ipHits.get(ip) || []).filter((ts) => ts > windowStart);

  if (recent.length >= RATE_MAX_REQUESTS) {
    ipHits.set(ip, recent);
    return true;
  }

  recent.push(now);
  ipHits.set(ip, recent);

  // Opportunistic cleanup so map stays bounded
  if (ipHits.size > 500) {
    for (const [key, timestamps] of ipHits.entries()) {
      const fresh = timestamps.filter((ts) => ts > windowStart);
      if (fresh.length === 0) {
        ipHits.delete(key);
      } else {
        ipHits.set(key, fresh);
      }
    }
  }

  return false;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function stripHeaderControlChars(value: string): string {
  return value.replace(/[\r\n\t]+/g, ' ').trim();
}

function validateInquiryPayload(body: unknown): InquiryPayload | null {
  if (!body || typeof body !== 'object') return null;
  const raw = body as Record<string, unknown>;

  if (
    typeof raw.name !== 'string' ||
    typeof raw.email !== 'string' ||
    typeof raw.phone !== 'string' ||
    typeof raw.organisation !== 'string' ||
    typeof raw.role !== 'string' ||
    typeof raw.program !== 'string'
  ) {
    return null;
  }

  const name = raw.name.trim();
  const email = raw.email.trim();
  const phone = raw.phone.trim();
  const organisation = raw.organisation.trim();
  const role = raw.role.trim();
  const program = raw.program.trim();

  if (name.length < 2 || name.length > 120) return null;
  if (email.length < 5 || email.length > 254 || !EMAIL_REGEX.test(email)) return null;
  if (phone.length < 7 || phone.length > 30 || !PHONE_REGEX.test(phone)) return null;
  if (organisation.length < 2 || organisation.length > 150) return null;
  if (role !== 'Student' && role !== 'Working Professional') return null;
  if (program.length < 2 || program.length > 150) return null;

  let inquiryId: string | undefined;
  if (raw.inquiryId !== undefined) {
    if (typeof raw.inquiryId !== 'string' || !DOC_ID_REGEX.test(raw.inquiryId)) {
      return null;
    }
    inquiryId = raw.inquiryId;
  }

  return {
    name,
    email,
    phone,
    organisation,
    role,
    program,
    inquiryId,
  };
}

function isSameOriginRequest(req: Request): boolean {
  const origin = req.headers.origin;
  if (!origin) return true;

  try {
    const parsedOrigin = new URL(origin);
    const forwardedHost = (req.headers['x-forwarded-host'] as string | undefined)
      ?.split(',')[0]
      ?.trim();
    const host = forwardedHost || req.headers.host || '';
    if (host && parsedOrigin.host === host) {
      return true;
    }
    if (process.env.APP_URL) {
      const appUrl = new URL(process.env.APP_URL);
      if (parsedOrigin.host === appUrl.host) {
        return true;
      }
    }
  } catch {
    return false;
  }

  return false;
}

async function sendInquiryNotification(
  payload: InquiryPayload,
  refererUrl: string
): Promise<{ provider: 'smtp' | 'resend' | 'formsubmit'; detail?: string }> {
  const safeSubject = stripHeaderControlChars(
    `New Pocket Portal Academy Inquiry: ${payload.name} (${payload.program})`
  );
  const safeReplyTo = stripHeaderControlChars(payload.email);
  const submittedAt = new Date().toISOString();

  const textBody = [
    'New Contact Us Inquiry — Pocket Portal Academy',
    '==============================================',
    `Name: ${payload.name}`,
    `Email: ${payload.email}`,
    `Phone Number: ${payload.phone}`,
    `Organisation / Institute: ${payload.organisation}`,
    `Profile: ${payload.role}`,
    `Program of Interest: ${payload.program}`,
    payload.inquiryId ? `Firestore Record ID: ${payload.inquiryId}` : '',
    `Submitted At (UTC): ${submittedAt}`,
  ]
    .filter(Boolean)
    .join('\n');

  const htmlBody = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; color: #0B172A;">
      <h2 style="margin: 0 0 12px; color: #0B172A;">New Contact Us Inquiry</h2>
      <p style="margin: 0 0 16px; color: #475569; font-size: 14px;">
        A visitor submitted the Contact Us form on <strong>Pocket Portal Academy</strong>.
      </p>
      <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
        <tr>
          <td style="padding: 8px 12px; border: 1px solid #E2E8F0; background: #F8FAFC; font-weight: 600; width: 38%;">Name</td>
          <td style="padding: 8px 12px; border: 1px solid #E2E8F0;">${escapeHtml(payload.name)}</td>
        </tr>
        <tr>
          <td style="padding: 8px 12px; border: 1px solid #E2E8F0; background: #F8FAFC; font-weight: 600;">Email</td>
          <td style="padding: 8px 12px; border: 1px solid #E2E8F0;">${escapeHtml(payload.email)}</td>
        </tr>
        <tr>
          <td style="padding: 8px 12px; border: 1px solid #E2E8F0; background: #F8FAFC; font-weight: 600;">Phone Number</td>
          <td style="padding: 8px 12px; border: 1px solid #E2E8F0;">${escapeHtml(payload.phone)}</td>
        </tr>
        <tr>
          <td style="padding: 8px 12px; border: 1px solid #E2E8F0; background: #F8FAFC; font-weight: 600;">Organisation / Institute</td>
          <td style="padding: 8px 12px; border: 1px solid #E2E8F0;">${escapeHtml(payload.organisation)}</td>
        </tr>
        <tr>
          <td style="padding: 8px 12px; border: 1px solid #E2E8F0; background: #F8FAFC; font-weight: 600;">Profile</td>
          <td style="padding: 8px 12px; border: 1px solid #E2E8F0;">${escapeHtml(payload.role)}</td>
        </tr>
        <tr>
          <td style="padding: 8px 12px; border: 1px solid #E2E8F0; background: #F8FAFC; font-weight: 600;">Program of Interest</td>
          <td style="padding: 8px 12px; border: 1px solid #E2E8F0;">${escapeHtml(payload.program)}</td>
        </tr>
        ${
          payload.inquiryId
            ? `<tr>
          <td style="padding: 8px 12px; border: 1px solid #E2E8F0; background: #F8FAFC; font-weight: 600;">Firestore ID</td>
          <td style="padding: 8px 12px; border: 1px solid #E2E8F0; font-family: monospace;">${escapeHtml(payload.inquiryId)}</td>
        </tr>`
            : ''
        }
      </table>
      <p style="margin: 16px 0 0; color: #64748B; font-size: 12px;">
        Submitted at ${escapeHtml(submittedAt)} UTC · Pocket Portal Academy
      </p>
    </div>
  `;

  // 1. Direct SMTP (e.g. Gmail App Password via SMTP_USER + SMTP_PASS)
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();
  if (smtpUser && smtpPass) {
    const smtpHost = (process.env.SMTP_HOST || 'smtp.gmail.com').trim();
    const smtpPort = Number(process.env.SMTP_PORT) || 465;
    const smtpFrom = (process.env.SMTP_FROM || `Pocket Portal Academy <${smtpUser}>`).trim();

    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    await transporter.sendMail({
      from: smtpFrom,
      to: NOTIFY_EMAIL,
      replyTo: safeReplyTo,
      subject: safeSubject,
      text: textBody,
      html: htmlBody,
    });

    return { provider: 'smtp' };
  }

  // 2. Resend API (when RESEND_API_KEY is configured)
  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  if (resendApiKey) {
    const fromAddr = (
      process.env.SMTP_FROM || 'Pocket Portal Academy <onboarding@resend.dev>'
    ).trim();

    const resendRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromAddr,
        to: [NOTIFY_EMAIL],
        reply_to: safeReplyTo,
        subject: safeSubject,
        text: textBody,
        html: htmlBody,
      }),
    });

    if (!resendRes.ok) {
      const errText = await resendRes.text();
      throw new Error(`Resend API error (${resendRes.status}): ${errText}`);
    }

    return { provider: 'resend' };
  }

  // 3. Zero-config FormSubmit AJAX relay (sends a one-time activation email to NOTIFY_EMAIL on first submission)
  const formSubmitUrl = `https://formsubmit.co/ajax/${encodeURIComponent(NOTIFY_EMAIL)}`;
  const formSubmitRes = await fetch(formSubmitUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Referer: refererUrl,
      Origin: new URL(refererUrl).origin,
    },
    body: JSON.stringify({
      _subject: safeSubject,
      _replyto: safeReplyTo,
      _template: 'table',
      _captcha: 'false',
      Name: payload.name,
      Email: payload.email,
      Phone: payload.phone,
      Organisation_Institute: payload.organisation,
      Profile: payload.role,
      Program_of_Interest: payload.program,
      Firestore_ID: payload.inquiryId || 'N/A',
      Submitted_At_UTC: submittedAt,
    }),
  });

  const responseText = await formSubmitRes.text();
  if (!formSubmitRes.ok) {
    throw new Error(`FormSubmit error (${formSubmitRes.status}): ${responseText.slice(0, 200)}`);
  }

  return { provider: 'formsubmit', detail: responseText.slice(0, 200) };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '16kb' }));

  app.post('/api/notify-inquiry', async (req: Request, res: Response) => {
    if (!isSameOriginRequest(req)) {
      res.status(403).json({ ok: false, error: 'Invalid request origin.' });
      return;
    }

    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (isRateLimited(clientIp)) {
      res.status(429).json({ ok: false, error: 'Too many requests. Please try again later.' });
      return;
    }

    const payload = validateInquiryPayload(req.body);
    if (!payload) {
      res.status(400).json({ ok: false, error: 'Invalid inquiry payload.' });
      return;
    }

    const rawFallback = process.env.APP_URL || 'https://pocketacademy.live';
    let safeOrigin = 'https://pocketacademy.live';
    for (const candidate of [req.headers.origin, rawFallback]) {
      if (typeof candidate === 'string' && candidate.startsWith('http')) {
        try {
          safeOrigin = new URL(candidate).origin;
          break;
        } catch {
          // try next candidate
        }
      }
    }

    try {
      const result = await sendInquiryNotification(payload, `${safeOrigin}/`);
      res.status(200).json({ ok: true, provider: result.provider });
    } catch (error) {
      console.error('Failed to send inquiry notification email:', error);
      res.status(502).json({
        ok: false,
        error: 'Email notification could not be dispatched.',
      });
    }
  });

  if (!IS_PROD) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Pocket Portal Academy server running on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
