import { NavLink } from "react-router-dom";
import {
    LayoutDashboard,
    Users,
    Stethoscope,
    CalendarDays,
    Building2,
    Pill,
    FileText,
    ClipboardList,
    CreditCard,
    HeartPulse,
    Bell,
    UserRound
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import "./SideBar.css";

const staffNavigation = [
    { label: "Dashboard", path: "/", icon: LayoutDashboard },
    { label: "Patients", path: "/patients", icon: Users },
    { label: "Doctors", path: "/doctors", icon: Stethoscope },
    { label: "Appointments", path: "/appointments", icon: CalendarDays },
    { label: "Departments", path: "/departments", icon: Building2 },
    { label: "Medications", path: "/medications", icon: Pill },
    { label: "Prescriptions", path: "/prescriptions", icon: FileText },
    { label: "Medical Records", path: "/medical-records", icon: ClipboardList },
    { label: "Billing", path: "/billing", icon: CreditCard }
];

const patientNavigation = [
    { label: "Dashboard", path: "/patient/dashboard", icon: LayoutDashboard },
    { label: "My Appointments", path: "/patient/appointments", icon: CalendarDays },
    { label: "Medical Records", path: "/patient/medical-records", icon: ClipboardList },
    { label: "Prescriptions", path: "/patient/prescriptions", icon: Pill },
    { label: "Lab Results", path: "/patient/lab-results", icon: FileText },
    { label: "My Documents", path: "/patient/documents", icon: FileText },
    { label: "My Billing", path: "/patient/billing", icon: CreditCard },
    { label: "Notifications", path: "/patient/notifications", icon: Bell },
    { label: "My Profile", path: "/patient/profile", icon: UserRound }
];

export default function Sidebar() {
    const { user } = useAuth();
    const navigation = user?.role === "patient" ? patientNavigation : staffNavigation;

    return (
        <aside className="sidebar">
            <div className="sidebar-brand">
                <div className="brand-icon">
                    <HeartPulse size={25} />
                </div>
                <div>
                    <h2>CarePoint</h2>
                    <span>Clinic Management</span>
                </div>
            </div>

            <div className="sidebar-section-title">{user?.role === "patient" ? "MY CARE" : "MAIN MENU"}</div>

            <nav className="sidebar-navigation">
                {navigation.map(({ label, path, icon: Icon }) => (
                    <NavLink
                        key={path}
                        to={path}
                        end={path === "/"}
                        className={({ isActive }) =>
                            `sidebar-link ${isActive ? "active" : ""}`
                        }
                    >
                        <Icon size={19} />
                        <span>{label}</span>
                    </NavLink>
                ))}
            </nav>

            <div className="sidebar-footer">
                <p>CarePoint Clinic Portal</p>
                <span>Management System</span>
            </div>
        </aside>
    );
}
