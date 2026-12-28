// Toolshelf: made-up example code. Never run or deploy it.
import { query } from './db.js';

export async function listTools() {
  return query(
    `select tools.id, tools.name, users.first_name as lender, users.neighbourhood
       from tools join users on users.id = tools.lender_id
      where tools.listed`,
    [],
  );
}

export async function getBooking(bookingId) {
  const [booking] = await query(
    `select bookings.id, bookings.starts_on, bookings.pickup_address, users.email as borrower_email,
            users.phone as borrower_phone
       from bookings join users on users.id = bookings.borrower_id
      where bookings.id = $1`,
    [bookingId],
  );
  return booking || null;
}

export async function cancelBooking(bookingId, userId) {
  const cancelled = await query(
    `update bookings set cancelled_at = now()
      where id = $1 and borrower_id = $2 and cancelled_at is null returning id`,
    [bookingId, userId],
  );
  return cancelled.length === 1;
}
