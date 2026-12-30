<?php
declare(strict_types=1);
require dirname(__DIR__) . '/backend/forms.php';
start_form('subscribe', 8192);
$email = field('email', 254);
if (!valid_email($email)) reply(422, ['message' => 'Enter a valid email address.', 'errors' => ['email' => 'Enter a valid email address.']]);
if (!send_mail(INBOX, "New newsletter subscriber: $email", 'New newsletter subscriber', ['Email' => $email, 'Received' => dubai_now()], $email)) reply(503, ['message' => UNAVAILABLE]);
reply(201, ['message' => 'Subscribed']);
