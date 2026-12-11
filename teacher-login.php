<?php
require_once __DIR__ . '/config.php';
send_security_headers();
session_init();

// If already logged in as teacher, redirect to dashboard
if (isset($_SESSION['teacher_logged_in'])) {
    header('Location: teacher-dashboard.php'); exit;
}

$error = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $username = trim($_POST['username'] ?? '');
    $password = $_POST['password'] ?? '';

    if (!$username || !$password) {
        $error = 'Username and password are required.';
    } else {
        $conn = get_db();
        $stmt = $conn->prepare("SELECT id, full_name, username, password_hash, email, is_active FROM teacher_users WHERE username = ?");
        $stmt->bind_param('s', $username);
        $stmt->execute();
        $teacher = $stmt->get_result()->fetch_assoc();
        $stmt->close();

        if ($teacher && password_verify($password, $teacher['password_hash'])) {
            if (!$teacher['is_active']) {
                $error = 'Your account has been deactivated. Contact admin.';
            } else {
                $_SESSION['teacher_logged_in'] = true;
                $_SESSION['teacher_id'] = $teacher['id'];
                $_SESSION['teacher_name'] = $teacher['full_name'];
                $_SESSION['teacher_username'] = $teacher['username'];
                $_SESSION['teacher_email'] = $teacher['email'];
                
                $conn->close();
                header('Location: teacher-dashboard.php');
                exit;
            }
        } else {
            $error = 'Invalid username or password.';
        }
        $conn->close();
    }
}

$csrf = csrf_token();
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Teacher Login — Programmers Lab</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css" rel="stylesheet">
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
        }
        .login-container {
            background: white;
            border-radius: 16px;
            box-shadow: 0 20px 60px rgba(0,0,0,0.5);
            max-width: 420px;
            width: 100%;
            overflow: hidden;
        }
        .login-header {
            background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%);
            padding: 40px 30px;
            text-align: center;
            color: white;
        }
        .login-header i {
            font-size: 48px;
            margin-bottom: 15px;
            opacity: 0.9;
        }
        .login-header h1 {
            font-size: 24px;
            font-weight: 700;
            margin-bottom: 5px;
        }
        .login-header p {
            font-size: 14px;
            opacity: 0.8;
        }
        .login-body {
            padding: 40px 30px;
        }
        .form-group {
            margin-bottom: 20px;
        }
        .form-label {
            display: block;
            font-size: 13px;
            font-weight: 600;
            color: #374151;
            margin-bottom: 8px;
        }
        .form-control {
            width: 100%;
            padding: 12px 16px;
            border: 2px solid #e5e7eb;
            border-radius: 10px;
            font-size: 14px;
            transition: all 0.2s;
        }
        .form-control:focus {
            outline: none;
            border-color: #2563eb;
            box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
        }
        .btn-login {
            width: 100%;
            padding: 14px;
            background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%);
            border: none;
            border-radius: 10px;
            color: white;
            font-size: 15px;
            font-weight: 700;
            cursor: pointer;
            transition: transform 0.2s;
        }
        .btn-login:hover {
            transform: translateY(-2px);
            box-shadow: 0 10px 25px rgba(37, 99, 235, 0.3);
        }
        .alert {
            padding: 12px 16px;
            border-radius: 10px;
            font-size: 13px;
            margin-bottom: 20px;
            display: flex;
            align-items: center;
            gap: 10px;
        }
        .alert-danger {
            background: #fef2f2;
            border: 1px solid #fecaca;
            color: #991b1b;
        }
        .back-link {
            text-align: center;
            margin-top: 20px;
            padding-top: 20px;
            border-top: 1px solid #e5e7eb;
        }
        .back-link a {
            color: #2563eb;
            text-decoration: none;
            font-size: 14px;
            font-weight: 600;
        }
        .back-link a:hover {
            text-decoration: underline;
        }
        .info-box {
            background: #eff6ff;
            border: 1px solid #bfdbfe;
            border-radius: 10px;
            padding: 12px 16px;
            margin-bottom: 20px;
            font-size: 13px;
            color: #1e40af;
        }
    </style>
</head>
<body>
    <div class="login-container">
        <div class="login-header">
            <i class="fas fa-chalkboard-teacher"></i>
            <h1>Teacher Portal</h1>
            <p>Programmers Lab</p>
        </div>

        <div class="login-body">
            <div class="info-box">
                <i class="fas fa-info-circle me-2"></i>
                Use credentials provided by admin
            </div>

            <?php if ($error): ?>
            <div class="alert alert-danger">
                <i class="fas fa-exclamation-circle"></i>
                <span><?= h($error) ?></span>
            </div>
            <?php endif; ?>

            <form method="POST">
                <input type="hidden" name="csrf_token" value="<?= h($csrf) ?>">
                
                <div class="form-group">
                    <label class="form-label">
                        <i class="fas fa-user me-1"></i>Username
                    </label>
                    <input type="text" 
                           name="username" 
                           class="form-control" 
                           required 
                           autofocus 
                           minlength="3" 
                           maxlength="30" 
                           pattern="[a-zA-Z0-9_]{3,30}"
                           title="3-30 characters, letters/numbers/underscore only"
                           placeholder="Enter your username">
                </div>

                <div class="form-group">
                    <label class="form-label">
                        <i class="fas fa-lock me-1"></i>Password
                    </label>
                    <input type="password" 
                           name="password" 
                           class="form-control" 
                           required 
                           minlength="6"
                           title="Minimum 6 characters"
                           placeholder="Enter your password">
                </div>

                <button type="submit" class="btn-login">
                    <i class="fas fa-sign-in-alt me-2"></i>Login to Portal
                </button>
            </form>

            <div class="back-link">
                <a href="/my-app">
                    <i class="fas fa-arrow-left me-1"></i>Back to Homepage
                </a>
            </div>
        </div>
    </div>
</body>
</html>
