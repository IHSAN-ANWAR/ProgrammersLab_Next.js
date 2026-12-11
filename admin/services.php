<?php
require_once __DIR__ . '/../config.php';
require_once __DIR__ . '/admin_layout.php';
send_security_headers();
require_admin();

$conn = get_db();
$csrf = csrf_token();
$error   = '';
$success = '';

// ── Handle POST actions ────────────────────────────────────────────────────
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    csrf_verify();
    $action = $_POST['action'] ?? '';

    if ($action === 'add') {
        $title        = $conn->real_escape_string(trim($_POST['title']        ?? ''));
        $tagline      = $conn->real_escape_string(trim($_POST['tagline']      ?? ''));
        $description  = $conn->real_escape_string(trim($_POST['description']  ?? ''));
        $raw_del      = trim($_POST['deliverables'] ?? '');
        $accent_color = $conn->real_escape_string(trim($_POST['accent_color'] ?? '#5f8bff'));
        $is_active    = isset($_POST['is_active']) ? 1 : 0;

        if ($title === '') {
            $error = 'Title is required.';
        } else {
            // Build deliverables JSON
            $del_arr = array_values(array_filter(array_map('trim', explode(',', $raw_del))));
            $del_json = $conn->real_escape_string(json_encode($del_arr, JSON_UNESCAPED_UNICODE));

            $conn->query("INSERT INTO services (title, tagline, description, deliverables_json, accent_color, is_active)
                          VALUES ('$title','$tagline','$description','$del_json','$accent_color',$is_active)");
            if ($conn->affected_rows > 0) {
                log_activity($conn, 'ADD_SERVICE', "Added service: $title");
                $success = 'Service added successfully.';
            } else {
                $error = 'Could not add service: ' . $conn->error;
            }
        }

    } elseif ($action === 'edit') {
        $id           = (int)($_POST['id'] ?? 0);
        $title        = $conn->real_escape_string(trim($_POST['title']        ?? ''));
        $tagline      = $conn->real_escape_string(trim($_POST['tagline']      ?? ''));
        $description  = $conn->real_escape_string(trim($_POST['description']  ?? ''));
        $raw_del      = trim($_POST['deliverables'] ?? '');
        $accent_color = $conn->real_escape_string(trim($_POST['accent_color'] ?? '#5f8bff'));
        $is_active    = isset($_POST['is_active']) ? 1 : 0;

        if ($id <= 0 || $title === '') {
            $error = 'ID and title are required.';
        } else {
            $del_arr  = array_values(array_filter(array_map('trim', explode(',', $raw_del))));
            $del_json = $conn->real_escape_string(json_encode($del_arr, JSON_UNESCAPED_UNICODE));

            $conn->query("UPDATE services SET title='$title', tagline='$tagline', description='$description',
                          deliverables_json='$del_json', accent_color='$accent_color', is_active=$is_active
                          WHERE id=$id");
            if ($conn->affected_rows >= 0) {
                log_activity($conn, 'EDIT_SERVICE', "Edited service ID $id");
                $success = 'Service updated successfully.';
            } else {
                $error = 'Could not update service: ' . $conn->error;
            }
        }

    } elseif ($action === 'delete') {
        $id = (int)($_POST['id'] ?? 0);
        if ($id > 0) {
            $conn->query("DELETE FROM services WHERE id=$id");
            log_activity($conn, 'DELETE_SERVICE', "Deleted service ID $id");
            $success = 'Service deleted.';
        }
    }
}

// ── Fetch services ─────────────────────────────────────────────────────────
$services = $conn->query("SELECT id, title, tagline, accent_color, is_active, created_at FROM services ORDER BY id DESC");
if ($services === false) {
    $services = null;
}

log_activity($conn, 'VIEW_SERVICES', 'Viewed services list');
$conn->close();

admin_head('Services', 'services');
?>

<div class="pl-page-header">
    <div>
        <h1>Services</h1>
        <div class="pl-breadcrumb">Content → <span>Services</span></div>
    </div>
    <button class="btn btn-sm" style="background:#2563eb;color:#fff;font-weight:600;border-radius:10px;padding:8px 18px;border:none;"
            data-bs-toggle="modal" data-bs-target="#addModal">
        <i class="fas fa-plus me-1"></i> Add Service
    </button>
</div>

<?php if ($error): ?>
<div class="alert alert-danger mb-3" style="border-radius:12px;"><i class="fas fa-exclamation-circle me-2"></i><?= h($error) ?></div>
<?php endif; ?>
<?php if ($success): ?>
<div class="alert alert-success mb-3" style="border-radius:12px;"><i class="fas fa-check-circle me-2"></i><?= h($success) ?></div>
<?php endif; ?>

<div class="pl-card">
    <div class="pl-card-header">
        <h5><i class="fas fa-cogs me-2" style="color:#2563eb"></i>All Services</h5>
        <?php if ($services && $services->num_rows > 0): ?>
        <div class="pl-badge pl-badge-orange" style="padding:6px 14px;font-size:12px;">
            <?= $services->num_rows ?> Service<?= $services->num_rows !== 1 ? 's' : '' ?>
        </div>
        <?php endif; ?>
    </div>
    <div class="pl-card-body">
        <?php if ($services === null): ?>
        <div style="padding:24px;">
            <div class="alert alert-danger mb-0" style="border-radius:12px;">
                <i class="fas fa-exclamation-circle me-2"></i>Could not load services. Please try again.
            </div>
        </div>
        <?php elseif ($services->num_rows > 0):
            $rows = [];
            while ($r = $services->fetch_assoc()) $rows[] = $r;
        ?>
        <div class="table-responsive">
            <table class="pl-table">
                <thead>
                    <tr>
                        <th>#</th>
                        <th>Title</th>
                        <th>Tagline</th>
                        <th>Accent</th>
                        <th>Status</th>
                        <th>Created</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                <?php foreach ($rows as $row): ?>
                <tr>
                    <td style="color:#9ca3af;font-size:12px;"><?= (int)$row['id'] ?></td>
                    <td><strong><?= h($row['title']) ?></strong></td>
                    <td style="color:#6b7280;max-width:200px;"><?= h(mb_substr($row['tagline'] ?? '', 0, 50)) ?></td>
                    <td>
                        <span style="display:inline-flex;align-items:center;gap:6px;">
                            <span style="width:16px;height:16px;border-radius:4px;background:<?= h($row['accent_color']) ?>;display:inline-block;border:1px solid #e2e8f0;"></span>
                            <span style="font-size:11.5px;color:#6b7280;"><?= h($row['accent_color']) ?></span>
                        </span>
                    </td>
                    <td>
                        <?php if ($row['is_active']): ?>
                        <span class="pl-badge pl-badge-green">Active</span>
                        <?php else: ?>
                        <span class="pl-badge" style="background:rgba(239,68,68,.1);color:#b91c1c;">Inactive</span>
                        <?php endif; ?>
                    </td>
                    <td style="color:#9ca3af;font-size:12px;white-space:nowrap;">
                        <i class="fas fa-calendar-alt me-1"></i>
                        <?= h(date('d M Y', strtotime($row['created_at']))) ?>
                    </td>
                    <td>
                        <div style="display:flex;gap:6px;">
                            <button class="pl-btn-icon pl-btn-view"
                                    onclick="openEdit(<?= htmlspecialchars(json_encode($row), ENT_QUOTES) ?>)"
                                    title="Edit">
                                <i class="fas fa-edit"></i>
                            </button>
                            <form method="post" style="display:inline;" onsubmit="return confirm('Delete this service?')">
                                <input type="hidden" name="csrf_token" value="<?= h($csrf) ?>">
                                <input type="hidden" name="action" value="delete">
                                <input type="hidden" name="id" value="<?= (int)$row['id'] ?>">
                                <button type="submit" class="pl-btn-icon pl-btn-del" title="Delete">
                                    <i class="fas fa-trash"></i>
                                </button>
                            </form>
                        </div>
                    </td>
                </tr>
                <?php endforeach; ?>
                </tbody>
            </table>
        </div>
        <?php else: ?>
        <div class="pl-empty">
            <i class="fas fa-cogs"></i>
            <p>No services yet. Add one above.</p>
        </div>
        <?php endif; ?>
    </div>
</div>

<!-- ── Add Modal ──────────────────────────────────────────────────────────── -->
<div class="modal fade" id="addModal" tabindex="-1">
    <div class="modal-dialog modal-lg modal-dialog-centered">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title"><i class="fas fa-plus me-2" style="color:#2563eb"></i>Add Service</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
                <form method="post">
                    <input type="hidden" name="csrf_token" value="<?= h($csrf) ?>">
                    <input type="hidden" name="action" value="add">
                    <div class="row g-3">
                        <div class="col-md-8">
                            <label class="form-label fw-600" style="font-size:13px;">Title <span style="color:#ef4444">*</span></label>
                            <input type="text" name="title" class="form-control" required placeholder="e.g. Web Development">
                        </div>
                        <div class="col-md-4">
                            <label class="form-label fw-600" style="font-size:13px;">Accent Color</label>
                            <input type="text" name="accent_color" class="form-control" value="#5f8bff" placeholder="#5f8bff">
                        </div>
                        <div class="col-12">
                            <label class="form-label fw-600" style="font-size:13px;">Tagline</label>
                            <input type="text" name="tagline" class="form-control" placeholder="Short tagline">
                        </div>
                        <div class="col-12">
                            <label class="form-label fw-600" style="font-size:13px;">Description</label>
                            <textarea name="description" class="form-control" rows="3" placeholder="Detailed description"></textarea>
                        </div>
                        <div class="col-12">
                            <label class="form-label fw-600" style="font-size:13px;">Deliverables <span style="color:#9ca3af;font-weight:400">(comma-separated)</span></label>
                            <textarea name="deliverables" class="form-control" rows="2" placeholder="e.g. Responsive Design, SEO Optimized, Fast Loading"></textarea>
                        </div>
                        <div class="col-12">
                            <div class="form-check">
                                <input class="form-check-input" type="checkbox" name="is_active" id="add_is_active" value="1" checked>
                                <label class="form-check-label" for="add_is_active" style="font-size:13px;">Active</label>
                            </div>
                        </div>
                        <div class="col-12 d-flex justify-content-end gap-2 pt-2">
                            <button type="button" class="btn btn-light" data-bs-dismiss="modal">Cancel</button>
                            <button type="submit" class="btn" style="background:#2563eb;color:#fff;font-weight:600;">
                                <i class="fas fa-plus me-1"></i> Add Service
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    </div>
</div>

<!-- ── Edit Modal ─────────────────────────────────────────────────────────── -->
<div class="modal fade" id="editModal" tabindex="-1">
    <div class="modal-dialog modal-lg modal-dialog-centered">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title"><i class="fas fa-edit me-2" style="color:#3b82f6"></i>Edit Service</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
                <form method="post" id="editForm">
                    <input type="hidden" name="csrf_token" value="<?= h($csrf) ?>">
                    <input type="hidden" name="action" value="edit">
                    <input type="hidden" name="id" id="edit_id">
                    <div class="row g-3">
                        <div class="col-md-8">
                            <label class="form-label fw-600" style="font-size:13px;">Title <span style="color:#ef4444">*</span></label>
                            <input type="text" name="title" id="edit_title" class="form-control" required>
                        </div>
                        <div class="col-md-4">
                            <label class="form-label fw-600" style="font-size:13px;">Accent Color</label>
                            <input type="text" name="accent_color" id="edit_accent_color" class="form-control">
                        </div>
                        <div class="col-12">
                            <label class="form-label fw-600" style="font-size:13px;">Tagline</label>
                            <input type="text" name="tagline" id="edit_tagline" class="form-control">
                        </div>
                        <div class="col-12">
                            <label class="form-label fw-600" style="font-size:13px;">Description</label>
                            <textarea name="description" id="edit_description" class="form-control" rows="3"></textarea>
                        </div>
                        <div class="col-12">
                            <label class="form-label fw-600" style="font-size:13px;">Deliverables <span style="color:#9ca3af;font-weight:400">(comma-separated)</span></label>
                            <textarea name="deliverables" id="edit_deliverables" class="form-control" rows="2"></textarea>
                        </div>
                        <div class="col-12">
                            <div class="form-check">
                                <input class="form-check-input" type="checkbox" name="is_active" id="edit_is_active" value="1">
                                <label class="form-check-label" for="edit_is_active" style="font-size:13px;">Active</label>
                            </div>
                        </div>
                        <div class="col-12 d-flex justify-content-end gap-2 pt-2">
                            <button type="button" class="btn btn-light" data-bs-dismiss="modal">Cancel</button>
                            <button type="submit" class="btn" style="background:#3b82f6;color:#fff;font-weight:600;">
                                <i class="fas fa-save me-1"></i> Save Changes
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    </div>
</div>

<script>
function openEdit(row) {
    document.getElementById('edit_id').value           = row.id;
    document.getElementById('edit_title').value        = row.title        ?? '';
    document.getElementById('edit_tagline').value      = row.tagline      ?? '';
    document.getElementById('edit_accent_color').value = row.accent_color ?? '#5f8bff';
    document.getElementById('edit_is_active').checked  = row.is_active == 1;
    // We need full data for description + deliverables — load via fetch
    fetch(`get_service.php?id=${row.id}`)
        .then(r => r.json())
        .then(data => {
            if (data.success) {
                document.getElementById('edit_description').value  = data.service.description  ?? '';
                document.getElementById('edit_deliverables').value = data.service.deliverables ?? '';
            }
        })
        .catch(() => {
            // If helper doesn't exist, leave blank
            document.getElementById('edit_description').value  = '';
            document.getElementById('edit_deliverables').value = '';
        });
    new bootstrap.Modal(document.getElementById('editModal')).show();
}
</script>

<?php admin_foot(); ?>
