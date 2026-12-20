
import axios from 'axios';

const baseURL =  import.meta.env.VITE_API_BASE_URL;;

if (!baseURL) {
    console.error('VITE_API_BASE_URL is not defined. Check your .env.development/.env.production or Netlify env settings.');
}

const api = axios.create({
    baseURL,
    withCredentials: true,
    withXSRFToken: true,
    xsrfCookieName: 'XSRF-TOKEN',
    xsrfHeaderName: 'X-XSRF-TOKEN',
});

const SAFE_METHODS = new Set(['get', 'head', 'options', 'trace']);

let csrfToken = null;
let csrfTokenPromise = null;

const readCookie = (name) => {
    if (typeof document === 'undefined') return null;

    const cookies = document.cookie ? document.cookie.split('; ') : [];

    for (const cookie of cookies) {
        const [key, ...rest] = cookie.split('=');

        if (key === name) {
            return decodeURIComponent(rest.join('='));
        }
    }

    return null;
};

const extractCsrfToken = (response) => {
    const data = response?.data;

    if (typeof data === 'string' && data.trim()) {
        return data.trim();
    }

    if (data && typeof data === 'object') {
        const token = data.token || data.csrfToken || data.value;

        if (typeof token === 'string' && token.trim()) {
            return token.trim();
        }
    }

    return readCookie('XSRF-TOKEN');
};

export const initCsrf = async (force = false) => {
    if (!force && csrfToken) return csrfToken;
    if (!force && csrfTokenPromise) return csrfTokenPromise;

    csrfTokenPromise = api.get('/auth/csrf')
        .then((response) => {
            csrfToken = extractCsrfToken(response);
            return csrfToken;
        })
        .catch((error) => {
            csrfToken = readCookie('XSRF-TOKEN');
            throw error;
        })
        .finally(() => {
            csrfTokenPromise = null;
        });

    return csrfTokenPromise;
};

export const clearCsrfToken = () => {
    csrfToken = null;
    csrfTokenPromise = null;
};

api.interceptors.request.use(async (config) => {
    const method = (config.method || 'get').toLowerCase();

    if (SAFE_METHODS.has(method)) return config;

    config.headers = config.headers ?? {};

    const headerName = config.xsrfHeaderName || 'X-XSRF-TOKEN';

    if (!config.headers[headerName]) {
        let token = csrfToken;

        if (!token) {
            try {
                token = await initCsrf();
            } catch (error) {
                token = readCookie('XSRF-TOKEN');
                console.error('Failed to initialize CSRF token:', error);
            }
        }

        if (token) {
            config.headers[headerName] = token;
        }
    }

    return config;
});

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;
        const method = (originalRequest?.method || 'get').toLowerCase();
        const status = error.response?.status;

        if (
            status === 403 &&
            originalRequest &&
            !originalRequest._csrfRetry &&
            !SAFE_METHODS.has(method)
        ) {
            originalRequest._csrfRetry = true;

            try {
                const token = await initCsrf(true);

                if (token) {
                    originalRequest.headers = originalRequest.headers ?? {};
                    originalRequest.headers[
                        originalRequest.xsrfHeaderName || 'X-XSRF-TOKEN'
                    ] = token;

                    return api(originalRequest);
                }
            } catch (refreshError) {
                console.error('Failed to refresh CSRF token:', refreshError);
            }
        }

        return Promise.reject(error);
    }
);

export default api;