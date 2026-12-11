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
        $name         = $conn->real_escape_string(trim($_POST['name']         ?? ''));
        $slug         = $conn->real_escape_string(trim($_POST['slug']         ?? ''));
        $accent_color = $conn->real_escape_string(trim($_POST['accent_color'] ?? '#5f8bff'));
        $sort_order   = (int)($_POST['sort_order'] ?? 0);
        $is_active    = isset($_POST['is_active']) ? 1 : 0;

        if ($name === '') {
            $error = 'Name is required.';
        } else {
            if ($slug === '') {
                $slug = $conn->real_escape_string(strtolower(preg_replace('/[^a-z0-9]+/i', '-', trim($_POST['name']))));
            }
            $conn->query("INSERT INTO portfolio_categories (name, slug, accent_color, sort_order, is_active)
                          VALUES ('$name','$slug','$accent_color',$sort_order,$is_active)");
            if ($conn->affected_rows > 0) {
                log_activity($conn, 'ADD_PORTFOLIO_CAT', "Added category: $name");
                $success = 'Category added successfully.';
            } else {
                $error = 'Could not add category: ' . $conn->error;
            }
        }

    } elseif ($action === 'edit') {
        $id           = (int)($_POST['id'] ?? 0);
        $name         = $conn->real_escape_string(trim($_POST['name']         ?? ''));
        $slug         = $conn->real_escape_string(trim($_POST['slug']         ?? ''));
        $accent_color = $conn->real_escape_string(trim($_POST['accent_color'] ?? '#5f8bff'));
        $sort_order   = (int)($_POST['sort_order'] ?? 0);
        $is_active    = isset($_POST['is_active']) ? 1 : 0;

        if ($id <= 0 || $name === '') {
            $error = 'ID and name are required.';
        } else {
            if ($slug === '') {
                $slug = $conn->real_escape_string(strtolower(preg_replace('/[^a-z0-9]+/i', '-', trim($_POST['name']))));
            }
            $conn->query("UPDATE portfolio_categories SET name='$name', slug='$slug', accent_color='$accent_color',
                          sort_order=$sort_order, is_active=$is_active WHERE id=$id");
            if ($conn->affected_rows >= 0) {
                log_activity($conn, 'EDIT_PORTFOLIO_CAT', "Edited category ID $id");
                $success = 'Category updated successfully.';
            } else {
                $error = 'Could not update category: ' . $conn->error;
            }
        }

    } elseif ($action === 'delete') {
        $id = (int)($_POST['id'] ?? 0);
        if ($id > 0) {
            $conn->query("DELETE FROM portfolio_categories WHERE id=$id");
            log_activity($conn, 'DELETE_PORTFOLIO_CAT', "Deleted category ID $id");
            $success = 'Category deleted.';
        }
    }
}

// ── Fetch categories ───────────────────────────────────────────────────────
$categories = $conn->query("SELECT id, name, slug, accent_color, sort_order, is_active FROM portfolio_categories ORDER BY sort_order ASC, id DESC");
if ($categories === false) {
    $categories = null;
}

log_activity($conn, 'VIEW_PORTFOLIO_CATS', 'Viewed portfolio categories list');
$conn->close();

admin_head('Portfolio Categories', 'portfolio_categories');
?>

<div class="pl-page-header">
    <div>
        <h1>Portfolio Categories</h1>
        <div class="pl-breadcrumb">Content → <span>Portfolio Categories</span></div>
    </div>
    <button class="btn btn-sm" style="background:#2563eb;color:#fff;font-weight:600;border-radius:10px;padding:8px 18px;border:none;"
            data-bs-toggle="modal" data-bs-target="#addModal">
        <i class="fas fa-plus me-1"></i> Add Category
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
        <h5><i class="fas fa-tags me-2" style="color:#2563eb"></i>All Categories</h5>
        <?php if ($categories && $categories->num_rows > 0): ?>
        <div class="pl-badge pl-badge-orange" style="padding:6px 14px;font-size:12px;">
            <?= $categories->num_rows ?> Categor<?= $categories->num_rows !== 1 ? 'ies' : 'y' ?>
        </div>
        <?php endif; ?>
    </div>
    <div class="pl-card-body">
        <?php if ($categories === null): ?>
        <div style="padding:24px;">
            <div class="alert alert-danger mb-0" style="border-radius:12px;">
                <i class="fas fa-exclamation-circle me-2"></i>Could not load categories. Please try again.
            </div>
        </div>
        <?php elseif ($categories->num_rows > 0):
            $rows = [];
            while ($r = $categories->fetch_assoc()) $rows[] = $r;
        ?>
        <div class="table-responsive">
            <table class="pl-table">
                <thead>
                    <tr>
                        <th>#</th>
                        <th>Name</th>
                        <th>Slug</th>
                        <th>Accent</th>
                        <th>Sort</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                <?php foreach ($rows as $row): ?>
                <tr>
                    <td style="color:#9ca3af;font-size:12px;"><?= (int)$row['id'] ?></td>
                    <td><strong><?= h($row['name']) ?></strong></td>
                    <td style="color:#6b7280;font-family:monospace;font-size:12px;"><?= h($row['slug']) ?></td>
                    <td>
                        <span style="display:inline-flex;align-items:center;gap:6px;">
                            <span style="width:16px;height:16px;border-radius:4px;background:<?= h($row['accent_color']) ?>;display:inline-block;border:1px solid #e2e8f0;"></span>
                            <span style="font-size:11.5px;color:#6b7280;"><?= h($row['accent_color']) ?></span>
                        </span>
                    </td>
                    <td style="color:#6b7280;font-size:13px;"><?= (int)$row['sort_order'] ?></td>
                    <td>
                        <?php if ($row['is_active']): ?>
                        <span class="pl-badge pl-badge-green">Active</span>
                        <?php else: ?>
                        <span class="pl-badge" style="background:rgba(239,68,68,.1);color:#b91c1c;">Inactive</span>
                        <?php endif; ?>
                    </td>
                    <td>
                        <div style="display:flex;gap:6px;">
                            <button class="pl-btn-icon pl-btn-view"
                                    onclick="openEdit(<?= htmlspecialchars(json_encode($row), ENT_QUOTES) ?>)"
                                    title="Edit">
                                <i class="fas fa-edit"></i>
                            </button>
                            <form method="post" style="display:inline;" onsubmit="return confirm('Delete this category?')">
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
            <i class="fas fa-tags"></i>
            <p>No categories yet. Add one above.</p>
        </div>
        <?php endif; ?>
    </div>
</div>

<!-- ── Add Modal ──────────────────────────────────────────────────────────── -->
<div class="modal fade" id="addModal" tabindex="-1">
    <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title"><i class="fas fa-plus me-2" style="color:#2563eb"></i>Add Category</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
                <form method="post">
                    <input type="hidden" name="csrf_token" value="<?= h($csrf) ?>">
                    <input type="hidden" name="action" value="add">
                    <div class="row g-3">
                        <div class="col-12">
                            <label class="form-label fw-600" style="font-size:13px;">Name <span style="color:#ef4444">*</span></label>
                            <input type="text" name="name" class="form-control" required placeholder="e.g. Web Apps">
                        </div>
                        <div class="col-12">
                            <label class="form-label fw-600" style="font-size:13px;">Slug <span style="color:#9ca3af;font-weight:400">(auto-generated if blank)</span></label>
                            <input type="text" name="slug" class="form-control" placeholder="e.g. web-apps">
                        </div>
                        <div class="col-md-7">
                            <label class="form-label fw-600" style="font-size:13px;">Accent Color</label>
                            <input type="text" name="accent_color" class="form-control" value="#5f8bff" placeholder="#5f8bff">
                        </div>
                        <div class="col-md-5">
                            <label class="form-label fw-600" style="font-size:13px;">Sort Order</label>
                            <input type="number" name="sort_order" class="form-control" value="0" min="0">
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
                                <i class="fas fa-plus me-1"></i> Add Category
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
    <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title"><i class="fas fa-edit me-2" style="color:#3b82f6"></i>Edit Category</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
                <form method="post" id="editForm">
                    <input type="hidden" name="csrf_token" value="<?= h($csrf) ?>">
                    <input type="hidden" name="action" value="edit">
                    <input type="hidden" name="id" id="edit_id">
                    <div class="row g-3">
                        <div class="col-12">
                            <label class="form-label fw-600" style="font-size:13px;">Name <span style="color:#ef4444">*</span></label>
                            <input type="text" name="name" id="edit_name" class="form-control" required>
                        </div>
                        <div class="col-12">
                            <label class="form-label fw-600" style="font-size:13px;">Slug</label>
                            <input type="text" name="slug" id="edit_slug" class="form-control">
                        </div>
                        <div class="col-md-7">
                            <label class="form-label fw-600" style="font-size:13px;">Accent Color</label>
                            <input type="text" name="accent_color" id="edit_accent_color" class="form-control">
                        </div>
                        <div class="col-md-5">
                            <label class="form-label fw-600" style="font-size:13px;">Sort Order</label>
                            <input type="number" name="sort_order" id="edit_sort_order" class="form-control" min="0">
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
    document.getElementById('edit_name').value         = row.name         ?? '';
    document.getElementById('edit_slug').value         = row.slug         ?? '';
    document.getElementById('edit_accent_color').value = row.accent_color ?? '#5f8bff';
    document.getElementById('edit_sort_order').value   = row.sort_order   ?? 0;
    document.getElementById('edit_is_active').checked  = row.is_active == 1;
    new bootstrap.Modal(document.getElementById('editModal')).show();
}
</script>

<?php admin_foot(); ?>
