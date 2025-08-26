// Simple Authentication Handler
class AuthManager {
    constructor() {
        this.setupForms();
        this.setupPasswordToggles();
    }

    // Setup form submission handlers
    setupForms() {
        // Wait for DOM to be ready
        document.addEventListener('DOMContentLoaded', () => {
            const loginForm = document.getElementById('loginForm');
            const signupForm = document.getElementById('signupForm');

            if (loginForm) {
                loginForm.addEventListener('submit', (e) => this.handleLogin(e));
            }

            if (signupForm) {
                signupForm.addEventListener('submit', (e) => this.handleSignup(e));
            }
        });
    }

    // Setup password visibility toggle buttons
    setupPasswordToggles() {
        const toggleButtons = document.querySelectorAll('.password-toggle');

        toggleButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                const input = button.parentElement.querySelector('.form-input');
                const icon = button.querySelector('i');

                // Toggle between password and text type
                if (input.type === 'password') {
                    input.type = 'text';
                    icon.classList.remove('fa-eye');
                    icon.classList.add('fa-eye-slash');
                } else {
                    input.type = 'password';
                    icon.classList.remove('fa-eye-slash');
                    icon.classList.add('fa-eye');
                }
            });
        });
    }

    // Handle login form submission
    async handleLogin(e) {
        e.preventDefault();
        e.stopPropagation();

        const form = e.target;
        const submitBtn = form.querySelector('button[type="submit"]');

        // Get form values directly
        const email = form.querySelector('#email').value.trim();
        const password = form.querySelector('#password').value;
        const remember = form.querySelector('#remember') ? form.querySelector('#remember').checked : false;

        // Basic validation
        if (!email || !password) {
            this.showMessage('Please fill in all fields', 'error');
            return;
        }

        // Show loading state
        this.showLoading(submitBtn, true);

        // Prepare login data
        const loginData = {
            email: email,
            password: password,
            remember: remember
        };

        try {
            // Send login request to server
            const response = await fetch('/api/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(loginData)
            });

            const data = await response.json();

            if (data.success) {
                this.showMessage('Login successful! Redirecting...', 'success');
                // Redirect to dashboard after 1 second
                setTimeout(() => {
                    window.location.href = '/dashboard';
                }, 1000);
            } else {
                this.showMessage(data.message, 'error');
            }
        } catch (error) {
            console.error('Login error:', error);
            this.showMessage('Network error. Please try again.', 'error');
        } finally {
            this.showLoading(submitBtn, false);
        }
    }

    // Handle signup form submission
    async handleSignup(e) {
        e.preventDefault();
        e.stopPropagation();

        const form = e.target;
        const submitBtn = form.querySelector('button[type="submit"]');

        // Get form values directly
        const firstName = form.querySelector('#firstName').value.trim();
        const lastName = form.querySelector('#lastName').value.trim();
        const email = form.querySelector('#email').value.trim();
        const password = form.querySelector('#password').value;

        // Basic validation
        if (!firstName || !lastName || !email || !password) {
            this.showMessage('Please fill in all fields', 'error');
            return;
        }

        if (password.length < 8) {
            this.showMessage('Password must be at least 8 characters long', 'error');
            return;
        }

        // Show loading state
        this.showLoading(submitBtn, true);

        // Prepare signup data
        const signupData = {
            firstName: firstName,
            lastName: lastName,
            email: email,
            password: password
        };

        try {
            // Send signup request to server
            const response = await fetch('/api/signup', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(signupData)
            });

            const data = await response.json();

            if (data.success) {
                this.showMessage('Account created successfully! Redirecting to login...', 'success');
                // Redirect to login page after 1.5 seconds
                setTimeout(() => {
                    window.location.href = '/login';
                }, 1500);
            } else {
                this.showMessage(data.message, 'error');
            }
        } catch (error) {
            console.error('Signup error:', error);
            this.showMessage('Network error. Please try again.', 'error');
        } finally {
            this.showLoading(submitBtn, false);
        }
    }

    // Show loading spinner on button
    showLoading(button, isLoading) {
        const btnText = button.querySelector('.btn-text');
        const btnLoader = button.querySelector('.btn-loader');

        if (isLoading) {
            btnText.style.display = 'none';
            btnLoader.style.display = 'flex';
            button.disabled = true;
        } else {
            btnText.style.display = 'block';
            btnLoader.style.display = 'none';
            button.disabled = false;
        }
    }

    // Show message to user
    showMessage(message, type) {
        // Find or create message element
        let messageElement = document.getElementById('authMessage');

        if (!messageElement) {
            messageElement = document.createElement('div');
            messageElement.id = 'authMessage';
            messageElement.className = 'auth-message';

            const form = document.querySelector('.form');
            form.insertBefore(messageElement, form.firstChild);
        }

        // Set message content and style
        messageElement.textContent = message;
        messageElement.className = `auth-message ${type}`;
        messageElement.style.display = 'block';

        // Auto-hide success messages after 3 seconds
        if (type === 'success') {
            setTimeout(() => {
                messageElement.style.display = 'none';
            }, 3000);
        }
    }
}

// Initialize authentication when page loads
function initializeAuth(formType) {
    window.authManager = new AuthManager();
    console.log(`Authentication initialized for ${formType} form`);
}

// Make function available globally
window.initializeBackendAuth = initializeAuth;

// Auto-initialize when script loads
document.addEventListener('DOMContentLoaded', function() {
    console.log('Initializing authentication...');
    window.authManager = new AuthManager();
});