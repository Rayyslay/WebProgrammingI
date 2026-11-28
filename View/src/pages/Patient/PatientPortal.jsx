import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Bell, CalendarDays, CheckCircle2, ClipboardList, FileText, HeartPulse, Pill, Receipt, UserRound } from "lucide-react";
import api from "../../services/api";
import "./PatientPortal.css";

const labels = {
    dashboard: ["Patient Dashboard", "Your care, organized around you."],
    appointments: ["My Appointments", "Keep track of your visits and request a new appointment."],
    records: ["My Medical Records", "Review your consultation history and care notes."],
    prescriptions: ["My Prescriptions", "Your current and previous medications."],
    labs: ["My Lab Results", "Follow tests from order to completed result."],
    documents: ["My Documents", "Your uploaded care documents in one place."],
    billing: ["My Billing", "Review invoices, balances, and payment history."],
    notifications: ["Notifications", "Important updates from your care team."],
    profile: ["My Profile", "Keep your personal and emergency information current."]
};

const formatDate = value => value ? new Date(value).toLocaleString([], { dateStyle: "medium", timeStyle: "short" }) : "—";
const getData = response => response.data?.data || [];

function Table({ columns, rows, empty = "Nothing to show yet." }) {
    return <div className="patient-table-wrap"><table className="patient-table"><thead><tr>{columns.map(column => <th key={column.key}>{column.label}</th>)}</tr></thead><tbody>{rows.length ? rows.map((row, index) => <tr key={row.id || index}>{columns.map(column => <td key={column.key}>{column.render ? column.render(row) : row[column.key] ?? "—"}</td>)}</tr>) : <tr><td className="patient-empty" colSpan={columns.length}>{empty}</td></tr>}</tbody></table></div>;
}

export default function PatientPortal({ section = "dashboard" }) {
    const { user } = useMemo(() => ({ user: JSON.parse(localStorage.getItem("user") || "null") }), []);
    const navigate = useNavigate();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");

    const load = useCallback(async () => {
        setLoading(true); setError("");
        const endpoint = section === "dashboard" ? "/patient/dashboard" : `/patient/${section === "records" ? "medical-records" : section === "labs" ? "lab-results" : section}`;
        try { setData(getData(await api.get(endpoint))); } catch (err) { setError(err.response?.data?.message || "Unable to load this section."); } finally { setLoading(false); }
    }, [section]);

    useEffect(() => { load(); }, [load]);

    const cancelAppointment = async id => {
        try { await api.patch(`/patient/appointments/${id}/cancel`); setNotice("Appointment cancelled."); load(); } catch (err) { setError(err.response?.data?.message || "Unable to cancel appointment."); }
    };

    if (loading) return <section className="page-content patient-page"><div className="patient-loading">Loading your care information…</div></section>;
    const [title, subtitle] = labels[section];

    return <section className="page-content patient-page">
        <div className="page-heading"><div><span className="page-eyebrow">PATIENT PORTAL</span><h1>{title}</h1><p>{subtitle}</p></div>{section === "appointments" && <Link className="primary-button" to="/patient/appointments?book=1">Book appointment <ArrowRight size={16} /></Link>}</div>
        {notice && <div className="patient-notice"><CheckCircle2 size={17} />{notice}</div>}
        {error && <div className="patient-error">{error}</div>}
        {section === "dashboard" && <DashboardContent data={data} user={user} />}
        {section === "appointments" && <AppointmentsContent rows={data} onCancel={cancelAppointment} />}
        {section === "records" && <Table rows={data} columns={[{ key: "recorded_at", label: "Date", render: row => formatDate(row.recorded_at) }, { key: "record_type", label: "Type" }, { key: "title", label: "Title" }, { key: "doctor_name", label: "Doctor" }, { key: "details", label: "Notes" }]} />}
        {section === "prescriptions" && <Table rows={data} columns={[{ key: "medication_name", label: "Medication" }, { key: "strength", label: "Strength" }, { key: "dosage", label: "Dosage" }, { key: "frequency", label: "Frequency" }, { key: "duration", label: "Duration" }, { key: "instructions", label: "Instructions" }]} />}
        {section === "labs" && <Table rows={data} columns={[{ key: "test_name", label: "Test" }, { key: "ordered_at", label: "Ordered", render: row => formatDate(row.ordered_at) }, { key: "status", label: "Status", render: row => <span className="patient-badge">{row.status}</span> }, { key: "result_text", label: "Result" }, { key: "resulted_at", label: "Completed", render: row => formatDate(row.resulted_at) }]} />}
        {section === "documents" && <DocumentsContent rows={data} onUploaded={() => { setNotice("Document uploaded successfully."); load(); }} />}
        {section === "billing" && <Table rows={data} columns={[{ key: "invoice_number", label: "Invoice" }, { key: "issued_at", label: "Issued", render: row => formatDate(row.issued_at) }, { key: "amount", label: "Amount", render: row => `$${row.amount}` }, { key: "paid_amount", label: "Paid", render: row => `$${row.paid_amount}` }, { key: "status", label: "Status", render: row => <span className="patient-badge">{row.status}</span> }]} />}
        {section === "notifications" && <Notifications rows={data} onRead={async id => { await api.patch(`/patient/notifications/${id}/read`); load(); }} />}
        {section === "profile" && <Profile data={data} onSaved={() => setNotice("Profile updated successfully.")} />}
    </section>;
}

function DashboardContent({ data, user }) {
    const appointment = data?.upcomingAppointment;
    return <><div className="patient-welcome"><div className="patient-welcome-icon"><HeartPulse size={27} /></div><div><span>WELCOME BACK</span><h2>{user?.full_name || "Patient"}</h2><p>Here’s a clear view of what’s next in your care.</p></div></div><div className="patient-stat-grid"><Stat icon={CalendarDays} label="Total appointments" value={data?.totalAppointments || 0} /><Stat icon={Bell} label="Unread notifications" value={data?.unreadNotifications || 0} /><Stat icon={ClipboardList} label="Recent activity" value={data?.recentActivity?.length || 0} /></div><div className="patient-dashboard-grid"><div className="patient-panel"><div className="patient-panel-heading"><h2>Upcoming appointment</h2><CalendarDays size={19} /></div>{appointment ? <div className="upcoming-appointment"><span className="patient-badge">{appointment.status}</span><h3>{appointment.doctor_name}</h3><p>{appointment.specialization}</p><strong>{formatDate(appointment.appointment_at)}</strong><small>{appointment.reason || "General consultation"}</small></div> : <p className="patient-muted">You have no upcoming appointments.</p>}</div><div className="patient-panel"><div className="patient-panel-heading"><h2>Recent medical activity</h2><ClipboardList size={19} /></div>{data?.recentActivity?.length ? data.recentActivity.map(item => <div className="activity-row" key={item.id}><span><FileText size={16} /></span><div><strong>{item.title}</strong><small>{item.type} · {formatDate(item.created_at)}</small></div></div>) : <p className="patient-muted">No recent activity yet.</p>}</div></div></>;
}

function Stat({ icon: Icon, label, value }) { return <div className="patient-stat"><span><Icon size={19} /></span><div><strong>{value}</strong><small>{label}</small></div></div>; }

function AppointmentsContent({ rows, onCancel }) {
    const [catalog, setCatalog] = useState({ departments: [], doctors: [] });
    const [form, setForm] = useState({ department_id: "", doctor_id: "", appointment_at: "", reason: "" });
    const [booking, setBooking] = useState("");
    useEffect(() => { api.get("/patient/catalog").then(response => setCatalog(response.data.data)).catch(() => {}); }, []);
    const doctors = catalog.doctors.filter(doctor => !form.department_id || String(doctor.department_id) === String(form.department_id));
    const submit = async event => {
        event.preventDefault(); setBooking("");
        try { await api.post("/patient/appointments", { doctor_id: form.doctor_id, appointment_at: form.appointment_at, reason: form.reason }); setBooking("Appointment request submitted."); setForm({ ...form, appointment_at: "", reason: "" }); }
        catch (err) { setBooking(err.response?.data?.message || "Unable to request this appointment."); }
    };
    return <>
        <div className="patient-panel booking-panel"><div className="patient-panel-heading"><h2>Book a new appointment</h2><CalendarDays size={19} /></div>
            {booking && <p className="patient-muted">{booking}</p>}
            <form className="booking-grid" onSubmit={submit}>
                <label>Department<select value={form.department_id} onChange={event => setForm({ ...form, department_id: event.target.value, doctor_id: "" })}><option value="">Choose department</option>{catalog.departments.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
                <label>Doctor<select required value={form.doctor_id} onChange={event => setForm({ ...form, doctor_id: event.target.value })}><option value="">Choose doctor</option>{doctors.map(item => <option key={item.id} value={item.id}>{item.name} · {item.specialization}</option>)}</select></label>
                <label>Date and time<input required type="datetime-local" value={form.appointment_at} onChange={event => setForm({ ...form, appointment_at: event.target.value })} /></label>
                <label>Reason<input value={form.reason} placeholder="What would you like help with?" onChange={event => setForm({ ...form, reason: event.target.value })} /></label>
                <button className="primary-button" type="submit">Request appointment</button>
            </form>
        </div>
        <Table rows={rows} columns={[{ key: "appointment_at", label: "Date", render: row => formatDate(row.appointment_at) }, { key: "doctor_name", label: "Doctor" }, { key: "specialization", label: "Department" }, { key: "status", label: "Status", render: row => <span className="patient-badge">{row.status}</span> }, { key: "actions", label: "Actions", render: row => ["pending", "confirmed"].includes(row.status) ? <button className="text-button danger" onClick={() => onCancel(row.id)}>Cancel</button> : "—" }]} />
    </>;
}

function Notifications({ rows, onRead }) { return <div className="patient-list">{rows.length ? rows.map(row => <article className={`notification-card ${row.is_read ? "read" : ""}`} key={row.id}><div><Bell size={18} /><div><h3>{row.title}</h3><p>{row.message}</p><small>{formatDate(row.created_at)}</small></div></div>{!row.is_read && <button className="text-button" onClick={() => onRead(row.id)}>Mark read</button>}</article>) : <div className="patient-panel"><p className="patient-muted">You have no notifications.</p></div>}</div>; }

function DocumentsContent({ rows, onUploaded }) {
    const [file, setFile] = useState(null); const [error, setError] = useState("");
    const upload = event => { event.preventDefault(); if (!file) return; if (file.size > 1500000) { setError("Please choose a file smaller than 1.5 MB."); return; } const reader = new FileReader(); reader.onload = async () => { try { await api.post("/patient/documents", { original_name: file.name, mime_type: file.type, size_bytes: file.size, content: reader.result }); setFile(null); event.target.reset(); onUploaded(); } catch (err) { setError(err.response?.data?.message || "Unable to upload document."); } }; reader.readAsDataURL(file); };
    return <><div className="patient-panel upload-panel"><div className="patient-panel-heading"><h2>Upload a medical document</h2><FileText size={19} /></div>{error && <p className="patient-muted">{error}</p>}<form className="upload-form" onSubmit={upload}><input type="file" required onChange={event => setFile(event.target.files[0])} /><button className="primary-button" type="submit">Upload document</button></form><small className="patient-muted">Maximum file size: 1.5 MB.</small></div><Table rows={rows} columns={[{ key: "original_name", label: "Document" }, { key: "mime_type", label: "Type" }, { key: "size_bytes", label: "Size", render: row => `${Math.round((row.size_bytes || 0) / 1024)} KB` }, { key: "created_at", label: "Uploaded", render: row => formatDate(row.created_at) }, { key: "download_url", label: "Download", render: row => <a className="text-button" href={`http://localhost:5000${row.download_url}`} target="_blank" rel="noreferrer">Download</a> }]} /></>;
}

function Profile({ data, onSaved }) { const [form, setForm] = useState(data || {}); const fields = ["full_name", "phone", "date_of_birth", "blood_type", "emergency_contact_name", "emergency_contact_phone", "allergies", "address"]; return <form className="profile-form" onSubmit={async e => { e.preventDefault(); await api.put("/patient/profile", form); onSaved(); }}><div className="profile-grid">{fields.map(field => <label key={field}>{field.replaceAll("_", " ")}<input type={field === "date_of_birth" ? "date" : "text"} value={form[field] || ""} onChange={e => setForm({ ...form, [field]: e.target.value })} /></label>)}</div><button className="primary-button" type="submit">Save profile</button></form>; }
