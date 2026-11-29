import { createContext, useCallback, useContext, useEffect, useState } from "react";
import api, { tokens } from "../services/api";

const AuthContext = createContext(null);

// user = GET /users/me: { user_id, email, role, profile: { patient_id | doctor_id | staff_id, first_name, ... } }
export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [ready, setReady] = useState(false);
    const [loading, setLoading] = useState(false);

    const loadMe = useCallback(async () => {
        const { data } = await api.get("/users/me");
        setUser(data);
        return data;
    }, []);

    // Restore the session on page load
    useEffect(() => {
        if (!tokens.refresh) {
            setReady(true);
            return;
        }
        loadMe()
            .catch(() => { tokens.clear(); setUser(null); })
            .finally(() => setReady(true));
    }, [loadMe]);

    // The API client fires this when the refresh token is no longer valid
    useEffect(() => {
        const onSignedOut = () => setUser(null);
        window.addEventListener("clinic:signed-out", onSignedOut);
        return () => window.removeEventListener("clinic:signed-out", onSignedOut);
    }, []);

    const startSession = (data) => {
        tokens.save(data);
        setUser(data.user);
        return data.user;
    };

    const login = async (email, password) => {
        setLoading(true);
        try {
            const { data } = await api.post("/auth/login", { email, password });
            return startSession(data);
        } finally {
            setLoading(false);
        }
    };

    // details: { email, password, first_name, last_name, date_of_birth?, phone? }
    const register = async (details) => {
        setLoading(true);
        try {
            const { data } = await api.post("/auth/register", details);
            return startSession(data);
        } finally {
            setLoading(false);
        }
    };

    const logout = async () => {
        try {
            if (tokens.refresh) await api.post("/auth/logout", { refreshToken: tokens.refresh });
        } catch {
            // Signing out locally is enough if the server call fails
        }
        tokens.clear();
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, ready, loading, login, register, logout, reloadUser: loadMe }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}

export function displayName(user) {
    const p = user?.profile;
    if (p?.first_name) return `${p.first_name} ${p.last_name}`;
    return user?.email || "User";
}
