import axios from "axios"

const API_URL = 'http://localhost:8080/api'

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
