<?php
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin && preg_match('#^https?://(localhost|127\.0\.0\.1)(:\d+)?$#i', $origin)) {
    header("Access-Control-Allow-Origin: $origin");
    header('Access-Control-Allow-Credentials: true');
}
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'Method not allowed.']);
    exit;
}

require_once __DIR__ . '/../config.php';

try {
    $input      = json_decode(file_get_contents('php://input'), true) ?: [];
    $name       = trim($input['name'] ?? '');
    $rawContact = trim($input['email'] ?? '');
    $company    = trim($input['company'] ?? '');
    $phoneInput = trim($input['phone'] ?? '');
    $message    = trim($input['message'] ?? '');
    $services   = is_array($input['services'] ?? null) ? $input['services'] : [];
    $source     = trim($input['source'] ?? 'website');

    // ── BACKEND VALIDATION (Never trust frontend) ──────────────────
    
    // 1. Required fields
    if (!$name || !$rawContact || !$message) {
        http_response_code(400);
        echo json_encode(['ok' => false, 'error' => 'Name, email/WhatsApp, and message are required.']);
        exit;
    }

    // 2. Name validation (2-60 chars, letters/spaces/dots/hyphens only)
    if (mb_strlen($name) < 2 || mb_strlen($name) > 60) {
        http_response_code(400);
        echo json_encode(['ok' => false, 'error' => 'Name must be between 2 and 60 characters.']);
        exit;
    }
    if (!preg_match('/^[\p{L}\s.\-\']{2,60}$/u', $name)) {
        http_response_code(400);
        echo json_encode(['ok' => false, 'error' => 'Name contains invalid characters. Only letters, spaces, dots, and hyphens allowed.']);
        exit;
    }

    // 3. Email OR Phone validation
    $isValidEmail = filter_var($rawContact, FILTER_VALIDATE_EMAIL);
    $isValidPhone = preg_match('/^(\+?92|0)?[0-9\s\-().]{9,15}$/', $rawContact);
    
    if (!$isValidEmail && !$isValidPhone) {
        http_response_code(400);
        echo json_encode(['ok' => false, 'error' => 'Please provide a valid email address or phone number.']);
        exit;
    }

    // 4. Company validation (optional, max 80 chars)
    if ($company && mb_strlen($company) > 80) {
        http_response_code(400);
        echo json_encode(['ok' => false, 'error' => 'Company name must be under 80 characters.']);
        exit;
    }
    if ($company && !preg_match('/^[\p{L}0-9\s&.,\-\'()]{0,80}$/u', $company)) {
        http_response_code(400);
        echo json_encode(['ok' => false, 'error' => 'Company name contains invalid characters.']);
        exit;
    }

    // 5. Message validation (20-1000 chars, no script injection)
    if (mb_strlen($message) < 20 || mb_strlen($message) > 1000) {
        http_response_code(400);
        echo json_encode(['ok' => false, 'error' => 'Message must be between 20 and 1000 characters.']);
        exit;
    }
    if (preg_match('/<script|javascript:|on\w+\s*=/i', $message)) {
        http_response_code(400);
        echo json_encode(['ok' => false, 'error' => 'Message contains invalid characters or patterns.']);
        exit;
    }

    // 6. Services validation (array of strings, max 10 items)
    if (count($services) > 10) {
        http_response_code(400);
        echo json_encode(['ok' => false, 'error' => 'Maximum 10 services can be selected.']);
        exit;
    }
    foreach ($services as $svc) {
        if (!is_string($svc) || mb_strlen($svc) > 100) {
            http_response_code(400);
            echo json_encode(['ok' => false, 'error' => 'Invalid service data.']);
            exit;
        }
    }

    $conn = get_db();

    $isPhoneOnly  = $isValidPhone && !$isValidEmail;
    $contactEmail = $isPhoneOnly ? (filter_var($phoneInput, FILTER_VALIDATE_EMAIL) ? $phoneInput : '-') : $rawContact;
    $contactPhone = $isPhoneOnly ? $rawContact : ($phoneInput ?: '-');

    $parts = [];
    if (!empty($services)) $parts[] = implode(', ', array_slice($services, 0, 5)); // Max 5 services in subject
    if ($company) $parts[] = mb_substr($company, 0, 50);
    if (empty($parts)) $parts[] = "Website Inquiry ($source)";
    $subject = mb_substr(implode(' · ', $parts), 0, 500);

    // Sanitize for database (even though we use prepared statements)
    $nameClean  = mb_substr($name, 0, 60);
    $emailClean = mb_substr($contactEmail, 0, 190);
    $phoneClean = mb_substr($contactPhone, 0, 20);
    $messageClean = mb_substr($message, 0, 1000);

    $stmt = $conn->prepare("INSERT INTO contact (name, email, phone, subject, message) VALUES (?, ?, ?, ?, ?)");
    $stmt->bind_param('sssss', $nameClean, $emailClean, $phoneClean, $subject, $messageClean);
    $stmt->execute();
    $id = (int)$conn->insert_id;
    $stmt->close();

    // Also sync to contact_leads if table exists
    try {
        $chk = $conn->query("SHOW TABLES LIKE 'contact_leads'");
        if ($chk && $chk->num_rows > 0) {
            $storedContact = $company ? "$rawContact ($company)" : $rawContact;
            $svcJson = json_encode($services);
            $c = $conn->prepare("INSERT INTO contact_leads (name, email, services_json, message, source, status) VALUES (?, ?, ?, ?, ?, 'New')");
            $c->bind_param('sssss', $nameShort, $storedContact, $svcJson, $message, $source);
            $c->execute();
            $c->close();
        }
    } catch (Throwable $e) {}

    http_response_code(201);
    echo json_encode(['ok' => true, 'id' => $id]);
    $conn->close();
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => $e->getMessage()]);
}
