
import axios from 'axios';

const api = axios.create({
    baseURL: 'https://miracle-ai-helpdesk.onrender.com',
    withCredentials: true,
});

// Attach CSRF token to state-changing requests
api.interceptors.request.use((config) => {
    const csrfToken = sessionStorage.getItem('csrfToken');

    const method = config.method?.toLowerCase();

    if (
        csrfToken &&
        ['post', 'put', 'patch', 'delete'].includes(method)
    ) {
        config.headers = config.headers || {};
        config.headers['X-XSRF-TOKEN'] = csrfToken;
    }

    return config;
});

export default api;
