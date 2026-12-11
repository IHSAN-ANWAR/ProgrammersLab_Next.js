<?php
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
    session_start();
}

function get_portal_user(): ?array {
    if (!empty($_SESSION['portal_user'])) return $_SESSION['portal_user'];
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
                    return $data['user'] ?? null;
                }
            }
        }
    }
    return null;
}

try {
    $conn   = get_db();
    $method = $_SERVER['REQUEST_METHOD'];

    if ($method === 'GET') {
        $type = $_GET['type'] ?? '';
        if ($type === 'jobs') {
            $res  = $conn->query("SELECT * FROM job_openings WHERE is_active = 1 ORDER BY sort_order ASC, id DESC");
            $jobs = $res ? $res->fetch_all(MYSQLI_ASSOC) : [];
            echo json_encode(['ok' => true, 'jobs' => $jobs]);
            $conn->close();
            exit;
        }

        $user = get_portal_user();
        if (!$user) {
            echo json_encode(['ok' => true, 'applications' => []]);
            $conn->close();
            exit;
        }
        $stmt = $conn->prepare("SELECT * FROM job_applications WHERE email = ? ORDER BY id DESC");
        $stmt->bind_param('s', $user['email']);
        $stmt->execute();
        $apps = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
        $stmt->close();
        echo json_encode(['ok' => true, 'applications' => $apps]);
        $conn->close();
        exit;
    }

    if ($method === 'POST') {
        $isMultipart = strpos($_SERVER['CONTENT_TYPE'] ?? '', 'multipart/form-data') !== false || !empty($_POST);
        $input = $isMultipart ? $_POST : (json_decode(file_get_contents('php://input'), true) ?: []);

        $name       = trim($input['fullName'] ?? $input['full_name'] ?? $input['name'] ?? '');
        $father     = trim($input['fatherName'] ?? $input['father_name'] ?? '');
        $emailRaw   = trim($input['email'] ?? '');
        $phoneInput = trim($input['phone'] ?? '');
        $city       = trim($input['city'] ?? '');
        $gender     = trim($input['gender'] ?? '');
        $position   = trim($input['position'] ?? $input['role'] ?? $input['role_applied'] ?? '');
        $jobType    = trim($input['jobType'] ?? $input['job_type'] ?? '');
        $salary     = trim($input['expectedSalary'] ?? $input['expected_salary'] ?? '');
        $degree     = trim($input['degree'] ?? 'N/A');
        $fieldStudy = trim($input['fieldOfStudy'] ?? $input['field_of_study'] ?? '');
        $institute  = trim($input['institute'] ?? '');
        $gradYear   = trim($input['graduationYear'] ?? $input['graduation_year'] ?? '');
        $experience = trim($input['experience'] ?? '');
        $lastTitle  = trim($input['lastJobTitle'] ?? $input['last_job_title'] ?? '');
        $skills     = trim($input['skills'] ?? '');
        $prevExp    = trim($input['previousExperience'] ?? $input['previous_experience'] ?? '');
        $portfolio  = trim($input['portfolioUrl'] ?? $input['portfolio_url'] ?? $input['portfolio'] ?? '');
        $cover      = trim($input['coverLetter'] ?? $input['cover_letter'] ?? $input['coverNote'] ?? $input['cover_note'] ?? '');

        // ── BACKEND VALIDATION ─────────────────────────────────────────
        
        // 1. Required fields
        if (!$name || !$emailRaw || !$position) {
            http_response_code(400);
            echo json_encode(['ok' => false, 'error' => 'Name, email/phone, and position are required.']);
            exit;
        }

        // 2. Name validation (2-100 chars)
        if (mb_strlen($name) < 2 || mb_strlen($name) > 100) {
            http_response_code(400);
            echo json_encode(['ok' => false, 'error' => 'Full name must be between 2 and 100 characters.']);
            exit;
        }
        if (!preg_match('/^[\p{L}\s.\-\']{2,100}$/u', $name)) {
            http_response_code(400);
            echo json_encode(['ok' => false, 'error' => 'Name contains invalid characters.']);
            exit;
        }

        // 3. Email OR Phone validation
        $isValidEmail = filter_var($emailRaw, FILTER_VALIDATE_EMAIL);
        $isValidPhone = preg_match('/^(\+?92|0)?[0-9\s\-().]{9,15}$/', $emailRaw);
        
        if (!$isValidEmail && !$isValidPhone) {
            http_response_code(400);
            echo json_encode(['ok' => false, 'error' => 'Please provide a valid email address or phone number.']);
            exit;
        }

        // 4. Position validation (3-150 chars)
        if (mb_strlen($position) < 3 || mb_strlen($position) > 150) {
            http_response_code(400);
            echo json_encode(['ok' => false, 'error' => 'Position must be between 3 and 150 characters.']);
            exit;
        }

        // 5. Father name validation (optional, max 100)
        if ($father && (mb_strlen($father) < 2 || mb_strlen($father) > 100)) {
            http_response_code(400);
            echo json_encode(['ok' => false, 'error' => 'Father name must be between 2 and 100 characters.']);
            exit;
        }

        // 6. City validation (optional, max 100)
        if ($city && mb_strlen($city) > 100) {
            http_response_code(400);
            echo json_encode(['ok' => false, 'error' => 'City name must be under 100 characters.']);
            exit;
        }

        // 7. Gender validation
        if ($gender && !in_array(strtolower($gender), ['male', 'female', 'other', 'prefer not to say'])) {
            http_response_code(400);
            echo json_encode(['ok' => false, 'error' => 'Invalid gender value.']);
            exit;
        }

        // 8. Portfolio URL validation (optional)
        if ($portfolio && !filter_var($portfolio, FILTER_VALIDATE_URL)) {
            http_response_code(400);
            echo json_encode(['ok' => false, 'error' => 'Invalid portfolio URL format.']);
            exit;
        }

        // 9. Skills validation (max 500 chars)
        if ($skills && mb_strlen($skills) > 500) {
            http_response_code(400);
            echo json_encode(['ok' => false, 'error' => 'Skills must be under 500 characters.']);
            exit;
        }

        // 10. Cover letter validation (max 2000 chars, no script injection)
        if ($cover && mb_strlen($cover) > 2000) {
            http_response_code(400);
            echo json_encode(['ok' => false, 'error' => 'Cover letter must be under 2000 characters.']);
            exit;
        }
        if ($cover && preg_match('/<script|javascript:|on\w+\s*=/i', $cover)) {
            http_response_code(400);
            echo json_encode(['ok' => false, 'error' => 'Cover letter contains invalid characters or patterns.']);
            exit;
        }

        // Handle optional resume upload
        $resumePath = '';
        if (isset($_FILES['resume']) && $_FILES['resume']['error'] === UPLOAD_ERR_OK) {
            $file = $_FILES['resume'];
            
            // Validate file size (max 5MB)
            if ($file['size'] > 5 * 1024 * 1024) {
                http_response_code(400);
                echo json_encode(['ok' => false, 'error' => 'Resume file size must be under 5MB.']);
                exit;
            }
            
            // Validate file extension
            $ext = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
            if (!in_array($ext, ['pdf', 'doc', 'docx'], true)) {
                http_response_code(400);
                echo json_encode(['ok' => false, 'error' => 'Resume must be PDF, DOC, or DOCX format.']);
                exit;
            }
            
            // Validate MIME type
            $finfo = finfo_open(FILEINFO_MIME_TYPE);
            $mimeType = finfo_file($finfo, $file['tmp_name']);
            finfo_close($finfo);
            
            $allowedMimes = [
                'application/pdf',
                'application/msword',
                'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
            ];
            
            if (!in_array($mimeType, $allowedMimes)) {
                http_response_code(400);
                echo json_encode(['ok' => false, 'error' => 'Invalid resume file type.']);
                exit;
            }
            
            // Save file
            if (!is_dir(UPLOAD_DIR)) @mkdir(UPLOAD_DIR, 0755, true);
            @chmod(UPLOAD_DIR, 0755);
            $fname = 'resume_' . bin2hex(random_bytes(8)) . '.' . $ext;
            if (move_uploaded_file($file['tmp_name'], UPLOAD_DIR . $fname)) {
                @chmod(UPLOAD_DIR . $fname, 0644);
                $resumePath = $fname;
            }
        }

        $isPhoneOnly = preg_match('/^[0-9+\-\s().]{7,20}$/', $emailRaw) && strpos($emailRaw, '@') === false;
        $appEmail = $isPhoneOnly ? '-' : substr($emailRaw, 0, 255);
        $appPhone = $isPhoneOnly ? substr($emailRaw, 0, 20) : substr($phoneInput ?: '-', 0, 20);
        $posShort = substr($position, 0, 255);
        $degShort = substr($degree, 0, 100);
        $expShort = substr($experience, 0, 50);
        $porShort = substr($portfolio, 0, 500);

        $stmt = $conn->prepare("INSERT INTO job_applications (full_name, father_name, email, phone, city, gender, position, job_type, expected_salary, degree, field_of_study, institute, graduation_year, experience, last_job_title, skills, previous_experience, cover_letter, portfolio_url, resume_path, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new')");
        $stmt->bind_param('ssssssssssssssssssss', $name, $father, $appEmail, $appPhone, $city, $gender, $posShort, $jobType, $salary, $degShort, $fieldStudy, $institute, $gradYear, $expShort, $lastTitle, $skills, $prevExp, $cover, $porShort, $resumePath);
        $stmt->execute();
        $id = (int)$conn->insert_id;
        $stmt->close();

        // Also sync to career_applications if table exists
        try {
            $chk = $conn->query("SHOW TABLES LIKE 'career_applications'");
            if ($chk && $chk->num_rows > 0) {
                $c = $conn->prepare("INSERT INTO career_applications (name, email, phone, role_applied, portfolio_url, experience, cover_note, status) VALUES (?, ?, ?, ?, ?, ?, ?, 'New')");
                $c->bind_param('sssssss', $name, $emailRaw, $appPhone, $posShort, $porShort, $expShort, $cover);
                $c->execute();
                $c->close();
            }
        } catch (Throwable $e) {}

        http_response_code(201);
        echo json_encode(['ok' => true, 'id' => $id]);
        $conn->close();
        exit;
    }

    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'Method not allowed.']);
    $conn->close();
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => $e->getMessage()]);
}
