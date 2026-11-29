import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

const KEYS = { access: "clinic_access", refresh: "clinic_refresh" };

export const tokens = {
    get access() { return localStorage.getItem(KEYS.access); },
    get refresh() { return localStorage.getItem(KEYS.refresh); },
    save({ accessToken, refreshToken }) {
        localStorage.setItem(KEYS.access, accessToken);
        localStorage.setItem(KEYS.refresh, refreshToken);
    },
    clear() {
        localStorage.removeItem(KEYS.access);
        localStorage.removeItem(KEYS.refresh);
    }
};

const api = axios.create({
    baseURL: BASE_URL,
    headers: { "Content-Type": "application/json" }
});

api.interceptors.request.use((config) => {
    if (tokens.access) config.headers.Authorization = `Bearer ${tokens.access}`;
    return config;
});

// Access tokens live 15 minutes. On a 401, swap the refresh token for a new pair once, then retry.
let refreshing = null;

function refreshTokens() {
    if (!refreshing) {
        refreshing = axios
            .post(`${BASE_URL}/auth/refresh`, { refreshToken: tokens.refresh })
            .then(({ data }) => tokens.save(data))
            .finally(() => { refreshing = null; });
    }
    return refreshing;
}

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const original = error.config;
        const isAuthCall = original?.url?.startsWith("/auth/");
        if (error.response?.status === 401 && !original._retried && !isAuthCall && tokens.refresh) {
            original._retried = true;
            try {
                await refreshTokens();
                return api(original);
            } catch {
                tokens.clear();
                window.dispatchEvent(new Event("clinic:signed-out"));
            }
        }
        return Promise.reject(error);
    }
);

// Readable message from an API error ({ error: "..." } from the backend)
export function errorMessage(err, fallback = "Something went wrong. Please try again.") {
    return err?.response?.data?.error || fallback;
}

export default api;
