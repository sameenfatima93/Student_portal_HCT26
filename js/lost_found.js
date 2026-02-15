// Lost & Found Logic
class LostFound {
    static init() {
        this.renderList();
        this.setupEventListeners();
    }

    static setupEventListeners() {
        const form = document.getElementById('lost-found-form');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.addItem();
            });
        }
    }

    static addItem() {
        const type = document.getElementById('lf-type').value;
        const title = document.getElementById('lf-title').value;
        const description = document.getElementById('lf-description').value;
        const fileInput = document.getElementById('lf-image');
        const user = Auth.getCurrentUser();

        if (!user) {
            Swal.fire('Error', 'You must be logged in!', 'error');
            return;
        }

        const saveItem = (imageUrl) => {
            const item = {
                id: Date.now().toString(36),
                userId: user.id,
                userName: user.name,
                type,
                title,
                description,
                imageUrl: imageUrl || 'https://via.placeholder.com/150?text=No+Image',
                status: 'Pending',
                date: new Date().toLocaleDateString()
            };

            Storage.add('lost_found_items', item);

            // Reset form
            document.getElementById('lost-found-form').reset();

            Swal.fire({
                icon: 'success',
                title: 'Item Posted',
                timer: 1500,
                showConfirmButton: false
            });

            this.renderList();
        };

        if (fileInput.files && fileInput.files[0]) {
            const reader = new FileReader();
            reader.onload = function (e) {
                saveItem(e.target.result);
            };
            reader.readAsDataURL(fileInput.files[0]);
        } else {
            saveItem(null);
        }
    }

    static renderList() {
        const listContainer = document.getElementById('lost-found-list');
        const items = Storage.get('lost_found_items');
        const user = Auth.getCurrentUser();

        if (!listContainer) return;

        if (items.length === 0) {
            listContainer.innerHTML = `
                <div class="text-center p-4 text-muted">
                    <i class="fas fa-box-open fa-3x mb-3 opacity-50"></i>
                    <p>No items reported yet.</p>
                </div>
            `;
            return;
        }

        // Show newest first
        const sortedItems = items.reverse();

        listContainer.innerHTML = sortedItems.map(item => `
            <div class="card mb-3 border-0 shadow-sm hover-shadow transition-all">
                <div class="row g-0">
                    <div class="col-4">
                        <img src="${item.imageUrl}" class="img-fluid rounded-start h-100 object-fit-cover" 
                             alt="${item.title}" style="min-height: 120px; max-height: 120px; width: 100%;">
                    </div>
                    <div class="col-8">
                        <div class="card-body p-3">
                            <div class="d-flex justify-content-between align-items-start mb-1">
                                <h6 class="card-title mb-0 fw-bold text-truncate" style="max-width: 70%;">${item.title}</h6>
                                <span class="badge ${item.type === 'Lost' ? 'bg-danger-subtle text-danger' : 'bg-success-subtle text-success'} rounded-pill" style="font-size: 0.7rem;">
                                    ${item.type}
                                </span>
                            </div>
                            <p class="card-text text-muted small mb-2 line-clamp-2" style="font-size: 0.85rem;">
                                ${item.description}
                            </p>
                            <div class="d-flex justify-content-between align-items-center mt-auto">
                                <small class="text-xs text-muted">
                                    <i class="far fa-clock me-1"></i>${item.date}
                                </small>
                                ${user && (user.id === item.userId || user.role === 'admin') ? `
                                    <div class="btn-group">
                                        ${item.status === 'Pending' ?
                    `<button class="btn btn-sm btn-link text-success p-0 me-2" onclick="LostFound.markFound('${item.id}')" title="Mark Resolved">
                                                <i class="fas fa-check-circle"></i>
                                            </button>` :
                    `<span class="text-success small me-2"><i class="fas fa-check-circle"></i></span>`
                }
                                        <button class="btn btn-sm btn-link text-danger p-0" onclick="LostFound.deleteItem('${item.id}')" title="Delete">
                                            <i class="fas fa-trash-alt"></i>
                                        </button>
                                    </div>
                                ` : ''}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');
    }

    static deleteItem(id) {
        Swal.fire({
            title: 'Are you sure?',
            text: "You won't be able to revert this!",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Yes, delete it!'
        }).then((result) => {
            if (result.isConfirmed) {
                Storage.delete('lost_found_items', id);
                this.renderList();
                Swal.fire('Deleted!', 'Your item has been deleted.', 'success');
            }
        });
    }

    static markFound(id) {
        Storage.update('lost_found_items', id, { status: 'Resolved' });
        this.renderList();
        Swal.fire('Updated!', 'Item status marked as Resolved.', 'success');
    }
}
