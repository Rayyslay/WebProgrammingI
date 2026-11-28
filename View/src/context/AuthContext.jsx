import { createContext, useContext, useState } from "react";
import api from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem("user")) || null;
        } catch {
            return null;
        }
    });

    const [loading, setLoading] = useState(false);

    const saveSession = ({ token, user }) => {
        localStorage.setItem("token", token);
        localStorage.setItem("clinic_token", token);
        localStorage.setItem("user", JSON.stringify(user));
        localStorage.setItem("clinic_user", JSON.stringify(user));
        setUser(user);
    };

    const login = async (email, password) => {
        setLoading(true);

        try {
            const response = await api.post("/auth/login", {
                email,
                password
            });

            saveSession(response.data);

            return response.data.user;
        } finally {
            setLoading(false);
        }
    };

    const register = async (fullName, email, password) => {
        setLoading(true);

        try {
            const response = await api.post("/auth/register", {
                full_name: fullName,
                email,
                password
            });

            saveSession(response.data);
            return response.data.user;
        } finally {
            setLoading(false);
        }
    };

    const logout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("clinic_token");
        localStorage.removeItem("user");
        localStorage.removeItem("clinic_user");
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}
