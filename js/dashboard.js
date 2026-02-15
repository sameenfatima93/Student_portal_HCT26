// Dashboard Logic
class Dashboard {
    static init() {
        this.renderDashboard();
    }

    static renderDashboard() {
        const dashboardContent = document.getElementById('dashboard-content');
        if (!dashboardContent) return;

        const user = Auth.getCurrentUser();
        const lostFoundItems = Storage.get('lost_found_items');
        const complaints = Storage.get('complaints');
        const volunteers = Storage.get('volunteers');

        // Stats Logic
        let totalReports, activeComplaints, itemsMatched, eventsRegistered;

        if (user.role === 'admin') {
            // Admin sees GLOBAL stats
            totalReports = lostFoundItems.length;
            activeComplaints = complaints.filter(item => item.status !== 'Resolved').length;
            itemsMatched = lostFoundItems.filter(item => item.status === 'Resolved').length;
            eventsRegistered = volunteers.length;
        } else {
            // Student sees PERSONAL stats
            totalReports = lostFoundItems.filter(item => item.userId === user.id).length;
            activeComplaints = complaints.filter(item => item.userId === user.id && item.status !== 'Resolved').length;
            itemsMatched = lostFoundItems.filter(item => item.userId === user.id && item.status === 'Resolved').length;
            eventsRegistered = volunteers.filter(v => v.userId === user.id).length;
        }

        dashboardContent.innerHTML = `
            <div class="col-md-4 mb-4">
                <div class="card bg-info text-white h-100">
                    <div class="card-body text-center">
                        <i class="fas fa-search fa-3x mb-3"></i>
                        <h5 class="card-title">${user.role === 'admin' ? 'Total Reports' : 'My Lost Items'}</h5>
                        <p class="card-text display-4">${totalReports}</p>
                    </div>
                </div>
            </div>
            <div class="col-md-4 mb-4">
                <div class="card bg-warning text-dark h-100">
                    <div class="card-body text-center">
                        <i class="fas fa-exclamation-circle fa-3x mb-3"></i>
                        <h5 class="card-title">${user.role === 'admin' ? 'Active Complaints' : 'My Complaints'}</h5>
                        <p class="card-text display-4">${activeComplaints}</p>
                    </div>
                </div>
            </div>
            <div class="col-md-4 mb-4">
                <div class="card bg-success text-white h-100">
                    <div class="card-body text-center">
                        <i class="fas fa-hand-holding-heart fa-3x mb-3"></i>
                        <h5 class="card-title">${user.role === 'admin' ? 'Total Volunteers' : 'Volunteer Status'}</h5>
                        <p class="card-text display-6">${user.role === 'admin' ? eventsRegistered : (eventsRegistered > 0 ? 'Registered' : 'Not Registered')}</p>
                    </div>
                </div>
            </div>

            <div class="col-12 mt-4">
                <h3>${user.role === 'admin' ? 'System Activity' : 'Recent Activity'}</h3>
                <div class="list-group">
                    ${this.getRecentActivity(user, lostFoundItems, complaints)}
                </div>
            </div>
        `;
    }

    static getRecentActivity(user, lostFound, complaints) {
        let activity = [];

        lostFound.forEach(item => {
            if (user.role === 'admin' || item.userId === user.id) {
                activity.push({
                    type: 'Lost & Found',
                    text: `${item.title}`,
                    status: item.status,
                    date: item.date,
                    color: item.type === 'Lost' ? 'danger' : 'success',
                    icon: 'box-open'
                });
            }
        });

        complaints.forEach(item => {
            if (user.role === 'admin' || item.userId === user.id) {
                activity.push({
                    type: 'Complaint',
                    text: `${item.category}: ${item.description.substring(0, 20)}...`,
                    status: item.status,
                    date: item.date,
                    color: 'warning',
                    icon: 'exclamation-circle'
                });
            }
        });

        // Sort by date (newest first)
        activity.reverse();

        if (activity.length === 0) {
            return '<div class="list-group-item">No recent activity.</div>';
        }

        return activity.slice(0, 5).map(act => `
            <a href="#" class="list-group-item list-group-item-action" aria-current="true">
                <div class="d-flex w-100 justify-content-between">
                    <h5 class="mb-1">${act.type}</h5>
                    <small>${act.date}</small>
                </div>
                <p class="mb-1">${act.text}</p>
                <small>Status: <span class="badge bg-${act.color}">${act.status}</span></small>
            </a>
        `).join('');
    }
}
