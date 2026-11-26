<?php
declare(strict_types=1);

$configPath = __DIR__ . '/config.local.php';
if (!is_file($configPath)) {
    http_response_code(500);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['error' => 'أنشئ api/config.local.php من ملف config.local.example.php وأدخل إعدادات الاتصال.'], JSON_UNESCAPED_UNICODE);
    exit;
}

$config = require $configPath;
$validConfig = is_array($config)
    && isset($config['database'], $config['admin'])
    && is_array($config['database'])
    && is_array($config['admin'])
    && !empty($config['database']['host'])
    && !empty($config['database']['name'])
    && !empty($config['database']['user'])
    && isset($config['database']['password'])
    && !empty($config['admin']['email'])
    && !empty($config['admin']['password'])
    && strlen($config['admin']['password']) >= 12
    && $config['admin']['password'] !== 'CHANGE_THIS_TO_A_UNIQUE_PASSWORD';

if (!$validConfig) {
    http_response_code(500);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['error' => 'إعدادات قاعدة البيانات أو المدير غير مكتملة في api/config.local.php.'], JSON_UNESCAPED_UNICODE);
    exit;
}

return $config;
