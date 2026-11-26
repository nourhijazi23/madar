<?php
declare(strict_types=1);

require_once __DIR__ . '/common.php';

try {
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        $statement = database()->query('SELECT setting_data FROM settings WHERE id = 1');
        $row = $statement->fetch();
        if (!$row) {
            sendJson([]);
        }

        $settings = json_decode($row['setting_data'], true);
        if (!is_array($settings)) {
            sendJson(['error' => 'إعدادات الموقع المخزنة غير صالحة.'], 500);
        }
        sendJson($settings);
    }

    requireMethod('PUT');
    requireAdmin();
    $settings = requestData();
    $encoded = json_encode($settings, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    if ($encoded === false || strlen($encoded) > 100000) {
        sendJson(['error' => 'إعدادات الموقع غير صالحة أو أكبر من الحجم المسموح.'], 422);
    }

    $statement = database()->prepare(
        'INSERT INTO settings (id, setting_data) VALUES (1, :setting_data)
         ON DUPLICATE KEY UPDATE setting_data = VALUES(setting_data)'
    );
    $statement->execute(['setting_data' => $encoded]);
    sendJson(['saved' => true]);
} catch (PDOException $error) {
    error_log('Madar database settings error: ' . $error->getMessage());
    sendJson(['error' => 'تعذر الوصول إلى قاعدة البيانات. تحقق من تشغيل MySQL واستيراد الجداول.'], 503);
}
