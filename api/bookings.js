import { createHash, randomBytes } from 'node:crypto';
import { countHit, query, sameOrigin, validateBooking } from './_booking.js';

const MAX_BYTES = 16384;
const SAVED = 'Your request is saved. The clinic will contact you to confirm availability.';
const reply = (status, body, headers = {}) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...headers } });

export const GET = () => reply(405, { message: 'Use POST to submit a booking request.' }, { Allow: 'POST' });

export async function POST(request) {
  try {
    if (!sameOrigin(request)) return reply(403, { message: 'Please submit from the clinic website.' });
    if ((request.headers.get('content-type') || '').split(';')[0].trim().toLowerCase() !== 'application/json') return reply(415, { message: 'JSON is required.' });
    if (Number(request.headers.get('content-length')) > MAX_BYTES) return reply(413, { message: 'Request is too large.' });
    const raw = await request.text();
    if (Buffer.byteLength(raw) > MAX_BYTES) return reply(413, { message: 'Request is too large.' });
    let input;
    try { input = JSON.parse(raw); } catch { /* handled below */ }
    if (!input || typeof input !== 'object' || Array.isArray(input)) return reply(400, { message: 'Invalid request.' });
    if (await countHit(request, 'booking', 600) > 10) return reply(429, { message: 'Too many attempts. Please try again in 10 minutes or call the clinic.' }, { 'Retry-After': '600' });

    const { values: v, errors } = validateBooking(input);
    if (v.website) return reply(422, { message: 'Unable to accept this request.' });
    if (Object.keys(errors).length) return reply(422, { message: 'Please check the highlighted fields.', errors });

    const fields = [v.name, v.phone, v.email, v.service, v.doctor, v.date, v.time, v.notes];
    const hash = createHash('sha256').update(JSON.stringify(fields)).digest('hex');
    const reference = `AM-${new Date().toISOString().slice(0, 10).replaceAll('-', '')}-${randomBytes(6).toString('hex').toUpperCase()}`;
    const [created] = await query(`INSERT INTO bookings (reference, request_id, payload_hash, name, phone, email, service, doctor, preferred_date, preferred_time, notes)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) ON CONFLICT (request_id) DO NOTHING RETURNING reference`, [reference, v.request_id, hash, ...fields]);
    if (created) return reply(201, { reference: created.reference, message: SAVED });

    // The same request was sent again, for example after a dropped connection.
    const [existing] = await query('SELECT reference, payload_hash FROM bookings WHERE request_id = $1', [v.request_id]);
    if (existing.payload_hash !== hash) return reply(409, { message: 'This request has already been submitted. Reload to make a new request.' });
    return reply(200, { reference: existing.reference, message: SAVED });
  } catch (error) {
    console.error('Booking endpoint failed:', error.code || error.message); // Never log patient details.
    return reply(503, { message: 'Booking is temporarily unavailable. Please try again or call +971 2 556 9213.' });
  }
}
