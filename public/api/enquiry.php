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
if (!is_array($data)) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid request payload.']);
    exit;
}

// Honeypot check
if (!empty(trim((string)($data['website_hp'] ?? '')))) {
    http_response_code(400);
    echo json_encode(['error' => 'Submission rejected.']);
    exit;
}

$fullName = trim((string)($data['fullName'] ?? ''));
$email = trim((string)($data['email'] ?? ''));
$company = trim((string)($data['company'] ?? ''));
$website = trim((string)($data['website'] ?? ''));
$projectType = trim((string)($data['projectType'] ?? ''));
$description = trim((string)($data['description'] ?? ''));
$targetAudience = trim((string)($data['targetAudience'] ?? ''));
$goals = trim((string)($data['goals'] ?? ''));
$budgetRange = trim((string)($data['budgetRange'] ?? ''));
$timeline = trim((string)($data['timeline'] ?? ''));
$additionalRequirements = trim((string)($data['additionalRequirements'] ?? ''));
$referralSource = trim((string)($data['referralSource'] ?? ''));
$services = is_array($data['services'] ?? null)
    ? array_values(array_filter(array_map('trim', $data['services']), fn($s) => $s !== ''))
    : [];

if (mb_strlen($fullName) < 2) {
    http_response_code(400);
    echo json_encode(['error' => 'Please enter your full name.']);
    exit;
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(['error' => 'Please enter a valid email address.']);
    exit;
}
if ($projectType === '') {
    http_response_code(400);
    echo json_encode(['error' => 'Please select a project type.']);
    exit;
}
if (count($services) === 0) {
    http_response_code(400);
    echo json_encode(['error' => 'Please select at least one service required.']);
    exit;
}
if (mb_strlen($description) < 15) {
    http_response_code(400);
    echo json_encode(['error' => 'Please provide a brief project description (at least 15 characters).']);
    exit;
}

$referenceId = 'RYZ-' . strtoupper(substr(bin2hex(random_bytes(4)), 0, 6));

$entry = [
    'referenceId' => $referenceId,
    'receivedAt' => gmdate('c'),
    'fullName' => $fullName,
    'email' => $email,
    'company' => $company,
    'website' => $website,
    'projectType' => $projectType,
    'services' => $services,
    'description' => $description,
    'targetAudience' => $targetAudience,
    'goals' => $goals,
    'budgetRange' => $budgetRange,
    'timeline' => $timeline,
    'additionalRequirements' => $additionalRequirements,
    'referralSource' => $referralSource,
];

// Save backup record (protected from public access by .htaccess)
@file_put_contents(__DIR__ . '/enquiries.jsonl', json_encode($entry) . "\n", FILE_APPEND | LOCK_EX);

// Send email notification to Ryzena inbox
$to = 'hello@ryzena.online';
$subject = "New Ryzena Project Enquiry [$referenceId] — $fullName";
$bodyLines = [
    "Reference ID: $referenceId",
    "Name: $fullName",
    "Email: $email",
    "Company: " . ($company ?: '—'),
    "Website: " . ($website ?: '—'),
    "Project Type: $projectType",
    "Services: " . implode(', ', $services),
    "Budget Guidance: " . ($budgetRange ?: '—'),
    "Timeline: " . ($timeline ?: '—'),
    "Target Audience: " . ($targetAudience ?: '—'),
    "Goals: " . ($goals ?: '—'),
    "Referral: " . ($referralSource ?: '—'),
    "Additional Notes: " . ($additionalRequirements ?: '—'),
    "",
    "Project Description:",
    $description,
];
$headers = [
    'From: Ryzena Website <no-reply@ryzena.online>',
    'Reply-To: ' . str_replace(["\r", "\n"], '', $email),
    'Content-Type: text/plain; charset=UTF-8',
];
@mail($to, $subject, implode("\n", $bodyLines), implode("\r\n", $headers));

http_response_code(201);
echo json_encode([
    'ok' => true,
    'referenceId' => $referenceId,
    'message' => 'Your project brief has been received.',
]);
