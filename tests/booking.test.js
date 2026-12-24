// Needs a disposable database: DATABASE_URL=postgres://localhost/al_manal_test npm test
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';

if (!/_test(\?|$)/.test(process.env.DATABASE_URL || '')) throw new Error('DATABASE_URL must name a database ending in _test.');
process.env.ADMIN_PASSWORD = 'local-test-password';
const { server } = await import('./server.js');
const { closeDatabase, query, validateBooking } = await import('../api/_booking.js');

let base;
const tomorrow = new Date(Date.now() + 28 * 3600e3).toISOString().slice(0, 10);
const valid = () => ({ name: "Test O'Connor", email: 'test@example.com', phone: '+971 50 123 4567', service: 'Veneers', doctor: 'Dr. Manal Dandan', date: tomorrow, time: '11:30', notes: '<script>test</script>', request_id: randomUUID() });
let client = 0;
async function book(data, { origin = base, type = 'application/json', ip = `10.0.0.${++client}` } = {}) {
  const response = await fetch(`${base}/api/bookings`, { method: 'POST', headers: { Origin: origin, 'Content-Type': type, 'x-real-ip': ip }, body: typeof data === 'string' ? data : JSON.stringify(data) });
  return { status: response.status, ...await response.json() };
}
const staff = (password = 'local-test-password', options = {}) => fetch(`${base}/admin`, { redirect: 'manual', ...options, headers: { Authorization: `Basic ${btoa(`reception:${password}`)}`, 'x-real-ip': '10.1.0.1', ...options.headers } });

before(async () => {
  await new Promise(resolve => server.listen(0, 'localhost', resolve));
  base = `http://localhost:${server.address().port}`;
  // Simultaneous first requests must not collide while creating the tables.
  await Promise.all([query('SELECT 1'), query('SELECT 1')]);
  await query('TRUNCATE bookings, booking_rate_limits');
});
after(async () => { server.closeAllConnections(); server.close(); await closeDatabase(); });

test('validation', () => {
  assert.deepEqual(validateBooking(valid()).errors, {});
  assert.deepEqual(validateBooking({ ...valid(), time: '', name: 'محمد أحمد' }).errors, {});
  const bad = { date: '2027-02-30', doctor: 'Unknown', service: 'Unknown', email: 'bad', phone: '123', time: '23:00', notes: '', name: ['bad'], request_id: 'bad' };
  for (const [field, value] of Object.entries(bad)) assert.ok(validateBooking({ ...valid(), [field]: value }).errors[field], field);
  assert.ok(validateBooking({ ...valid(), notes: 'x'.repeat(2001) }).errors.notes);
  // 21:00 UTC is already the next day in the UAE.
  const now = Date.parse('2026-12-24T21:00:00Z');
  assert.ok(validateBooking({ ...valid(), date: '2026-12-24' }, now).errors.date);
  assert.deepEqual(validateBooking({ ...valid(), date: '2026-12-25', time: '10:00' }, now).errors, {});
  assert.ok(validateBooking({ ...valid(), date: '2026-12-25', time: '10:00' }, now + 10 * 3600e3).errors.time);
});

test('saves once, even when retried or sent twice at the same moment', async () => {
  const data = valid();
  const results = await Promise.all([book(data), book(data)]);
  assert.deepEqual(results.map(r => r.status).sort(), [200, 201]);
  assert.equal(results[0].reference, results[1].reference);
  assert.equal((await book({ ...data, notes: 'changed' })).status, 409);
  assert.equal((await query('SELECT * FROM bookings WHERE request_id = $1', [data.request_id])).length, 1);
});

test('refuses bad requests', async () => {
  assert.equal((await book(valid(), { origin: 'https://elsewhere.example' })).status, 403);
  assert.equal((await book(valid(), { type: 'text/plain' })).status, 415);
  assert.equal((await book('x'.repeat(17000))).status, 413);
  assert.equal((await book('{bad')).status, 400);
  assert.equal((await book('null')).status, 400);
  assert.equal((await book({ ...valid(), website: 'spam' })).status, 422);
  assert.ok((await book({ ...valid(), doctor: 'Unknown' })).errors.doctor);
  assert.equal((await fetch(`${base}/api/bookings`)).status, 405);
});

test('limits repeated requests per visitor', async () => {
  const statuses = [];
  for (let i = 0; i < 11; i++) statuses.push((await book(valid(), { ip: '10.2.0.1' })).status);
  assert.deepEqual(statuses, [...Array(10).fill(201), 429]);
});

test('reception page', async () => {
  const { reference } = await book(valid());
  const anonymous = await fetch(`${base}/admin`);
  assert.equal(anonymous.status, 401);
  assert.ok(!(await anonymous.text()).includes(reference));
  const html = await (await staff()).text();
  assert.ok(html.includes(reference) && html.includes('&#60;script&#62;') && !html.includes('<script>'));

  const save = (status, origin = base) => staff(undefined, { method: 'POST', headers: { Origin: origin }, body: new URLSearchParams({ reference, status }) });
  assert.equal((await save('confirmed', 'https://elsewhere.example')).status, 403);
  assert.equal((await save('nonsense')).status, 422);
  assert.equal((await save('confirmed')).status, 303);
  assert.equal((await query('SELECT status FROM bookings WHERE reference = $1', [reference]))[0].status, 'confirmed');
});

test('reception page locks out password guessing, and needs a strong password', async () => {
  const headers = { 'x-real-ip': '10.3.0.1' };
  for (let i = 0; i < 10; i++) assert.equal((await staff('wrong', { headers })).status, 401);
  assert.equal((await staff(undefined, { headers })).status, 429);
  process.env.ADMIN_PASSWORD = 'short';
  assert.equal((await staff('short')).status, 503);
  process.env.ADMIN_PASSWORD = 'local-test-password';
});
