<?php
declare(strict_types=1);

require_once __DIR__ . '/common.php';

try {
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        requireAdmin();
        $statement = database()->query(
            "SELECT id, name, phone, target, source, message,
                    DATE_FORMAT(created_at, '%Y-%m-%dT%H:%i:%s') AS createdAt
             FROM bookings
             ORDER BY created_at DESC"
        );
        sendJson($statement->fetchAll());
    }

    requireMethod('POST');
    $input = requestData();
    $name = isset($input['name']) && is_string($input['name']) ? trim($input['name']) : '';
    $phone = isset($input['phone']) && is_string($input['phone']) ? trim($input['phone']) : '';
    $target = isset($input['target']) && is_string($input['target']) ? trim($input['target']) : '';
    $source = isset($input['source']) && is_string($input['source']) ? trim($input['source']) : 'نموذج الموقع';
    $message = isset($input['message']) && is_string($input['message']) ? trim($input['message']) : '';

    if ($name === '' || $target === '') {
        sendJson(['error' => 'الاسم والخدمة المطلوبة حقول إلزامية.'], 422);
    }
    if (textLength($name) > 100 || textLength($phone) > 30 || textLength($target) > 200 || textLength($source) > 60 || textLength($message) > 10000) {
        sendJson(['error' => 'أحد الحقول يتجاوز الطول المسموح.'], 422);
    }

    $connection = database();
    $statement = $connection->prepare(
        'INSERT INTO bookings (name, phone, target, source, message)
         VALUES (:name, :phone, :target, :source, :message)'
    );
    $statement->execute([
        'name' => $name,
        'phone' => $phone,
        'target' => $target,
        'source' => $source,
        'message' => $message
    ]);

    sendJson(['id' => (int) $connection->lastInsertId()], 201);
} catch (PDOException $error) {
    error_log('Madar database booking error: ' . $error->getMessage());
    sendJson(['error' => 'تعذر الوصول إلى قاعدة البيانات. تحقق من تشغيل MySQL واستيراد الجداول.'], 503);
}
