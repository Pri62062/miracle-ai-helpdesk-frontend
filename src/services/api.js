import axios from 'axios';

const api = axios.create({
    baseURL: 'https://miracle-ai-helpdesk.onrender.com',
    withCredentials: true,
});

export default api;