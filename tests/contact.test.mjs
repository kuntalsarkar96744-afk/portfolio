import test from 'node:test';
import assert from 'node:assert/strict';
import { handleContactPost, validateContactPayload } from '../api/contact.js';

function makeRequest(body) {
  return new Request('https://kuntalsarkar-portfolio.vercel.app/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: typeof body === 'string' ? body : JSON.stringify(body)
  });
}

test('validateContactPayload sanitizes header newlines and accepts valid input', () => {
  const result = validateContactPayload({
    name: 'Jane\r\nDoe',
    email: 'jane@example.com',
    subject: 'Job\nInquiry',
    message: 'Hello Kuntal!'
  });

  assert.equal(result.error, undefined);
  assert.deepEqual(result.data, {
    name: 'Jane Doe',
    email: 'jane@example.com',
    subject: 'Job Inquiry',
    message: 'Hello Kuntal!'
  });
});

test('validateContactPayload detects honeypot spam', () => {
  const result = validateContactPayload({
    name: 'Bot',
    email: 'bot@example.com',
    subject: 'Spam',
    message: 'Buy now',
    _honey: 'filled-by-bot'
  });

  assert.equal(result.isSpam, true);
});

test('handleContactPost sends formatted email with replyTo and returns 200', async () => {
  const sentEmails = [];
  const fakeTransporter = {
    async sendMail(mail) {
      sentEmails.push(mail);
    }
  };

  const response = await handleContactPost(
    makeRequest({
      name: 'Recruiter <HR>',
      email: 'hr@company.com',
      subject: 'Interview',
      message: 'Line 1 & <script>alert(1)</script>'
    }),
    {
      transporter: fakeTransporter,
      env: {
        GMAIL_USER: 'kuntalsarkar96744@gmail.com',
        GMAIL_APP_PASSWORD: 'abcd efgh ijkl mnop'
      }
    }
  );

  assert.equal(response.status, 200);
  const json = await response.json();
  assert.equal(json.ok, true);
  assert.equal(sentEmails.length, 1);
  assert.equal(sentEmails[0].to, 'kuntalsarkar96744@gmail.com');
  assert.equal(sentEmails[0].replyTo, '"Recruiter <HR>" <hr@company.com>');
  assert.match(sentEmails[0].html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
});

test('handleContactPost drops honeypot spam silently without sending email', async () => {
  let called = false;
  const fakeTransporter = {
    async sendMail() {
      called = true;
    }
  };

  const response = await handleContactPost(
    makeRequest({
      name: 'Bot',
      email: 'bot@example.com',
      subject: 'Spam',
      message: 'Hi',
      _honey: 'trap'
    }),
    {
      transporter: fakeTransporter,
      env: { GMAIL_USER: 'a@b.com', GMAIL_APP_PASSWORD: 'xxxx' }
    }
  );

  assert.equal(response.status, 200);
  assert.equal(called, false);
});

test('handleContactPost rejects invalid email with 400', async () => {
  const response = await handleContactPost(
    makeRequest({
      name: 'Test',
      email: 'not-an-email',
      subject: 'Hi',
      message: 'Hello'
    }),
    {
      transporter: { async sendMail() {} },
      env: { GMAIL_USER: 'a@b.com', GMAIL_APP_PASSWORD: 'xxxx' }
    }
  );

  assert.equal(response.status, 400);
  const json = await response.json();
  assert.equal(json.ok, false);
});

test('handleContactPost returns 500 when mail env vars are missing', async () => {
  const response = await handleContactPost(
    makeRequest({
      name: 'Test',
      email: 'test@example.com',
      subject: 'Hi',
      message: 'Hello'
    }),
    {
      transporter: { async sendMail() {} },
      env: {}
    }
  );

  assert.equal(response.status, 500);
  const json = await response.json();
  assert.equal(json.ok, false);
});
