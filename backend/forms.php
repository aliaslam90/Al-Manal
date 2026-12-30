<?php
declare(strict_types=1);
require __DIR__ . '/pdf.php';
ini_set('display_errors', '0');

// Every form is delivered to this one inbox, and sent from it.
// It must be a real mailbox on this hosting, or messages may be treated as spam.
const INBOX = 'info@almanalclinic.ae';

const SERVICES = ['Smile Design', 'Veneers', 'Root Canal Treatment', 'Dental Crowns', 'Dental Implants', 'Orthodontics', 'Packages & Offers'];
const DOCTORS = ['Dr. Talaat Al Qadi', 'Dr. Gaith Helal', 'Dr. Mai Abdelraouf', 'Dr. Manal Dandan', 'Dr. Amr Hassoun', 'Dr. Ihssan Tayseer'];
const UNAVAILABLE = 'We could not send this right now. Please try again or call +971 2 556 9213.';

function reply(int $status, array $body): never {
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    echo json_encode($body, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}
// Shared checks: POST only, sent from this website, not too often, and not a spam bot.
function start_form(string $scope, int $maxBytes): void {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') { header('Allow: POST'); reply(405, ['message' => 'Use the form on the clinic website.']); }
    $origin = parse_url($_SERVER['HTTP_ORIGIN'] ?? '');
    $from = ($origin['host'] ?? '') . (isset($origin['port']) ? ':' . $origin['port'] : '');
    if ($from === '' || strcasecmp($from, $_SERVER['HTTP_HOST'] ?? '') !== 0) reply(403, ['message' => 'Please submit from the clinic website.']);
    if ((int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > $maxBytes || (!$_POST && (int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > 1048576)) reply(413, ['message' => 'The file is too large. Please use a file under 5 MB.']);
    if (!within_limit($scope, 10, 600)) { header('Retry-After: 600'); reply(429, ['message' => 'Too many attempts. Please try again in 10 minutes or call the clinic.']); }
    if (field('website', 200) !== '') reply(422, ['message' => 'Unable to accept this request.']);
}
// Counts attempts per visitor in the server's temporary folder. The address itself is not stored.
function within_limit(string $scope, int $limit, int $seconds): bool {
    $dir = sys_get_temp_dir() . '/al-manal-forms-' . substr(hash('sha256', __DIR__), 0, 12);
    if (!is_dir($dir) && !@mkdir($dir, 0700) && !is_dir($dir)) return true;
    foreach (glob("$dir/*") ?: [] as $old) if (@filemtime($old) < time() - 3600) @unlink($old);
    $file = @fopen("$dir/" . hash('sha256', $scope . '|' . ($_SERVER['REMOTE_ADDR'] ?? '') . '|' . intdiv(time(), $seconds)), 'c+');
    if (!$file) return true;
    flock($file, LOCK_EX);
    $hits = (int) stream_get_contents($file) + 1;
    rewind($file); fwrite($file, (string) $hits); fclose($file);
    return $hits <= $limit;
}
// One cleaned form value; null when it is too long or not valid text.
function field(string $name, int $max, bool $multiline = false): ?string {
    $value = $_POST[$name] ?? '';
    if (!is_string($value) || strlen($value) > $max || !mb_check_encoding($value, 'UTF-8')) return null;
    if (preg_match($multiline ? '/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/' : '/[\x00-\x1F\x7F]/', $value)) return null;
    return trim($value);
}
function valid_email(?string $v): bool { return $v !== null && filter_var($v, FILTER_VALIDATE_EMAIL) !== false; }
function valid_phone(?string $v): bool {
    $digits = strlen((string) preg_replace('/\D/', '', (string) $v));
    return (bool) preg_match('/^[+0-9() .-]+$/', (string) $v) && $digits >= 7 && $digits <= 15;
}
function reference(string $prefix): string { return $prefix . '-' . (new DateTimeImmutable('now', new DateTimeZone('Asia/Dubai')))->format('Ymd') . '-' . strtoupper(bin2hex(random_bytes(3))); }
function dubai_now(): string { return (new DateTimeImmutable('now', new DateTimeZone('Asia/Dubai')))->format('j F Y, g:i A') . ' (UAE time)'; }

/** @param array<int, array{name:string,type:string,data:string}> $files */
function send_mail(string $to, string $subject, string $heading, array $rows, string $replyTo, array $files = []): bool {
    $e = fn(string $s): string => htmlspecialchars($s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    $word = fn(string $s): string => '=?UTF-8?B?' . base64_encode($s) . '?=';
    $html = '<div style="font:15px/1.6 Arial,sans-serif;color:#14141f"><h2 style="color:#0e1792">' . $e($heading) . '</h2><table cellpadding="8" style="border-collapse:collapse">';
    foreach ($rows as $label => $value) $html .= '<tr style="border-bottom:1px solid #e3e5f0"><td style="color:#6b7085;vertical-align:top"><b>' . $e($label) . '</b></td><td>' . ($value === '' ? '-' : nl2br($e($value))) . '</td></tr>';
    $html .= '</table><p style="color:#6b7085">Reply to this email to answer the sender directly.</p></div>';
    $boundary = 'am-' . bin2hex(random_bytes(16));
    $body = "--$boundary\r\nContent-Type: text/html; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n" . chunk_split(base64_encode($html));
    foreach ($files as $f) $body .= "--$boundary\r\nContent-Type: {$f['type']}; name=\"{$f['name']}\"\r\nContent-Transfer-Encoding: base64\r\nContent-Disposition: attachment; filename=\"{$f['name']}\"\r\n\r\n" . chunk_split(base64_encode($f['data']));
    $body .= "--$boundary--\r\n";
    $headers = ['From' => $word('Al Manal Website') . ' <' . INBOX . '>', 'Reply-To' => $replyTo, 'MIME-Version' => '1.0', 'Content-Type' => "multipart/mixed; boundary=\"$boundary\""];
    $sent = mail($to, $word($subject), $body, $headers, '-f' . INBOX);
    if (!$sent) error_log('Al Manal form email could not be handed to the mail server.');
    return $sent;
}
