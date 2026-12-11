<?php
require_once __DIR__ . '/config.php';
send_security_headers();
session_init();

// Check teacher login
if (!isset($_SESSION['teacher_logged_in'])) {
    header('Location: teacher-login.php'); exit;
}

$teacherId = $_SESSION['teacher_id'];
$teacherName = $_SESSION['teacher_name'];

$conn = get_db();

// Get assigned students
$stmt = $conn->prepare("
    SELECT ta.*, e.full_name, e.email, e.phone, e.course_interest, 
           e.enrollment_status, e.starting_date, e.completion_date
    FROM teacher_assignments ta
    JOIN enroll e ON ta.enrollment_id = e.id
    WHERE ta.teacher_id = ?
    ORDER BY ta.assigned_at DESC
");
$stmt->bind_param('i', $teacherId);
$stmt->execute();
$students = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
$stmt->close();
$conn->close();
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Teacher Dashboard — Programmers Lab</title>
    <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css" rel="stylesheet">
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            background: #f8fafc;
            min-height: 100vh;
        }
        .layout {
            display: flex;
            min-height: 100vh;
        }
        
        /* Sidebar */
        .sidebar {
            width: 280px;
            background: white;
            border-right: 1px solid #e2e8f0;
            display: flex;
            flex-direction: column;
            position: fixed;
            height: 100vh;
            left: 0;
            top: 0;
            transition: transform 0.3s;
        }
        .sidebar.closed {
            transform: translateX(-280px);
        }
        .sidebar-header {
            padding: 24px 20px;
            border-bottom: 1px solid #e2e8f0;
        }
        .logo {
            font-size: 20px;
            font-weight: 700;
            color: #1e293b;
            display: flex;
            align-items: center;
            gap: 10px;
        }
        .logo i {
            color: #2563eb;
        }
        .sidebar-nav {
            flex: 1;
            padding: 20px 0;
            overflow-y: auto;
        }
        .nav-item {
            padding: 12px 20px;
            color: #64748b;
            text-decoration: none;
            display: flex;
            align-items: center;
            gap: 12px;
            font-size: 15px;
            font-weight: 500;
            cursor: pointer;
            transition: all 0.2s;
            border-left: 3px solid transparent;
        }
        .nav-item:hover {
            background: #f8fafc;
            color: #1e293b;
        }
        .nav-item.active {
            background: #eff6ff;
            color: #2563eb;
            border-left-color: #2563eb;
        }
        .nav-item i {
            width: 20px;
            text-align: center;
        }
        .sidebar-footer {
            padding: 20px;
            border-top: 1px solid #e2e8f0;
        }
        .user-info {
            display: flex;
            align-items: center;
            gap: 12px;
            margin-bottom: 15px;
        }
        .user-avatar {
            width: 40px;
            height: 40px;
            border-radius: 50%;
            background: linear-gradient(135deg, #2563eb, #1e40af);
            color: white;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: 700;
            font-size: 16px;
        }
        .user-details {
            flex: 1;
        }
        .user-name {
            font-size: 14px;
            font-weight: 600;
            color: #1e293b;
        }
        .user-role {
            font-size: 12px;
            color: #64748b;
        }
        .logout-btn {
            width: 100%;
            background: #fee2e2;
            color: #dc2626;
            border: none;
            padding: 10px;
            border-radius: 8px;
            font-size: 14px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.2s;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
        }
        .logout-btn:hover {
            background: #fecaca;
        }
        
        /* Main Content */
        .main-content {
            flex: 1;
            margin-left: 280px;
            transition: margin-left 0.3s;
        }
        .main-content.expanded {
            margin-left: 0;
        }
        .topbar {
            background: white;
            border-bottom: 1px solid #e2e8f0;
            padding: 16px 24px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            position: sticky;
            top: 0;
            z-index: 10;
        }
        .toggle-btn {
            background: none;
            border: none;
            font-size: 20px;
            color: #64748b;
            cursor: pointer;
            padding: 8px;
        }
        .topbar-title {
            font-size: 18px;
            font-weight: 700;
            color: #1e293b;
        }
        .content {
            padding: 24px;
        }
        
        /* Stats Cards */
        .stats-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 20px;
            margin-bottom: 24px;
        }
        .stat-card {
            background: white;
            border-radius: 12px;
            padding: 20px;
            border: 1px solid #e2e8f0;
            transition: all 0.2s;
        }
        .stat-card:hover {
            box-shadow: 0 4px 12px rgba(0,0,0,0.08);
        }
        .stat-card i {
            font-size: 28px;
            margin-bottom: 12px;
        }
        .stat-card .value {
            font-size: 32px;
            font-weight: 700;
            color: #1e293b;
            margin-bottom: 4px;
        }
        .stat-card .label {
            font-size: 14px;
            color: #64748b;
        }
        
        /* Card */
        .card {
            background: white;
            border-radius: 12px;
            border: 1px solid #e2e8f0;
            overflow: hidden;
        }
        .card-header {
            padding: 20px 24px;
            border-bottom: 1px solid #e2e8f0;
        }
        .card-header h2 {
            font-size: 18px;
            font-weight: 700;
            color: #1e293b;
        }
        .card-header p {
            font-size: 14px;
            color: #64748b;
            margin-top: 4px;
        }
        .card-body {
            padding: 24px;
        }
        
        /* Student List */
        .student-list {
            display: grid;
            gap: 16px;
        }
        .student-card {
            border: 2px solid #e2e8f0;
            border-radius: 10px;
            padding: 20px;
            transition: all 0.2s;
            cursor: pointer;
        }
        .student-card:hover {
            border-color: #2563eb;
            box-shadow: 0 4px 12px rgba(37, 99, 235, 0.1);
        }
        .student-header {
            display: flex;
            justify-content: space-between;
            align-items: start;
            margin-bottom: 15px;
        }
        .student-info h3 {
            font-size: 16px;
            font-weight: 700;
            color: #1e293b;
            margin-bottom: 5px;
        }
        .student-info p {
            font-size: 14px;
            color: #64748b;
        }
        .status-badge {
            padding: 6px 12px;
            border-radius: 20px;
            font-size: 12px;
            font-weight: 600;
        }
        .status-pending { background: #fef3c7; color: #92400e; }
        .status-approved { background: #dbeafe; color: #1e40af; }
        .status-in_progress { background: #d1fae5; color: #065f46; }
        .status-completed { background: #e9d5ff; color: #6b21a8; }
        .student-details {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 15px;
            padding-top: 15px;
            border-top: 1px solid #e2e8f0;
        }
        .detail-item {
            font-size: 13px;
            color: #64748b;
        }
        .detail-item i {
            color: #2563eb;
            margin-right: 8px;
            width: 16px;
        }
        .detail-item strong {
            color: #1e293b;
        }
        .empty-state {
            text-align: center;
            padding: 60px 20px;
            color: #94a3b8;
        }
        .empty-state i {
            font-size: 64px;
            margin-bottom: 20px;
            opacity: 0.5;
        }
        
        /* Chat Section */
        .chat-layout {
            display: grid;
            grid-template-columns: 320px 1fr;
            gap: 20px;
            height: 600px;
        }
        .chat-sidebar {
            border: 1px solid #e2e8f0;
            border-radius: 12px;
            overflow: hidden;
            background: white;
        }
        .chat-sidebar-header {
            padding: 16px;
            border-bottom: 1px solid #e2e8f0;
            background: #f8fafc;
        }
        .chat-sidebar-header h3 {
            font-size: 14px;
            font-weight: 600;
            color: #1e293b;
        }
        .chat-student-list {
            overflow-y: auto;
            height: calc(100% - 60px);
        }
        .chat-student-item {
            padding: 16px;
            border-bottom: 1px solid #f1f5f9;
            cursor: pointer;
            transition: all 0.2s;
        }
        .chat-student-item:hover {
            background: #f8fafc;
        }
        .chat-student-item.active {
            background: #eff6ff;
            border-left: 3px solid #2563eb;
        }
        .chat-student-name {
            font-size: 14px;
            font-weight: 600;
            color: #1e293b;
            margin-bottom: 4px;
        }
        .chat-student-course {
            font-size: 12px;
            color: #64748b;
        }
        .chat-area {
            border: 1px solid #e2e8f0;
            border-radius: 12px;
            overflow: hidden;
            background: white;
            display: flex;
            flex-direction: column;
        }
        .chat-header {
            padding: 16px 20px;
            border-bottom: 1px solid #e2e8f0;
            background: #f8fafc;
        }
        .chat-header h3 {
            font-size: 16px;
            font-weight: 600;
            color: #1e293b;
            margin-bottom: 4px;
        }
        .chat-header p {
            font-size: 12px;
            color: #64748b;
        }
        .chat-messages {
            flex: 1;
            padding: 20px;
            overflow-y: auto;
            background: #f8fafc;
        }
        .chat-message {
            margin-bottom: 16px;
            display: flex;
            gap: 12px;
        }
        .chat-message.sent {
            flex-direction: row-reverse;
        }
        .message-avatar {
            width: 36px;
            height: 36px;
            border-radius: 50%;
            background: #e2e8f0;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 14px;
            font-weight: 600;
            color: #64748b;
            flex-shrink: 0;
        }
        .chat-message.sent .message-avatar {
            background: #2563eb;
            color: white;
        }
        .message-content {
            max-width: 60%;
        }
        .message-bubble {
            background: white;
            padding: 12px 16px;
            border-radius: 12px;
            font-size: 14px;
            color: #1e293b;
            box-shadow: 0 1px 2px rgba(0,0,0,0.05);
        }
        .chat-message.sent .message-bubble {
            background: #2563eb;
            color: white;
        }
        .message-time {
            font-size: 11px;
            color: #94a3b8;
            margin-top: 4px;
            padding: 0 4px;
        }
        .chat-input-area {
            padding: 16px 20px;
            border-top: 1px solid #e2e8f0;
            background: white;
        }
        .chat-input-form {
            display: flex;
            gap: 12px;
        }
        .chat-input {
            flex: 1;
            padding: 12px 16px;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            font-size: 14px;
            outline: none;
            transition: all 0.2s;
        }
        .chat-input:focus {
            border-color: #2563eb;
            box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
        }
        .chat-send-btn {
            padding: 12px 24px;
            background: #2563eb;
            color: white;
            border: none;
            border-radius: 8px;
            font-size: 14px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.2s;
        }
        .chat-send-btn:hover {
            background: #1e40af;
        }
        .chat-send-btn:disabled {
            background: #94a3b8;
            cursor: not-allowed;
        }
        .chat-empty {
            height: 100%;
            display: flex;
            align-items: center;
            justify-content: center;
            color: #94a3b8;
            text-align: center;
        }
        
        @media (max-width: 768px) {
            .sidebar {
                transform: translateX(-280px);
            }
            .sidebar.open {
                transform: translateX(0);
            }
            .main-content {
                margin-left: 0;
            }
            .chat-layout {
                grid-template-columns: 1fr;
                height: auto;
            }
            .chat-sidebar {
                display: none;
            }
        }
    </style>
</head>
<body>
    <div class="layout">
        <!-- Sidebar -->
        <div class="sidebar" id="sidebar">
            <div class="sidebar-header">
                <div class="logo">
                    <i class="fas fa-graduation-cap"></i>
                    Programmers Lab
                </div>
            </div>
            
            <div class="sidebar-nav">
                <div class="nav-item active" onclick="showSection('dashboard')">
                    <i class="fas fa-home"></i>
                    Dashboard
                </div>
                <div class="nav-item" onclick="showSection('students')">
                    <i class="fas fa-users"></i>
                    My Students
                </div>
                <div class="nav-item" onclick="showSection('chat')">
                    <i class="fas fa-comments"></i>
                    Chat
                </div>
            </div>
            
            <div class="sidebar-footer">
                <div class="user-info">
                    <div class="user-avatar"><?= strtoupper(substr($teacherName, 0, 1)) ?></div>
                    <div class="user-details">
                        <div class="user-name"><?= h($teacherName) ?></div>
                        <div class="user-role">Teacher</div>
                    </div>
                </div>
                <form method="POST" action="teacher-logout.php">
                    <button type="submit" class="logout-btn">
                        <i class="fas fa-sign-out-alt"></i>
                        Logout
                    </button>
                </form>
            </div>
        </div>
        
        <!-- Main Content -->
        <div class="main-content" id="mainContent">
            <div class="topbar">
                <button class="toggle-btn" onclick="toggleSidebar()">
                    <i class="fas fa-bars"></i>
                </button>
                <div class="topbar-title" id="topbarTitle">Teacher Dashboard</div>
                <div></div>
            </div>
            
            <div class="content">
                <!-- Dashboard Section -->
                <div id="dashboard-section">
                    <div class="stats-grid">
                        <div class="stat-card">
                            <i class="fas fa-users" style="color: #2563eb;"></i>
                            <div class="value"><?= count($students) ?></div>
                            <div class="label">Total Students</div>
                        </div>
                        <div class="stat-card">
                            <i class="fas fa-clock" style="color: #f59e0b;"></i>
                            <div class="value"><?= count(array_filter($students, fn($s) => $s['enrollment_status'] === 'in_progress')) ?></div>
                            <div class="label">In Progress</div>
                        </div>
                        <div class="stat-card">
                            <i class="fas fa-check-circle" style="color: #10b981;"></i>
                            <div class="value"><?= count(array_filter($students, fn($s) => $s['enrollment_status'] === 'completed')) ?></div>
                            <div class="label">Completed</div>
                        </div>
                    </div>

                    <div class="card">
                        <div class="card-header">
                            <h2>Recent Students</h2>
                            <p>Your recently assigned students</p>
                        </div>
                        <div class="card-body">
                            <?php if (empty($students)): ?>
                            <div class="empty-state">
                                <i class="fas fa-user-friends"></i>
                                <h3>No Students Assigned Yet</h3>
                                <p>Contact admin to assign students to you</p>
                            </div>
                            <?php else: ?>
                            <div class="student-list">
                                <?php foreach (array_slice($students, 0, 5) as $student): ?>
                                <div class="student-card">
                                    <div class="student-header">
                                        <div class="student-info">
                                            <h3><?= h($student['full_name']) ?></h3>
                                            <p><?= h($student['course_interest']) ?></p>
                                        </div>
                                        <span class="status-badge status-<?= h($student['enrollment_status']) ?>">
                                            <?= ucfirst(str_replace('_', ' ', h($student['enrollment_status']))) ?>
                                        </span>
                                    </div>
                                    <div class="student-details">
                                        <div class="detail-item">
                                            <i class="fas fa-envelope"></i>
                                            <?= h($student['email']) ?>
                                        </div>
                                        <div class="detail-item">
                                            <i class="fas fa-phone"></i>
                                            <?= h($student['phone']) ?>
                                        </div>
                                    </div>
                                </div>
                                <?php endforeach; ?>
                            </div>
                            <?php endif; ?>
                        </div>
                    </div>
                </div>

                <!-- Students Section -->
                <div id="students-section" style="display: none;">
                    <div class="card">
                        <div class="card-header">
                            <h2>My Assigned Students</h2>
                            <p><?= count($students) ?> students assigned to you</p>
                        </div>
                        <div class="card-body">
                            <?php if (empty($students)): ?>
                            <div class="empty-state">
                                <i class="fas fa-user-friends"></i>
                                <h3>No Students Assigned Yet</h3>
                                <p>Contact admin to assign students to you</p>
                            </div>
                            <?php else: ?>
                            <div class="student-list">
                                <?php foreach ($students as $student): ?>
                                <div class="student-card">
                                    <div class="student-header">
                                        <div class="student-info">
                                            <h3><?= h($student['full_name']) ?></h3>
                                            <p><?= h($student['course_interest']) ?></p>
                                        </div>
                                        <span class="status-badge status-<?= h($student['enrollment_status']) ?>">
                                            <?= ucfirst(str_replace('_', ' ', h($student['enrollment_status']))) ?>
                                        </span>
                                    </div>
                                    <div class="student-details">
                                        <div class="detail-item">
                                            <i class="fas fa-envelope"></i>
                                            <strong>Email:</strong> <?= h($student['email']) ?>
                                        </div>
                                        <div class="detail-item">
                                            <i class="fas fa-phone"></i>
                                            <strong>Phone:</strong> <?= h($student['phone']) ?>
                                        </div>
                                        <?php if ($student['starting_date']): ?>
                                        <div class="detail-item">
                                            <i class="fas fa-calendar-alt"></i>
                                            <strong>Started:</strong> <?= date('d M Y', strtotime($student['starting_date'])) ?>
                                        </div>
                                        <?php endif; ?>
                                        <?php if ($student['completion_date']): ?>
                                        <div class="detail-item">
                                            <i class="fas fa-flag-checkered"></i>
                                            <strong>Completed:</strong> <?= date('d M Y', strtotime($student['completion_date'])) ?>
                                        </div>
                                        <?php endif; ?>
                                    </div>
                                </div>
                                <?php endforeach; ?>
                            </div>
                            <?php endif; ?>
                        </div>
                    </div>
                </div>

                <!-- Chat Section -->
                <div id="chat-section" style="display: none;">
                    <div class="card">
                        <div class="card-header">
                            <h2>Chat with Students</h2>
                            <p>Communicate with your assigned students</p>
                        </div>
                        <div class="card-body">
                            <?php if (empty($students)): ?>
                            <div class="empty-state">
                                <i class="fas fa-comments"></i>
                                <h3>No Students to Chat</h3>
                                <p>You need assigned students to start chatting</p>
                            </div>
                            <?php else: ?>
                            <div class="chat-layout">
                                <!-- Student List -->
                                <div class="chat-sidebar">
                                    <div class="chat-sidebar-header">
                                        <h3>Students</h3>
                                    </div>
                                    <div class="chat-student-list">
                                        <?php foreach ($students as $index => $student): ?>
                                        <div class="chat-student-item <?= $index === 0 ? 'active' : '' ?>" 
                                             onclick="loadChat(<?= $student['id'] ?>, '<?= h($student['full_name']) ?>', '<?= h($student['course_interest']) ?>')">
                                            <div class="chat-student-name"><?= h($student['full_name']) ?></div>
                                            <div class="chat-student-course"><?= h($student['course_interest']) ?></div>
                                        </div>
                                        <?php endforeach; ?>
                                    </div>
                                </div>
                                
                                <!-- Chat Area -->
                                <div class="chat-area">
                                    <div class="chat-header">
                                        <h3 id="chatStudentName"><?= h($students[0]['full_name']) ?></h3>
                                        <p id="chatStudentCourse"><?= h($students[0]['course_interest']) ?></p>
                                    </div>
                                    <div class="chat-messages" id="chatMessages">
                                        <div class="chat-empty">
                                            <div>
                                                <i class="fas fa-comment-dots" style="font-size: 48px; margin-bottom: 16px;"></i>
                                                <p>Start a conversation with your student</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="chat-input-area">
                                        <form class="chat-input-form" onsubmit="sendMessage(event)">
                                            <input type="hidden" id="currentAssignmentId" value="<?= $students[0]['id'] ?>">
                                            <input type="text" 
                                                   class="chat-input" 
                                                   id="messageInput" 
                                                   placeholder="Type your message..."
                                                   required>
                                            <button type="submit" class="chat-send-btn">
                                                <i class="fas fa-paper-plane"></i> Send
                                            </button>
                                        </form>
                                    </div>
                                </div>
                            </div>
                            <?php endif; ?>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <script>
        function toggleSidebar() {
            const sidebar = document.getElementById('sidebar');
            const mainContent = document.getElementById('mainContent');
            sidebar.classList.toggle('closed');
            mainContent.classList.toggle('expanded');
        }

        function showSection(section) {
            // Hide all sections
            document.getElementById('dashboard-section').style.display = 'none';
            document.getElementById('students-section').style.display = 'none';
            document.getElementById('chat-section').style.display = 'none';
            
            // Show selected section
            document.getElementById(section + '-section').style.display = 'block';
            
            // Update active nav item
            document.querySelectorAll('.nav-item').forEach(item => {
                item.classList.remove('active');
            });
            event.target.closest('.nav-item').classList.add('active');
            
            // Update topbar title
            const titles = {
                'dashboard': 'Teacher Dashboard',
                'students': 'My Students',
                'chat': 'Chat with Students'
            };
            document.getElementById('topbarTitle').textContent = titles[section];
        }

        let currentAssignmentId = <?= !empty($students) ? $students[0]['id'] : 0 ?>;
        let messageCheckInterval;

        function loadChat(assignmentId, studentName, courseName) {
            currentAssignmentId = assignmentId;
            document.getElementById('currentAssignmentId').value = assignmentId;
            document.getElementById('chatStudentName').textContent = studentName;
            document.getElementById('chatStudentCourse').textContent = courseName;
            
            // Update active student
            document.querySelectorAll('.chat-student-item').forEach(item => {
                item.classList.remove('active');
            });
            event.target.closest('.chat-student-item').classList.add('active');
            
            // Load messages
            loadMessages(assignmentId);
            
            // Set up auto-refresh
            if (messageCheckInterval) clearInterval(messageCheckInterval);
            messageCheckInterval = setInterval(() => loadMessages(assignmentId), 3000);
        }

        async function loadMessages(assignmentId) {
            try {
                const response = await fetch(`get_chat_messages.php?assignment_id=${assignmentId}`);
                const data = await response.json();
                
                if (data.ok && data.messages) {
                    displayMessages(data.messages);
                }
            } catch (error) {
                // Error loading messages - silent fail
            }
        }

        function displayMessages(messages) {
            const chatMessages = document.getElementById('chatMessages');
            
            if (messages.length === 0) {
                chatMessages.innerHTML = `
                    <div class="chat-empty">
                        <div>
                            <i class="fas fa-comment-dots" style="font-size: 48px; margin-bottom: 16px;"></i>
                            <p>Start a conversation with your student</p>
                        </div>
                    </div>
                `;
                return;
            }
            
            chatMessages.innerHTML = messages.map(msg => {
                const isTeacher = msg.sender_type === 'teacher';
                const time = new Date(msg.created_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
                const initial = isTeacher ? '<?= strtoupper(substr($teacherName, 0, 1)) ?>' : msg.sender_name?.charAt(0) || 'S';
                
                return `
                    <div class="chat-message ${isTeacher ? 'sent' : ''}">
                        <div class="message-avatar">${initial}</div>
                        <div class="message-content">
                            <div class="message-bubble">${escapeHtml(msg.body)}</div>
                            <div class="message-time">${time}</div>
                        </div>
                    </div>
                `;
            }).join('');
            
            // Scroll to bottom
            chatMessages.scrollTop = chatMessages.scrollHeight;
        }

        async function sendMessage(event) {
            event.preventDefault();
            
            const input = document.getElementById('messageInput');
            const message = input.value.trim();
            const assignmentId = document.getElementById('currentAssignmentId').value;
            
            if (!message) return;
            
            try {
                const response = await fetch('send_teacher_message.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        assignment_id: assignmentId,
                        message: message
                    })
                });
                
                const data = await response.json();
                
                if (data.ok) {
                    input.value = '';
                    loadMessages(assignmentId);
                }
            } catch (error) {
                // Error sending message - silent fail
            }
        }

        function escapeHtml(text) {
            const div = document.createElement('div');
            div.textContent = text;
            return div.innerHTML;
        }

        // Initial load
        <?php if (!empty($students)): ?>
        loadMessages(<?= $students[0]['id'] ?>);
        messageCheckInterval = setInterval(() => loadMessages(<?= $students[0]['id'] ?>), 3000);
        <?php endif; ?>
    </script>
</body>
</html>
