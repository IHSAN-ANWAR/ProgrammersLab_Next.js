<?php
require_once __DIR__ . '/../config.php';
require_once __DIR__ . '/admin_layout.php';
send_security_headers();
require_admin();

$conn = get_db();
$csrf = csrf_token();
$error   = '';
$success = '';

// ── Slug helper ────────────────────────────────────────────────────────────
function make_slug(string $str): string {
    $str = strtolower(trim($str));
    $str = preg_replace('/[^a-z0-9]+/', '-', $str);
    return trim($str, '-');
}

// ── Handle POST actions ────────────────────────────────────────────────────
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    csrf_verify();
    $action = $_POST['action'] ?? '';

    if ($action === 'add' || $action === 'edit') {
        $title       = $conn->real_escape_string(trim($_POST['title']       ?? ''));
        $slug_raw    = trim($_POST['slug'] ?? '');
        $slug        = $conn->real_escape_string($slug_raw !== '' ? $slug_raw : make_slug(trim($_POST['title'] ?? '')));
        $client      = $conn->real_escape_string(trim($_POST['client']      ?? ''));
        $description = $conn->real_escape_string(trim($_POST['description'] ?? ''));
        $image_url   = $conn->real_escape_string(trim($_POST['image_url']   ?? ''));
        $raw_tags    = trim($_POST['tags'] ?? '');
        $metric      = $conn->real_escape_string(trim($_POST['metric']      ?? ''));
        $sub_metric  = $conn->real_escape_string(trim($_POST['sub_metric']  ?? ''));
        $accent_color = $conn->real_escape_string(trim($_POST['accent_color'] ?? '#5f8bff'));
        $category_id = (int)($_POST['category_id'] ?? 0);
        $sort_order  = (int)($_POST['sort_order'] ?? 0);
        $is_featured = isset($_POST['is_featured']) ? 1 : 0;
        $is_active   = isset($_POST['is_active'])   ? 1 : 0;

        if ($title === '') {
            $error = 'Title is required.';
        } else {
            $tags_arr  = array_values(array_filter(array_map('trim', explode(',', $raw_tags))));
            $tags_json = $conn->real_escape_string(json_encode($tags_arr, JSON_UNESCAPED_UNICODE));
            $cat_val   = $category_id > 0 ? $category_id : 'NULL';

            if ($action === 'add') {
                $conn->query("INSERT INTO portfolio (title, slug, client, description, image_url, tags_json, metric, sub_metric, accent_color, category_id, is_featured, is_active, sort_order)
                              VALUES ('$title','$slug','$client','$description','$image_url','$tags_json','$metric','$sub_metric','$accent_color',$cat_val,$is_featured,$is_active,$sort_order)");
                if ($conn->affected_rows > 0) {
                    log_activity($conn, 'ADD_PORTFOLIO', "Added portfolio: $title");
                    $success = 'Portfolio item added successfully.';
                } else {
                    $error = 'Could not add portfolio item: ' . $conn->error;
                }
            } else {
                $id = (int)($_POST['id'] ?? 0);
                if ($id <= 0) {
                    $error = 'Invalid ID.';
                } else {
                    $conn->query("UPDATE portfolio SET title='$title', slug='$slug', client='$client', description='$description',
                                  image_url='$image_url', tags_json='$tags_json', metric='$metric', sub_metric='$sub_metric',
                                  accent_color='$accent_color', category_id=$cat_val, is_featured=$is_featured,
                                  is_active=$is_active, sort_order=$sort_order WHERE id=$id");
                    if ($conn->affected_rows >= 0) {
                        log_activity($conn, 'EDIT_PORTFOLIO', "Edited portfolio ID $id");
                        $success = 'Portfolio item updated successfully.';
                    } else {
                        $error = 'Could not update portfolio item: ' . $conn->error;
                    }
                }
            }
        }

    } elseif ($action === 'delete') {
        $id = (int)($_POST['id'] ?? 0);
        if ($id > 0) {
            $conn->query("DELETE FROM portfolio WHERE id=$id");
            log_activity($conn, 'DELETE_PORTFOLIO', "Deleted portfolio ID $id");
            $success = 'Portfolio item deleted.';
        }
    }
}

// ── Filter by category ─────────────────────────────────────────────────────
$filter_cat = (int)($_GET['category_id'] ?? 0);

// ── Fetch categories for dropdown ──────────────────────────────────────────
$cat_res  = $conn->query("SELECT id, name FROM portfolio_categories WHERE is_active=1 ORDER BY sort_order ASC, name ASC");
$cat_list = [];
if ($cat_res) {
    while ($c = $cat_res->fetch_assoc()) $cat_list[] = $c;
}

// ── Fetch portfolio items ──────────────────────────────────────────────────
$where = $filter_cat > 0 ? "WHERE p.category_id=$filter_cat" : '';
$items = $conn->query(
    "SELECT p.id, p.title, p.slug, p.client, p.image_url, p.metric, p.accent_color,
            p.is_featured, p.is_active, p.sort_order, p.created_at,
            pc.name AS category_name
     FROM portfolio p
     LEFT JOIN portfolio_categories pc ON p.category_id = pc.id
     $where
     ORDER BY p.sort_order ASC, p.id DESC"
);
if ($items === false) {
    $items = null;
}

log_activity($conn, 'VIEW_PORTFOLIO', 'Viewed portfolio list');
$conn->close();

admin_head('Portfolio', 'portfolio');
?>

<div class="pl-page-header">
    <div>
        <h1>Portfolio</h1>
        <div class="pl-breadcrumb">Content → <span>Portfolio</span></div>
    </div>
    <button class="btn btn-sm" style="background:#2563eb;color:#fff;font-weight:600;border-radius:10px;padding:8px 18px;border:none;"
            data-bs-toggle="modal" data-bs-target="#addModal">
        <i class="fas fa-plus me-1"></i> Add Item
    </button>
</div>

<?php if ($error): ?>
<div class="alert alert-danger mb-3" style="border-radius:12px;"><i class="fas fa-exclamation-circle me-2"></i><?= h($error) ?></div>
<?php endif; ?>
<?php if ($success): ?>
<div class="alert alert-success mb-3" style="border-radius:12px;"><i class="fas fa-check-circle me-2"></i><?= h($success) ?></div>
<?php endif; ?>

<!-- Category filter -->
<div class="mb-3 d-flex align-items-center gap-2" style="flex-wrap:wrap;">
    <span style="font-size:13px;color:#6b7280;font-weight:600;">Filter by category:</span>
    <form method="get" style="display:inline;">
        <select name="category_id" class="form-select form-select-sm" style="width:220px;border-radius:10px;font-size:13px;" onchange="this.form.submit()">
            <option value="0" <?= $filter_cat === 0 ? 'selected' : '' ?>>All Categories</option>
            <?php foreach ($cat_list as $c): ?>
            <option value="<?= (int)$c['id'] ?>" <?= $filter_cat === (int)$c['id'] ? 'selected' : '' ?>>
                <?= h($c['name']) ?>
            </option>
            <?php endforeach; ?>
        </select>
    </form>
    <?php if ($filter_cat > 0): ?>
    <a href="portfolio.php" style="font-size:12px;color:#9ca3af;text-decoration:none;">✕ Clear filter</a>
    <?php endif; ?>
</div>

<div class="pl-card">
    <div class="pl-card-header">
        <h5><i class="fas fa-briefcase me-2" style="color:#8b5cf6"></i>All Portfolio Items</h5>
        <?php if ($items && $items->num_rows > 0): ?>
        <div class="pl-badge pl-badge-purple" style="padding:6px 14px;font-size:12px;">
            <?= $items->num_rows ?> Item<?= $items->num_rows !== 1 ? 's' : '' ?>
        </div>
        <?php endif; ?>
    </div>
    <div class="pl-card-body">
        <?php if ($items === null): ?>
        <div style="padding:24px;">
            <div class="alert alert-danger mb-0" style="border-radius:12px;">
                <i class="fas fa-exclamation-circle me-2"></i>Could not load portfolio items. Please try again.
            </div>
        </div>
        <?php elseif ($items->num_rows > 0):
            $rows = [];
            while ($r = $items->fetch_assoc()) $rows[] = $r;
        ?>
        <div class="table-responsive">
            <table class="pl-table">
                <thead>
                    <tr>
                        <th>#</th>
                        <th>Title</th>
                        <th>Category</th>
                        <th>Client</th>
                        <th>Metric</th>
                        <th>Accent</th>
                        <th>Featured</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                <?php foreach ($rows as $row): ?>
                <tr>
                    <td style="color:#9ca3af;font-size:12px;"><?= (int)$row['id'] ?></td>
                    <td>
                        <div style="display:flex;align-items:center;gap:10px;">
                            <?php if ($row['image_url']): ?>
                            <img src="<?= h($row['image_url']) ?>" alt=""
                                 style="width:36px;height:36px;border-radius:8px;object-fit:cover;flex-shrink:0;border:1px solid #e2e8f0;"
                                 onerror="this.style.display='none'">
                            <?php endif; ?>
                            <strong><?= h($row['title']) ?></strong>
                        </div>
                    </td>
                    <td>
                        <?php if ($row['category_name']): ?>
                        <span class="pl-badge pl-badge-blue"><?= h($row['category_name']) ?></span>
                        <?php else: ?>
                        <span style="color:#9ca3af;font-size:12px;">—</span>
                        <?php endif; ?>
                    </td>
                    <td style="color:#6b7280;"><?= h($row['client'] ?? '—') ?></td>
                    <td style="color:#6b7280;font-size:12px;"><?= h($row['metric'] ?? '—') ?></td>
                    <td>
                        <span style="display:inline-flex;align-items:center;gap:6px;">
                            <span style="width:16px;height:16px;border-radius:4px;background:<?= h($row['accent_color']) ?>;display:inline-block;border:1px solid #e2e8f0;"></span>
                        </span>
                    </td>
                    <td>
                        <?php if ($row['is_featured']): ?>
                        <span class="pl-badge pl-badge-orange">Featured</span>
                        <?php else: ?>
                        <span style="color:#9ca3af;font-size:12px;">—</span>
                        <?php endif; ?>
                    </td>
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
                                    onclick="openEdit(<?= (int)$row['id'] ?>)"
                                    title="Edit">
                                <i class="fas fa-edit"></i>
                            </button>
                            <form method="post" style="display:inline;" onsubmit="return confirm('Delete this portfolio item?')">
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
            <i class="fas fa-briefcase"></i>
            <p>No portfolio items yet. Add one above.</p>
        </div>
        <?php endif; ?>
    </div>
</div>

<!-- ── Add Modal ──────────────────────────────────────────────────────────── -->
<div class="modal fade" id="addModal" tabindex="-1">
    <div class="modal-dialog modal-xl modal-dialog-centered modal-dialog-scrollable">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title"><i class="fas fa-plus me-2" style="color:#2563eb"></i>Add Portfolio Item</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
                <form method="post">
                    <input type="hidden" name="csrf_token" value="<?= h($csrf) ?>">
                    <input type="hidden" name="action" value="add">
                    <div class="row g-3">
                        <div class="col-md-6">
                            <label class="form-label fw-600" style="font-size:13px;">Title <span style="color:#ef4444">*</span></label>
                            <input type="text" name="title" class="form-control" required placeholder="e.g. E-Commerce Platform">
                        </div>
                        <div class="col-md-6">
                            <label class="form-label fw-600" style="font-size:13px;">Slug <span style="color:#9ca3af;font-weight:400">(auto-generated if blank)</span></label>
                            <input type="text" name="slug" class="form-control" placeholder="e.g. e-commerce-platform">
                        </div>
                        <div class="col-md-6">
                            <label class="form-label fw-600" style="font-size:13px;">Client</label>
                            <input type="text" name="client" class="form-control" placeholder="Client name">
                        </div>
                        <div class="col-md-6">
                            <label class="form-label fw-600" style="font-size:13px;">Category</label>
                            <select name="category_id" class="form-select">
                                <option value="0">— None —</option>
                                <?php foreach ($cat_list as $c): ?>
                                <option value="<?= (int)$c['id'] ?>"><?= h($c['name']) ?></option>
                                <?php endforeach; ?>
                            </select>
                        </div>
                        <div class="col-12">
                            <label class="form-label fw-600" style="font-size:13px;">Description</label>
                            <textarea name="description" class="form-control" rows="3" placeholder="Project description"></textarea>
                        </div>
                        <div class="col-12">
                            <label class="form-label fw-600" style="font-size:13px;">Image URL</label>
                            <input type="text" name="image_url" class="form-control" placeholder="https://example.com/image.jpg">
                        </div>
                        <div class="col-12">
                            <label class="form-label fw-600" style="font-size:13px;">Tags <span style="color:#9ca3af;font-weight:400">(comma-separated)</span></label>
                            <textarea name="tags" class="form-control" rows="2" placeholder="e.g. React, Node.js, MySQL"></textarea>
                        </div>
                        <div class="col-md-4">
                            <label class="form-label fw-600" style="font-size:13px;">Metric</label>
                            <input type="text" name="metric" class="form-control" placeholder="e.g. 300% Growth">
                        </div>
                        <div class="col-md-4">
                            <label class="form-label fw-600" style="font-size:13px;">Sub-metric</label>
                            <input type="text" name="sub_metric" class="form-control" placeholder="e.g. in Revenue">
                        </div>
                        <div class="col-md-4">
                            <label class="form-label fw-600" style="font-size:13px;">Accent Color</label>
                            <input type="text" name="accent_color" class="form-control" value="#5f8bff" placeholder="#5f8bff">
                        </div>
                        <div class="col-md-4">
                            <label class="form-label fw-600" style="font-size:13px;">Sort Order</label>
                            <input type="number" name="sort_order" class="form-control" value="0" min="0">
                        </div>
                        <div class="col-md-4 d-flex align-items-end gap-3 pb-1">
                            <div class="form-check">
                                <input class="form-check-input" type="checkbox" name="is_featured" id="add_is_featured" value="1">
                                <label class="form-check-label" for="add_is_featured" style="font-size:13px;">Featured</label>
                            </div>
                            <div class="form-check">
                                <input class="form-check-input" type="checkbox" name="is_active" id="add_is_active" value="1" checked>
                                <label class="form-check-label" for="add_is_active" style="font-size:13px;">Active</label>
                            </div>
                        </div>
                        <div class="col-12 d-flex justify-content-end gap-2 pt-2">
                            <button type="button" class="btn btn-light" data-bs-dismiss="modal">Cancel</button>
                            <button type="submit" class="btn" style="background:#2563eb;color:#fff;font-weight:600;">
                                <i class="fas fa-plus me-1"></i> Add Item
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
    <div class="modal-dialog modal-xl modal-dialog-centered modal-dialog-scrollable">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title"><i class="fas fa-edit me-2" style="color:#3b82f6"></i>Edit Portfolio Item</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
                <form method="post" id="editForm">
                    <input type="hidden" name="csrf_token" value="<?= h($csrf) ?>">
                    <input type="hidden" name="action" value="edit">
                    <input type="hidden" name="id" id="edit_id">
                    <div class="row g-3">
                        <div class="col-md-6">
                            <label class="form-label fw-600" style="font-size:13px;">Title <span style="color:#ef4444">*</span></label>
                            <input type="text" name="title" id="edit_title" class="form-control" required>
                        </div>
                        <div class="col-md-6">
                            <label class="form-label fw-600" style="font-size:13px;">Slug</label>
                            <input type="text" name="slug" id="edit_slug" class="form-control">
                        </div>
                        <div class="col-md-6">
                            <label class="form-label fw-600" style="font-size:13px;">Client</label>
                            <input type="text" name="client" id="edit_client" class="form-control">
                        </div>
                        <div class="col-md-6">
                            <label class="form-label fw-600" style="font-size:13px;">Category</label>
                            <select name="category_id" id="edit_category_id" class="form-select">
                                <option value="0">— None —</option>
                                <?php foreach ($cat_list as $c): ?>
                                <option value="<?= (int)$c['id'] ?>"><?= h($c['name']) ?></option>
                                <?php endforeach; ?>
                            </select>
                        </div>
                        <div class="col-12">
                            <label class="form-label fw-600" style="font-size:13px;">Description</label>
                            <textarea name="description" id="edit_description" class="form-control" rows="3"></textarea>
                        </div>
                        <div class="col-12">
                            <label class="form-label fw-600" style="font-size:13px;">Image URL</label>
                            <input type="text" name="image_url" id="edit_image_url" class="form-control">
                        </div>
                        <div class="col-12">
                            <label class="form-label fw-600" style="font-size:13px;">Tags <span style="color:#9ca3af;font-weight:400">(comma-separated)</span></label>
                            <textarea name="tags" id="edit_tags" class="form-control" rows="2"></textarea>
                        </div>
                        <div class="col-md-4">
                            <label class="form-label fw-600" style="font-size:13px;">Metric</label>
                            <input type="text" name="metric" id="edit_metric" class="form-control">
                        </div>
                        <div class="col-md-4">
                            <label class="form-label fw-600" style="font-size:13px;">Sub-metric</label>
                            <input type="text" name="sub_metric" id="edit_sub_metric" class="form-control">
                        </div>
                        <div class="col-md-4">
                            <label class="form-label fw-600" style="font-size:13px;">Accent Color</label>
                            <input type="text" name="accent_color" id="edit_accent_color" class="form-control">
                        </div>
                        <div class="col-md-4">
                            <label class="form-label fw-600" style="font-size:13px;">Sort Order</label>
                            <input type="number" name="sort_order" id="edit_sort_order" class="form-control" min="0">
                        </div>
                        <div class="col-md-4 d-flex align-items-end gap-3 pb-1">
                            <div class="form-check">
                                <input class="form-check-input" type="checkbox" name="is_featured" id="edit_is_featured" value="1">
                                <label class="form-check-label" for="edit_is_featured" style="font-size:13px;">Featured</label>
                            </div>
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
function openEdit(id) {
    fetch(`get_portfolio.php?id=${id}`)
        .then(r => r.json())
        .then(data => {
            if (!data.success) { alert('Could not load item.'); return; }
            const p = data.item;
            document.getElementById('edit_id').value           = p.id;
            document.getElementById('edit_title').value        = p.title        ?? '';
            document.getElementById('edit_slug').value         = p.slug         ?? '';
            document.getElementById('edit_client').value       = p.client       ?? '';
            document.getElementById('edit_description').value  = p.description  ?? '';
            document.getElementById('edit_image_url').value    = p.image_url    ?? '';
            document.getElementById('edit_tags').value         = p.tags         ?? '';
            document.getElementById('edit_metric').value       = p.metric       ?? '';
            document.getElementById('edit_sub_metric').value   = p.sub_metric   ?? '';
            document.getElementById('edit_accent_color').value = p.accent_color ?? '#5f8bff';
            document.getElementById('edit_sort_order').value   = p.sort_order   ?? 0;
            document.getElementById('edit_is_featured').checked = p.is_featured == 1;
            document.getElementById('edit_is_active').checked   = p.is_active   == 1;
            const catSel = document.getElementById('edit_category_id');
            catSel.value = p.category_id ?? 0;
            new bootstrap.Modal(document.getElementById('editModal')).show();
        });
}
</script>

<?php admin_foot(); ?>
