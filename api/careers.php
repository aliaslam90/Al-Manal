<?php
declare(strict_types=1);
require dirname(__DIR__) . '/backend/forms.php';
start_form('careers', 8 * 1048576);

$name = field('name', 120); $email = field('email', 254); $cv = $_FILES['cv'] ?? null;
$errors = [];
if ((string) $name === '') $errors['name'] = 'Enter your full name.';
if (!valid_email($email)) $errors['email'] = 'Enter a valid email address.';
$types = ['pdf' => ['application/pdf', '%PDF-'], 'doc' => ['application/msword', "\xD0\xCF\x11\xE0"], 'docx' => ['application/vnd.openxmlformats-officedocument.wordprocessingml.document', "PK\x03\x04"]];
$data = '';
if (!is_array($cv) || is_array($cv['error']) || $cv['error'] === UPLOAD_ERR_NO_FILE) $errors['cv'] = 'Attach your CV.';
elseif (in_array($cv['error'], [UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE], true) || $cv['size'] > 5 * 1048576) $errors['cv'] = 'Your CV is too large. Please use a file under 5 MB.';
elseif ($cv['error'] !== UPLOAD_ERR_OK || !is_uploaded_file($cv['tmp_name'])) reply(503, ['message' => UNAVAILABLE]);
else {
    $ext = strtolower(pathinfo($cv['name'], PATHINFO_EXTENSION));
    $data = (string) file_get_contents($cv['tmp_name']);
    if (!isset($types[$ext]) || !str_starts_with($data, $types[$ext][1])) $errors['cv'] = 'Your CV must be a PDF or Word file.';
}
if ($errors) reply(422, ['message' => 'Please check the highlighted fields.', 'errors' => $errors]);

$reference = reference('CV');
$rows = ['Reference' => $reference, 'Full name' => $name, 'Email' => $email, 'CV file' => "$reference.$ext (attached to the email)", 'Received' => dubai_now()];
$files = [
    ['name' => "application-$reference.pdf", 'type' => 'application/pdf', 'data' => make_pdf('Job Application', $rows)],
    ['name' => "$reference.$ext", 'type' => $types[$ext][0], 'data' => $data],
];
if (!send_mail(INBOX, "New job application: $name ($reference)", 'New job application', $rows, $email, $files)) reply(503, ['message' => UNAVAILABLE]);
reply(201, ['reference' => $reference]);
