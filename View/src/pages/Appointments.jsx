import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api, { errorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";
import DaySheet from "../components/DaySheet";
import BookingModal from "../components/BookingModal";
import { Alert, Card, Field, Loading, PageHeader } from "../components/ui";

const STATUSES = ["requested", "scheduled", "completed", "cancelled", "no_show"];
const OPEN = ["requested", "scheduled"];

export default function Appointments() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const role = user.role;

    const [appointments, setAppointments] = useState([]);
    const [filters, setFilters] = useState({ status: "", from: "" });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [booking, setBooking] = useState(false);
    const [rescheduling, setRescheduling] = useState(null);

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const { data } = await api.get("/appointments", {
                params: { status: filters.status || undefined, from: filters.from || undefined, limit: 100 }
            });
            setAppointments(data);
        } catch (err) {
            setError(errorMessage(err, "Unable to load appointments."));
        } finally {
            setLoading(false);
        }
    }, [filters]);

    useEffect(() => { load(); }, [load]);

    const run = async (request) => {
        setError("");
        try {
            await request();
            await load();
        } catch (err) {
            setError(errorMessage(err));
        }
    };
    const setStatus = (a, status) => run(() => api.patch(`/appointments/${a.appointment_id}`, { status }));
    const cancel = (a) => {
        if (window.confirm("Cancel this appointment?")) run(() => api.delete(`/appointments/${a.appointment_id}`));
    };

    const actions = (a) => {
        if (!OPEN.includes(a.status)) return null;
        const buttons = [];
        if (role === "doctor") {
            buttons.push(
                <button key="record" className="small-button primary" onClick={() => navigate(`/patients/${a.patient_id}?appointment=${a.appointment_id}`)}>Write record</button>,
                <button key="noshow" className="small-button" onClick={() => setStatus(a, "no_show")}>No-show</button>
            );
        }
        if ((role === "staff" || role === "admin") && a.status === "requested") {
            buttons.push(<button key="confirm" className="small-button primary" onClick={() => setStatus(a, "scheduled")}>Confirm</button>);
        }
        if (role !== "doctor") {
            buttons.push(
                <button key="move" className="small-button" onClick={() => setRescheduling(a)}>Reschedule</button>,
                <button key="cancel" className="small-button danger" onClick={() => cancel(a)}>Cancel</button>
            );
        }
        if (role === "staff" || role === "admin") {
            buttons.push(<button key="noshow" className="small-button" onClick={() => setStatus(a, "no_show")}>No-show</button>);
        }
        return buttons;
    };

    const description = {
        patient: "Your requested and scheduled visits. Reschedule or cancel any open appointment.",
        doctor: "Your patients' visits. Write the medical record when you see them.",
        staff: "All clinic appointments. Confirm requests and book visits for patients.",
        admin: "All clinic appointments."
    }[role];

    return (
        <div className="page-content">
            <PageHeader title={role === "patient" ? "My appointments" : "Appointments"} description={description}>
                {role !== "doctor" && (
                    <button className="primary-button" onClick={() => setBooking(true)}>
                        {role === "patient" ? "Book a visit" : "New appointment"}
                    </button>
                )}
            </PageHeader>

            <Card>
                <div className="filter-row">
                    <Field
                        label="Status"
                        type="select"
                        placeholder="All statuses"
                        value={filters.status}
                        onChange={v => setFilters({ ...filters, status: v })}
                        options={STATUSES.map(s => ({ value: s, label: s.replace("_", " ") }))}
                    />
                    <Field label="From date" type="date" value={filters.from} onChange={v => setFilters({ ...filters, from: v })} />
                </div>

                <Alert>{error}</Alert>
                {loading ? <Loading /> : (
                    <DaySheet
                        appointments={appointments}
                        viewer={role === "patient" ? "patient" : role === "doctor" ? "doctor" : "desk"}
                        actions={actions}
                        emptyText="No appointments match these filters. Clear the status or date to see more."
                    />
                )}
            </Card>

            {booking && (
                <BookingModal onClose={() => setBooking(false)} onSaved={() => { setBooking(false); load(); }} />
            )}
            {rescheduling && (
                <BookingModal
                    appointment={rescheduling}
                    onClose={() => setRescheduling(null)}
                    onSaved={() => { setRescheduling(null); load(); }}
                />
            )}
        </div>
    );
}
