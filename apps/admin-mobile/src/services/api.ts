import axios, { AxiosError } from 'axios';
import { API_BASE_URL } from '../config/appConfig';

export const apiClient = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    timeout: 30_000,
});

// ─── Request Interceptor ────────────────────────────────────────────────────
apiClient.interceptors.request.use(
    (config) => {
        if (__DEV__) {
            console.log(`[API] → ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`);
        }
        return config;
    },
    (error: AxiosError) => {
        console.error('[API] Request error:', error.message);
        return Promise.reject(error);
    },
);

// ─── Response Interceptor ───────────────────────────────────────────────────
apiClient.interceptors.response.use(
    (response) => {
        if (__DEV__) {
            console.log(`[API] ← ${response.status} ${response.config.url}`);
        }
        return response;
    },
    (error: AxiosError) => {
        if (error.code === 'ECONNABORTED') {
            console.error('[API] Request timed out – check your network connection.');
        } else if (error.code === 'ERR_NETWORK') {
            console.error('[API] Network error – verify the API server is running and reachable.');
        } else if (error.response?.status === 401) {
            console.warn('[API] 401 Unauthorized – token may be expired.');
        } else if (error.response) {
            const msg = (error.response.data as any)?.message ?? 'Unknown error';
            console.error(`[API] ${error.response.status} – ${msg}`);
        } else {
            console.error('[API] Error:', error.message);
        }
        return Promise.reject(error);
    },
);

export default apiClient;
