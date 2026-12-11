<?php
require_once __DIR__ . '/config.php';
session_init();

// Clear teacher session
unset($_SESSION['teacher_logged_in']);
unset($_SESSION['teacher_id']);
unset($_SESSION['teacher_name']);
unset($_SESSION['teacher_username']);
unset($_SESSION['teacher_email']);

session_destroy();
header('Location: teacher-login.php');
exit;
