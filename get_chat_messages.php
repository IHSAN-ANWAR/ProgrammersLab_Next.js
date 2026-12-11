<?php
require_once __DIR__ . '/config.php';
send_security_headers();
session_init();

header('Content-Type: application/json');

// Check teacher login
if (!isset($_SESSION['teacher_logged_in'])) {
    echo json_encode(['ok' => false, 'error' => 'Unauthorized']);
    exit;
}

$teacherId = $_SESSION['teacher_id'];
$assignmentId = $_GET['assignment_id'] ?? null;

if (!$assignmentId) {
    echo json_encode(['ok' => false, 'error' => 'Assignment ID required']);
    exit;
}

try {
    $conn = get_db();
    
    // Verify this assignment belongs to this teacher
    $stmt = $conn->prepare("SELECT id FROM teacher_assignments WHERE id = ? AND teacher_id = ?");
    $stmt->bind_param('ii', $assignmentId, $teacherId);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result->num_rows === 0) {
        echo json_encode(['ok' => false, 'error' => 'Invalid assignment']);
        exit;
    }
    $stmt->close();
    
    // Get chat messages with sender name
    $stmt = $conn->prepare("
        SELECT cm.*, 
               CASE 
                   WHEN cm.sender_type = 'student' THEN e.full_name
                   WHEN cm.sender_type = 'teacher' THEN tu.full_name
               END as sender_name
        FROM chat_messages cm
        LEFT JOIN teacher_assignments ta ON cm.assignment_id = ta.id
        LEFT JOIN enroll e ON ta.enrollment_id = e.id
        LEFT JOIN teacher_users tu ON cm.sender_id = tu.id
        WHERE cm.assignment_id = ?
        ORDER BY cm.created_at ASC
    ");
    $stmt->bind_param('i', $assignmentId);
    $stmt->execute();
    $messages = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
    $stmt->close();
    $conn->close();
    
    echo json_encode(['ok' => true, 'messages' => $messages]);
    
} catch (Exception $e) {
    echo json_encode(['ok' => false, 'error' => $e->getMessage()]);
}
?>
