<?php
declare(strict_types=1);
require dirname(__DIR__) . '/backend/forms.php';
start_form('booking', 32768);

$v = ['name' => field('name', 120), 'phone' => field('phone', 30), 'email' => field('email', 254), 'service' => field('service', 80), 'doctor' => field('doctor', 120), 'date' => field('date', 10), 'time' => field('time', 5), 'notes' => field('notes', 2000, true)];
$errors = [];
if ((string) $v['name'] === '') $errors['name'] = 'Enter your full name.';
if (!valid_phone($v['phone'])) $errors['phone'] = 'Enter a valid phone number.';
if (!valid_email($v['email'])) $errors['email'] = 'Enter a valid email address.';
if (!in_array($v['service'], SERVICES, true)) $errors['service'] = 'Select a service.';
if (!in_array($v['doctor'], DOCTORS, true)) $errors['doctor'] = 'Select a doctor.';
if ($v['notes'] === null) $errors['notes'] = 'Please shorten your notes.';
$tz = new DateTimeZone('Asia/Dubai');
$today = new DateTimeImmutable('today', $tz);
$date = DateTimeImmutable::createFromFormat('!Y-m-d', (string) $v['date'], $tz);
if (!$date || $date->format('Y-m-d') !== $v['date'] || $date < $today || $date > $today->modify('+1 year')) { $errors['date'] = 'Select a date within the next year.'; $date = null; }
if ($v['time'] !== '') {
    if (!preg_match('/^(?:1[0-9]|2[01]):[0-5][0-9]$|^22:00$/', (string) $v['time'])) $errors['time'] = 'Select a time between 10:00 AM and 10:00 PM.';
    elseif ($date && new DateTimeImmutable($v['date'] . ' ' . $v['time'], $tz) <= new DateTimeImmutable('now', $tz)) $errors['time'] = 'Select a future time.';
}
if ($errors) reply(422, ['message' => 'Please check the highlighted fields.', 'errors' => $errors]);

$reference = reference('AM');
$rows = ['Reference' => $reference, 'Full name' => $v['name'], 'Phone' => $v['phone'], 'Email' => $v['email'], 'Service' => $v['service'], 'Doctor' => $v['doctor'],
    'Preferred date' => $date->format('l, j F Y'), 'Preferred time' => $v['time'] === '' ? 'Flexible' : (new DateTimeImmutable($v['time']))->format('g:i A'), 'Notes' => $v['notes'] === '' ? 'None' : $v['notes'], 'Received' => dubai_now()];
$pdf = ['name' => "booking-$reference.pdf", 'type' => 'application/pdf', 'data' => make_pdf('Appointment Request', $rows)];
if (!send_mail(INBOX, "New appointment request: {$v['name']} ($reference)", 'New appointment request', $rows, $v['email'], [$pdf])) reply(503, ['message' => UNAVAILABLE]);
reply(201, ['reference' => $reference]);
