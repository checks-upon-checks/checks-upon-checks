// Toolshelf: made-up example code. Never run or deploy it.
import crypto from 'node:crypto';
import { query } from './db.js';
import { sendMail } from './mail.js';

export async function sendReminders(token) {
  const wanted = Buffer.from(process.env.JOB_TOKEN || '');
  const given = Buffer.from(String(token || ''));
  if (wanted.length === 0 || given.length !== wanted.length || !crypto.timingSafeEqual(given, wanted)) return null;

  const due = await query(
    `select bookings.id, users.email from bookings join users on users.id = bookings.borrower_id
      where bookings.starts_on = current_date + 1 and bookings.cancelled_at is null`,
    [],
  );
  for (const booking of due) await sendMail(booking.email, 'Pick up your tool tomorrow', `Booking ${booking.id}`);
  return due.length;
}
