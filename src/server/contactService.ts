import nodemailer from 'nodemailer';
import { PROFILE_CONFIG } from '../config/profile.ts';
import type { ContactPayload, ContactResponse } from '../types/portfolio.ts';

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const rateLimitMap = new Map<string, RateLimitEntry>();
const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_MAX_REQUESTS = 5;

function isRealSecret(value: string | undefined): value is string {
  if (!value) return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (/^(my_|your_|replace|placeholder|example|changeme|none|null|undefined)/i.test(trimmed)) {
    return false;
  }
  return true;
}

export function getContactStatus(): {
  configured: boolean;
  provider: 'resend' | 'smtp' | null;
  recipientEmail: string;
} {
  const provider = (process.env.CONTACT_PROVIDER ?? '').trim().toLowerCase();
  const recipientEmail = process.env.CONTACT_TO_EMAIL?.trim() || PROFILE_CONFIG.contact.email;

  if (provider === 'resend' && isRealSecret(process.env.RESEND_API_KEY)) {
    return { configured: true, provider: 'resend', recipientEmail };
  }

  if (
    provider === 'smtp' &&
    isRealSecret(process.env.SMTP_HOST) &&
    isRealSecret(process.env.SMTP_USER) &&
    isRealSecret(process.env.SMTP_PASS)
  ) {
    return { configured: true, provider: 'smtp', recipientEmail };
  }

  return { configured: false, provider: null, recipientEmail };
}

function checkRateLimit(clientKey: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(clientKey);
  if (!entry || entry.resetAt <= now) {
    rateLimitMap.set(clientKey, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  if (entry.count >= RATE_MAX_REQUESTS) {
    return false;
  }
  entry.count += 1;
  return true;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildMailtoFallback(payload: Partial<ContactPayload>): string {
  const to = process.env.CONTACT_TO_EMAIL?.trim() || PROFILE_CONFIG.contact.email;
  const subject = encodeURIComponent(payload.subject?.trim() || 'Contact Portfolio');
  const body = encodeURIComponent(
    [
      payload.name ? `Nom: ${payload.name.trim()}` : '',
      payload.email ? `Email: ${payload.email.trim()}` : '',
      '',
      payload.message?.trim() ?? '',
    ]
      .filter(Boolean)
      .join('\n'),
  );
  return `mailto:${to}?subject=${subject}&body=${body}`;
}

export async function handleContactSubmission(
  rawPayload: unknown,
  clientIp: string,
): Promise<{ status: number; body: ContactResponse }> {
  if (!rawPayload || typeof rawPayload !== 'object') {
    return {
      status: 400,
      body: {
        ok: false,
        code: 'validation_error',
        message: 'Requête invalide.',
      },
    };
  }

  const data = rawPayload as Record<string, unknown>;
  const name = typeof data.name === 'string' ? data.name.trim() : '';
  const email = typeof data.email === 'string' ? data.email.trim() : '';
  const subject = typeof data.subject === 'string' ? data.subject.trim() : '';
  const message = typeof data.message === 'string' ? data.message.trim() : '';
  const honeypot = typeof data.website === 'string' ? data.website.trim() : '';

  if (honeypot.length > 0) {
    return {
      status: 400,
      body: {
        ok: false,
        code: 'validation_error',
        message: 'Soumission rejetée par le filtre anti-spam.',
      },
    };
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (
    name.length < 2 ||
    name.length > 120 ||
    !emailPattern.test(email) ||
    email.length > 160 ||
    subject.length < 2 ||
    subject.length > 160 ||
    message.length < 10 ||
    message.length > 4000
  ) {
    return {
      status: 400,
      body: {
        ok: false,
        code: 'validation_error',
        message:
          'Veuillez renseigner un nom valide, une adresse email correcte, un objet et un message d’au moins 10 caractères.',
      },
    };
  }

  if (!checkRateLimit(clientIp)) {
    return {
      status: 429,
      body: {
        ok: false,
        code: 'rate_limited',
        message: 'Trop de tentatives récentes. Veuillez patienter quelques minutes.',
        mailtoFallback: buildMailtoFallback({ name, email, subject, message }),
      },
    };
  }

  const statusInfo = getContactStatus();
  const toEmail = statusInfo.recipientEmail;

  if (statusInfo.provider === 'resend' && process.env.RESEND_API_KEY?.trim()) {
    try {
      const fromEmail =
        process.env.RESEND_FROM_EMAIL?.trim() || 'Portfolio Contact <onboarding@resend.dev>';
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY.trim()}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [toEmail],
          reply_to: email,
          subject: `[Portfolio] ${subject}`,
          text: `Nom: ${name}\nEmail: ${email}\n\n${message}`,
          html: `<p><strong>Nom :</strong> ${escapeHtml(name)}</p><p><strong>Email :</strong> ${escapeHtml(
            email,
          )}</p><hr /><p>${escapeHtml(message).replace(/\n/g, '<br />')}</p>`,
        }),
      });

      if (!res.ok) {
        throw new Error(`Resend HTTP ${res.status}`);
      }

      return {
        status: 200,
        body: {
          ok: true,
          code: 'sent',
          message: 'Votre message a bien été transmis.',
        },
      };
    } catch {
      return {
        status: 502,
        body: {
          ok: false,
          code: 'send_failed',
          message: "L'envoi via le fournisseur d'email a échoué.",
          mailtoFallback: buildMailtoFallback({ name, email, subject, message }),
        },
      };
    }
  }

  if (
    statusInfo.provider === 'smtp' &&
    process.env.SMTP_HOST?.trim() &&
    process.env.SMTP_USER?.trim() &&
    process.env.SMTP_PASS?.trim()
  ) {
    try {
      const port = Number(process.env.SMTP_PORT || 587);
      const secure = process.env.SMTP_SECURE === 'true' || port === 465;
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST.trim(),
        port,
        secure,
        auth: {
          user: process.env.SMTP_USER.trim(),
          pass: process.env.SMTP_PASS.trim(),
        },
      });

      await transporter.sendMail({
        from: process.env.SMTP_FROM_EMAIL?.trim() || process.env.SMTP_USER.trim(),
        to: toEmail,
        replyTo: email,
        subject: `[Portfolio] ${subject}`,
        text: `Nom: ${name}\nEmail: ${email}\n\n${message}`,
        html: `<p><strong>Nom :</strong> ${escapeHtml(name)}</p><p><strong>Email :</strong> ${escapeHtml(
          email,
        )}</p><hr /><p>${escapeHtml(message).replace(/\n/g, '<br />')}</p>`,
      });

      return {
        status: 200,
        body: {
          ok: true,
          code: 'sent',
          message: 'Votre message a bien été envoyé.',
        },
      };
    } catch {
      return {
        status: 502,
        body: {
          ok: false,
          code: 'send_failed',
          message: "L'envoi SMTP a échoué.",
          mailtoFallback: buildMailtoFallback({ name, email, subject, message }),
        },
      };
    }
  }

  return {
    status: 503,
    body: {
      ok: false,
      code: 'not_configured',
      message:
        'Utilisez votre client email pour envoyer directement votre message à Onobionoelogo69@icloud.com.',
      mailtoFallback: buildMailtoFallback({ name, email, subject, message }),
    },
  };
}
