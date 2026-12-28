// Toolshelf: made-up example code. Never run or deploy it.
import crypto from 'node:crypto';
import { query } from './db.js';
import { sendMail } from './mail.js';

const DAY = 24 * 60 * 60 * 1000;

function sign(text) {
  return crypto.createHmac('sha256', process.env.SESSION_SECRET).update(text).digest('hex');
}

function sameText(a, b) {
  const left = Buffer.from(String(a));
  const right = Buffer.from(String(b));
  return left.length === right.length && crypto.timingSafeEqual(left, right);
}

export async function requestCode(email) {
  const code = crypto.randomBytes(8).toString('hex');
  await query(
    `insert into sign_in_codes (email, code_hash, expires_at) values ($1, $2, now() + interval '10 minutes')`,
    [email, sign(code)],
  );
  await sendMail(email, 'Your Toolshelf code', `Your code is ${code}. It works once, for 10 minutes.`);
}

export async function signIn(email, code) {
  const used = await query(
    `delete from sign_in_codes where email = $1 and code_hash = $2 and expires_at > now() returning email`,
    [email, sign(String(code))],
  );
  if (used.length === 0) return null;
  const [user] = await query(
    `insert into users (email) values ($1) on conflict (email) do update set email = excluded.email returning id`,
    [email],
  );
  const body = `${user.id}.${Date.now() + 7 * DAY}`;
  return `${body}.${sign(body)}`;
}

export function currentUser(header) {
  const [id, expires, mark] = String(header || '').replace(/^Bearer /, '').split('.');
  if (!id || !expires || !mark) return null;
  if (!sameText(mark, sign(`${id}.${expires}`))) return null;
  if (Number(expires) < Date.now()) return null;
  return { id: Number(id) };
}
