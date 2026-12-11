<?php
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin && preg_match('#^https?://(localhost|127\.0\.0\.1)(:\d+)?$#i', $origin)) {
    header("Access-Control-Allow-Origin: $origin");
    header('Access-Control-Allow-Credentials: true');
}
header('Access-Control-Allow-Methods: GET, POST, PATCH, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

require_once __DIR__ . '/../config.php';

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

$user = $_SESSION['portal_user'] ?? null;
if (!$user) {
    $auth = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
    if (!$auth && function_exists('getallheaders')) {
        $hdrs = getallheaders();
        $auth = $hdrs['Authorization'] ?? $hdrs['authorization'] ?? '';
    }
    if (preg_match('/^Bearer\s+(.+)$/i', trim($auth), $m)) {
        $parts = explode('.', $m[1], 2);
        if (count($parts) === 2) {
            $secret = hash('sha256', DB_NAME . '::pl_portal_secret_2026');
            if (hash_equals(hash_hmac('sha256', $parts[0], $secret), $parts[1])) {
                $data = json_decode(base64_decode($parts[0]), true);
                if (is_array($data) && ($data['exp'] ?? 0) >= time()) {
                    $user = $data['user'] ?? null;
                }
            }
        }
    }
}
if (!$user) {
    http_response_code(401);
    echo json_encode(['ok' => false, 'error' => 'Not signed in.', 'enrollments' => []]);
    exit;
}

try {
    $conn   = get_db();
    $conn->query("CREATE TABLE IF NOT EXISTS enrollments (
        id INT AUTO_INCREMENT PRIMARY KEY,
        student_name VARCHAR(150) NOT NULL,
        user_email VARCHAR(190) NOT NULL,
        student_phone VARCHAR(60) DEFAULT '',
        course_title VARCHAR(190) NOT NULL,
        batch_type VARCHAR(120) NOT NULL DEFAULT 'Morning Batch (On-Campus)',
        campus_mode VARCHAR(120) NOT NULL DEFAULT 'Chandni Chowk, Rawalpindi',
        status VARCHAR(40) NOT NULL DEFAULT 'Pending',
        fee_status VARCHAR(40) NOT NULL DEFAULT 'Unpaid',
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
    $method = $_SERVER['REQUEST_METHOD'];

    if ($method === 'GET') {
        if (($user['role'] ?? 'student') === 'admin') {
            $res = $conn->query("SELECT * FROM enrollments ORDER BY id DESC");
            $rows = $res ? $res->fetch_all(MYSQLI_ASSOC) : [];
        } else {
            $stmt = $conn->prepare("SELECT * FROM enrollments WHERE user_email = ? ORDER BY id DESC");
            $stmt->bind_param('s', $user['email']);
            $stmt->execute();
            $rows = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
            $stmt->close();
        }
        echo json_encode(['ok' => true, 'enrollments' => $rows]);
        $conn->close();
        exit;
    }

    $input = json_decode(file_get_contents('php://input'), true) ?: [];

    if ($method === 'POST') {
        $studentName  = trim($input['studentName'] ?? $user['name']);
        $studentPhone = trim($input['studentPhone'] ?? $user['phone'] ?? '');
        $courseTitle  = trim($input['courseTitle'] ?? '');
        $batchType    = trim($input['studyMode'] ?? $input['batchType'] ?? 'Morning Batch (On-Campus)');
        $notes        = trim($input['notes'] ?? '');

        if (!$courseTitle) {
            http_response_code(400);
            echo json_encode(['ok' => false, 'error' => 'Course is required.']);
            exit;
        }

        // ── Check for duplicate enrollment (same user + course + pending/approved status)
        $checkStmt = $conn->prepare(
            "SELECT id, status FROM enrollments 
             WHERE user_email = ? AND course_title = ? 
             AND status IN ('Pending', 'Approved', 'In Progress') 
             LIMIT 1"
        );
        $checkStmt->bind_param('ss', $user['email'], $courseTitle);
        $checkStmt->execute();
        $existing = $checkStmt->get_result()->fetch_assoc();
        $checkStmt->close();
        
        if ($existing) {
            http_response_code(409); // Conflict
            echo json_encode([
                'ok' => false, 
                'error' => 'You have already enrolled in this course. Status: ' . $existing['status'],
                'duplicate' => true,
                'existingId' => $existing['id']
            ]);
            $conn->close();
            exit;
        }

        $stmt = $conn->prepare("INSERT INTO enrollments (student_name, user_email, student_phone, course_title, batch_type, campus_mode, status, fee_status, notes) VALUES (?, ?, ?, ?, ?, 'Chandni Chowk, Rawalpindi', 'Pending', 'Unpaid', ?)");
        $stmt->bind_param('ssssss', $studentName, $user['email'], $studentPhone, $courseTitle, $batchType, $notes);
        $stmt->execute();
        $id = (int)$conn->insert_id;
        $stmt->close();

        // Also sync to `enroll` table so PHP Admin Panel (admin/enrollments.php) displays it
        try {
            $siteUserId = null;
            $su = $conn->prepare("SELECT id FROM site_users WHERE email = ? LIMIT 1");
            $su->bind_param('s', $user['email']);
            $su->execute();
            $suRow = $su->get_result()->fetch_assoc();
            $su->close();
            if ($suRow) $siteUserId = (int)$suRow['id'];

            $phShort = substr($studentPhone, 0, 20);
            $smShort = substr($batchType, 0, 50);
            $eIns = $conn->prepare("INSERT INTO enroll (user_id, full_name, email, phone, course_interest, study_mode, notes, enrollment_status, added_by) VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', 'online')");
            $eIns->bind_param('issssss', $siteUserId, $studentName, $user['email'], $phShort, $courseTitle, $smShort, $notes);
            $eIns->execute();
            $eIns->close();
        } catch (Throwable $e) {
            // Do not fail primary enrollment if secondary sync fails
        }

        $row = $conn->query("SELECT * FROM enrollments WHERE id = $id")->fetch_assoc();
        http_response_code(201);
        echo json_encode(['ok' => true, 'enrollment' => $row]);
        $conn->close();
        exit;
    }

    if (($user['role'] ?? 'student') !== 'admin') {
        http_response_code(403);
        echo json_encode(['ok' => false, 'error' => 'Admin access required.']);
        exit;
    }

    if ($method === 'PATCH') {
        $id = (int)($input['id'] ?? 0);
        if (!$id) { echo json_encode(['ok' => false, 'error' => 'ID required']); exit; }
        if (isset($input['status'])) {
            $s = $conn->prepare("UPDATE enrollments SET status = ? WHERE id = ?");
            $s->bind_param('si', $input['status'], $id);
            $s->execute();
            $s->close();
        }
        if (isset($input['fee_status'])) {
            $s = $conn->prepare("UPDATE enrollments SET fee_status = ? WHERE id = ?");
            $s->bind_param('si', $input['fee_status'], $id);
            $s->execute();
            $s->close();
        }
        $row = $conn->query("SELECT * FROM enrollments WHERE id = $id")->fetch_assoc();
        echo json_encode(['ok' => true, 'enrollment' => $row]);
        $conn->close();
        exit;
    }

    if ($method === 'DELETE') {
        $id = (int)($_GET['id'] ?? 0);
        if (!$id) { echo json_encode(['ok' => false, 'error' => 'ID required']); exit; }
        $s = $conn->prepare("DELETE FROM enrollments WHERE id = ?");
        $s->bind_param('i', $id);
        $s->execute();
        $s->close();
        echo json_encode(['ok' => true]);
        $conn->close();
        exit;
    }
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => $e->getMessage()]);
}
