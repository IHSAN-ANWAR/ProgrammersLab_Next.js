<?php
require_once __DIR__ . '/../config.php';
send_security_headers();
require_admin();

header('Content-Type: application/json');

$id   = (int)($_GET['id'] ?? 0);
$conn = get_db();

if ($id <= 0) {
    echo json_encode(['success' => false, 'message' => 'Invalid ID']);
    exit;
}

$stmt = $conn->prepare("SELECT id, title, tagline, description, deliverables_json, accent_color, is_active FROM services WHERE id=?");
$stmt->bind_param('i', $id);
$stmt->execute();
$res = $stmt->get_result();
$row = $res->fetch_assoc();
$stmt->close();
$conn->close();

if (!$row) {
    echo json_encode(['success' => false, 'message' => 'Not found']);
    exit;
}

// Convert deliverables_json back to comma-separated string for the textarea
$del_arr = json_decode($row['deliverables_json'] ?? '[]', true);
$row['deliverables'] = is_array($del_arr) ? implode(', ', $del_arr) : '';
unset($row['deliverables_json']);

echo json_encode(['success' => true, 'service' => $row]);
