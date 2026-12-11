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

// Get POST data
$input = json_decode(file_get_contents('php://input'), true);
$assignmentId = $input['assignment_id'] ?? null;
$message = $input['message'] ?? null;

if (!$assignmentId || !$message) {
    echo json_encode(['ok' => false, 'error' => 'Assignment ID and message required']);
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
    
    // Insert message
    $stmt = $conn->prepare("
        INSERT INTO chat_messages (assignment_id, sender_type, sender_id, msg_type, body) 
        VALUES (?, 'teacher', ?, 'text', ?)
    ");
    $stmt->bind_param('iis', $assignmentId, $teacherId, $message);
    $stmt->execute();
    $messageId = $stmt->insert_id;
    $stmt->close();
    
    // Get the inserted message
    $stmt = $conn->prepare("SELECT * FROM chat_messages WHERE id = ?");
    $stmt->bind_param('i', $messageId);
    $stmt->execute();
    $newMessage = $stmt->get_result()->fetch_assoc();
    $stmt->close();
    $conn->close();
    
    echo json_encode(['ok' => true, 'message' => $newMessage]);
    
} catch (Exception $e) {
    echo json_encode(['ok' => false, 'error' => $e->getMessage()]);
}
?>
