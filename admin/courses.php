<?php
require_once __DIR__ . '/../config.php';
require_once __DIR__ . '/admin_layout.php';
send_security_headers();
require_admin();

$conn = get_db();

// Handle AJAX actions
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (empty($_POST) && isset($_SERVER['CONTENT_LENGTH']) && (int)$_SERVER['CONTENT_LENGTH'] > 0) {
        header('Content-Type: application/json');
        echo json_encode(['success' => false, 'message' => 'Uploaded image is too large for server post_max_size. Please use a smaller image (under 5MB).']);
        exit;
    }
}

if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['action'])) {
    header('Content-Type: application/json');

    try {
    switch ($_POST['action']) {
        case 'add':
        case 'edit':
            $name     = trim($_POST['name']     ?? '');
            $category = trim($_POST['category'] ?? '');
            $active   = isset($_POST['is_active']) ? (int)$_POST['is_active'] : 0;
            $order    = (int)($_POST['sort_order']       ?? 0);
            $price    = (int)($_POST['price']            ?? 0);
            $orig     = (int)($_POST['original_price']   ?? 0);
            $install  = (int)($_POST['installment_price']?? 0);
            $duration = trim($_POST['duration']          ?? '');
            $desc     = trim($_POST['description']       ?? '');
            $level    = trim($_POST['level']             ?? 'Beginner to Pro');
            $learning_outcomes = trim($_POST['learning_outcomes'] ?? '');
            $syllabus_json = trim($_POST['syllabus_json'] ?? '');
            $tech_stack = trim($_POST['tech_stack'] ?? '');
            
            // Generate slug from name
            $slug = strtolower(trim(preg_replace('/[^A-Za-z0-9-]+/', '-', $name), '-'));
            if (!$slug) $slug = 'course-' . time();
            
            if (!$name || !$category) {
                echo json_encode(['success' => false, 'message' => 'Name and category required.']);
                exit;
            }

            // Handle image upload with comprehensive validation
            $image = trim($_POST['existing_image'] ?? '');
            if (isset($_FILES['course_image']) && $_FILES['course_image']['error'] !== UPLOAD_ERR_NO_FILE) {
                $err = $_FILES['course_image']['error'];
                if ($err !== UPLOAD_ERR_OK) {
                    echo json_encode(['success' => false, 'message' => 'Image upload failed (error code ' . $err . '). Try a smaller JPG/PNG/WebP under 5MB.']);
                    exit;
                }
                $file    = $_FILES['course_image'];
                $allowed = ['image/jpeg'=>'jpg','image/png'=>'png','image/gif'=>'gif','image/webp'=>'webp'];
                
                // ── LAYER 1: MIME Type Check (Basic) ──
                $mime = '';
                if (class_exists('finfo')) {
                    $finfo = new finfo(FILEINFO_MIME_TYPE);
                    $mime  = $finfo->file($file['tmp_name']);
                } elseif (function_exists('getimagesize')) {
                    $info = @getimagesize($file['tmp_name']);
                    $mime = $info['mime'] ?? '';
                }
                if (!isset($allowed[$mime])) {
                    echo json_encode(['success'=>false,'message'=>'Invalid image type (' . ($mime ?: 'unknown') . '). Use JPG, PNG, GIF or WebP.']); exit;
                }
                
                // ── LAYER 2: File Size Check ──
                if ($file['size'] > 10 * 1024 * 1024) {
                    echo json_encode(['success'=>false,'message'=>'Image too large. Max 10MB.']); exit;
                }
                if ($file['size'] < 100) { // Suspiciously small
                    echo json_encode(['success'=>false,'message'=>'Invalid image file (too small).']); exit;
                }
                
                // ── LAYER 3: Image Content Validation (Anti-Spoofing) ──
                // Verify file is actually a valid image by attempting to load it
                $imageInfo = @getimagesize($file['tmp_name']);
                if ($imageInfo === false) {
                    echo json_encode(['success'=>false,'message'=>'File is not a valid image. Upload rejected.']); exit;
                }
                
                // Verify dimensions are reasonable (not 0x0 or suspiciously large)
                list($width, $height) = $imageInfo;
                if ($width < 10 || $height < 10 || $width > 10000 || $height > 10000) {
                    echo json_encode(['success'=>false,'message'=>'Invalid image dimensions. Use images between 10x10 and 10000x10000 pixels.']); exit;
                }
                
                // ── LAYER 4: Re-encode Image (Removes Embedded Code) ──
                // This destroys any embedded PHP/JS code in image EXIF/metadata
                $reEncodedPath = $file['tmp_name'] . '_clean';
                $reEncodeSuccess = false;
                
                switch ($mime) {
                    case 'image/jpeg':
                        $img = @imagecreatefromjpeg($file['tmp_name']);
                        if ($img) {
                            $reEncodeSuccess = @imagejpeg($img, $reEncodedPath, 90);
                            @imagedestroy($img);
                        }
                        break;
                    case 'image/png':
                        $img = @imagecreatefrompng($file['tmp_name']);
                        if ($img) {
                            @imagesavealpha($img, true);
                            $reEncodeSuccess = @imagepng($img, $reEncodedPath, 9);
                            @imagedestroy($img);
                        }
                        break;
                    case 'image/gif':
                        $img = @imagecreatefromgif($file['tmp_name']);
                        if ($img) {
                            $reEncodeSuccess = @imagegif($img, $reEncodedPath);
                            @imagedestroy($img);
                        }
                        break;
                    case 'image/webp':
                        if (function_exists('imagecreatefromwebp')) {
                            $img = @imagecreatefromwebp($file['tmp_name']);
                            if ($img) {
                                $reEncodeSuccess = @imagewebp($img, $reEncodedPath, 90);
                                @imagedestroy($img);
                            }
                        }
                        break;
                }
                
                if (!$reEncodeSuccess || !file_exists($reEncodedPath)) {
                    echo json_encode(['success'=>false,'message'=>'Image validation failed. File may be corrupted or contain invalid data.']); exit;
                }
                
                // Replace original upload with cleaned version
                @unlink($file['tmp_name']);
                rename($reEncodedPath, $file['tmp_name']);
                
                // ── LAYER 5: Save with Secure Filename ──
                if (!is_dir(UPLOAD_DIR)) @mkdir(UPLOAD_DIR, 0755, true);
                @chmod(UPLOAD_DIR, 0755);
                
                // Generate cryptographically random filename (prevents directory traversal)
                $fname = 'course_' . bin2hex(random_bytes(16)) . '.' . $allowed[$mime];
                $dest  = UPLOAD_DIR . $fname;
                
                if (!move_uploaded_file($file['tmp_name'], $dest)) {
                    echo json_encode(['success'=>false,'message'=>'Could not save image to uploads folder. Check folder permissions.']); exit;
                }
                
                // Set restrictive permissions (read-only, no execute)
                @chmod($dest, 0644);
                
                // ── LAYER 6: Verify .htaccess Protection Exists ──
                $htaccessPath = UPLOAD_DIR . '.htaccess';
                if (!file_exists($htaccessPath)) {
                    // Create .htaccess to block PHP execution in uploads directory
                    $htaccessContent = "# Prevent PHP execution in uploads\n";
                    $htaccessContent .= "php_flag engine off\n";
                    $htaccessContent .= "<FilesMatch \"\\.(?i:php|php3|php4|php5|phtml|pl|py|jsp|asp|sh|cgi)$\">\n";
                    $htaccessContent .= "    Order allow,deny\n";
                    $htaccessContent .= "    Deny from all\n";
                    $htaccessContent .= "</FilesMatch>\n";
                    @file_put_contents($htaccessPath, $htaccessContent);
                    @chmod($htaccessPath, 0644);
                }
                
                $image = $fname;
            }

            if ($_POST['action'] === 'add') {
                // Ensure unique slug on insert
                $sChk = $conn->prepare("SELECT id FROM courses WHERE slug = ? LIMIT 1");
                $sChk->bind_param('s', $slug);
                $sChk->execute();
                if ($sChk->get_result()->num_rows > 0) {
                    $slug .= '-' . substr((string)time(), -4);
                }
                $sChk->close();

                $stmt = $conn->prepare("INSERT INTO courses (name, category, is_active, sort_order, price, original_price, installment_price, duration, image_url, description, level, slug, learning_outcomes, syllabus_json, tech_stack) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
                $stmt->bind_param('ssiiiiissssssss', $name, $category, $active, $order, $price, $orig, $install, $duration, $image, $desc, $level, $slug, $learning_outcomes, $syllabus_json, $tech_stack);
            } else {
                $id = (int)($_POST['id'] ?? 0);
                $stmt = $conn->prepare("UPDATE courses SET name=?, category=?, is_active=?, sort_order=?, price=?, original_price=?, installment_price=?, duration=?, image_url=?, description=?, level=?, slug=?, learning_outcomes=?, syllabus_json=?, tech_stack=? WHERE id=?");
                $stmt->bind_param('ssiiiiissssssssi', $name, $category, $active, $order, $price, $orig, $install, $duration, $image, $desc, $level, $slug, $learning_outcomes, $syllabus_json, $tech_stack, $id);
            }
            if (!$stmt) {
                echo json_encode(['success' => false, 'message' => 'Prepare failed: ' . $conn->error]);
                exit;
            }
            $ok = $stmt->execute();
            echo json_encode(['success' => $ok, 'id' => $conn->insert_id, 'message' => $ok ? 'Course saved.' : $stmt->error]);
            exit;

        case 'delete':
            $id = (int)($_POST['id'] ?? 0);
            if (!$id) { echo json_encode(['success' => false, 'message' => 'Invalid ID.']); exit; }
            $stmt = $conn->prepare("DELETE FROM courses WHERE id = ?");
            $stmt->bind_param('i', $id);
            $ok = $stmt->execute();
            echo json_encode(['success' => $ok, 'message' => $ok ? 'Deleted.' : $stmt->error]);
            exit;

        case 'toggle':
            $id = (int)($_POST['id'] ?? 0);
            if (!$id) { echo json_encode(['success' => false, 'message' => 'Invalid ID.']); exit; }
            $stmt = $conn->prepare("UPDATE courses SET is_active = 1 - is_active WHERE id = ?");
            $stmt->bind_param('i', $id);
            $ok = $stmt->execute();
            $row = $conn->query("SELECT is_active FROM courses WHERE id = " . (int)$id)->fetch_assoc();
            echo json_encode(['success' => $ok, 'is_active' => (int)$row['is_active']]);
            exit;
    }
    } catch (Throwable $e) {
        echo json_encode(['success' => false, 'message' => 'DB/Server Error: ' . $e->getMessage()]);
        exit;
    }
}

// Ensure uploads folder & previously uploaded files are readable by web server (fixes 0750/0600 403 on Hostinger)
if (is_dir(UPLOAD_DIR)) {
    @chmod(UPLOAD_DIR, 0755);
    foreach (glob(UPLOAD_DIR . '*') ?: [] as $uf) {
        if (is_file($uf) && basename($uf) !== '.htaccess') {
            @chmod($uf, 0644);
        }
    }
}

// Auto-add missing columns only if needed (fast single check)
$colsRes = $conn->query("SHOW COLUMNS FROM courses");
$existingCols = [];
if ($colsRes) {
    while ($colRow = $colsRes->fetch_assoc()) $existingCols[$colRow['Field']] = true;
}
if (!isset($existingCols['price']))             $conn->query("ALTER TABLE courses ADD COLUMN price             INT(11) NOT NULL DEFAULT 0 AFTER is_active");
if (!isset($existingCols['original_price']))    $conn->query("ALTER TABLE courses ADD COLUMN original_price    INT(11) NOT NULL DEFAULT 0 AFTER price");
if (!isset($existingCols['installment_price'])) $conn->query("ALTER TABLE courses ADD COLUMN installment_price INT(11) NOT NULL DEFAULT 0 AFTER original_price");
if (!isset($existingCols['duration']))          $conn->query("ALTER TABLE courses ADD COLUMN duration          VARCHAR(50) NOT NULL DEFAULT '' AFTER installment_price");
if (!isset($existingCols['sort_order']))        $conn->query("ALTER TABLE courses ADD COLUMN sort_order        INT(11) NOT NULL DEFAULT 0 AFTER duration");
if (!isset($existingCols['image_url']))         $conn->query("ALTER TABLE courses ADD COLUMN image_url         TEXT AFTER sort_order");
if (!isset($existingCols['description']))       $conn->query("ALTER TABLE courses ADD COLUMN description       TEXT AFTER image_url");
if (!isset($existingCols['slug']))              $conn->query("ALTER TABLE courses ADD COLUMN slug              VARCHAR(200) NOT NULL DEFAULT '' AFTER description");
if (!isset($existingCols['level']))             $conn->query("ALTER TABLE courses ADD COLUMN level             VARCHAR(100) NOT NULL DEFAULT 'Beginner to Pro' AFTER slug");
if (!isset($existingCols['title']))             $conn->query("ALTER TABLE courses ADD COLUMN title             VARCHAR(255) NOT NULL DEFAULT '' AFTER level");
if (!isset($existingCols['learning_outcomes'])) $conn->query("ALTER TABLE courses ADD COLUMN learning_outcomes TEXT AFTER title");
if (!isset($existingCols['syllabus_json']))     $conn->query("ALTER TABLE courses ADD COLUMN syllabus_json     TEXT AFTER learning_outcomes");
if (!isset($existingCols['tech_stack']))        $conn->query("ALTER TABLE courses ADD COLUMN tech_stack        TEXT AFTER syllabus_json");

// Generate slugs for courses that don't have one
$conn->query("UPDATE courses SET slug = LOWER(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(name, ' ', '-'), '.', ''), '/', '-'), '+', 'plus'), '--', '-')) WHERE slug = '' OR slug IS NULL");

// Get all courses
$result = $conn->query("SELECT id, name, category, sort_order, is_active,
    IFNULL(price, 0) AS price,
    IFNULL(original_price, 0) AS original_price,
    IFNULL(installment_price, 0) AS installment_price,
    IFNULL(duration, '') AS duration,
    IFNULL(image_url, '') AS image_url,
    IFNULL(description, '') AS description,
    IFNULL(level, 'Beginner to Pro') AS level,
    IFNULL(learning_outcomes, '') AS learning_outcomes,
    IFNULL(syllabus_json, '') AS syllabus_json,
    IFNULL(tech_stack, '') AS tech_stack
    FROM courses ORDER BY category, sort_order, name");

// Group courses by category
$grouped    = [];
$coursesMap = [];
$total      = 0;
while ($c = $result->fetch_assoc()) {
    $grouped[$c['category']][] = $c;
    $coursesMap[(int)$c['id']] = [
        'id'                => (int)$c['id'],
        'name'              => $c['name'],
        'category'          => $c['category'],
        'sort_order'        => (int)$c['sort_order'],
        'is_active'         => (int)$c['is_active'],
        'price'             => (int)($c['price'] ?? 0),
        'installment_price' => (int)($c['installment_price'] ?? 0),
        'duration'          => $c['duration'] ?? '',
        'image_url'         => $c['image_url'] ?? '',
        'description'       => $c['description'] ?? '',
        'level'             => $c['level'] ?? 'Beginner to Pro',
        'learning_outcomes' => $c['learning_outcomes'] ?? '',
        'syllabus_json'     => $c['syllabus_json'] ?? '',
        'tech_stack'        => $c['tech_stack'] ?? '',
    ];
    $total++;
}

// Get categories for dropdown (merge standard tracks + DB categories)
$default_cats = [
    'Web Development',
    'Mobile App Development',
    'Graphic Designing',
    'Digital Marketing',
    'Programming',
    'Freelancing',
    'Database Management',
];
$cats_res   = $conn->query("SELECT DISTINCT category FROM courses WHERE category <> '' ORDER BY category");
$db_cats    = [];
if ($cats_res) {
    while ($c = $cats_res->fetch_assoc()) $db_cats[] = $c['category'];
}
$categories = array_values(array_unique(array_merge($default_cats, $db_cats)));
sort($categories);

log_activity($conn, 'VIEW_COURSES', 'Viewed courses management');
$conn->close();

admin_head('Courses', 'courses');
?>

<div class="pl-page-header">
    <div>
        <h1>Courses Management</h1>
        <div class="pl-breadcrumb">Manage enroll form course dropdown</div>
    </div>
    <button class="btn btn-primary" style="background:#2563eb;border:none;border-radius:10px;padding:10px 22px;font-weight:700;" onclick="openAddModal()">
        <i class="fas fa-plus me-2"></i>Add Course
    </button>
</div>

<!-- Add/Edit Modal -->
<style>
#courseModal {
    display: none; position: fixed; inset: 0; background: rgba(15,23,42,0.55);
    backdrop-filter: blur(4px); z-index: 9999; align-items: center; justify-content: center;
    padding: 20px; overflow-y: auto;
}
.cm-dialog {
    background: #fff; border-radius: 18px; width: 100%; max-width: 880px;
    max-height: 90vh; display: flex; flex-direction: column; overflow: hidden;
    box-shadow: 0 25px 60px rgba(15,23,42,0.22);
}
.cm-header {
    padding: 18px 26px; border-bottom: 1px solid #e2e8f0;
    display: flex; align-items: center; justify-content: space-between; background: #fff;
}
.cm-body {
    padding: 22px 26px; overflow-y: auto; flex: 1;
}
.cm-footer {
    padding: 16px 26px; border-top: 1px solid #e2e8f0; background: #f8fafc;
    display: flex; align-items: center; justify-content: space-between; gap: 12px;
}
.cm-grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
.cm-grid-3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; }
.cm-box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px; margin-bottom: 16px; }
.cm-box-title { font-size: 11.5px; font-weight: 700; text-transform: uppercase; letter-spacing: .6px; color: #64748b; margin: 0 0 12px; }
.cm-label { font-size: 13px; font-weight: 600; color: #334155; display: block; margin-bottom: 6px; }
@media (max-width: 720px) {
    .cm-grid-2, .cm-grid-3 { grid-template-columns: 1fr; }
}
</style>

<div id="courseModal">
    <div class="cm-dialog">
        <div class="cm-header">
            <h3 id="modalTitle" style="margin:0;font-weight:800;font-size:18px;color:#0f172a;">Add Course</h3>
            <button type="button" onclick="closeModal()" style="background:#f1f5f9;border:none;width:34px;height:34px;border-radius:10px;color:#475569;cursor:pointer;font-size:15px;">
                <i class="fas fa-times"></i>
            </button>
        </div>

        <div class="cm-body">
            <input type="hidden" id="modalId">

            <!-- Basic Info (2 columns) -->
            <div class="cm-box">
                <p class="cm-box-title"><i class="fas fa-info-circle" style="color:#2563eb;margin-right:6px;"></i> Basic Information</p>
                <div class="cm-grid-2 mb-3">
                    <div>
                        <label class="cm-label">Course Name *</label>
                        <input type="text" id="modalName" class="form-control" placeholder="e.g. React.js Course" 
                               required minlength="3" maxlength="100">
                    </div>
                    <div>
                        <label class="cm-label">Category *</label>
                        <select id="modalCategory" class="form-control">
                            <?php foreach ($categories as $cat): ?>
                            <option value="<?= htmlspecialchars($cat) ?>"><?= htmlspecialchars($cat) ?></option>
                            <?php endforeach; ?>
                            <option value="__custom__">+ New Category</option>
                        </select>
                        <input type="text" id="modalCategoryCustom" class="form-control mt-2" placeholder="Type new category name" style="display:none;">
                    </div>
                </div>
                <div class="cm-grid-3">
                    <div>
                        <label class="cm-label">Level</label>
                        <select id="modalLevel" class="form-control">
                            <option value="Beginner">Beginner</option>
                            <option value="Beginner to Pro" selected>Beginner to Pro</option>
                            <option value="Intermediate">Intermediate</option>
                            <option value="Advanced">Advanced</option>
                        </select>
                    </div>
                    <div>
                        <label class="cm-label">Sort Order</label>
                        <input type="number" id="modalOrder" class="form-control" value="0">
                    </div>
                    <div style="display:flex;align-items:flex-end;padding-bottom:6px;">
                        <label style="display:flex;align-items:center;gap:8px;cursor:pointer;font-size:14px;font-weight:600;color:#0f172a;">
                            <input type="checkbox" id="modalActive" checked style="width:18px;height:18px;accent-color:#2563eb;"> Active on Website
                        </label>
                    </div>
                </div>
            </div>

            <!-- Price Fields (3 columns) -->
            <div class="cm-box">
                <p class="cm-box-title"><i class="fas fa-tag" style="color:#2563eb;margin-right:6px;"></i> Pricing &amp; Duration (PKR)</p>
                <div class="cm-grid-3">
                    <div>
                        <label class="cm-label">One-Time Fee</label>
                        <input type="number" id="modalPrice" class="form-control" placeholder="e.g. 22000" min="0">
                    </div>
                    <div>
                        <label class="cm-label">Installment Fee</label>
                        <input type="number" id="modalInstallment" class="form-control" placeholder="e.g. 8000" min="0">
                    </div>
                    <div>
                        <label class="cm-label">Duration</label>
                        <input type="text" id="modalDuration" class="form-control" placeholder="e.g. 3 Months">
                    </div>
                </div>
                <input type="hidden" id="modalOrigPrice" value="0">
            </div>

            <!-- Image + Description (2 columns) -->
            <div class="cm-box">
                <p class="cm-box-title"><i class="fas fa-image" style="color:#2563eb;margin-right:6px;"></i> Media &amp; Overview</p>
                <div class="cm-grid-2">
                    <div>
                        <label class="cm-label">Course Image</label>
                        <div style="display:flex;align-items:center;gap:10px;">
                            <label style="flex:1;display:flex;align-items:center;gap:10px;padding:10px 14px;border:1.5px dashed #cbd5e1;border-radius:10px;cursor:pointer;background:#fff;">
                                <i class="fas fa-image" style="color:#64748b;"></i>
                                <span id="imgLabel" style="font-size:13px;color:#64748b;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">Choose image (JPG/PNG, max 3MB)</span>
                                <input type="file" id="courseImage" accept="image/jpeg,image/png,image/gif,image/webp" style="display:none;">
                            </label>
                            <div id="imgPreview" style="display:none;width:64px;height:64px;border-radius:10px;overflow:hidden;border:1.5px solid #e2e8f0;flex-shrink:0;">
                                <img id="imgPreviewTag" src="" style="width:100%;height:100%;object-fit:cover;">
                            </div>
                            <button type="button" id="imgClear" onclick="clearImage()" style="display:none;padding:6px 10px;background:rgba(239,68,68,.1);color:#ef4444;border:none;border-radius:8px;cursor:pointer;font-size:12px;" title="Remove image">
                                <i class="fas fa-times"></i>
                            </button>
                        </div>
                        <input type="hidden" id="existingImage">
                    </div>
                    <div>
                        <label class="cm-label">Short Description</label>
                        <textarea id="modalDescription" class="form-control" rows="3" placeholder="Short course description shown on website..." 
                                  minlength="10" maxlength="1000"></textarea>
                    </div>
                </div>
            </div>

            <!-- Curriculum & Outcomes (2 columns) -->
            <div class="cm-box" style="margin-bottom:0;">
                <p class="cm-box-title"><i class="fas fa-book-open" style="color:#2563eb;margin-right:6px;"></i> Course Detail Page Content</p>
                <div class="cm-grid-2 mb-3">
                    <div>
                        <label class="cm-label">Learning Outcomes <small style="color:#94a3b8;font-weight:500;">(one per line)</small></label>
                        <textarea id="modalLearningOutcomes" class="form-control" rows="4" placeholder="Master components, props, and state&#10;Build REST API integrations&#10;Deploy apps to production"></textarea>
                    </div>
                    <div>
                        <label class="cm-label">Tech Stack / Skills <small style="color:#94a3b8;font-weight:500;">(comma-separated)</small></label>
                        <input type="text" id="modalTechStack" class="form-control mb-2" placeholder="React, Redux, JavaScript, REST APIs, Git">
                        <div style="font-size:12px;color:#64748b;">Displayed as skill pills on the course card and detail page.</div>
                    </div>
                </div>
                <div>
                    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
                        <label class="cm-label" style="margin:0;">Course Curriculum (Modules)</label>
                        <button type="button" onclick="addModuleRow()" style="padding:5px 12px;background:#eff6ff;color:#2563eb;border:1px solid #bfdbfe;border-radius:8px;font-size:12px;font-weight:700;cursor:pointer;">
                            <i class="fas fa-plus me-1"></i>Add Module
                        </button>
                    </div>
                    <div id="modulesBuilder" style="display:flex;flex-direction:column;gap:8px;"></div>
                    <input type="hidden" id="modalSyllabus">
                </div>
            </div>
        </div>

        <div class="cm-footer">
            <div id="modalMsg" style="font-size:13px;font-weight:600;display:none;"></div>
            <div style="display:flex;gap:10px;margin-left:auto;">
                <button type="button" onclick="closeModal()" style="padding:10px 22px;background:#e2e8f0;color:#334155;border:none;border-radius:10px;font-weight:700;cursor:pointer;">Cancel</button>
                <button type="button" onclick="saveCourse()" style="padding:10px 28px;background:#2563eb;color:#fff;border:none;border-radius:10px;font-weight:700;cursor:pointer;">Save Course</button>
            </div>
        </div>
    </div>
</div>

<!-- Courses Table -->
<div class="pl-card">
    <div class="pl-card-header">
        <h5><i class="fas fa-graduation-cap me-2" style="color:#2563eb"></i>All Courses</h5>
        <span style="font-size:13px;color:#9ca3af;" id="totalCount"><?= $total ?> courses</span>
    </div>
    <div class="pl-card-body p-0">
        <table class="pl-table" id="coursesTable">
            <thead>
                <tr>
                    <th>#</th>
                    <th>Course Name</th>
                    <th>Duration</th>
                    <th>Price</th>
                    <th>Status</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
            <?php foreach ($grouped as $catName => $courses): ?>
            <!-- Category Header Row -->
            <tr>
                <td colspan="6" style="background:#f0f4ff;padding:10px 16px;border-bottom:2px solid #e0e7ff;">
                    <span style="font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:1px;color:#4f46e5;">
                        <i class="fas fa-folder me-2" style="color:#818cf8;"></i><?= htmlspecialchars($catName) ?>
                    </span>
                    <span style="font-size:11px;color:#9ca3af;margin-left:8px;"><?= count($courses) ?> courses</span>
                </td>
            </tr>
            <?php foreach ($courses as $c): ?>
            <tr id="row-<?= $c['id'] ?>">
                <td style="color:#9ca3af;font-size:12px;"><?= $c['id'] ?></td>
                <td><strong><?= htmlspecialchars($c['name']) ?></strong></td>
                <td style="color:#6b7280;font-size:13px;"><?= $c['duration'] ? htmlspecialchars($c['duration']) : '<span style="color:#d1d5db;">—</span>' ?></td>
                <td>
                    <?php if ($c['price'] > 0): ?>
                    <strong style="color:#2563eb;">Rs. <?= number_format($c['price']) ?></strong>
                    <?php if (($c['installment_price'] ?? 0) > 0): ?>
                    <span style="color:#9ca3af;font-size:11px;display:block;">Install: Rs. <?= number_format($c['installment_price']) ?></span>
                    <?php endif; ?>
                    <?php else: ?><span style="color:#d1d5db;">—</span><?php endif; ?>
                </td>
                <td>
                    <button onclick="toggleStatus(<?= $c['id'] ?>, this)"
                        style="padding:4px 14px;border:none;border-radius:20px;font-size:12px;font-weight:700;cursor:pointer;
                               background:<?= $c['is_active'] ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)' ?>;
                               color:<?= $c['is_active'] ? '#10b981' : '#ef4444' ?>;"
                        data-active="<?= $c['is_active'] ?>">
                        <?= $c['is_active'] ? 'Active' : 'Inactive' ?>
                    </button>
                </td>
                <td>
                    <button type="button" onclick="editCourseById(<?= (int)$c['id'] ?>)"
                        style="padding:5px 12px;background:rgba(0,148,217,0.1);color:#0094d9;border:none;border-radius:8px;font-size:12px;font-weight:600;cursor:pointer;margin-right:6px;">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button onclick="deleteCourse(<?= $c['id'] ?>, '<?= htmlspecialchars(addslashes($c['name'])) ?>')"
                        style="padding:5px 12px;background:rgba(239,68,68,0.1);color:#ef4444;border:none;border-radius:8px;font-size:12px;font-weight:600;cursor:pointer;">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
            <?php endforeach; ?>
            <?php endforeach; ?>
            </tbody>
        </table>
    </div>
</div>

<script>
const categories = <?= json_encode($categories) ?>;
const COURSES_BY_ID = <?= json_encode($coursesMap, JSON_HEX_TAG | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_HEX_AMP) ?>;

function editCourseById(id) {
    const data = COURSES_BY_ID[id];
    if (data) editCourse(data);
}

let compressedImageBlob = null;

// Image picker with fast client-side resize/WebP compression (makes upload ~100KB -> instant save)
document.getElementById('courseImage').addEventListener('change', function() {
    const file = this.files[0];
    if (!file) return;
    compressedImageBlob = null;
    document.getElementById('imgLabel').textContent = file.name + ' (optimizing...)';
    const reader = new FileReader();
    reader.onload = function(e) {
        const dataUrl = e.target.result;
        document.getElementById('imgPreviewTag').src = dataUrl;
        document.getElementById('imgPreview').style.display = 'block';
        document.getElementById('imgClear').style.display   = 'block';

        const img = new Image();
        img.onload = function() {
            const maxW = 1280;
            let w = img.width, h = img.height;
            if (w > maxW) { h = Math.round(h * (maxW / w)); w = maxW; }
            const canvas = document.createElement('canvas');
            canvas.width = w; canvas.height = h;
            canvas.getContext('2d').drawImage(img, 0, 0, w, h);
            canvas.toBlob(function(blob) {
                if (blob && blob.size > 0 && blob.size < file.size) {
                    compressedImageBlob = blob;
                    document.getElementById('imgLabel').textContent = file.name + ' (' + Math.round(blob.size / 1024) + ' KB)';
                } else {
                    document.getElementById('imgLabel').textContent = file.name;
                }
            }, 'image/webp', 0.86);
        };
        img.src = dataUrl;
    };
    reader.readAsDataURL(file);
});

function clearImage() {
    compressedImageBlob = null;
    document.getElementById('courseImage').value        = '';
    document.getElementById('imgLabel').textContent = 'Choose image (JPG/PNG, max 3MB)';
    document.getElementById('imgPreview').style.display = 'none';
    document.getElementById('imgClear').style.display   = 'none';
    document.getElementById('existingImage').value = '';
}

function addModuleRow(title = '', topics = []) {
    const wrap = document.getElementById('modulesBuilder');
    const row = document.createElement('div');
    row.className = 'module-row';
    row.style.cssText = 'display:grid;grid-template-columns:1fr 1.4fr auto;gap:8px;align-items:center;background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:8px;';

    const titleInp = document.createElement('input');
    titleInp.type = 'text';
    titleInp.className = 'form-control form-control-sm mod-title';
    titleInp.placeholder = 'Module title (e.g. Module 1: Basics)';
    titleInp.value = title;
    titleInp.addEventListener('input', syncSyllabusJson);

    const topicsInp = document.createElement('input');
    topicsInp.type = 'text';
    topicsInp.className = 'form-control form-control-sm mod-topics';
    topicsInp.placeholder = 'Topics comma-separated (e.g. HTML, CSS, Flexbox)';
    topicsInp.value = Array.isArray(topics) ? topics.join(', ') : (topics || '');
    topicsInp.addEventListener('input', syncSyllabusJson);

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.innerHTML = '<i class="fas fa-trash"></i>';
    delBtn.title = 'Remove module';
    delBtn.style.cssText = 'padding:6px 10px;background:rgba(239,68,68,.1);color:#ef4444;border:none;border-radius:8px;cursor:pointer;font-size:12px;';
    delBtn.onclick = function() {
        row.remove();
        syncSyllabusJson();
    };

    row.appendChild(titleInp);
    row.appendChild(topicsInp);
    row.appendChild(delBtn);
    wrap.appendChild(row);
    syncSyllabusJson();
}

function loadModulesBuilder(rawJson) {
    const wrap = document.getElementById('modulesBuilder');
    wrap.innerHTML = '';
    let list = [];
    if (rawJson) {
        try {
            const parsed = JSON.parse(rawJson);
            if (Array.isArray(parsed)) list = parsed;
            else if (Array.isArray(parsed?.modules)) list = parsed.modules;
            else if (Array.isArray(parsed?.course?.modules)) list = parsed.course.modules;
        } catch (e) { list = []; }
    }
    if (list.length === 0) {
        addModuleRow('', []);
    } else {
        list.forEach(m => addModuleRow(m.title || '', m.topics || []));
    }
}

function syncSyllabusJson() {
    const rows = document.querySelectorAll('#modulesBuilder .module-row');
    const out = [];
    rows.forEach(r => {
        const t = r.querySelector('.mod-title').value.trim();
        const tops = r.querySelector('.mod-topics').value
            .split(',')
            .map(s => s.trim())
            .filter(Boolean);
        if (t || tops.length > 0) {
            out.push({ title: t || 'Module', topics: tops });
        }
    });
    document.getElementById('modalSyllabus').value = out.length > 0 ? JSON.stringify(out) : '';
}

function openAddModal() {
    document.getElementById('modalTitle').textContent = 'Add Course';
    document.getElementById('modalId').value = '';
    document.getElementById('modalName').value = '';
    const catSel = document.getElementById('modalCategory');
    const customCat = document.getElementById('modalCategoryCustom');
    if (catSel.options.length > 0) catSel.value = catSel.options[0].value;
    customCat.value = '';
    customCat.style.display = catSel.value === '__custom__' ? 'block' : 'none';
    document.getElementById('modalOrder').value = 0;
    document.getElementById('modalActive').checked = true;
    document.getElementById('modalPrice').value    = '';
    document.getElementById('modalInstallment').value = '';
    document.getElementById('modalDuration').value  = '';
    document.getElementById('modalDescription').value = '';
    document.getElementById('modalLevel').value    = 'Beginner to Pro';
    document.getElementById('modalLearningOutcomes').value = '';
    document.getElementById('modalTechStack').value = '';
    loadModulesBuilder('');
    clearImage();
    document.getElementById('modalMsg').style.display = 'none';
    document.getElementById('courseModal').style.display = 'flex';
}

function editCourse(data) {
    compressedImageBlob = null;
    document.getElementById('courseImage').value = '';
    document.getElementById('modalTitle').textContent = 'Edit Course';
    document.getElementById('modalId').value = data.id;
    document.getElementById('modalName').value = data.name;

    const catSel = document.getElementById('modalCategory');
    const exists = [...catSel.options].some(o => o.value === data.category);
    if (exists) {
        catSel.value = data.category;
        document.getElementById('modalCategoryCustom').style.display = 'none';
    } else {
        catSel.value = '__custom__';
        document.getElementById('modalCategoryCustom').style.display = 'block';
        document.getElementById('modalCategoryCustom').value = data.category;
    }

    document.getElementById('modalOrder').value = data.sort_order;
    document.getElementById('modalActive').checked = data.is_active == 1;
    document.getElementById('modalPrice').value        = data.price || '';
    document.getElementById('modalInstallment').value  = data.installment_price || '';
    document.getElementById('modalDuration').value     = data.duration || '';
    document.getElementById('modalDescription').value  = data.description || '';
    document.getElementById('modalLevel').value        = data.level || 'Beginner to Pro';
    document.getElementById('modalLearningOutcomes').value = data.learning_outcomes || '';
    document.getElementById('modalTechStack').value    = data.tech_stack || '';
    loadModulesBuilder(data.syllabus_json || '');
    document.getElementById('existingImage').value     = data.image_url || '';
    document.getElementById('modalMsg').style.display = 'none';

    // Show existing image if present
    if (data.image_url) {
        const rawImg = String(data.image_url).trim();
        const imgSrc = (rawImg.startsWith('http') || rawImg.startsWith('/'))
            ? rawImg
            : '../uploads/' + rawImg.replace(/^uploads\//, '');
        document.getElementById('imgPreviewTag').src = imgSrc;
        document.getElementById('imgPreview').style.display = 'block';
        document.getElementById('imgClear').style.display   = 'block';
        document.getElementById('imgLabel').textContent     = rawImg;
    } else {
        clearImage();
    }

    document.getElementById('courseModal').style.display = 'flex';
}

function closeModal() {
    document.getElementById('courseModal').style.display = 'none';
}

document.getElementById('modalCategory').addEventListener('change', function () {
    document.getElementById('modalCategoryCustom').style.display = this.value === '__custom__' ? 'block' : 'none';
});

function saveCourse() {
    const id       = document.getElementById('modalId').value;
    const name     = document.getElementById('modalName').value.trim();
    let   category = document.getElementById('modalCategory').value;
    if (category === '__custom__') category = document.getElementById('modalCategoryCustom').value.trim();
    const order  = document.getElementById('modalOrder').value;
    const active = document.getElementById('modalActive').checked ? 1 : 0;
    const msg    = document.getElementById('modalMsg');

    if (!name || !category) { showMsg(msg, 'Name and category required.', 'red'); return; }
    syncSyllabusJson();

    const fd = new FormData();
    fd.append('action', id ? 'edit' : 'add');
    if (id) fd.append('id', id);
    fd.append('name', name);
    fd.append('category', category);
    fd.append('sort_order', order);
    fd.append('is_active', active);
    fd.append('price',             document.getElementById('modalPrice').value        || 0);
    fd.append('original_price',    document.getElementById('modalOrigPrice').value     || 0);
    fd.append('installment_price', document.getElementById('modalInstallment').value   || 0);
    fd.append('duration',          document.getElementById('modalDuration').value      || '');
    fd.append('description',       document.getElementById('modalDescription').value   || '');
    fd.append('level',             document.getElementById('modalLevel').value         || 'Beginner to Pro');
    fd.append('learning_outcomes', document.getElementById('modalLearningOutcomes').value || '');
    fd.append('syllabus_json',     document.getElementById('modalSyllabus').value      || '');
    fd.append('tech_stack',        document.getElementById('modalTechStack').value     || '');
    fd.append('existing_image',    document.getElementById('existingImage').value      || '');

    // Attach compressed image (if ready) or original file
    const imgFile = document.getElementById('courseImage').files[0];
    if (compressedImageBlob) {
        fd.append('course_image', compressedImageBlob, 'course.webp');
    } else if (imgFile) {
        fd.append('course_image', imgFile);
    }

    const saveBtn = document.querySelector('#courseModal .cm-footer button[onclick="saveCourse()"]');
    if (saveBtn) { saveBtn.disabled = true; saveBtn.textContent = 'Saving...'; }

    fetch('courses.php', { method: 'POST', body: fd })
        .then(async r => {
            const txt = await r.text();
            try { return JSON.parse(txt); }
            catch { throw new Error(txt.slice(0, 180) || 'Invalid server response'); }
        })
        .then(data => {
            if (data.success) {
                closeModal();
                window.location.href = 'courses.php?saved=' + Date.now();
            } else {
                showMsg(msg, data.message || 'Could not save course.', 'red');
            }
        })
        .catch(err => showMsg(msg, err.message || 'Network error. Please try again.', 'red'))
        .finally(() => {
            if (saveBtn) { saveBtn.disabled = false; saveBtn.textContent = 'Save Course'; }
        });
}

function deleteCourse(id, name) {
    if (!confirm('Delete "' + name + '"?')) return;
    const fd = new FormData();
    fd.append('action', 'delete');
    fd.append('id', id);
    fetch('courses.php', { method: 'POST', body: fd })
        .then(r => r.json())
        .then(data => {
            if (data.success) {
                document.getElementById('row-' + id).remove();
                const counter = document.getElementById('totalCount');
                const match   = counter.textContent.match(/\d+/);
                if (match) counter.textContent = (parseInt(match[0]) - 1) + ' courses';
            } else {
                alert('Error: ' + data.message);
            }
        });
}

function toggleStatus(id, btn) {
    const fd = new FormData();
    fd.append('action', 'toggle');
    fd.append('id', id);
    fetch('courses.php', { method: 'POST', body: fd })
        .then(r => r.json())
        .then(data => {
            if (data.success) {
                const active = data.is_active;
                btn.textContent       = active ? 'Active' : 'Inactive';
                btn.style.background  = active ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)';
                btn.style.color       = active ? '#10b981' : '#ef4444';
                btn.dataset.active    = active;
            }
        });
}

function showMsg(el, text, color) {
    el.textContent    = text;
    el.style.color    = color;
    el.style.display  = 'block';
}

// Close modal on backdrop click
document.getElementById('courseModal').addEventListener('click', function (e) {
    if (e.target === this) closeModal();
});
</script>

<?php admin_foot(); ?>
