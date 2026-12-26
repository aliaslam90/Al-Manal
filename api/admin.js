import { createHash, timingSafeEqual } from 'node:crypto';
import { countHit, hitCount, query, sameOrigin, STATUSES } from './_booking.js';

const PAGE_SIZE = 25;
const MAX_FAILURES = 10;
const HEADERS = {
  'Content-Type': 'text/html; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'X-Robots-Tag': 'noindex, nofollow',
  'Content-Security-Policy': "default-src 'none'; style-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'"
};
const page = (status, body, headers = {}) => new Response(`<!doctype html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Booking requests | Al Manal</title><link rel="stylesheet" href="/admin/admin.css"></head><body><main>${body}</main></body></html>`, { status, headers: { ...HEADERS, ...headers } });
const esc = value => String(value).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const sha = value => createHash('sha256').update(value).digest();
const clinicTime = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dubai', dateStyle: 'medium', timeStyle: 'short' });

// Returns a response to send instead of the page, or nothing when staff are signed in.
async function refuse(request) {
  const password = process.env.ADMIN_PASSWORD || '';
  if (password.length < 12) return page(503, '<p>Staff access has not been set up. Set ADMIN_PASSWORD (12 characters or more) in Vercel, then redeploy.</p>');
  const signIn = page(401, '<p>Staff sign-in required.</p>', { 'WWW-Authenticate': 'Basic realm="Al Manal Reception", charset="UTF-8"' });
  const header = request.headers.get('authorization') || '';
  if (!header.startsWith('Basic ')) return signIn;
  if (await hitCount(request, 'staff-login', 900) >= MAX_FAILURES) return page(429, '<p>Too many sign-in attempts. Please try again in 15 minutes.</p>');
  const expected = `${process.env.ADMIN_USER || 'reception'}:${password}`;
  if (timingSafeEqual(sha(Buffer.from(header.slice(6), 'base64')), sha(expected))) return;
  await countHit(request, 'staff-login', 900);
  return signIn;
}

const pageNumber = value => Math.min(100000, Math.max(1, parseInt(value, 10) || 1));

const card = (row, current) => `<article><div class="heading"><h2>${esc(row.name)}</h2><strong>${esc(row.reference)}</strong></div>
<dl><div><dt>Contact</dt><dd>${esc(row.phone)}<br>${esc(row.email)}</dd></div><div><dt>Service / doctor</dt><dd>${esc(row.service)}<br>${esc(row.doctor)}</dd></div><div><dt>Preferred visit</dt><dd>${esc(row.preferred_date)} ${esc(row.preferred_time || 'Time flexible')}</dd></div><div><dt>Received</dt><dd>${esc(clinicTime.format(row.created_at))}</dd></div></dl>
<p class="notes">${esc(row.notes).replace(/\r?\n/g, '<br>')}</p>
<form method="post" action="/admin"><input type="hidden" name="page" value="${current}"><input type="hidden" name="reference" value="${esc(row.reference)}"><label>Status <select name="status">${STATUSES.map(s => `<option value="${s}"${s === row.status ? ' selected' : ''}>${s[0].toUpperCase()}${s.slice(1)}</option>`).join('')}</select></label><button>Save status</button></form></article>`;

async function guarded(request, handler) {
  try {
    return await refuse(request) || await handler();
  } catch (error) {
    console.error('Reception page failed:', error.code || error.message);
    return page(503, '<p>Booking management is temporarily unavailable.</p>');
  }
}

export const GET = request => guarded(request, async () => {
  const current = pageNumber(new URL(request.url, 'http://localhost').searchParams.get('page'));
  const rows = await query('SELECT * FROM bookings ORDER BY created_at DESC, reference DESC LIMIT $1 OFFSET $2', [PAGE_SIZE + 1, (current - 1) * PAGE_SIZE]);
  const list = rows.slice(0, PAGE_SIZE).map(row => card(row, current)).join('') || '<p class="empty">No booking requests here yet.</p>';
  return page(200, `<header><div><p>AL MANAL · RECEPTION</p><h1>Booking requests</h1></div><a href="/admin">Refresh</a></header>
<p>All dates and times are in UAE time. Contact the patient before confirming an appointment.</p>${list}
<nav>${current > 1 ? `<a href="/admin?page=${current - 1}">Previous</a>` : ''} <span>Page ${current}</span> ${rows.length > PAGE_SIZE ? `<a href="/admin?page=${current + 1}">Next</a>` : ''}</nav>`);
});

export const POST = request => guarded(request, async () => {
  if (!sameOrigin(request)) return page(403, '<p>Reload the page and try again.</p>');
  const form = new URLSearchParams(await request.text());
  if (!STATUSES.includes(form.get('status'))) return page(422, '<p>Invalid status.</p>');
  await query('UPDATE bookings SET status = $1, updated_at = now() WHERE reference = $2', [form.get('status'), form.get('reference')]);
  return new Response(null, { status: 303, headers: { Location: `/admin?page=${pageNumber(form.get('page'))}`, 'Cache-Control': 'no-store' } });
});
