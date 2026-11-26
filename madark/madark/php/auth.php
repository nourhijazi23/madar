<?php
declare(strict_types=1);

require_once __DIR__ . '/common.php';
startAdminSession();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    sendJson(['authenticated' => !empty($_SESSION['madar_admin_authenticated'])]);
}

requireMethod('POST');
$input = requestData();
$email = isset($input['email']) && is_string($input['email']) ? trim($input['email']) : '';
$password = isset($input['password']) && is_string($input['password']) ? $input['password'] : '';
$config = require __DIR__ . '/config.php';
$adminEmail = $config['admin']['email'];
$adminPassword = $config['admin']['password'];

if (!hash_equals(strtolower($adminEmail), strtolower($email)) || !hash_equals($adminPassword, $password)) {
    sendJson(['error' => 'البريد الإلكتروني أو كلمة المرور غير صحيحة.'], 401);
}

session_regenerate_id(true);
$_SESSION['madar_admin_authenticated'] = true;
$_SESSION['madar_admin_email'] = $adminEmail;
sendJson(['authenticated' => true]);
