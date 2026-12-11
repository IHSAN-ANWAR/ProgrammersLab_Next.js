<?php
// CORS support for Next.js local dev (localhost:3000) & same-origin production
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin && preg_match('#^https?://(localhost|127\.0\.0\.1)(:\d+)?$#i', $origin)) {
    header("Access-Control-Allow-Origin: $origin");
    header('Access-Control-Allow-Credentials: true');
}
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

require_once __DIR__ . '/../config.php';

if (session_status() === PHP_SESSION_NONE) {
    session_set_cookie_params([
        'lifetime' => 86400 * 7,
        'path'     => '/',
        'secure'   => isset($_SERVER['HTTPS']),
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    session_start();
}

$action = $_GET['action'] ?? '';
$input  = json_decode(file_get_contents('php://input'), true);
if (!is_array($input)) $input = [];
if (!$action && isset($input['action'])) $action = $input['action'];

define('PORTAL_TOKEN_SECRET', hash('sha256', DB_NAME . '::pl_portal_secret_2026'));

function make_portal_token(array $user): string {
    $payload = base64_encode(json_encode([
        'user' => $user,
        'exp'  => time() + 86400 * 7,
    ]));
    $sig = hash_hmac('sha256', $payload, PORTAL_TOKEN_SECRET);
    return $payload . '.' . $sig;
}

function read_portal_token(): ?array {
    $auth = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
    if (!$auth && function_exists('getallheaders')) {
        $hdrs = getallheaders();
        $auth = $hdrs['Authorization'] ?? $hdrs['authorization'] ?? '';
    }
    if (!preg_match('/^Bearer\s+(.+)$/i', trim($auth), $m)) return null;
    $parts = explode('.', $m[1], 2);
    if (count($parts) !== 2) return null;
    [$payload, $sig] = $parts;
    $expected = hash_hmac('sha256', $payload, PORTAL_TOKEN_SECRET);
    if (!hash_equals($expected, $sig)) return null;
    $data = json_decode(base64_decode($payload), true);
    if (!is_array($data) || ($data['exp'] ?? 0) < time()) return null;
    return $data['user'] ?? null;
}

try {
    $conn = get_db();

    // Ensure portal tables exist on Hostinger/production DB
    $conn->query("CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(120) NOT NULL,
        email VARCHAR(190) NOT NULL UNIQUE,
        password_hash VARCHAR(255) NOT NULL,
        phone VARCHAR(60) DEFAULT '',
        role VARCHAR(32) NOT NULL DEFAULT 'student',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");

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

    if ($action === 'me') {
        $user = $_SESSION['portal_user'] ?? read_portal_token();
        echo json_encode(['ok' => true, 'user' => $user]);
        $conn->close();
        exit;
    }

    if ($action === 'logout') {
        unset($_SESSION['portal_user']);
        echo json_encode(['ok' => true]);
        $conn->close();
        exit;
    }

    if ($action === 'login') {
        $email    = trim($input['email'] ?? '');
        $password = (string)($input['password'] ?? '');

        if (!$email || !$password) {
            http_response_code(400);
            echo json_encode(['ok' => false, 'error' => 'Email and password are required.']);
            exit;
        }

        $stmt = $conn->prepare("SELECT id, name, email, phone, password_hash, role FROM users WHERE email = ? LIMIT 1");
        $stmt->bind_param('s', $email);
        $stmt->execute();
        $user = $stmt->get_result()->fetch_assoc();
        $stmt->close();

        if (!$user || !password_verify($password, $user['password_hash'])) {
            http_response_code(401);
            echo json_encode(['ok' => false, 'error' => 'Invalid email or password.']);
            exit;
        }

        session_regenerate_id(true);
        $safeUser = [
            'id'    => (int)$user['id'],
            'name'  => $user['name'],
            'email' => $user['email'],
            'phone' => $user['phone'] ?? '',
            'role'  => $user['role'] ?? 'student',
        ];
        $_SESSION['portal_user'] = $safeUser;

        echo json_encode(['ok' => true, 'user' => $safeUser, 'token' => make_portal_token($safeUser)]);
        $conn->close();
        exit;
    }

    if ($action === 'register') {
        $name         = trim($input['name'] ?? '');
        $email        = trim($input['email'] ?? '');
        $password     = (string)($input['password'] ?? '');
        $phone        = trim($input['phone'] ?? '');
        $autoEnroll   = !empty($input['autoEnroll']);
        $enrollCourse = trim($input['enrollCourse'] ?? '');
        $batchType    = trim($input['batchType'] ?? 'Morning Batch (On-Campus)');

        if (!$name || !$email || strlen($password) < 4) {
            http_response_code(400);
            echo json_encode(['ok' => false, 'error' => 'Name, valid email, and password (min 4 chars) are required.']);
            exit;
        }

        $chk = $conn->prepare("SELECT id FROM users WHERE email = ? LIMIT 1");
        $chk->bind_param('s', $email);
        $chk->execute();
        if ($chk->get_result()->num_rows > 0) {
            $chk->close();
            http_response_code(409);
            echo json_encode(['ok' => false, 'error' => 'An account with this email already exists. Please login.']);
            exit;
        }
        $chk->close();

        $hash = password_hash($password, PASSWORD_BCRYPT);
        $role = 'student';
        $ins  = $conn->prepare("INSERT INTO users (name, email, password_hash, phone, role) VALUES (?, ?, ?, ?, ?)");
        $ins->bind_param('sssss', $name, $email, $hash, $phone, $role);
        $ins->execute();
        $newId = (int)$conn->insert_id;
        $ins->close();

        // Also sync to site_users so PHP Admin Panel (admin/users.php) shows new registered users
        $siteUserId = null;
        try {
            $suChk = $conn->prepare("SELECT id FROM site_users WHERE email = ? LIMIT 1");
            $suChk->bind_param('s', $email);
            $suChk->execute();
            $suRow = $suChk->get_result()->fetch_assoc();
            $suChk->close();
            if ($suRow) {
                $siteUserId = (int)$suRow['id'];
            } else {
                $suIns = $conn->prepare("INSERT INTO site_users (full_name, email, phone, password_hash, is_verified) VALUES (?, ?, ?, ?, 1)");
                $phShort = substr($phone, 0, 20);
                $suIns->bind_param('ssss', $name, $email, $phShort, $hash);
                $suIns->execute();
                $siteUserId = (int)$conn->insert_id;
                $suIns->close();
            }
        } catch (Throwable $e) {
            // Do not fail registration if secondary sync fails
        }

        if ($autoEnroll && $enrollCourse) {
            $enr = $conn->prepare("INSERT INTO enrollments (student_name, user_email, student_phone, course_title, batch_type, campus_mode, status, fee_status) VALUES (?, ?, ?, ?, ?, 'Chandni Chowk, Rawalpindi', 'Pending', 'Unpaid')");
            $enr->bind_param('sssss', $name, $email, $phone, $enrollCourse, $batchType);
            $enr->execute();
            $enr->close();

            try {
                $eIns = $conn->prepare("INSERT INTO enroll (user_id, full_name, email, phone, course_interest, study_mode, enrollment_status, added_by) VALUES (?, ?, ?, ?, ?, ?, 'pending', 'online')");
                $phShort = substr($phone, 0, 20);
                $smShort = substr($batchType, 0, 50);
                $eIns->bind_param('isssss', $siteUserId, $name, $email, $phShort, $enrollCourse, $smShort);
                $eIns->execute();
                $eIns->close();
            } catch (Throwable $e) {}
        }

        session_regenerate_id(true);
        $safeUser = [
            'id'    => $newId,
            'name'  => $name,
            'email' => $email,
            'phone' => $phone,
            'role'  => $role,
        ];
        $_SESSION['portal_user'] = $safeUser;

        http_response_code(201);
        echo json_encode(['ok' => true, 'user' => $safeUser, 'token' => make_portal_token($safeUser)]);
        $conn->close();
        exit;
    }

    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Unknown action.']);
    $conn->close();
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => $e->getMessage()]);
}
