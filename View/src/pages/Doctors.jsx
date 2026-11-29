import { useCallback, useEffect, useState } from "react";
import { Search } from "lucide-react";
import api, { errorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";
import Modal from "../components/Modal";
import BookingModal from "../components/BookingModal";
import { Alert, DAYS, Field, Loading, PageHeader, formatTime } from "../components/ui";

const EMPTY_DOCTOR = {
    email: "", password: "", clinic_id: "", first_name: "", last_name: "",
    license_number: "", specialization: "", phone: "", bio: ""
};

export default function Doctors() {
    const { user } = useAuth();
    const [doctors, setDoctors] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [bookingDoctor, setBookingDoctor] = useState(null);
    const [details, setDetails] = useState(null);
    const [adding, setAdding] = useState(false);
    const [booked, setBooked] = useState("");

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const { data } = await api.get("/doctors", { params: { search: search || undefined, limit: 100 } });
            setDoctors(data);
        } catch (err) {
            setError(errorMessage(err, "Unable to load doctors."));
        } finally {
            setLoading(false);
        }
    }, [search]);

    useEffect(() => {
        const timer = setTimeout(load, 250);
        return () => clearTimeout(timer);
    }, [load]);

    const openDetails = async (doctor) => {
        try {
            const { data } = await api.get(`/doctors/${doctor.doctor_id}`);
            setDetails(data);
        } catch (err) {
            setError(errorMessage(err));
        }
    };

    const canBook = ["patient", "staff", "admin"].includes(user.role);

    return (
        <div className="page-content">
            <PageHeader
                title={user.role === "patient" ? "Book a visit" : "Doctors"}
                description={user.role === "patient"
                    ? "Choose a doctor, then a day, then one of their free times."
                    : "Everyone who sees patients at the clinic, with their weekly hours."}
            >
                {user.role === "admin" && <button className="primary-button" onClick={() => setAdding(true)}>Add doctor</button>}
            </PageHeader>

            <div className="search-box">
                <Search size={18} aria-hidden="true" />
                <input type="search" aria-label="Search doctors by name or specialty" placeholder="Search by name or specialty" value={search} onChange={e => setSearch(e.target.value)} />
            </div>

            <Alert>{error}</Alert>
            <Alert type="success">{booked}</Alert>
            {loading ? <Loading /> : (
                <div className="card-grid">
                    {doctors.length === 0 && <p className="hint" role="status">No doctors match “{search}”.</p>}
                    {doctors.map(doctor => (
                        <article key={doctor.doctor_id} className="doctor-card" aria-labelledby={`doctor-${doctor.doctor_id}`}>
                            <div className="doctor-avatar" aria-hidden="true">{doctor.first_name[0]}{doctor.last_name[0]}</div>
                            <h2 className="doctor-name" id={`doctor-${doctor.doctor_id}`}>Dr. {doctor.first_name} {doctor.last_name}</h2>
                            <div className="doctor-meta">
                                <span className="doctor-specialty">{doctor.specialization || "General practice"}</span>
                                {doctor.bio && <p>{doctor.bio}</p>}
                            </div>
                            <div className="doctor-actions">
                                <button className="secondary-button" onClick={() => openDetails(doctor)}
                                    aria-label={`Working hours of Dr. ${doctor.last_name}`}>Working hours</button>
                                {canBook && (
                                    <button className="primary-button" onClick={() => { setBooked(""); setBookingDoctor(doctor); }}
                                        aria-label={`Book a visit with Dr. ${doctor.last_name}`}>Book a visit</button>
                                )}
                            </div>
                        </article>
                    ))}
                </div>
            )}

            {bookingDoctor && (
                <BookingModal
                    doctorId={bookingDoctor.doctor_id}
                    onClose={() => setBookingDoctor(null)}
                    onSaved={() => {
                        setBooked(`Appointment ${user.role === "patient" ? "requested" : "booked"} with Dr. ${bookingDoctor.first_name} ${bookingDoctor.last_name}. You can follow it under Appointments.`);
                        setBookingDoctor(null);
                    }}
                />
            )}

            {details && (
                <Modal title={`Dr. ${details.first_name} ${details.last_name}`} onClose={() => setDetails(null)}>
                    <p className="hint">{details.specialization}. Licence {details.license_number}. Phone {details.phone || "not listed"}.</p>
                    <h3 className="subheading">Weekly working hours</h3>
                    {details.schedule.length === 0 ? <p className="hint">No working hours set yet.</p> : (
                        <ul className="plain-list">
                            {details.schedule.map(s => (
                                <li key={s.schedule_id}>
                                    <strong>{DAYS[s.day_of_week]}</strong> {formatTime(s.start_time)}–{formatTime(s.end_time)} ({s.slot_minutes} min slots)
                                </li>
                            ))}
                        </ul>
                    )}
                </Modal>
            )}

            {adding && <AddDoctorModal onClose={() => setAdding(false)} onSaved={() => { setAdding(false); load(); }} />}
        </div>
    );
}

function AddDoctorModal({ onClose, onSaved }) {
    const [form, setForm] = useState(EMPTY_DOCTOR);
    const [clinics, setClinics] = useState([]);
    const [error, setError] = useState("");
    const set = (key, value) => setForm(previous => ({ ...previous, [key]: value }));

    useEffect(() => {
        api.get("/clinics").then(({ data }) => {
            setClinics(data);
            if (data.length === 1) set("clinic_id", String(data[0].clinic_id));
        });
    }, []);

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");
        try {
            await api.post("/doctors", { ...form, clinic_id: Number(form.clinic_id) });
            onSaved();
        } catch (err) {
            setError(errorMessage(err));
        }
    };

    return (
        <Modal title="Add doctor" onClose={onClose}>
            <form onSubmit={handleSubmit}>
                <Alert>{error}</Alert>
                <div className="form-grid">
                    <Field label="First name" required value={form.first_name} onChange={v => set("first_name", v)} />
                    <Field label="Last name" required value={form.last_name} onChange={v => set("last_name", v)} />
                    <Field label="Login email" type="email" required value={form.email} onChange={v => set("email", v)} />
                    <Field label="Temporary password" type="password" required minLength={8} value={form.password} onChange={v => set("password", v)} />
                    <Field label="Clinic" type="select" required value={form.clinic_id} onChange={v => set("clinic_id", v)}
                        options={clinics.map(c => ({ value: String(c.clinic_id), label: c.name }))} />
                    <Field label="Licence number" required value={form.license_number} onChange={v => set("license_number", v)} />
                    <Field label="Specialization" value={form.specialization} onChange={v => set("specialization", v)} />
                    <Field label="Phone" value={form.phone} onChange={v => set("phone", v)} />
                </div>
                <Field label="Bio" type="textarea" value={form.bio} onChange={v => set("bio", v)} />
                <div className="modal-actions">
                    <button type="button" className="secondary-button" onClick={onClose}>Cancel</button>
                    <button type="submit" className="primary-button">Add doctor</button>
                </div>
            </form>
        </Modal>
    );
}
