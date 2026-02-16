class Auth {
    // Register new user (Async)
    static async register(user) {
        const { data, error } = await supabaseClient.auth.signUp({
            email: user.email,
            password: user.password,
            options: {
                data: {
                    name: user.name,
                    role: user.role
                }
            }
        });

        if (error) {
            throw new Error(error.message);
        }

        return data.user;
    }

    // Login user (Async)
    static async login(email, password) {
        const { data, error } = await supabaseClient.auth.signInWithPassword({
            email: email,
            password: password
        });

        if (error) {
            throw new Error(error.message);
        }

        return data.user;
    }

    // Logout (Async)
    static async logout() {
        const { error } = await supabaseClient.auth.signOut();
        if (error) throw new Error(error.message);
        window.location.reload();
    }

    // Get Current User (Synchronous check of local session state managed by Supabase client)
    // Note: supabase.auth.getUser() is async and verifies with server. 
    // supabase.auth.getSession() gives local session.
    // For simple UI checks, we can try to get the session user.
    static getCurrentUser() {
        // This is tricky because standard supabase usage is async or listener based.
        // For compatibility with rest of app (which calls Auth.getCurrentUser() synchronously),
        // we might need to rely on the side-effect of onAuthStateChange updating a local variable or localStorage.
        // However, Supabase persists session to localStorage by default.

        // Let's try to parse the supabase token from localStorage if we need sync access,
        // OR better, Refactor app.js to use the async approach.
        // For now, let's return the user from the last known session if stored, 
        // OR return null and rely on the async check in app.js.

        // TEMPORARY HACK for sync calls in other modules:
        // We will store the supabase user in 'currentUser' localStorage key on successful login/session load
        // so the rest of the app (dashboard etc) works without full refactor.
        return JSON.parse(localStorage.getItem('currentUser'));
    }
}

class AuthUI {
    static init() {
        const loginForm = document.getElementById('login-form');
        const signupForm = document.getElementById('signup-form');
        const showSignupBtn = document.getElementById('show-signup');
        const showLoginBtn = document.getElementById('show-login');
        const logoutBtn = document.getElementById('logout-btn');

        if (loginForm) {
            loginForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const email = document.getElementById('login-email').value;
                const password = document.getElementById('login-password').value;
                // We don't need role for login usually, but we might if we were simulating. 
                // With supabase, role is in user user_metadata.

                try {
                    const user = await Auth.login(email, password);
                    // Extract custom data for app compatibility
                    const appUser = {
                        id: user.id,
                        email: user.email,
                        name: user.user_metadata.name || user.email.split('@')[0],
                        role: user.user_metadata.role || 'student'
                    };
                    localStorage.setItem('currentUser', JSON.stringify(appUser));

                    Swal.fire({
                        icon: 'success',
                        title: 'Login Successful',
                        text: `Welcome back!`,
                        timer: 1500,
                        showConfirmButton: false
                    }).then(() => {
                        window.location.reload();
                    });
                } catch (error) {
                    Swal.fire({
                        icon: 'error',
                        title: 'Login Failed',
                        text: error.message
                    });
                }
            });
        }

        if (signupForm) {
            signupForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const name = document.getElementById('signup-name').value;
                const email = document.getElementById('signup-email').value;
                const password = document.getElementById('signup-password').value;
                const role = document.getElementById('login-role').value || 'student';

                try {
                    const user = { name, email, password, role };
                    await Auth.register(user);
                    Swal.fire({
                        icon: 'success',
                        title: 'Registration Successful',
                        text: 'Please check your email to confirm registration (if enabled) or login.',
                        timer: 2000,
                        showConfirmButton: false
                    }).then(() => {
                        this.toggleForms();
                    });
                } catch (error) {
                    Swal.fire({
                        icon: 'error',
                        title: 'Registration Failed',
                        text: error.message
                    });
                }
            });
        }

        if (showSignupBtn) {
            showSignupBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.toggleForms();
            });
        }

        if (showLoginBtn) {
            showLoginBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.toggleForms();
            });
        }

        if (logoutBtn) {
            logoutBtn.addEventListener('click', async () => {
                localStorage.removeItem('currentUser');
                await Auth.logout();
            });
        }
    }

    static toggleForms() {
        document.getElementById('login-form').classList.toggle('d-none');
        document.getElementById('signup-form').classList.toggle('d-none');
    }

    static showAuth() {
        document.getElementById('auth-section').classList.remove('d-none');
        document.getElementById('app-layout').classList.add('d-none');
    }

    static showApp() {
        document.getElementById('auth-section').classList.add('d-none');
        document.getElementById('app-layout').classList.remove('d-none');
    }
}
