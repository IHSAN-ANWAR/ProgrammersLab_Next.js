<?php
require_once __DIR__ . '/../config.php';
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

try {
    $conn = get_db();
    
    // Get latest active notice
    $result = $conn->query("
        SELECT id, title, message, badge, badge_color, btn_text, btn_url, image 
        FROM notices 
        WHERE is_active = 1 
        AND (expires_at IS NULL OR expires_at > NOW())
        ORDER BY created_at DESC 
        LIMIT 1
    ");
    
    if ($result && $row = $result->fetch_assoc()) {
        echo json_encode(['ok' => true, 'notice' => $row]);
    } else {
        echo json_encode(['ok' => false, 'notice' => null]);
    }
    
    $conn->close();
} catch (Exception $e) {
    echo json_encode(['ok' => false, 'notice' => null]);
}
?>
