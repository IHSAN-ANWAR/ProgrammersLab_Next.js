<?php
// ============================================================
// Central Configuration File
// Auto-detects local (XAMPP) vs live (Hostinger) environment.
// ============================================================

// ============================================================
// AUTO ENVIRONMENT DETECTION
// localhost / 127.0.0.1 / .local = development
// Everything else = production (Hostinger)
// ============================================================
$_host = $_SERVER['HTTP_HOST'] ?? $_SERVER['SERVER_NAME'] ?? 'localhost';
$_is_local = (
    $_host === 'localhost' ||
    str_starts_with($_host, '127.') ||
    str_ends_with($_host, '.local') ||
    str_ends_with($_host, '.test') ||
    php_uname('n') === 'localhost'
);

define('APP_ENV', $_is_local ? 'development' : 'production');

// ============================================================
// DATABASE CONFIG — local vs live
// Reads from environment variables first (server-level config),
// falls back to hardcoded values for compatibility.
// ============================================================
if (APP_ENV === 'development') {
    define('DB_HOST', getenv('DB_HOST') ?: 'localhost');
    define('DB_USER', getenv('DB_USER') ?: 'root');
    define('DB_PASS', getenv('DB_PASS') ?: '');
    define('DB_NAME', getenv('DB_NAME') ?: 'programmerslab_db');
} else {
    // PRODUCTION: MUST use environment variables (set in cPanel/Hostinger)
    $db_host = getenv('DB_HOST');
    $db_user = getenv('DB_USER');
    $db_pass = getenv('DB_PASS');
    $db_name = getenv('DB_NAME');
    
    // Fail fast if credentials missing (security: never use hardcoded fallback)
    if (!$db_host || !$db_user || !$db_pass || !$db_name) {
        error_log('CRITICAL: Missing production database credentials. Set DB_HOST, DB_USER, DB_PASS, DB_NAME in server environment variables.');
        http_response_code(500);
        die(json_encode(['success' => false, 'message' => 'Server configuration error. Please contact administrator.']));
    }
    
    define('DB_HOST', $db_host);
    define('DB_USER', $db_user);
    define('DB_PASS', $db_pass);
    define('DB_NAME', $db_name);
}

// --- Session ---
define('SESSION_TIMEOUT', 1800); // 30 minutes in seconds

// --- File Uploads ---
define('UPLOAD_DIR', __DIR__ . '/uploads/');
define('MAX_FILE_SIZE', 5 * 1024 * 1024); // 5MB
define('ALLOWED_MIME_TYPES', [
    'image/jpeg',
    'image/png',
    'image/gif',
    'application/pdf',
]);

// --- Rate Limiting ---
define('MAX_LOGIN_ATTEMPTS', 5);
define('LOCKOUT_TIME', 900); // 15 minutes in seconds

// --- Error Handling ---
if (APP_ENV === 'production') {
    ini_set('display_errors', 0);
    ini_set('log_errors', 1);
    ini_set('error_log', sys_get_temp_dir() . '/pl_error.log');
    error_reporting(E_ALL);
} else {
    // Local pe errors screen pe dikhao
    ini_set('display_errors', 1);
    error_reporting(E_ALL);
}

// ============================================================
// Database Connection Helper
// Returns a mysqli connection or dies with a safe message.
// ============================================================
function get_db(): mysqli {
    $conn = new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME);
    if ($conn->connect_error) {
        if (APP_ENV === 'production') {
            error_log('DB connection failed: ' . $conn->connect_error);
            http_response_code(500);
            die(json_encode(['success' => false, 'message' => 'Service unavailable. Please try again later.']));
        }
        die('Connection failed: ' . $conn->connect_error);
    }
    $conn->set_charset('utf8mb4');
    return $conn;
}

// ============================================================
// Security Headers
// Call send_security_headers() at the top of every page.
// ============================================================
function send_security_headers(): void {
    header("Cache-Control: no-store, no-cache, must-revalidate, max-age=0");
    header("Pragma: no-cache");
    header("X-LiteSpeed-Cache-Control: no-cache");
    header("X-Frame-Options: DENY");
    header("X-Content-Type-Options: nosniff");
    header("X-XSS-Protection: 1; mode=block");
    header("Referrer-Policy: strict-origin-when-cross-origin");
    header("Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net https://cdnjs.cloudflare.com https://www.googletagmanager.com; style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net https://cdnjs.cloudflare.com https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com https://cdnjs.cloudflare.com; img-src 'self' data: https:; connect-src 'self'; frame-ancestors 'none';");
}

// ============================================================
// CSRF Token Helpers
// ============================================================
function csrf_token(): string {
    if (session_status() === PHP_SESSION_NONE) session_start();
    if (empty($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf_token'];
}

function csrf_verify(): void {
    $token = $_POST['csrf_token'] ?? $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
    if (!hash_equals($_SESSION['csrf_token'] ?? '', $token)) {
        http_response_code(403);
        die(json_encode(['success' => false, 'message' => 'Invalid CSRF token.']));
    }
}

// ============================================================
// Session Auth Helpers
// ============================================================
function session_init(): void {
    if (session_status() === PHP_SESSION_NONE) {
        $isHttps = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
            || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https')
            || ((int)($_SERVER['SERVER_PORT'] ?? 0) === 443);
        session_set_cookie_params([
            'lifetime' => 0,
            'path'     => '/',
            'secure'   => $isHttps,
            'httponly' => true,
            'samesite' => 'Lax',
        ]);
        session_start();
    }
}

function check_session_timeout(): void {
    if (isset($_SESSION['last_activity']) && (time() - $_SESSION['last_activity']) > SESSION_TIMEOUT) {
        session_unset();
        session_destroy();
        header('Location: login.php?timeout=1');
        exit();
    }
    $_SESSION['last_activity'] = time();
}

function check_session_fingerprint(): void {
    $fingerprint = hash('sha256', ($_SERVER['HTTP_USER_AGENT'] ?? '') . ($_SERVER['REMOTE_ADDR'] ?? ''));
    if (isset($_SESSION['fingerprint']) && !hash_equals($_SESSION['fingerprint'], $fingerprint)) {
        session_unset();
        session_destroy();
        header('Location: login.php?hijack=1');
        exit();
    }
    $_SESSION['fingerprint'] = $fingerprint;
}

function require_admin(): void {
    session_init();
    if (!isset($_SESSION['admin_logged_in'])) {
        header('Location: login.php');
        exit();
    }
    check_session_timeout();
    check_session_fingerprint();
}

// ============================================================
// Activity Logger
// ============================================================
function log_activity(mysqli $conn, string $action, string $details = ''): void {
    $ip    = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
    $ua    = $_SERVER['HTTP_USER_AGENT'] ?? 'unknown';
    $admin = $_SESSION['admin_username'] ?? 'unknown';
    $stmt  = $conn->prepare(
        "INSERT INTO admin_logs (admin_username, action, details, ip_address, user_agent) VALUES (?, ?, ?, ?, ?)"
    );
    if ($stmt) {
        $stmt->bind_param('sssss', $admin, $action, $details, $ip, $ua);
        $stmt->execute();
        $stmt->close();
    }
}

// ============================================================
// Input Validation Helpers
// ============================================================
function validate_email(string $email): bool {
    return filter_var($email, FILTER_VALIDATE_EMAIL) !== false;
}

function validate_phone(string $phone): bool {
    return (bool) preg_match('/^[0-9\+\-\s\(\)]{7,20}$/', $phone);
}

function h(?string $str): string {
    return htmlspecialchars($str ?? '', ENT_QUOTES, 'UTF-8');
}

// ============================================================
// Secure Image Upload Handler
// ============================================================
/**
 * Validates and securely saves an uploaded image file
 * 
 * @param array $fileData $_FILES array element (e.g., $_FILES['image'])
 * @param string $prefix Filename prefix (e.g., 'course_', 'portfolio_')
 * @param int $maxSizeMB Maximum file size in megabytes (default: 5)
 * @return array ['success' => bool, 'filename' => string, 'error' => string]
 */
function secure_image_upload(array $fileData, string $prefix = 'img_', int $maxSizeMB = 5): array {
    // Check for upload errors
    if ($fileData['error'] !== UPLOAD_ERR_OK) {
        return ['success' => false, 'filename' => '', 'error' => 'Upload failed (error code ' . $fileData['error'] . ')'];
    }
    
    $allowed = [
        'image/jpeg' => 'jpg',
        'image/png' => 'png',
        'image/gif' => 'gif',
        'image/webp' => 'webp'
    ];
    
    // LAYER 1: MIME Type Check
    $mime = '';
    if (class_exists('finfo')) {
        $finfo = new finfo(FILEINFO_MIME_TYPE);
        $mime = $finfo->file($fileData['tmp_name']);
    } elseif (function_exists('getimagesize')) {
        $info = @getimagesize($fileData['tmp_name']);
        $mime = $info['mime'] ?? '';
    }
    
    if (!isset($allowed[$mime])) {
        return ['success' => false, 'filename' => '', 'error' => 'Invalid image type. Use JPG, PNG, GIF or WebP'];
    }
    
    // LAYER 2: File Size Check
    $maxSize = $maxSizeMB * 1024 * 1024;
    if ($fileData['size'] > $maxSize) {
        return ['success' => false, 'filename' => '', 'error' => "Image too large. Max {$maxSizeMB}MB"];
    }
    if ($fileData['size'] < 100) {
        return ['success' => false, 'filename' => '', 'error' => 'File too small to be valid image'];
    }
    
    // LAYER 3: Image Content Validation
    $imageInfo = @getimagesize($fileData['tmp_name']);
    if ($imageInfo === false) {
        return ['success' => false, 'filename' => '', 'error' => 'File is not a valid image'];
    }
    
    list($width, $height) = $imageInfo;
    if ($width < 10 || $height < 10 || $width > 10000 || $height > 10000) {
        return ['success' => false, 'filename' => '', 'error' => 'Invalid image dimensions'];
    }
    
    // LAYER 4: Re-encode Image (Removes Malicious Code)
    $reEncodedPath = $fileData['tmp_name'] . '_clean';
    $reEncodeSuccess = false;
    
    switch ($mime) {
        case 'image/jpeg':
            $img = @imagecreatefromjpeg($fileData['tmp_name']);
            if ($img) {
                $reEncodeSuccess = @imagejpeg($img, $reEncodedPath, 90);
                @imagedestroy($img);
            }
            break;
        case 'image/png':
            $img = @imagecreatefrompng($fileData['tmp_name']);
            if ($img) {
                @imagesavealpha($img, true);
                $reEncodeSuccess = @imagepng($img, $reEncodedPath, 9);
                @imagedestroy($img);
            }
            break;
        case 'image/gif':
            $img = @imagecreatefromgif($fileData['tmp_name']);
            if ($img) {
                $reEncodeSuccess = @imagegif($img, $reEncodedPath);
                @imagedestroy($img);
            }
            break;
        case 'image/webp':
            if (function_exists('imagecreatefromwebp')) {
                $img = @imagecreatefromwebp($fileData['tmp_name']);
                if ($img) {
                    $reEncodeSuccess = @imagewebp($img, $reEncodedPath, 90);
                    @imagedestroy($img);
                }
            }
            break;
    }
    
    if (!$reEncodeSuccess || !file_exists($reEncodedPath)) {
        return ['success' => false, 'filename' => '', 'error' => 'Image validation failed. File may be corrupted'];
    }
    
    // Replace original with cleaned version
    @unlink($fileData['tmp_name']);
    rename($reEncodedPath, $fileData['tmp_name']);
    
    // LAYER 5: Save with Secure Filename
    if (!is_dir(UPLOAD_DIR)) @mkdir(UPLOAD_DIR, 0755, true);
    @chmod(UPLOAD_DIR, 0755);
    
    $filename = $prefix . bin2hex(random_bytes(16)) . '.' . $allowed[$mime];
    $dest = UPLOAD_DIR . $filename;
    
    if (!move_uploaded_file($fileData['tmp_name'], $dest)) {
        return ['success' => false, 'filename' => '', 'error' => 'Could not save file. Check permissions'];
    }
    
    @chmod($dest, 0644);
    
    // LAYER 6: Ensure .htaccess Protection
    $htaccessPath = UPLOAD_DIR . '.htaccess';
    if (!file_exists($htaccessPath)) {
        $htaccessContent = "# Prevent PHP execution in uploads\n";
        $htaccessContent .= "php_flag engine off\n";
        $htaccessContent .= "<FilesMatch \"\\.(?i:php|php3|php4|php5|phtml|pl|py|jsp|asp|sh|cgi)$\">\n";
        $htaccessContent .= "    Order allow,deny\n";
        $htaccessContent .= "    Deny from all\n";
        $htaccessContent .= "</FilesMatch>\n";
        @file_put_contents($htaccessPath, $htaccessContent);
        @chmod($htaccessPath, 0644);
    }
    
    return ['success' => true, 'filename' => $filename, 'error' => ''];
}

