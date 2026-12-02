import axios from "axios"

// Dev: the gateway on localhost:8080. Production: /api on the same domain (or VITE_API_URL).
const API_URL = import.meta.env.VITE_API_URL
    ?? (import.meta.env.DEV ? 'http://localhost:8080/api' : '/api')

const api = axios.create({
    baseURL: API_URL
});

// The current access token, kept in sync by <App /> from the auth context. Reading it
// from here (instead of localStorage) means requests always use the latest, refreshed token.
let accessToken = null;
export const setAccessToken = (token) => { accessToken = token; };

// No X-User-ID header: the gateway derives the user id from the validated token.
api.interceptors.request.use((config) => {
    if (accessToken) {
        config.headers['Authorization'] = `Bearer ${accessToken}`;
    }
    return config;
});

export const getActivities = () => api.get('/activities');
export const addActivity = (activity) => api.post('/activities', activity);
export const getActivity = (id) => api.get(`/activities/${id}`);
export const getActivityRecommendation = (id) => api.get(`/recommendations/activity/${id}`);
