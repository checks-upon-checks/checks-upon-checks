// Toolshelf: made-up example code. Never run or deploy it.
import crypto from 'node:crypto';
import { query } from './db.js';

// The payment company signs the exact bytes it sends.
export function signatureIsValid(rawBody, header) {
  const wanted = crypto.createHmac('sha256', process.env.PAYMENT_WEBHOOK_SECRET).update(rawBody).digest();
  const given = Buffer.from(String(header || ''), 'hex');
  return given.length === wanted.length && crypto.timingSafeEqual(given, wanted);
}

export async function recordDeposit(event) {
  if (event.type !== 'deposit.paid') return;
  await query(`insert into payment_events (event_id, user_id, cents) values ($1, $2, $3)`, [
    event.id,
    event.userId,
    event.cents,
  ]);
  await query(`update users set credit_cents = credit_cents + $1 where id = $2`, [event.cents, event.userId]);
}
