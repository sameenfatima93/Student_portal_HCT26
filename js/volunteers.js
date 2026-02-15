// Volunteers Logic
class Volunteers {
    static init() {
        this.renderList();
        this.setupEventListeners();
    }

    static setupEventListeners() {
        const form = document.getElementById('volunteer-form');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.addVolunteer();
            });
        }
    }

    static addVolunteer() {
        const eventName = document.getElementById('v-event').value;
        const availability = document.getElementById('v-availability').value;
        const contact = document.getElementById('v-contact').value;
        const user = Auth.getCurrentUser();

        if (!user) {
            Swal.fire('Error', 'You must be logged in!', 'error');
            return;
        }

        const volunteer = {
            id: Date.now().toString(36),
            userId: user.id,
            userName: user.name,
            eventName,
            availability,
            contact,
            date: new Date().toLocaleDateString()
        };

        Storage.add('volunteers', volunteer);

        // Close modal and reset form
        const modalEl = document.getElementById('addVolunteerModal');
        const modal = bootstrap.Modal.getInstance(modalEl);
        if (modal) {
            modal.hide();
        } else {
            // Fallback if instance not found (e.g. if opened via data-bs-toggle but not initialized in JS)
            const newModal = new bootstrap.Modal(modalEl);
            newModal.hide();
        }
        document.getElementById('volunteer-form').reset();

        Swal.fire({
            icon: 'success',
            title: 'Registered Successfully',
            timer: 1500,
            showConfirmButton: false
        });

        this.renderList();
    }

    static renderList() {
        const listContainer = document.getElementById('volunteers-list');
        const items = Storage.get('volunteers');
        // Admin view showing volunteer list. For now, let's show all to everyone or maybe just current user registrations + a list for admins?
        // "Simple admin view showing volunteer list"
        // Let's show all volunteers for now as a community board, or just user's.
        // User request: "Register volunteers & show volunteer list"
        // Let's show the list of all volunteers to everyone to encourage participation.

        if (!listContainer) return;

        if (items.length === 0) {
            listContainer.innerHTML = '<p class="text-center text-muted">No volunteers registered yet.</p>';
            return;
        }

        listContainer.innerHTML = `
            <div class="col-12">
                <div class="card">
                    <div class="card-body">
                        <div class="table-responsive">
                            <table class="table table-hover">
                                <thead>
                                    <tr>
                                        <th>Name</th>
                                        <th>Event</th>
                                        <th>Availability</th>
                                        <th>Date Registered</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${items.map(item => `
                                        <tr>
                                            <td>${item.userName}</td>
                                            <td>${item.eventName}</td>
                                            <td><span class="badge bg-info text-dark">${item.availability}</span></td>
                                            <td>${item.date}</td>
                                        </tr>
                                    `).join('')}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
}
