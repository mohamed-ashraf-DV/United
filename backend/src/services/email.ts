import nodemailer from 'nodemailer';
import { env } from '../config/env';
import { logger } from '../utils/logger';

export interface Mail { to: string; subject: string; text: string }
export interface EmailProvider { send(m: Mail): Promise<void> }

const consoleProvider: EmailProvider = { async send(m) { logger.info({ to: m.to, subject: m.subject }, 'email (console provider)'); } };

const resendProvider: EmailProvider = {
  async send(m) {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.EMAIL_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: env.EMAIL_FROM, to: [m.to], subject: m.subject, text: m.text }),
    });
    if (!r.ok) throw new Error(`resend ${r.status}`);
  },
};

const smtpProvider: EmailProvider = {
  async send(m) {
    const t = nodemailer.createTransport({ host: env.SMTP_HOST, port: env.SMTP_PORT ?? 587, auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : undefined });
    await t.sendMail({ from: env.EMAIL_FROM, ...m });
  },
};

export const provider: EmailProvider = env.EMAIL_PROVIDER === 'resend' ? resendProvider : env.EMAIL_PROVIDER === 'smtp' ? smtpProvider : consoleProvider;

/** Fire-and-forget: a failing mail provider must never fail the request. */
export function notifyNewLead(lead: { name: string; company?: string | null; email: string; product?: string | null; message?: string | null }) {
  if (!env.EMAIL_NOTIFY_TO) return;
  const text = `New lead\n\nName: ${lead.name}\nCompany: ${lead.company ?? '-'}\nEmail: ${lead.email}\nProduct: ${lead.product ?? '-'}\n\n${lead.message ?? ''}`;
  provider.send({ to: env.EMAIL_NOTIFY_TO, subject: `New demo request from ${lead.name}`, text }).catch((err) => logger.error({ err }, 'lead notification failed'));
}
