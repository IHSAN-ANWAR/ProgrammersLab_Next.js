<?php
/**
 * Admin — Upload Certificate PDF for a student
 * POST: id (enrollment id), csrf_token, certificate (PDF file)
 * Returns: JSON
 */
header('Content-Type: application/json');
require_once __DIR__ . '/../config.php';
send_security_headers();
require_admin();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed.']);
    exit;
}

// CSRF
csrf_verify();

$id = (int)($_POST['id'] ?? 0);
if ($id <= 0) {
    echo json_encode(['success' => false, 'message' => 'Invalid enrollment ID.']);
    exit;
}

// File present?
if (empty($_FILES['certificate']) || $_FILES['certificate']['error'] === UPLOAD_ERR_NO_FILE) {
    echo json_encode(['success' => false, 'message' => 'No file uploaded.']);
    exit;
}

$file = $_FILES['certificate'];

// Upload error check
if ($file['error'] !== UPLOAD_ERR_OK) {
    echo json_encode(['success' => false, 'message' => 'Upload error. Please try again.']);
    exit;
}

// Size check — 10MB max for PDFs
if ($file['size'] > 10 * 1024 * 1024) {
    echo json_encode(['success' => false, 'message' => 'File too large. Maximum size is 10MB.']);
    exit;
}

// MIME check — PDF only
$finfo    = new finfo(FILEINFO_MIME_TYPE);
$mimeType = $finfo->file($file['tmp_name']);
if ($mimeType !== 'application/pdf') {
    echo json_encode(['success' => false, 'message' => 'Only PDF files are allowed.']);
    exit;
}

// Verify enrollment exists and is completed
$conn = get_db();
$stmt = $conn->prepare("SELECT id, full_name, certificate_file FROM enroll WHERE id = ? AND enrollment_status = 'completed'");
$stmt->bind_param('i', $id);
$stmt->execute();
$enrollment = $stmt->get_result()->fetch_assoc();
$stmt->close();

if (!$enrollment) {
    $conn->close();
    echo json_encode(['success' => false, 'message' => 'Enrollment not found or not completed.']);
    exit;
}

// Delete old certificate file if exists
if (!empty($enrollment['certificate_file'])) {
    $oldPath = UPLOAD_DIR . 'certificates/' . $enrollment['certificate_file'];
    if (file_exists($oldPath)) {
        @unlink($oldPath);
    }
}

// Create certificates subfolder inside uploads/
$certDir = UPLOAD_DIR . 'certificates/';
if (!is_dir($certDir)) {
    @mkdir($certDir, 0755, true);
}
@chmod(UPLOAD_DIR, 0755);
@chmod($certDir, 0755);

// Generate safe random filename — no user input in filename
$fileName = bin2hex(random_bytes(16)) . '_cert_' . $id . '.pdf';
$dest     = $certDir . $fileName;

if (!move_uploaded_file($file['tmp_name'], $dest)) {
    $conn->close();
    echo json_encode(['success' => false, 'message' => 'Failed to save file. Please try again.']);
    exit;
}
@chmod($dest, 0644);

// Save filename to DB
$stmt = $conn->prepare("UPDATE enroll SET certificate_file = ? WHERE id = ?");
$stmt->bind_param('si', $fileName, $id);
$ok = $stmt->execute();
$stmt->close();

log_activity($conn, 'UPLOAD_CERTIFICATE', 'Uploaded certificate for enrollment #' . $id);
$conn->close();

if ($ok) {
    echo json_encode(['success' => true, 'message' => 'Certificate uploaded successfully.', 'filename' => $fileName]);
} else {
    // File saved but DB failed — clean up
    @unlink($dest);
    echo json_encode(['success' => false, 'message' => 'Database error. Please try again.']);
}
