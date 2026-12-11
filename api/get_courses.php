    <?php
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('Pragma: no-cache');
header('X-LiteSpeed-Cache-Control: no-cache');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

require_once __DIR__ . '/../config.php';

try {
    $conn = get_db();
    $sql = "SELECT id, name, category, sort_order, is_active,
                IFNULL(price, 0) AS price,
                IFNULL(original_price, 0) AS original_price,
                IFNULL(installment_price, 0) AS installment_price,
                IFNULL(duration, '') AS duration,
                IFNULL(image_url, '') AS image_url,
                IFNULL(description, '') AS description,
                IFNULL(slug, '') AS slug,
                IFNULL(level, 'Beginner to Pro') AS level,
                IFNULL(learning_outcomes, '') AS learning_outcomes,
                IFNULL(syllabus_json, '') AS syllabus_json,
                IFNULL(tech_stack, '') AS tech_stack
            FROM courses
            WHERE is_active = 1
            ORDER BY category ASC, sort_order ASC, name ASC";

    $res = $conn->query($sql);
    $courses = [];
    if ($res) {
        while ($row = $res->fetch_assoc()) {
            $row['id'] = (int)$row['id'];
            $row['price'] = (int)$row['price'];
            $row['original_price'] = (int)$row['original_price'];
            $row['installment_price'] = (int)$row['installment_price'];
            $row['sort_order'] = (int)$row['sort_order'];
            $row['is_active'] = (int)$row['is_active'];
            if (!empty($row['image_url']) && !preg_match('#^(https?://|/)#i', $row['image_url'])) {
                $isLocal = (($_SERVER['HTTP_HOST'] ?? '') === 'localhost' || str_starts_with($_SERVER['HTTP_HOST'] ?? '', '127.'));
                $row['image_url'] = $isLocal
                    ? 'http://localhost/my-app/uploads/' . $row['image_url']
                    : '/uploads/' . $row['image_url'];
            }
            $courses[] = $row;
        }
    }
    $conn->close();

    echo json_encode(['ok' => true, 'source' => 'php-mysql', 'courses' => $courses]);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => $e->getMessage(), 'courses' => []]);
}
