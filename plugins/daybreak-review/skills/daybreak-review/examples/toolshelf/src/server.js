// Toolshelf: made-up example code. Never run or deploy it.
import http from 'node:http';
import { requestCode, signIn, currentUser } from './auth.js';
import { listTools, getBooking, cancelBooking } from './bookings.js';
import { signatureIsValid, recordDeposit } from './payments.js';
import { importPhoto } from './photos.js';
import { sendReminders } from './jobs.js';

async function readBody(req) {
  const parts = [];
  let size = 0;
  for await (const part of req) {
    size += part.length;
    if (size > 1_000_000) throw new Error('body too large');
    parts.push(part);
  }
  return Buffer.concat(parts);
}

function reply(res, status, value) {
  res.writeHead(status, { 'content-type': 'application/json' });
  res.end(JSON.stringify(value));
}

async function handle(req, res) {
  const url = new URL(req.url, 'http://toolshelf.example');
  const route = `${req.method} ${url.pathname}`;
  const raw = await readBody(req);

  if (route === 'GET /tools') return reply(res, 200, await listTools());

  if (route === 'POST /webhooks/payments') {
    if (!signatureIsValid(raw, req.headers['x-pay-signature'])) return reply(res, 400, { error: 'bad signature' });
    await recordDeposit(JSON.parse(raw.toString('utf8')));
    return reply(res, 200, { ok: true });
  }

  if (route === 'POST /jobs/reminders') {
    const sent = await sendReminders(req.headers['x-job-token']);
    return sent === null ? reply(res, 403, { error: 'not allowed' }) : reply(res, 200, { sent });
  }

  if (route === 'POST /sign-in/code') {
    await requestCode(JSON.parse(raw.toString('utf8')).email);
    return reply(res, 200, { ok: true });
  }

  if (route === 'POST /sign-in') {
    const { email, code } = JSON.parse(raw.toString('utf8'));
    const token = await signIn(email, code);
    return token ? reply(res, 200, { token }) : reply(res, 401, { error: 'wrong code' });
  }

  const user = currentUser(req.headers.authorization);
  if (!user) return reply(res, 401, { error: 'sign in first' });

  const booking = url.pathname.match(/^\/bookings\/(\d+)$/);
  if (booking && req.method === 'GET') {
    const found = await getBooking(booking[1]);
    return found ? reply(res, 200, found) : reply(res, 404, { error: 'not found' });
  }
  if (booking && req.method === 'DELETE') {
    const done = await cancelBooking(booking[1], user.id);
    return done ? reply(res, 200, { ok: true }) : reply(res, 404, { error: 'not found' });
  }

  if (route === 'POST /photos/import' && process.env.PHOTO_IMPORT === 'on') {
    return reply(res, 200, await importPhoto(JSON.parse(raw.toString('utf8')).url, user.id));
  }

  return reply(res, 404, { error: 'not found' });
}

http
  .createServer((req, res) => {
    handle(req, res).catch(() => reply(res, 500, { error: 'something went wrong' }));
  })
  .listen(process.env.PORT || 3000);
