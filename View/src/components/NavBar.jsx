import { Bell, LogOut, Menu } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./NavBar.css";

export default function Navbar({ onMenuClick }) {
    const { user, logout } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();

    const initials = user?.full_name
        ? user.full_name.split(" ").map(part => part[0]).join("").slice(0, 2).toUpperCase()
        : "U";
    const pageTitle = location.pathname === "/"
        ? "Overview"
        : location.pathname.split("/").filter(Boolean)[0]
            .replace(/-/g, " ")
            .replace(/\b\w/g, letter => letter.toUpperCase());

    const handleLogout = () => {
        logout();
        navigate("/login", { replace: true });
    };

    return (
        <header className="navbar">
            <div className="navbar-left">
                <button className="mobile-menu-button" onClick={onMenuClick} aria-label="Open navigation menu">
                    <Menu size={22} />
                </button>
                <div className="navbar-context">
                    <span>CAREPOINT <span className="breadcrumb-divider">/</span> WORKSPACE</span>
                    <h1>{pageTitle}</h1>
                </div>
            </div>

            <div className="navbar-right">
                <button className="navbar-icon-button" aria-label="Notifications" title="Notifications">
                    <Bell size={20} />
                </button>

                <div className="navbar-user">
                    <div className="user-avatar">{initials}</div>
                    <div className="user-info">
                        <strong>{user?.full_name || "User"}</strong>
                        <span>{user?.role || "Member"} account</span>
                    </div>
                </div>

                <button className="navbar-logout" onClick={handleLogout} aria-label="Sign out" title="Sign out">
                    <LogOut size={18} />
                </button>
            </div>
        </header>
    );
}
