document.addEventListener('DOMContentLoaded', () => {
    // Initialize Auth UI
    AuthUI.init();

    // Check Supabase Authentication State
    supabaseClient.auth.getSession().then(({ data: { session } }) => {
        handleSession(session);
    });

    supabaseClient.auth.onAuthStateChange((event, session) => {
        handleSession(session);
    });

    function handleSession(session) {
        if (session) {
            // User is logged in
            const user = session.user;
            // Sync with local storage for app compatibility
            const appUser = {
                id: user.id,
                email: user.email,
                name: user.user_metadata.name || user.email.split('@')[0],
                role: user.user_metadata.role || 'student'
            };
            localStorage.setItem('currentUser', JSON.stringify(appUser));

            AuthUI.showApp();
            loadModule('dashboard');
            document.getElementById('user-name-display').textContent = appUser.name;
        } else {
            // User is logged out
            localStorage.removeItem('currentUser');
            AuthUI.showAuth();
        }
    }

    // Navigation Logic
    document.addEventListener('click', (e) => {
        // Handle Sidebar Links
        const navLink = e.target.closest('.nav-item-link');
        if (navLink) {
            e.preventDefault();
            const module = navLink.getAttribute('data-module');
            loadModule(module);

            // Update active state
            document.querySelectorAll('.nav-item-link').forEach(link => link.classList.remove('active'));
            navLink.classList.add('active');
        }

        // Handle Logout
        if (e.target.closest('#logout-btn')) {
            Auth.logout();
        }

        // Toggle Sidebar
        if (e.target.closest('#sidebar-toggle')) {
            document.querySelector('.sidebar').classList.toggle('show');
            const overlay = document.getElementById('sidebar-overlay');
            if (overlay) {
                overlay.classList.toggle('show');
                // Ensure overlay is display block before opacity transition effectively
                if (overlay.classList.contains('show')) overlay.style.display = 'block';
                else setTimeout(() => { if (!overlay.classList.contains('show')) overlay.style.display = 'none'; }, 300);
            }
        }

        // Close logic overlay or link click on mobile
        if (e.target.id === 'sidebar-overlay' || (e.target.closest('.nav-item-link') && window.innerWidth < 768)) {
            document.querySelector('.sidebar').classList.remove('show');
            const overlay = document.getElementById('sidebar-overlay');
            if (overlay) {
                overlay.classList.remove('show');
                setTimeout(() => { if (!overlay.classList.contains('show')) overlay.style.display = 'none'; }, 300);
            }
        }
    });
});

function loadModule(moduleName) {
    // Hide all modules
    document.querySelectorAll('.module-section').forEach(el => el.classList.add('d-none'));

    // Show selected module
    const module = document.getElementById(`${moduleName}-section`);
    if (module) {
        module.classList.remove('d-none');
    }

    // Initialize module specific logic if needed
    if (moduleName === 'dashboard' && typeof Dashboard !== 'undefined') Dashboard.init();
    if (moduleName === 'lost-found' && typeof LostFound !== 'undefined') LostFound.init();
    if (moduleName === 'complaints' && typeof Complaints !== 'undefined') Complaints.init();
    if (moduleName === 'volunteers' && typeof Volunteers !== 'undefined') Volunteers.init();
}
