
import api from './api';

class AuthService {

    // Initialize CSRF token and save it
    async initializeCsrf() {
        const { data } = await api.get('/auth/csrf');

        sessionStorage.setItem('csrfToken', data);

        return data;
    }

    // Register user
    async register({ fullName, email, password }) {

        const { data } = await api.post('/auth/register', {
            fullName: fullName.trim(),
            email: email.trim().toLowerCase(),
            password,
        });

        await this.initializeCsrf();

        return data;
    }

    // Login user
    async login({ email, password }) {

        const { data } = await api.post('/auth/login', {
            email: email.trim().toLowerCase(),
            password,
        });

        // Fetch a fresh CSRF token after login
        await this.initializeCsrf();

        return data;
    }

    // Get current user
    async me() {
        const { data } = await api.get('/auth/me');
        return data;
    }

    // Logout user
    async logout() {

        // Ensure a CSRF token exists before logout
        if (!sessionStorage.getItem('csrfToken')) {
            await this.initializeCsrf();
        }

        const { data } = await api.post('/auth/logout');

        sessionStorage.removeItem('csrfToken');

        return data;
    }

    // Common error handler
    static getErrorMessage(
        err,
        fallback = 'Something went wrong. Please try again.'
    ) {
        if (err?.response) {
            const data = err.response.data;

            if (typeof data === 'string' && data.trim()) {
                return data;
            }

            return data?.message || data?.error || fallback;
        }

        if (err?.request) {
            return 'Cannot reach the server. Please check your connection.';
        }

        return fallback;
    }
}

export const getErrorMessage = AuthService.getErrorMessage;

export default new AuthService();
