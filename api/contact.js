import nodemailer from 'nodemailer';
import { metric } from '@vercel/functions';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function sanitizeHeaderValue(value) {
  return String(value ?? '')
    .replace(/[\r\n]+/g, ' ')
    .trim();
}

function escapeHtml(text) {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function validateContactPayload(body) {
  if (!body || typeof body !== 'object') {
    return { error: 'Invalid request payload.' };
  }

  const honeypot = String(body._honey ?? '').trim();
  if (honeypot.length > 0) {
    return { isSpam: true };
  }

  const name = sanitizeHeaderValue(body.name);
  const email = sanitizeHeaderValue(body.email);
  const subject = sanitizeHeaderValue(body.subject || 'Portfolio Inquiry');
  const message = String(body.message ?? '').trim();

  if (!name || name.length > 120) {
    return { error: 'Please enter a valid name (up to 120 characters).' };
  }
  if (!email || email.length > 254 || !EMAIL_REGEX.test(email)) {
    return { error: 'Please enter a valid email address.' };
  }
  if (!subject || subject.length > 200) {
    return { error: 'Please enter a subject (up to 200 characters).' };
  }
  if (!message || message.length > 5000) {
    return { error: 'Please enter a message (up to 5000 characters).' };
  }

  return {
    data: { name, email, subject, message }
  };
}

export function createGmailTransporter(user, appPassword) {
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user,
      pass: appPassword.replace(/\s+/g, '')
    }
  });
}

export async function handleContactPost(request, { transporter, env = process.env } = {}) {
  const startedAt = performance.now();
  let outcome = 'error';

  try {
    let body;
    try {
      body = await request.json();
    } catch {
      outcome = 'validation_error';
      return Response.json(
        { ok: false, error: 'Request body must be valid JSON.' },
        { status: 400 }
      );
    }

    const validation = validateContactPayload(body);
    if (validation.isSpam) {
      outcome = 'spam';
      return Response.json(
        { ok: true, message: 'Message sent successfully. Thank you!' },
        { status: 200 }
      );
    }

    if (validation.error) {
      outcome = 'validation_error';
      return Response.json(
        { ok: false, error: validation.error },
        { status: 400 }
      );
    }

    const gmailUser = (env.GMAIL_USER || '').trim();
    const gmailAppPassword = (env.GMAIL_APP_PASSWORD || '').trim();
    const recipient = (env.CONTACT_TO || gmailUser).trim();

    if (!gmailUser || !gmailAppPassword) {
      outcome = 'config_error';
      console.error('Contact handler missing GMAIL_USER or GMAIL_APP_PASSWORD');
      return Response.json(
        { ok: false, error: 'Mail service is not configured yet. Please email directly.' },
        { status: 500 }
      );
    }

    const { name, email, subject, message } = validation.data;
    const activeTransporter = transporter || createGmailTransporter(gmailUser, gmailAppPassword);

    await activeTransporter.sendMail({
      from: `"Portfolio Contact" <${gmailUser}>`,
      to: recipient,
      replyTo: `"${name.replace(/"/g, '')}" <${email}>`,
      subject: `[Portfolio] ${subject} — ${name}`,
      text: [
        `Name: ${name}`,
        `Email: ${email}`,
        `Subject: ${subject}`,
        '',
        'Message:',
        message
      ].join('\n'),
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; line-height: 1.6; color: #0f172a; max-width: 600px;">
          <h2 style="margin: 0 0 16px; color: #0891b2;">New Portfolio Contact Message</h2>
          <table style="border-collapse: collapse; width: 100%; margin-bottom: 16px;">
            <tr>
              <td style="padding: 8px 12px; border: 1px solid #cbd5e1; font-weight: 600; width: 110px;">Name</td>
              <td style="padding: 8px 12px; border: 1px solid #cbd5e1;">${escapeHtml(name)}</td>
            </tr>
            <tr>
              <td style="padding: 8px 12px; border: 1px solid #cbd5e1; font-weight: 600;">Email</td>
              <td style="padding: 8px 12px; border: 1px solid #cbd5e1;"><a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a></td>
            </tr>
            <tr>
              <td style="padding: 8px 12px; border: 1px solid #cbd5e1; font-weight: 600;">Subject</td>
              <td style="padding: 8px 12px; border: 1px solid #cbd5e1;">${escapeHtml(subject)}</td>
            </tr>
          </table>
          <div style="padding: 12px 16px; background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; white-space: pre-wrap;">${escapeHtml(message)}</div>
        </div>
      `
    });

    outcome = 'success';
    return Response.json(
      { ok: true, message: 'Message sent successfully. Thank you!' },
      { status: 200 }
    );
  } catch (error) {
    outcome = 'error';
    console.error('Failed to send contact email:', error?.message || error);
    return Response.json(
      { ok: false, error: 'Failed to send message right now. Please try again or email directly.' },
      { status: 500 }
    );
  } finally {
    metric('contact.submissions', 1, { outcome });
    metric('contact.duration_ms', performance.now() - startedAt, { outcome });
  }
}

export async function POST(request) {
  return handleContactPost(request);
}
