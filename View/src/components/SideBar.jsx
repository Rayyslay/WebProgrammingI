import { NavLink } from "react-router-dom";
import {
    CalendarClock,
    CalendarDays,
    ClipboardList,
    LayoutDashboard,
    Stethoscope,
    UserRound,
    Users,
    UsersRound
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import Logo from "./Logo";
import "./SideBar.css";

const home = { label: "Dashboard", path: "/", icon: LayoutDashboard };
const profile = { label: "My profile", path: "/profile", icon: UserRound };
const doctors = { label: "Doctors", path: "/doctors", icon: Stethoscope };
const appointments = { label: "Appointments", path: "/appointments", icon: CalendarDays };
const patients = { label: "Patients", path: "/patients", icon: Users };

const NAVIGATION = {
    patient: [
        home,
        { label: "My appointments", path: "/appointments", icon: CalendarDays },
        { label: "Book a visit", path: "/doctors", icon: Stethoscope },
        { label: "My records", path: "/my-records", icon: ClipboardList },
        profile
    ],
    doctor: [
        home,
        appointments,
        { label: "My schedule", path: "/schedule", icon: CalendarClock },
        patients,
        profile
    ],
    staff: [home, appointments, patients, doctors, profile],
    admin: [
        home,
        doctors,
        { label: "Staff and clinic", path: "/staff", icon: UsersRound },
        patients,
        appointments,
        { label: "Schedules", path: "/schedule", icon: CalendarClock }
    ]
};

const ROLE_NAMES = { patient: "a patient", doctor: "a doctor", staff: "front desk staff", admin: "an administrator" };

export default function Sidebar() {
    const { user } = useAuth();
    const navigation = NAVIGATION[user?.role] || [home];

    return (
        <aside className="sidebar" id="app-sidebar">
            <div className="sidebar-brand">
                <Logo subtitle="City Health Clinic" />
            </div>

            <nav className="sidebar-navigation" aria-label="Main">
                {navigation.map(({ label, path, icon: Icon }) => (
                    <NavLink
                        key={label}
                        to={path}
                        end={path === "/"}
                        className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}
                    >
                        <Icon size={18} aria-hidden="true" />
                        <span>{label}</span>
                    </NavLink>
                ))}
            </nav>

            <div className="sidebar-footer">
                <span className={`role-dot role-${user?.role}`} aria-hidden="true" />
                <p>Signed in as {ROLE_NAMES[user?.role] || "user"}</p>
            </div>
        </aside>
    );
}
