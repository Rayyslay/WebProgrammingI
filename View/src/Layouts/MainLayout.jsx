import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../components/SideBar";
import Navbar from "../components/NavBar";
import Footer from "../components/Footer";
import "./MainLayout.css";

export default function MainLayout() {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (
        <div className="main-layout">
            {sidebarOpen && (
                <div
                    className="sidebar-backdrop"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            <div className={sidebarOpen ? "sidebar-container open" : "sidebar-container"}>
                <Sidebar />
            </div>

            <div className="main-area">
                <Navbar onMenuClick={() => setSidebarOpen(!sidebarOpen)} />

                <div className="main-content">
                    <Outlet />
                </div>

                <Footer />
            </div>
        </div>
    );
}
