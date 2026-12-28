// Toolshelf: made-up example code. Never run or deploy it.
import { query } from './db.js';

export async function importPhoto(address, userId) {
  const answer = await fetch(address);
  const bytes = Buffer.from(await answer.arrayBuffer());
  const [photo] = await query(`insert into photos (user_id, bytes) values ($1, $2) returning id`, [userId, bytes]);
  return { id: photo.id, type: answer.headers.get('content-type'), size: bytes.length };
}
