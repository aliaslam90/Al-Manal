import { createHash, createHmac } from 'node:crypto';
import pg from 'pg';

export const SERVICES = ['Smile Design', 'Veneers', 'Root Canal Treatment', 'Dental Crowns', 'Dental Implants', 'Orthodontics', 'Packages & Offers'];
export const DOCTORS = ['Dr. Talaat Al Qadi', 'Dr. Gaith Helal', 'Dr. Mai Abdelraouf', 'Dr. Manal Dandan', 'Dr. Amr Hassoun', 'Dr. Ihssan Tayseer', 'Dr. Claude Istanbouli'];
export const STATUSES = ['pending', 'contacted', 'confirmed', 'cancelled'];

// One implicit transaction: the lock stops two cold starts creating tables at once.
const SCHEMA = `
SELECT pg_advisory_xact_lock(7302611);
CREATE TABLE IF NOT EXISTS bookings (
  reference TEXT PRIMARY KEY,
  request_id UUID NOT NULL UNIQUE,
  payload_hash TEXT NOT NULL,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL,
  service TEXT NOT NULL,
  doctor TEXT NOT NULL,
  preferred_date TEXT NOT NULL,
  preferred_time TEXT NOT NULL,
  notes TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS bookings_created_at ON bookings (created_at DESC, reference DESC);
CREATE TABLE IF NOT EXISTS booking_rate_limits (
  client_key TEXT NOT NULL,
  bucket BIGINT NOT NULL,
  hits INTEGER NOT NULL,
  PRIMARY KEY (client_key, bucket)
);`;

let pool;
let ready;
const databaseUrl = () => process.env.DATABASE_URL || process.env.POSTGRES_URL;

export async function query(sql, values) {
  if (!pool) {
    if (!databaseUrl()) throw new Error('DATABASE_URL is not set');
    pool = new pg.Pool({ connectionString: databaseUrl(), max: 3, idleTimeoutMillis: 5000, connectionTimeoutMillis: 8000 });
    pool.on('error', () => {}); // An idle connection dropped; the next query opens another.
  }
  ready ??= pool.query(SCHEMA).catch(error => { ready = null; throw error; });
  await ready;
  return (await pool.query(sql, values)).rows;
}

export const closeDatabase = async () => { await pool?.end(); pool = ready = null; };

// Browsers set Origin themselves, so another website cannot fake it.
export function sameOrigin(request) {
  try {
    return new URL(request.headers.get('origin')).host === request.headers.get('host');
  } catch { return false; }
}

// Fixed windows, kept in the database so every function instance shares them. No raw IP is stored.
function limitKey(request, scope, seconds) {
  const secret = createHash('sha256').update(databaseUrl() || '').digest();
  const ip = request.headers.get('x-real-ip') || 'unknown'; // Set by Vercel, not the visitor.
  return [createHmac('sha256', secret).update(`${scope}:${ip}`).digest('hex'), Math.floor(Date.now() / 1000 / seconds) * seconds];
}
export async function countHit(request, scope, seconds) {
  const [row] = await query('INSERT INTO booking_rate_limits VALUES ($1, $2, 1) ON CONFLICT (client_key, bucket) DO UPDATE SET hits = booking_rate_limits.hits + 1 RETURNING hits', limitKey(request, scope, seconds));
  if (row.hits === 1) await query('DELETE FROM booking_rate_limits WHERE bucket < $1', [Math.floor(Date.now() / 1000) - 86400]);
  return row.hits;
}
export async function hitCount(request, scope, seconds) {
  const [row] = await query('SELECT hits FROM booking_rate_limits WHERE client_key = $1 AND bucket = $2', limitKey(request, scope, seconds));
  return row?.hits ?? 0;
}

const LIMITS = { name: 120, phone: 30, email: 254, service: 80, doctor: 120, date: 10, time: 5, notes: 2000, request_id: 36, website: 200 };

export function validateBooking(input, now = Date.now()) {
  const values = {};
  const errors = {};
  for (const [field, max] of Object.entries(LIMITS)) {
    const value = input[field] ?? '';
    const ok = typeof value === 'string' && value.length <= max && !/[\x00-\x08\x0B\x0C\x0E-\x1F]/.test(value);
    if (!ok) errors[field] = 'Please enter a valid value.';
    values[field] = ok ? value.trim() : '';
  }
  if (!values.name) errors.name = 'Enter your full name.';
  if (!/^[^\s@<>"(),;:\\[\]]+@[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(values.email)) errors.email = 'Enter a valid email address.';
  const digits = values.phone.replace(/\D/g, '').length;
  if (!/^[+0-9() .-]+$/.test(values.phone) || digits < 7 || digits > 15) errors.phone = 'Enter a valid phone number.';
  if (!SERVICES.includes(values.service)) errors.service = 'Select a service.';
  if (!DOCTORS.includes(values.doctor)) errors.doctor = 'Select a doctor.';

  // Clinic time is UTC+4 all year.
  const today = new Date(now + 4 * 3600e3).toISOString().slice(0, 10);
  const nextYear = `${+today.slice(0, 4) + 1}${today.slice(4)}`;
  const parsed = /^\d{4}-\d\d-\d\d$/.test(values.date) ? new Date(`${values.date}T00:00:00Z`) : new Date(NaN);
  const realDate = !isNaN(parsed) && parsed.toISOString().slice(0, 10) === values.date;
  if (!realDate || values.date < today || values.date > nextYear) errors.date = 'Select a date within the next year.';
  if (values.time) {
    if (!/^(?:1\d|2[01]):[0-5]\d$|^22:00$/.test(values.time)) errors.time = 'Select a time between 10:00 AM and 10:00 PM.';
    else if (realDate && Date.parse(`${values.date}T${values.time}:00+04:00`) <= now) errors.time = 'Select a future time.';
  }
  if (!values.notes) errors.notes ??= 'Enter a short note about your request.';
  if (!/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(values.request_id)) errors.request_id = 'Please reload the page and try again.';
  return { values, errors };
}
