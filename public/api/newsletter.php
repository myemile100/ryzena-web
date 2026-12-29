<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed.']);
    exit;
}

$raw = file_get_contents('php://input');
$data = json_decode($raw ?: '', true);
$email = strtolower(trim((string)($data['email'] ?? '')));

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(['error' => 'Please enter a valid email address.']);
    exit;
}

$entry = [
    'email' => $email,
    'subscribedAt' => gmdate('c'),
];

@file_put_contents(__DIR__ . '/newsletter.jsonl', json_encode($entry) . "\n", FILE_APPEND | LOCK_EX);

$headers = [
    'From: Ryzena Website <no-reply@ryzena.online>',
    'Content-Type: text/plain; charset=UTF-8',
];
@mail('hello@ryzena.online', 'New Ryzena Studio Notes Subscriber', "Email: $email", implode("\r\n", $headers));

http_response_code(201);
echo json_encode([
    'ok' => true,
    'message' => 'Thank you for subscribing to Ryzena Studio Notes.',
]);
