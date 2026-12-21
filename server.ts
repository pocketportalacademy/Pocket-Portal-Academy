import 'dotenv/config';
import { execFile } from 'child_process';
import crypto from 'crypto';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';
import { promisify } from 'util';
import { createServer as createViteServer } from 'vite';

const execFileAsync = promisify(execFile);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const NOTIFY_EMAIL = (process.env.NOTIFY_EMAIL || 'sammohanty141@gmail.com').trim();
const ADMIN_EMAIL = 'sammohanty141@gmail.com';

const PUBLIC_GALLERY_DIR = path.resolve(__dirname, 'public', 'assets', 'gallery');
const DIST_GALLERY_DIR = path.resolve(__dirname, 'dist', 'assets', 'gallery');
const GALLERY_MANIFEST_FILE = path.resolve(PUBLIC_GALLERY_DIR, 'manifest.json');

// Load Firebase web API key from firebase-applet-config.json for Firebase ID token verification
let FIREBASE_WEB_API_KEY = '';
try {
  const fbCfgPath = path.resolve(__dirname, 'firebase-applet-config.json');
  if (fs.existsSync(fbCfgPath)) {
    const fbCfg = JSON.parse(fs.readFileSync(fbCfgPath, 'utf8')) as { apiKey?: string };
    FIREBASE_WEB_API_KEY = (fbCfg.apiKey || '').trim();
  }
} catch {
  // Ignore if config missing
}

// Validation rules mirrored verbatim from firebase-blueprint.json & firestore.rules
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+0-9()\-\s]{7,30}$/;
const DOC_ID_REGEX = /^[a-zA-Z0-9_-]{1,128}$/;
const DRIVE_FILE_ID_REGEX = /^[a-zA-Z0-9_-]{5,128}$/;
const GALLERY_URL_REGEX =
  /^(\/assets\/gallery\/[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)|https:\/\/drive\.google\.com\/thumbnail\?id=[a-zA-Z0-9_-]+(&sz=w[0-9]{2,4})?|https:\/\/lh3\.googleusercontent\.com\/.*)$/;
const VALID_GALLERY_CATEGORIES = new Set([
  'Workshops',
  'FDPs',
  'Corporate',
  'Students',
  'Events',
]);

interface InquiryPayload {
  name: string;
  email: string;
  phone: string;
  organisation: string;
  role: 'Student' | 'Working Professional';
  program: string;
  inquiryId?: string;
}

interface SavedGalleryManifestItem {
  id: string;
  title: string;
  caption: string;
  category: 'Workshops' | 'FDPs' | 'Corporate' | 'Students' | 'Events';
  imageUrl: string;
  driveFileId: string;
  webViewLink: string;
  sortOrder: number;
}

// Simple per-IP sliding-window rate limiter to protect outbound mail from abuse
const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_MAX_REQUESTS = 8;
const ipHits = new Map<string, number[]>();

// Short-lived in-memory cache of verified Google/Firebase admin tokens (keyed by SHA-256 hash)
const verifiedAdminTokens = new Map<string, { email: string; expiresAt: number }>();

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

function isAllowedPublicOrigin(req: Request): boolean {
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
    if (process.env.APP_URL && process.env.APP_URL.startsWith('http')) {
      const appUrl = new URL(process.env.APP_URL);
      if (parsedOrigin.host === appUrl.host) {
        return true;
      }
    }
    const hostname = parsedOrigin.hostname.toLowerCase();
    if (
      hostname === 'pocketacademy.live' ||
      hostname === 'www.pocketacademy.live' ||
      hostname === 'pocketportalacademy.netlify.app' ||
      hostname.endsWith('.run.app') ||
      hostname === 'localhost' ||
      hostname === '127.0.0.1'
    ) {
      return true;
    }
  } catch {
    return false;
  }

  return false;
}

function extractBearerToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  if (token.length < 20 || token.length > 4096) return null;
  return token;
}

function extractFirebaseIdToken(req: Request): string | null {
  const headerVal = req.headers['x-firebase-id-token'];
  const token = typeof headerVal === 'string' ? headerVal.trim() : '';
  if (token.length < 20 || token.length > 8192) return null;
  return token;
}

function cacheVerifiedAdmin(token: string, email: string) {
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  verifiedAdminTokens.set(tokenHash, {
    email,
    expiresAt: Date.now() + 3 * 60 * 1000,
  });

  if (verifiedAdminTokens.size > 100) {
    const now = Date.now();
    for (const [k, v] of verifiedAdminTokens.entries()) {
      if (v.expiresAt <= now) verifiedAdminTokens.delete(k);
    }
  }
}

async function verifyAdminRequest(
  driveAccessToken: string | null,
  firebaseIdToken: string | null
): Promise<{ ok: boolean; status: number; message?: string }> {
  const cacheKeyToken = driveAccessToken || firebaseIdToken;
  if (!cacheKeyToken) {
    return { ok: false, status: 401, message: 'Missing authentication token. Please sign in again.' };
  }

  const tokenHash = crypto.createHash('sha256').update(cacheKeyToken).digest('hex');
  const cached = verifiedAdminTokens.get(tokenHash);
  if (cached && cached.expiresAt > Date.now()) {
    return { ok: true, status: 200 };
  }

  // Method 1: Verify Google Drive OAuth token via Drive About API (always works with drive.readonly)
  if (driveAccessToken) {
    try {
      const aboutRes = await fetch(
        'https://www.googleapis.com/drive/v3/about?fields=user(emailAddress,displayName)',
        { headers: { Authorization: `Bearer ${driveAccessToken}` } }
      );
      if (aboutRes.ok) {
        const aboutData = (await aboutRes.json()) as {
          user?: { emailAddress?: string };
        };
        const email = (aboutData.user?.emailAddress || '').trim().toLowerCase();
        if (email === ADMIN_EMAIL.toLowerCase()) {
          cacheVerifiedAdmin(cacheKeyToken, email);
          return { ok: true, status: 200 };
        }
        if (email) {
          return {
            ok: false,
            status: 403,
            message: `Signed in as ${email}. Only the administrator (${ADMIN_EMAIL}) can import gallery images.`,
          };
        }
      }
    } catch {
      // Fall through to next verification method
    }

    // Method 2: Verify via Google OAuth userinfo endpoint
    try {
      const userInfoRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: { Authorization: `Bearer ${driveAccessToken}` },
      });
      if (userInfoRes.ok) {
        const info = (await userInfoRes.json()) as { email?: string; email_verified?: boolean };
        const email = (info.email || '').trim().toLowerCase();
        if (info.email_verified && email === ADMIN_EMAIL.toLowerCase()) {
          cacheVerifiedAdmin(cacheKeyToken, email);
          return { ok: true, status: 200 };
        }
        if (email) {
          return {
            ok: false,
            status: 403,
            message: `Signed in as ${email}. Only the administrator (${ADMIN_EMAIL}) can import gallery images.`,
          };
        }
      }
    } catch {
      // Fall through to Firebase ID token verification
    }
  }

  // Method 3: Verify Firebase Auth ID token via Firebase Identity Toolkit lookup
  if (firebaseIdToken && FIREBASE_WEB_API_KEY) {
    try {
      const lookupRes = await fetch(
        `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(FIREBASE_WEB_API_KEY)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ idToken: firebaseIdToken }),
        }
      );
      if (lookupRes.ok) {
        const data = (await lookupRes.json()) as {
          users?: Array<{ email?: string; emailVerified?: boolean }>;
        };
        const fbUser = data.users?.[0];
        const email = (fbUser?.email || '').trim().toLowerCase();
        if (fbUser?.emailVerified && email === ADMIN_EMAIL.toLowerCase()) {
          cacheVerifiedAdmin(cacheKeyToken, email);
          return { ok: true, status: 200 };
        }
        if (email) {
          return {
            ok: false,
            status: 403,
            message: `Signed in as ${email}. Only the administrator (${ADMIN_EMAIL}) can import gallery images.`,
          };
        }
      }
    } catch {
      // Fall through to 401
    }
  }

  return {
    ok: false,
    status: 401,
    message: 'Google authentication token expired or could not be verified. Please sign in again.',
  };
}

function getSafeGoogleThumbnailUrl(rawUrl: unknown): string | null {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) return null;
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:') return null;
    const host = parsed.hostname.toLowerCase();
    const isAllowedHost =
      host.endsWith('.googleusercontent.com') ||
      host === 'googleusercontent.com' ||
      host.endsWith('.google.com');
    if (!isAllowedHost) return null;

    // Upgrade Drive's default small thumbnail (=s220) to crisp high-resolution (=s1400)
    return parsed.toString().replace(/=s\d+(-[a-z0-9-]+)?$/i, '=s1400');
  } catch {
    return null;
  }
}

function resolveConfinedPath(baseDir: string, filename: string): string {
  const resolvedBase = path.resolve(baseDir);
  const resolvedTarget = path.resolve(resolvedBase, filename);
  if (!resolvedTarget.startsWith(resolvedBase + path.sep)) {
    throw new Error('Path confinement violation');
  }
  return resolvedTarget;
}

function mirrorFileToDistIfPresent(filename: string, data: Buffer | string) {
  const distRoot = path.resolve(__dirname, 'dist');
  if (!fs.existsSync(distRoot)) return;
  fs.mkdirSync(DIST_GALLERY_DIR, { recursive: true });
  const distTarget = resolveConfinedPath(DIST_GALLERY_DIR, filename);
  fs.writeFileSync(distTarget, data);
}

async function rasterizePdfBufferToJpeg(pdfBuffer: Buffer): Promise<Buffer> {
  const tmpId = crypto.randomBytes(12).toString('hex');
  const tmpDir = os.tmpdir();
  const tmpPdfPath = resolveConfinedPath(tmpDir, `ppa_${tmpId}.pdf`);
  const tmpJpgPath = resolveConfinedPath(tmpDir, `ppa_${tmpId}.jpg`);

  try {
    fs.writeFileSync(tmpPdfPath, pdfBuffer);
    await execFileAsync(
      'gs',
      [
        '-dSAFER',
        '-dBATCH',
        '-dNOPAUSE',
        '-dQUIET',
        '-sDEVICE=jpeg',
        '-dJPEGQ=86',
        '-r150',
        '-dFirstPage=1',
        '-dLastPage=1',
        `-sOutputFile=${tmpJpgPath}`,
        tmpPdfPath,
      ],
      { timeout: 25000 }
    );

    if (!fs.existsSync(tmpJpgPath)) {
      throw new Error('PDF page conversion did not produce an image.');
    }

    return fs.readFileSync(tmpJpgPath);
  } finally {
    try {
      if (fs.existsSync(tmpPdfPath)) fs.unlinkSync(tmpPdfPath);
      if (fs.existsSync(tmpJpgPath)) fs.unlinkSync(tmpJpgPath);
    } catch {
      // Ignore temp cleanup errors
    }
  }
}

async function fetchDriveImageBuffer(
  fileId: string,
  mimeType: string,
  thumbnailLink: unknown,
  accessToken: string
): Promise<{ buffer: Buffer; ext: 'jpg' | 'png' | 'webp' }> {
  const MAX_BYTES = 18 * 1024 * 1024;

  // 1. Direct image files (JPG/PNG/WebP) from Google Drive
  if (mimeType.startsWith('image/')) {
    const mediaUrl = `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?alt=media&supportsAllDrives=true`;
    const mediaRes = await fetch(mediaUrl, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (mediaRes.ok) {
      const arrayBuf = await mediaRes.arrayBuffer();
      if (arrayBuf.byteLength > 200 && arrayBuf.byteLength <= MAX_BYTES) {
        const ct = (mediaRes.headers.get('content-type') || mimeType).toLowerCase();
        const ext = ct.includes('png') ? 'png' : ct.includes('webp') ? 'webp' : 'jpg';
        return { buffer: Buffer.from(arrayBuf), ext };
      }
    }
  }

  // 2. High-resolution server-rendered thumbnail from Google Drive (fastest & crispest for PDFs)
  const safeThumbUrl = getSafeGoogleThumbnailUrl(thumbnailLink);
  if (safeThumbUrl) {
    try {
      const thumbRes = await fetch(safeThumbUrl, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const ct = (thumbRes.headers.get('content-type') || '').toLowerCase();
      if (thumbRes.ok && ct.startsWith('image/')) {
        const arrayBuf = await thumbRes.arrayBuffer();
        if (arrayBuf.byteLength > 500 && arrayBuf.byteLength <= MAX_BYTES) {
          const ext = ct.includes('png') ? 'png' : ct.includes('webp') ? 'webp' : 'jpg';
          return { buffer: Buffer.from(arrayBuf), ext };
        }
      }
    } catch {
      // Fall through to full PDF download + Ghostscript rasterization
    }
  }

  // 3. Fallback: Download PDF directly from Google Drive and rasterize page 1 via Ghostscript
  const pdfUrl = `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?alt=media&supportsAllDrives=true`;
  const pdfRes = await fetch(pdfUrl, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!pdfRes.ok) {
    throw new Error(`Google Drive file download failed (${pdfRes.status})`);
  }

  const pdfBytes = await pdfRes.arrayBuffer();
  if (pdfBytes.byteLength === 0 || pdfBytes.byteLength > MAX_BYTES) {
    throw new Error('PDF file is empty or exceeds the 18MB size limit.');
  }

  const renderedBuffer = await rasterizePdfBufferToJpeg(Buffer.from(pdfBytes));
  return { buffer: renderedBuffer, ext: 'jpg' };
}

function formatTitleFromFilename(filename: string): string {
  const base = path.basename(filename);
  const withoutExt = base.replace(/\.(pdf|jpe?g|png|webp)$/i, '');
  const cleaned = withoutExt.replace(/[_\-]+/g, ' ').replace(/\s+/g, ' ').trim();
  return (cleaned || 'Gallery Image').slice(0, 200);
}

function inferCategoryFromFilename(
  filename: string,
  fallback: SavedGalleryManifestItem['category']
): SavedGalleryManifestItem['category'] {
  const lower = filename.toLowerCase();
  if (lower.includes('fdp') || lower.includes('faculty')) return 'FDPs';
  if (lower.includes('corporate') || lower.includes('mdp') || lower.includes('msme'))
    return 'Corporate';
  if (lower.includes('student') || lower.includes('campus') || lower.includes('university'))
    return 'Students';
  if (lower.includes('workshop') || lower.includes('training') || lower.includes('bootcamp'))
    return 'Workshops';
  return fallback;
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

  // 1. Direct SMTP
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();
  if (smtpUser && smtpPass) {
    const smtpHost = (process.env.SMTP_HOST || 'smtp.gmail.com').trim();
    const smtpPort = Number(process.env.SMTP_PORT) || 465;
    const smtpFrom = (process.env.SMTP_FROM || `Pocket Portal Academy <${smtpUser}>`).trim();

    const { default: nodemailer } = await import('nodemailer');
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

  // 2. Resend API
  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  if (resendApiKey) {
    const fromAddr = (
      process.env.SMTP_FROM || 'Pocket Portal Academy <onboarding@resend.dev>'
    ).trim();

    const resendRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      signal: AbortSignal.timeout(10000),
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

  // 3. FormSubmit AJAX fallback (canonical Referer/Origin ensures one activation works across preview & live domains)
  const canonicalOrigin = 'https://pocketacademy.live';
  const canonicalReferer = `${canonicalOrigin}/`;
  const formSubmitUrl = `https://formsubmit.co/ajax/${encodeURIComponent(NOTIFY_EMAIL)}`;
  const formSubmitRes = await fetch(formSubmitUrl, {
    method: 'POST',
    signal: AbortSignal.timeout(35000),
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Referer: canonicalReferer,
      Origin: canonicalOrigin,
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

  let parsedSuccess = false;
  let parsedMessage = '';
  try {
    const parsed = JSON.parse(responseText) as { success?: boolean | string; message?: string };
    parsedSuccess = parsed.success === true || parsed.success === 'true';
    parsedMessage = typeof parsed.message === 'string' ? parsed.message : '';
  } catch {
    throw new Error(`FormSubmit returned an unexpected response: ${responseText.slice(0, 200)}`);
  }

  if (!parsedSuccess) {
    throw new Error(
      `FormSubmit rejected submission: ${parsedMessage || responseText.slice(0, 200)}`
    );
  }

  return { provider: 'formsubmit', detail: parsedMessage || responseText.slice(0, 200) };
}

async function startServer() {
  fs.mkdirSync(PUBLIC_GALLERY_DIR, { recursive: true });

  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  // Serve imported gallery images directly so newly saved files appear immediately
  app.use(
    '/assets/gallery',
    express.static(PUBLIC_GALLERY_DIR, {
      maxAge: '7d',
      fallthrough: true,
    })
  );

  // Public read of saved local gallery manifest
  app.get('/api/gallery/manifest', (_req: Request, res: Response) => {
    try {
      if (!fs.existsSync(GALLERY_MANIFEST_FILE)) {
        res.status(200).json({ items: [] });
        return;
      }
      const raw = fs.readFileSync(GALLERY_MANIFEST_FILE, 'utf8');
      const parsed = JSON.parse(raw) as SavedGalleryManifestItem[];
      res.status(200).json({ items: Array.isArray(parsed) ? parsed : [] });
    } catch {
      res.status(200).json({ items: [] });
    }
  });

  // Public (zero-OAuth) listing of files in a Google Drive folder shared as "Anyone with the link → Viewer"
  app.get('/api/gallery/public-drive-folder', async (req: Request, res: Response) => {
    const rawFolderId = typeof req.query.folderId === 'string' ? req.query.folderId.trim() : '';
    const rawCategory =
      typeof req.query.category === 'string' && VALID_GALLERY_CATEGORIES.has(req.query.category)
        ? (req.query.category as SavedGalleryManifestItem['category'])
        : 'Events';

    if (!/^[a-zA-Z0-9_-]{10,128}$/.test(rawFolderId)) {
      res.status(400).json({
        ok: false,
        error: 'Invalid Google Drive folder ID. Paste a link like https://drive.google.com/drive/folders/...',
      });
      return;
    }

    const decodeHtml = (input: string) =>
      input
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(/&#x27;/gi, "'");

    try {
      const embedUrl = `https://drive.google.com/embeddedfolderview?id=${encodeURIComponent(rawFolderId)}#grid`;
      const driveRes = await fetch(embedUrl, {
        signal: AbortSignal.timeout(15000),
        redirect: 'follow',
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; PocketPortalAcademy/1.0)',
        },
      });

      if (driveRes.url && driveRes.url.includes('accounts.google.com')) {
        res.status(403).json({
          ok: false,
          error:
            'This Google Drive folder is private. Set sharing to "Anyone with the link" → "Viewer" in Google Drive and try again.',
        });
        return;
      }

      if (!driveRes.ok) {
        res.status(driveRes.status === 404 ? 404 : 502).json({
          ok: false,
          error:
            driveRes.status === 404
              ? 'Google Drive folder not found. Check the link and make sure sharing is set to "Anyone with the link" → "Viewer".'
              : `Google Drive returned HTTP ${driveRes.status}.`,
        });
        return;
      }

      const html = await driveRes.text();
      const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
      const folderName = titleMatch
        ? decodeHtml(titleMatch[1]).replace(/\s*-\s*Google Drive\s*$/i, '').trim().slice(0, 150)
        : 'Google Drive Gallery';

      const entryRegex =
        /class="flip-entry"[^>]*id="entry-([a-zA-Z0-9_-]{10,128})"([\s\S]*?)<div class="flip-entry-title">([^<]+)<\/div>/g;

      const parsedEntries: Array<{ fileId: string; rawName: string }> = [];
      const seen = new Set<string>();
      let match: RegExpExecArray | null;

      const skipExtensions =
        /\.(zip|rar|7z|tar|gz|doc|docx|xls|xlsx|ppt|pptx|txt|csv|mp4|mov|avi|mp3|wav)$/i;

      while ((match = entryRegex.exec(html)) !== null) {
        const fileId = match[1];
        const block = match[2] || '';
        const rawName = decodeHtml(match[3] || '').trim();
        if (!fileId || seen.has(fileId) || !rawName) continue;
        // Skip nested subfolders and non-visual files (e.g. .zip archives)
        if (block.includes('/drive/folders/')) continue;
        if (skipExtensions.test(rawName)) continue;
        if (!DRIVE_FILE_ID_REGEX.test(fileId)) continue;
        seen.add(fileId);
        parsedEntries.push({ fileId, rawName });
      }

      parsedEntries.sort((a, b) =>
        a.rawName.localeCompare(b.rawName, undefined, { numeric: true, sensitivity: 'base' })
      );

      const items: SavedGalleryManifestItem[] = parsedEntries.slice(0, 250).map((entry, idx) => ({
        id: `drive_${entry.fileId}`.slice(0, 128),
        title: formatTitleFromFilename(entry.rawName),
        caption: folderName || 'Google Drive Gallery',
        category: inferCategoryFromFilename(entry.rawName, rawCategory),
        imageUrl: `https://drive.google.com/thumbnail?id=${entry.fileId}&sz=w1200`,
        driveFileId: entry.fileId,
        webViewLink: `https://drive.google.com/file/d/${entry.fileId}/view`,
        sortOrder: idx,
      }));

      if (items.length === 0) {
        res.status(404).json({
          ok: false,
          error:
            'No files were visible in that folder. Make sure the folder (and its files) are shared as "Anyone with the link" → "Viewer".',
        });
        return;
      }

      res.status(200).json({ ok: true, folderId: rawFolderId, folderName, items });
    } catch (error) {
      console.error('Public Drive folder read error:', error);
      res.status(502).json({
        ok: false,
        error: 'Unable to reach Google Drive right now. Please try again in a moment.',
      });
    }
  });

  // Admin-only: Import a single PDF or image from Google Drive and save it locally as a web image
  app.post('/api/gallery/import-file', async (req: Request, res: Response) => {
    const accessToken = extractBearerToken(req);
    const firebaseIdToken = extractFirebaseIdToken(req);
    if (!accessToken) {
      res.status(401).json({ ok: false, error: 'Missing Google Drive access token.' });
      return;
    }

    const authCheck = await verifyAdminRequest(accessToken, firebaseIdToken);
    if (!authCheck.ok) {
      res.status(authCheck.status).json({ ok: false, error: authCheck.message });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const fileId = typeof body?.fileId === 'string' ? body.fileId.trim() : '';
    const fileName = typeof body?.fileName === 'string' ? body.fileName.trim() : '';
    const mimeType =
      typeof body?.mimeType === 'string' ? body.mimeType.trim().toLowerCase() : 'application/pdf';

    if (!DRIVE_FILE_ID_REGEX.test(fileId)) {
      res.status(400).json({ ok: false, error: 'Invalid Google Drive fileId.' });
      return;
    }

    const isPdf =
      mimeType.includes('pdf') || fileName.toLowerCase().endsWith('.pdf');
    const isImg =
      mimeType.startsWith('image/') ||
      /\.(jpe?g|png|webp)$/i.test(fileName);

    if (!isPdf && !isImg) {
      res.status(400).json({
        ok: false,
        error: `Unsupported file type (${mimeType}). Expected PDF or image.`,
      });
      return;
    }

    try {
      const { buffer, ext } = await fetchDriveImageBuffer(
        fileId,
        isImg && !isPdf ? mimeType : 'application/pdf',
        body?.thumbnailLink,
        accessToken
      );

      const safeFilename = `drive_${fileId}.${ext}`;
      const targetPath = resolveConfinedPath(PUBLIC_GALLERY_DIR, safeFilename);
      fs.writeFileSync(targetPath, buffer);
      mirrorFileToDistIfPresent(safeFilename, buffer);

      res.status(200).json({
        ok: true,
        fileId,
        imageUrl: `/assets/gallery/${safeFilename}`,
      });
    } catch (error) {
      console.error(`Failed to import Drive file ${fileId}:`, error);
      res.status(502).json({
        ok: false,
        error: error instanceof Error ? error.message : 'Failed to convert Drive file.',
      });
    }
  });

  // Admin-only: Direct upload of a ZIP archive or individual PDF/image file from the admin's computer
  app.post(
    '/api/gallery/upload-binary',
    express.raw({ type: 'application/octet-stream', limit: '80mb' }),
    async (req: Request, res: Response) => {
      const accessToken = extractBearerToken(req);
      const firebaseIdToken = extractFirebaseIdToken(req);
      const authCheck = await verifyAdminRequest(accessToken, firebaseIdToken);
      if (!authCheck.ok) {
        res.status(authCheck.status).json({ ok: false, error: authCheck.message });
        return;
      }

      if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
        res.status(400).json({ ok: false, error: 'Uploaded file is empty.' });
        return;
      }

      const rawNameHeader = req.headers['x-file-name'];
      const originalName =
        typeof rawNameHeader === 'string'
          ? decodeURIComponent(rawNameHeader).trim().slice(0, 200)
          : 'upload.pdf';
      const rawCatHeader = req.headers['x-default-category'];
      const defaultCategory = (
        typeof rawCatHeader === 'string' && VALID_GALLERY_CATEGORIES.has(rawCatHeader)
          ? rawCatHeader
          : 'Events'
      ) as SavedGalleryManifestItem['category'];
      const lowerName = originalName.toLowerCase();

      try {
        // Case A: ZIP archive containing PDFs and/or images
        if (lowerName.endsWith('.zip')) {
          const tmpId = crypto.randomBytes(10).toString('hex');
          const tmpZipPath = resolveConfinedPath(os.tmpdir(), `ppa_zip_${tmpId}.zip`);
          const tmpExtractDir = resolveConfinedPath(os.tmpdir(), `ppa_ext_${tmpId}`);

          fs.mkdirSync(tmpExtractDir, { recursive: true });
          fs.writeFileSync(tmpZipPath, req.body);

          try {
            // Safe Python zip extraction enforcing strict zip-slip confinement & size/count bounds
            const pyScript = [
              'import os, sys, zipfile, json',
              'zip_path, out_dir = sys.argv[1], sys.argv[2]',
              'out_dir_abs = os.path.abspath(out_dir)',
              'extracted = []',
              'with zipfile.ZipFile(zip_path, "r") as zf:',
              '  for info in zf.infolist():',
              '    if info.is_dir(): continue',
              '    name = info.filename',
              '    if "__MACOSX" in name or os.path.basename(name).startswith("."): continue',
              '    ext = os.path.splitext(name)[1].lower()',
              '    if ext not in (".pdf", ".jpg", ".jpeg", ".png", ".webp"): continue',
              '    if info.file_size <= 0 or info.file_size > 18 * 1024 * 1024: continue',
              '    if len(extracted) >= 200: break',
              '    safe_name = f"entry_{len(extracted):04d}{ext}"',
              '    target = os.path.abspath(os.path.join(out_dir_abs, safe_name))',
              '    if not target.startswith(out_dir_abs + os.sep): continue',
              '    with zf.open(info, "r") as src, open(target, "wb") as dst:',
              '      dst.write(src.read())',
              '    extracted.append({"orig": os.path.basename(name), "path": target, "ext": ext})',
              'print(json.dumps(extracted))',
            ].join('\n');

            const { stdout } = await execFileAsync(
              'python3',
              ['-c', pyScript, tmpZipPath, tmpExtractDir],
              { timeout: 60000, maxBuffer: 5 * 1024 * 1024 }
            );

            const entries = JSON.parse(stdout || '[]') as Array<{
              orig: string;
              path: string;
              ext: string;
            }>;

            const savedItems: SavedGalleryManifestItem[] = [];
            let failed = 0;

            for (let i = 0; i < entries.length; i++) {
              const entry = entries[i];
              try {
                const rawBytes = fs.readFileSync(entry.path);
                const hashId = crypto
                  .createHash('sha1')
                  .update(`${entry.orig}:${rawBytes.length}:${i}`)
                  .digest('hex')
                  .slice(0, 16);

                let finalBuffer: Buffer;
                let finalExt: 'jpg' | 'png' | 'webp' = 'jpg';

                if (entry.ext === '.pdf') {
                  finalBuffer = await rasterizePdfBufferToJpeg(rawBytes);
                  finalExt = 'jpg';
                } else {
                  finalBuffer = rawBytes;
                  finalExt =
                    entry.ext === '.png' ? 'png' : entry.ext === '.webp' ? 'webp' : 'jpg';
                }

                const fileId = `up_${hashId}`;
                const safeFilename = `${fileId}.${finalExt}`;
                const destPath = resolveConfinedPath(PUBLIC_GALLERY_DIR, safeFilename);
                fs.writeFileSync(destPath, finalBuffer);
                mirrorFileToDistIfPresent(safeFilename, finalBuffer);

                savedItems.push({
                  id: fileId,
                  title: formatTitleFromFilename(entry.orig),
                  caption: 'Uploaded to Pocket Portal Academy Gallery',
                  category: inferCategoryFromFilename(entry.orig, defaultCategory),
                  imageUrl: `/assets/gallery/${safeFilename}`,
                  driveFileId: fileId,
                  webViewLink: '',
                  sortOrder: i,
                });
              } catch {
                failed += 1;
              }
            }

            res.status(200).json({ ok: true, items: savedItems, failed });
            return;
          } finally {
            try {
              if (fs.existsSync(tmpZipPath)) fs.unlinkSync(tmpZipPath);
              if (fs.existsSync(tmpExtractDir)) {
                fs.rmSync(tmpExtractDir, { recursive: true, force: true });
              }
            } catch {
              // Ignore temp cleanup
            }
          }
        }

        // Case B: Single PDF or image file
        const isPdf = lowerName.endsWith('.pdf');
        const isImg = /\.(jpe?g|png|webp)$/i.test(lowerName);
        if (!isPdf && !isImg) {
          res.status(400).json({
            ok: false,
            error: 'Unsupported file type. Upload a .zip archive, .pdf, .jpg, .png, or .webp file.',
          });
          return;
        }

        const hashId = crypto
          .createHash('sha1')
          .update(`${originalName}:${req.body.length}:${Date.now()}`)
          .digest('hex')
          .slice(0, 16);
        const fileId = `up_${hashId}`;

        let finalBuffer: Buffer;
        let finalExt: 'jpg' | 'png' | 'webp' = 'jpg';
        if (isPdf) {
          finalBuffer = await rasterizePdfBufferToJpeg(req.body);
        } else {
          finalBuffer = req.body;
          finalExt = lowerName.endsWith('.png')
            ? 'png'
            : lowerName.endsWith('.webp')
              ? 'webp'
              : 'jpg';
        }

        const safeFilename = `${fileId}.${finalExt}`;
        const destPath = resolveConfinedPath(PUBLIC_GALLERY_DIR, safeFilename);
        fs.writeFileSync(destPath, finalBuffer);
        mirrorFileToDistIfPresent(safeFilename, finalBuffer);

        const item: SavedGalleryManifestItem = {
          id: fileId,
          title: formatTitleFromFilename(originalName),
          caption: 'Uploaded to Pocket Portal Academy Gallery',
          category: inferCategoryFromFilename(originalName, defaultCategory),
          imageUrl: `/assets/gallery/${safeFilename}`,
          driveFileId: fileId,
          webViewLink: '',
          sortOrder: 0,
        };

        res.status(200).json({ ok: true, items: [item], failed: 0 });
      } catch (error) {
        console.error('Failed to process uploaded gallery file:', error);
        res.status(500).json({
          ok: false,
          error: error instanceof Error ? error.message : 'Failed to process uploaded file.',
        });
      }
    }
  );

  // Admin-only: Persist local gallery manifest alongside Firestore
  app.post('/api/gallery/manifest', async (req: Request, res: Response) => {
    const accessToken = extractBearerToken(req);
    const firebaseIdToken = extractFirebaseIdToken(req);
    const authCheck = await verifyAdminRequest(accessToken, firebaseIdToken);
    if (!authCheck.ok) {
      res.status(authCheck.status).json({ ok: false, error: authCheck.message });
      return;
    }

    const body = req.body as { items?: unknown };
    if (!Array.isArray(body?.items) || body.items.length > 500) {
      res.status(400).json({ ok: false, error: 'Invalid gallery manifest payload.' });
      return;
    }

    const sanitized: SavedGalleryManifestItem[] = [];
    for (let i = 0; i < body.items.length; i++) {
      const item = body.items[i] as Record<string, unknown>;
      if (!item || typeof item !== 'object') continue;
      const id = typeof item.id === 'string' ? item.id.trim() : '';
      const title = typeof item.title === 'string' ? item.title.trim().slice(0, 200) : '';
      const caption = typeof item.caption === 'string' ? item.caption.trim().slice(0, 300) : '';
      const category = typeof item.category === 'string' ? item.category.trim() : 'Events';
      const imageUrl = typeof item.imageUrl === 'string' ? item.imageUrl.trim() : '';
      const driveFileId = typeof item.driveFileId === 'string' ? item.driveFileId.trim() : '';
      const webViewLink =
        typeof item.webViewLink === 'string' && item.webViewLink.startsWith('https://')
          ? item.webViewLink.trim().slice(0, 500)
          : '';
      const sortOrder =
        typeof item.sortOrder === 'number' && Number.isFinite(item.sortOrder)
          ? Math.max(0, Math.min(10000, Math.floor(item.sortOrder)))
          : i;

      if (
        !DOC_ID_REGEX.test(id) ||
        !title ||
        !VALID_GALLERY_CATEGORIES.has(category) ||
        !GALLERY_URL_REGEX.test(imageUrl) ||
        !DRIVE_FILE_ID_REGEX.test(driveFileId)
      ) {
        continue;
      }

      sanitized.push({
        id,
        title,
        caption,
        category: category as SavedGalleryManifestItem['category'],
        imageUrl,
        driveFileId,
        webViewLink,
        sortOrder,
      });
    }

    try {
      const jsonContent = JSON.stringify(sanitized, null, 2);
      fs.writeFileSync(GALLERY_MANIFEST_FILE, jsonContent, 'utf8');
      mirrorFileToDistIfPresent('manifest.json', jsonContent);
      res.status(200).json({ ok: true, count: sanitized.length });
    } catch (error) {
      console.error('Failed to write gallery manifest:', error);
      res.status(500).json({ ok: false, error: 'Failed to persist gallery manifest.' });
    }
  });

  app.post('/api/notify-inquiry', async (req: Request, res: Response) => {
    if (!isAllowedPublicOrigin(req)) {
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
