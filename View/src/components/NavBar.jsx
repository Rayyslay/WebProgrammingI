import { LogOut, Menu } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { displayName, useAuth } from "../context/AuthContext";
import "./NavBar.css";

const ROLE_LABELS = { patient: "Patient", doctor: "Doctor", staff: "Front desk", admin: "Administrator" };

export default function Navbar({ onMenuClick, menuOpen }) {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const name = displayName(user);
    const today = new Date().toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" });

    const handleLogout = async () => {
        await logout();
        navigate("/login", { replace: true });
    };

    return (
        <header className="navbar">
            <div className="navbar-left">
                <button
                    className="mobile-menu-button"
                    onClick={onMenuClick}
                    aria-label="Open navigation menu"
                    aria-expanded={menuOpen}
                    aria-controls="app-sidebar"
                >
                    <Menu size={20} aria-hidden="true" />
                </button>
                <span className="navbar-date">{today}</span>
            </div>

            <div className="navbar-right">
                <div className="navbar-user">
                    <strong>{user?.role === "doctor" ? `Dr. ${name}` : name}</strong>
                    <span>{ROLE_LABELS[user?.role]}</span>
                </div>
                <button className="navbar-logout" onClick={handleLogout} aria-label="Sign out">
                    <LogOut size={16} aria-hidden="true" />
                    <span className="logout-label">Sign out</span>
                </button>
            </div>
        </header>
    );
}
