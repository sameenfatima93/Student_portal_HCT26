// Complaints Logic
class Complaints {
    static init() {
        this.renderList();
        this.setupEventListeners();
    }

    static setupEventListeners() {
        const form = document.getElementById('complaint-form');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.addComplaint();
            });
        }
    }

    static addComplaint() {
        const category = document.getElementById('c-category').value;
        const description = document.getElementById('c-description').value;
        const priority = document.getElementById('c-priority').value;
        const user = Auth.getCurrentUser();

        if (!user) {
            Swal.fire('Error', 'You must be logged in!', 'error');
            return;
        }

        const complaint = {
            id: Date.now().toString(36),
            userId: user.id,
            userName: user.name,
            category,
            description,
            priority,
            status: 'Submitted',
            date: new Date().toLocaleDateString()
        };

        Storage.add('complaints', complaint);

        // Reset form
        document.getElementById('complaint-form').reset();

        Swal.fire({
            icon: 'success',
            title: 'Complaint Submitted',
            timer: 1500,
            showConfirmButton: false
        });

        this.renderList();
    }

    static renderList() {
        const listContainer = document.getElementById('complaints-list');
        const items = Storage.get('complaints');
        const user = Auth.getCurrentUser();

        if (!listContainer) return;

        // Filter: Users see their own, Admin sees all (assuming simple logic for now, or just all for everyone?)
        // Requirement says "Show user's own items" for Lost & Found, simpler for complaints usually means user tracking.
        // But dashboard might show all. Let's show user specific here, and maybe all for admin if we had one.
        // User requested "Show user's own items" for Lost & Found, but "Submit complaint & track status" for Complaints.
        // Let's show user's own complaints here.

        if (items.length === 0) {
            // ... (keep empty state if needed, but logic below handles empty filtered list)
        }

        // Filter: Admin sees all, Student sees own
        const displayItems = (user.role === 'admin') ? items : items.filter(item => item.userId === user.id);

        if (displayItems.length === 0) {
            listContainer.innerHTML = `
                <div class="text-center p-4 text-muted">
                    <i class="fas fa-clipboard-list fa-3x mb-3 opacity-50"></i>
                    <p>No complaints found.</p>
                </div>
            `;
            return;
        }

        // Show newest first
        const sortedItems = displayItems.reverse();

        listContainer.innerHTML = sortedItems.map(item => `
            <div class="card mb-3 border-0 shadow-sm hover-shadow transition-all">
                <div class="card-body p-3">
                    <div class="d-flex justify-content-between align-items-start mb-2">
                        <div class="d-flex align-items-center gap-2">
                             <div class="icon-circle bg-primary-subtle text-primary-custom rounded-circle d-flex align-items-center justify-content-center" style="width: 32px; height: 32px;">
                                <i class="fas fa-${this.getCategoryIcon(item.category)}"></i>
                             </div>
                             <div>
                                <h6 class="mb-0 fw-bold text-dark">${item.category}</h6>
                                <small class="text-muted" style="font-size: 0.75rem;">
                                    ${item.date} ${user.role === 'admin' ? `by ${item.userName}` : ''}
                                </small>
                             </div>
                        </div>
                        <span class="badge ${this.getStatusBadge(item.status)} rounded-pill px-3 py-1">
                            ${item.status}
                        </span>
                    </div>
                    
                    <p class="card-text text-muted small mb-3 bg-light p-2 rounded border-0">
                        ${item.description}
                    </p>

                    <div class="d-flex justify-content-between align-items-center border-top pt-2 mt-2">
                        <div class="d-flex align-items-center gap-2">
                            <small class="text-muted fw-bold" style="font-size: 0.75rem;">Priority:</small>
                            <span class="badge ${this.getPriorityBadge(item.priority)} rounded-1" style="font-size: 0.7rem;">
                                ${item.priority}
                            </span>
                        </div>
                        
                        <!-- Admin Actions -->
                        ${user.role === 'admin' ? `
                            <div class="d-flex gap-2">
                                <div class="dropdown">
                                    <button class="btn btn-sm btn-outline-secondary dropdown-toggle py-0" type="button" data-bs-toggle="dropdown" aria-expanded="false" style="font-size: 0.8rem;">
                                        Status
                                    </button>
                                    <ul class="dropdown-menu">
                                        <li><a class="dropdown-item" href="#" onclick="Complaints.updateStatus('${item.id}', 'In Progress')">In Progress</a></li>
                                        <li><a class="dropdown-item" href="#" onclick="Complaints.updateStatus('${item.id}', 'Resolved')">Resolved</a></li>
                                    </ul>
                                </div>
                                <button class="btn btn-sm btn-outline-danger py-0" onclick="Complaints.deleteComplaint('${item.id}')" title="Delete">
                                    <i class="fas fa-trash"></i>
                                </button>
                            </div>
                        ` : ''}

                    </div>
                </div>
            </div>
        `).join('');
    }

    static updateStatus(id, newStatus) {
        Storage.update('complaints', id, { status: newStatus });
        this.renderList();
        Swal.fire({ title: 'Updated!', text: `Status changed to ${newStatus}`, icon: 'success', timer: 1000, showConfirmButton: false });
    }

    static deleteComplaint(id) {
        Swal.fire({
            title: 'Delete Complaint?',
            text: "This action cannot be undone.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Delete'
        }).then((result) => {
            if (result.isConfirmed) {
                Storage.delete('complaints', id);
                this.renderList();
                Swal.fire('Deleted!', 'Complaint has been deleted.', 'success');
            }
        });
    }

    static getCategoryIcon(category) {
        switch (category) {
            case 'Infrastructure': return 'building';
            case 'Academic': return 'book';
            case 'Cleanliness': return 'broom';
            default: return 'exclamation-circle';
        }
    }

    static getPriorityBadge(priority) {
        switch (priority) {
            case 'Low': return 'bg-success-subtle text-success';
            case 'Medium': return 'bg-warning-subtle text-warning';
            case 'High': return 'bg-danger-subtle text-danger';
            default: return 'bg-secondary-subtle text-secondary';
        }
    }

    static getStatusBadge(status) {
        switch (status) {
            case 'Submitted': return 'bg-secondary-subtle text-secondary';
            case 'In Progress': return 'bg-warning-subtle text-warning';
            case 'Resolved': return 'bg-success-subtle text-success';
            default: return 'bg-light text-dark';
        }
    }
}
