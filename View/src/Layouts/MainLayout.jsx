import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "../components/SideBar";
import Navbar from "../components/NavBar";
import Footer from "../components/Footer";
import "./MainLayout.css";

export default function MainLayout() {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const { pathname } = useLocation();

    // On small screens the sidebar is a drawer: close it after navigating or on Escape
    useEffect(() => { setSidebarOpen(false); }, [pathname]);
    useEffect(() => {
        if (!sidebarOpen) return undefined;
        const onKeyDown = (event) => { if (event.key === "Escape") setSidebarOpen(false); };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [sidebarOpen]);

    return (
        <div className="main-layout">
            <a className="skip-link" href="#main-content">Skip to main content</a>

            {sidebarOpen && <div className="sidebar-backdrop" onClick={() => setSidebarOpen(false)} />}

            <div className={sidebarOpen ? "sidebar-container open" : "sidebar-container"}>
                <Sidebar />
            </div>

            <div className="main-area">
                <Navbar menuOpen={sidebarOpen} onMenuClick={() => setSidebarOpen(!sidebarOpen)} />

                <main className="main-content" id="main-content" tabIndex={-1}>
                    <Outlet />
                </main>

                <Footer />
            </div>
        </div>
    );
}
