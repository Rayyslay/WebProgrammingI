import { useEffect, useState } from "react";
import {
    Users,
    Stethoscope,
    CalendarDays,
    Building2
} from "lucide-react";
import api from "../../services/api";
import "./Dashboard.css";

const initialStats = [
    { label: "Total Patients", value: 0, icon: Users },
    { label: "Total Doctors", value: 0, icon: Stethoscope },
    { label: "Appointments", value: 0, icon: CalendarDays },
    { label: "Departments", value: 0, icon: Building2 }
];

export default function Dashboard() {
    const [stats, setStats] = useState(initialStats);
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchDashboard = async () => {
            try {
                const [statsResponse, appointmentsResponse] = await Promise.all([
                    api.get("/dashboard/stats"),
                    api.get("/appointments?limit=5")
                ]);

                const result = statsResponse.data.stats || {};

                setStats([
                    { label: "Total Patients", value: result.patients ?? 0, icon: Users },
                    { label: "Total Doctors", value: result.doctors ?? 0, icon: Stethoscope },
                    { label: "Appointments", value: result.appointments ?? 0, icon: CalendarDays },
                    { label: "Departments", value: result.departments ?? 0, icon: Building2 }
                ]);

                const appointmentData = Array.isArray(appointmentsResponse.data)
                    ? appointmentsResponse.data
                    : appointmentsResponse.data.data || [];
                setAppointments(appointmentData.slice(0, 5));
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load dashboard information."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchDashboard();
    }, []);

    return (
        <section className="page-content dashboard-page">
            <div className="page-heading">
                <div>
                    <span className="page-eyebrow">CLINIC OPERATIONS</span>
                    <h1>Dashboard</h1>
                    <p>Welcome to your clinic management overview.</p>
                </div>
            </div>

            {error && <p className="error-message">{error}</p>}

            {loading ? (
                <p>Loading dashboard...</p>
            ) : (
                <>
                    <div className="dashboard-stats">
                        {stats.map(({ label, value, icon: Icon }) => (
                            <div className="stat-card" key={label}>
                                <div className="stat-icon">
                                    <Icon size={22} />
                                </div>
                                <div>
                                    <p>{label}</p>
                                    <h2>{value}</h2>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="dashboard-section">
                        <div className="section-heading">
                            <h2>Recent Appointments</h2>
                        </div>

                        <div className="table-wrapper">
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>Patient ID</th>
                                        <th>Doctor ID</th>
                                        <th>Date</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {appointments.length === 0 ? (
                                        <tr>
                                            <td colSpan="4" className="empty-table">
                                                No recent appointments.
                                            </td>
                                        </tr>
                                    ) : (
                                        appointments.map(item => (
                                            <tr key={item.id}>
                                                <td>{item.patient_id}</td>
                                                <td>{item.doctor_id}</td>
                                                <td>
                                                    {item.appointment_at
                                                        ? new Date(item.appointment_at).toLocaleString()
                                                        : "-"}
                                                </td>
                                                <td>
                                                    <span className={`status-badge ${item.status}`}>
                                                        {item.status}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </>
            )}
        </section>
    );
}
