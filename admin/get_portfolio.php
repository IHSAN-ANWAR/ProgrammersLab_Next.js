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

$stmt = $conn->prepare(
    "SELECT id, title, slug, client, description, image_url, tags_json, metric, sub_metric,
            accent_color, category_id, is_featured, is_active, sort_order
     FROM portfolio WHERE id=?"
);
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

// Convert tags_json to comma-separated string for the textarea
$tags_arr   = json_decode($row['tags_json'] ?? '[]', true);
$row['tags'] = is_array($tags_arr) ? implode(', ', $tags_arr) : '';
unset($row['tags_json']);

echo json_encode(['success' => true, 'item' => $row]);
