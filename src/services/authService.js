import api, { clearCsrfToken, initCsrf } from './api';

class AuthService {

    // Register user
    async register({ fullName, email, password }) {
        const { data } = await api.post('/auth/register', {
            fullName: fullName.trim(),
            email: email.trim().toLowerCase(),
            password,
        });

        return data;
    }

    // Login user
    async login({ email, password }) {
        const { data } = await api.post('/auth/login', {
            email: email.trim().toLowerCase(),
            password,
        });

        try {
            await initCsrf(true);
        } catch (error) {
            console.error('Failed to refresh CSRF token after login:', error);
        }

        return data;
    }

    // Get current user
    async me() {
        const { data } = await api.get('/auth/me');
        return data;
    }

    // Logout user
    async logout() {
        try {
            const { data } = await api.post('/auth/logout');
            return data;
        } finally {
            clearCsrfToken();
        }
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
